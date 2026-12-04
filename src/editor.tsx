import { useState } from "react";
import { duplicate, levels, validate, type Card } from "./domain";
import { mutate } from "./repo";
export function Editor({
  initial,
  original,
  list,
  done,
  edit,
}: {
  initial: Card;
  original?: Card;
  list: Card[];
  done: () => void;
  edit: (c: Card) => void;
}) {
  const [c, set] = useState(initial),
    [tags, setTags] = useState(c.tags.join(", ")),
    [error, fail] = useState(""),
    [busy, lock] = useState(false);
  function field<K extends keyof Card>(key: K, value: Card[K]) {
    set((prev) => ({ ...prev, [key]: value }));
  }
  const existing = duplicate(list, c.term, original?.id);
  async function save() {
    lock(true);
    try {
      const card = {
        ...c,
        term: c.term.trim(),
        tags: [
          ...new Set(
            tags
              .split(",")
              .map((t) => t.trim())
              .filter(Boolean),
          ),
        ],
        updatedAt:
          c.updatedAt === initial.updatedAt
            ? new Date().toISOString()
            : c.updatedAt,
      };
      validate(card);
      await mutate((all) => {
        if (
          original &&
          JSON.stringify(original) !==
            JSON.stringify(all.find((v) => v.id === original.id))
        )
          throw Error("This card changed. Reopen it before saving.");
        return [...all.filter((v) => v.id !== original?.id), card];
      });
      done();
    } catch (e) {
      fail(String(e));
    } finally {
      lock(false);
    }
  }
  function input(
    key:
      | "id"
      | "term"
      | "sourceTitle"
      | "sourceUrl"
      | "capturedAt"
      | "dueAt"
      | "createdAt"
      | "updatedAt",
    label: string,
  ) {
    return (
      <label>
        {label}
        <input
          required={!["sourceUrl", "sourceTitle"].includes(key)}
          autoFocus={key === "term"}
          value={c[key]}
          onChange={(e) => field(key, e.target.value)}
        />
      </label>
    );
  }
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        void save();
      }}
    >
      <h1>{original ? "Edit card" : "Add a term"}</h1>
      {input("term", "Term")}
      {existing && (
        <aside>
          Already in your library.{" "}
          <button type="button" onClick={() => edit(existing)}>
            Open existing card
          </button>
        </aside>
      )}
      {(
        [
          ["definition", "Definition"],
          ["example", "Example"],
          ["personalExplanation", "In my own words"],
        ] as const
      ).map(([key, label]) => (
        <label key={key}>
          {label}
          <textarea
            value={c[key]}
            onChange={(e) => field(key, e.target.value)}
          />
        </label>
      ))}
      <label>
        Domain tags (comma-separated)
        <input value={tags} onChange={(e) => setTags(e.target.value)} />
      </label>
      <label>
        Difficulty
        <select
          value={c.difficulty}
          onChange={(e) =>
            field("difficulty", e.target.value as Card["difficulty"])
          }
        >
          {levels.map((l) => (
            <option key={l}>{l}</option>
          ))}
        </select>
      </label>
      <label className="check">
        <input
          type="checkbox"
          checked={c.favorite}
          onChange={(e) => field("favorite", e.target.checked)}
        />
        Favorite
      </label>
      <details>
        <summary>Source and review details</summary>
        {input("sourceTitle", "Source title")}
        {input("sourceUrl", "Source URL")}
        <p>Dates use UTC, for example 2026-12-04T10:00:00.000Z.</p>
        {input("capturedAt", "Captured at")}
        {input("dueAt", "Due at")}
        <label>
          Last reviewed
          <input
            value={c.lastReviewed ?? ""}
            onChange={(e) => field("lastReviewed", e.target.value || null)}
          />
        </label>
        <label>
          Review box
          <input
            type="number"
            min="1"
            max="5"
            value={c.box}
            onChange={(e) => field("box", Number(e.target.value))}
          />
        </label>
        {input("createdAt", "Created at")}
        {input("updatedAt", "Updated at")}
        {input("id", "Card ID")}
      </details>
      <p role="alert">{error}</p>
      <button className="primary" disabled={busy || !!existing}>
        Save card
      </button>
    </form>
  );
}
