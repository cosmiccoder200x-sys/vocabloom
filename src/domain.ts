export const levels = ["Foundation", "Intermediate", "Advanced"] as const;
export type Rating = "Again" | "Good" | "Easy";
export function newCard(term = "", now = new Date().toISOString()) {
  return {
    id: crypto.randomUUID() as string,
    term,
    definition: "",
    example: "",
    personalExplanation: "",
    tags: [] as string[],
    difficulty: "Foundation" as (typeof levels)[number],
    sourceUrl: "",
    sourceTitle: "",
    capturedAt: now,
    favorite: false,
    box: 1,
    lastReviewed: null as string | null,
    dueAt: now,
    createdAt: now,
    updatedAt: now,
  };
}
export type Card = ReturnType<typeof newCard>;
export const normalize = (s: string) => s.trim().toLowerCase();
export const duplicate = (cards: Card[], term: string, id?: string) =>
  cards.find((c) => c.id !== id && normalize(c.term) === normalize(term));
export function reviewInterval(box: number, rating: Rating): number {
  const next =
    rating === "Again" ? 1 : Math.min(5, box + (rating === "Easy" ? 2 : 1));
  return rating === "Again" ? 600000 : [1, 3, 7, 14, 30][next - 1] * 86400000;
}
export function schedule(box: number, rating: Rating, now: number) {
  const next =
    rating === "Again" ? 1 : Math.min(5, box + (rating === "Easy" ? 2 : 1));
  return {
    box: next,
    lastReviewed: new Date(now).toISOString(),
    dueAt: new Date(now + reviewInterval(box, rating)).toISOString(),
  };
}
function instant(v: unknown) {
  return (
    typeof v === "string" &&
    Number.isFinite(Date.parse(v)) &&
    new Date(v).toISOString() === v
  );
}
export function validate(c: unknown): asserts c is Card {
  if (!c || typeof c !== "object") throw Error("Expected a card object.");
  const v = c as Record<string, unknown>;
  for (const k of [
    "id",
    "term",
    "definition",
    "example",
    "personalExplanation",
    "sourceUrl",
    "sourceTitle",
  ]) {
    if (typeof v[k] !== "string") throw Error("Invalid text field: " + k);
  }
  if (!String(v.id).trim() || !String(v.term).trim())
    throw Error("A term and ID are required.");
  if (
    !Array.isArray(v.tags) ||
    !v.tags.every((t) => typeof t === "string" && t.trim())
  )
    throw Error("Invalid domain tags.");
  if (
    !levels.includes(v.difficulty as Card["difficulty"]) ||
    typeof v.favorite !== "boolean" ||
    !Number.isInteger(v.box) ||
    Number(v.box) < 1 ||
    Number(v.box) > 5
  )
    throw Error("Invalid difficulty, favorite or review box.");
  for (const k of [
    "capturedAt",
    "dueAt",
    "createdAt",
    "updatedAt",
    "lastReviewed",
  ]) {
    if (k === "lastReviewed" && v[k] === null) continue;
    if (!instant(v[k])) throw Error("Expected a UTC ISO timestamp for " + k);
  }
}
export function readCards(data: unknown): Card[] {
  if (!Array.isArray(data)) throw Error("Expected a list of cards.");
  const ids = new Set<string>(),
    terms = new Set<string>();
  data.forEach((c, i) => {
    try {
      validate(c);
      if (ids.has(c.id) || terms.has(normalize(c.term)))
        throw Error("Duplicate ID or term.");
      ids.add(c.id);
      terms.add(normalize(c.term));
    } catch (e) {
      throw Error("Card " + (i + 1) + ": " + (e as Error).message);
    }
  });
  return data;
}
export const backup = (cards: Card[]) =>
  JSON.stringify({ version: 1, cards }, null, 2);
export function restore(text: string) {
  const data = JSON.parse(text);
  if (data?.version !== 1)
    throw Error("Expected a version 1 VocaBloom backup.");
  return readCards(data.cards);
}
export function csv(cards: Card[]) {
  const fields = Object.keys(newCard()) as (keyof Card)[];
  function escape(value: unknown) {
    const s = String(Array.isArray(value) ? value.join(", ") : (value ?? ""));
    return (
      '"' +
      (/^[\s]*[=+@-]|^[\t\r\n]/.test(s) ? "'" : "") +
      s.replaceAll('"', '""') +
      '"'
    );
  }
  return [
    fields.join(","),
    ...cards.map((c) => fields.map((k) => escape(c[k])).join(",")),
  ].join("\r\n");
}
