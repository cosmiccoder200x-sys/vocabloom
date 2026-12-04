import { openPanel } from "./repo.ts";
const expiryAlarm = "vocabloom-expire-old-cards";
const expiryDays = 30;
async function cleanExpiredCards() {
  const settings = await chrome.storage.local.get([
    "autoDeleteAfter30Days",
    "cards",
  ]);
  if (settings.autoDeleteAfter30Days !== true || !Array.isArray(settings.cards))
    return;
  const cutoff = Date.now() - expiryDays * 24 * 60 * 60 * 1000;
  const cards = settings.cards.filter(
    (card) =>
      typeof card?.createdAt !== "string" ||
      !Number.isFinite(Date.parse(card.createdAt)) ||
      Date.parse(card.createdAt) > cutoff,
  );
  if (cards.length !== settings.cards.length)
    await chrome.storage.local.set({ cards });
}
async function syncExpiryAlarm() {
  const { autoDeleteAfter30Days } = await chrome.storage.local.get(
    "autoDeleteAfter30Days",
  );
  await chrome.alarms.clear(expiryAlarm);
  if (autoDeleteAfter30Days === true) {
    await cleanExpiredCards();
    chrome.alarms.create(expiryAlarm, { periodInMinutes: 24 * 60 });
  }
}
void syncExpiryAlarm().catch(console.error);
chrome.runtime.onStartup.addListener(
  () => void syncExpiryAlarm().catch(console.error),
);
chrome.alarms.onAlarm.addListener((alarm) => {
  if (alarm.name === expiryAlarm) void cleanExpiredCards().catch(console.error);
});
chrome.storage.onChanged.addListener((changes, area) => {
  if (area === "local" && changes.autoDeleteAfter30Days) {
    void syncExpiryAlarm().catch(console.error);
  }
});
chrome.runtime.onInstalled.addListener(() => {
  void syncExpiryAlarm().catch(console.error);
  chrome.contextMenus.removeAll(() =>
    chrome.contextMenus.create({
      id: "save",
      title: "Save selection to VocaBloom",
      contexts: ["selection"],
    }),
  );
});
chrome.contextMenus.onClicked.addListener((info, tab) => {
  if (
    info.menuItemId !== "save" ||
    !info.selectionText?.trim() ||
    tab?.windowId === undefined
  )
    return;
  void openPanel(tab.windowId, {
    page: "editor",
    term: info.selectionText.trim(),
    sourceUrl: info.pageUrl ?? tab.url ?? "",
    sourceTitle: tab.title ?? "",
    capturedAt: new Date().toISOString(),
  }).catch(console.error);
});
