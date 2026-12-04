import { readCards, type Card } from "./domain.ts";
export async function cards(): Promise<Card[]> {
  const data = await chrome.storage.local.get("cards");
  return readCards(data.cards === undefined ? [] : data.cards);
}
export function mutate(change: (list: Card[]) => Card[]) {
  return navigator.locks.request("vocabloom-library", async () => {
    const next = change(await cards());
    await chrome.storage.local.set({ cards: readCards(next) });
  });
}
export type Intent = {
  key: string;
  page: "editor" | "library" | "review";
  term?: string;
  sourceUrl?: string;
  sourceTitle?: string;
  capturedAt?: string;
};
export async function openPanel(windowId: number, intent: Omit<Intent, "key">) {
  const key = "intent-" + windowId;
  const opened = chrome.sidePanel.open({ windowId });
  await Promise.all([
    opened,
    navigator.locks.request(key, () =>
      chrome.storage.session.set({
        [key]: { ...intent, key: crypto.randomUUID() },
      }),
    ),
  ]);
}
