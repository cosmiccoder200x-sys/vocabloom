import { openPanel } from "./repo.ts";
chrome.runtime.onInstalled.addListener(() => {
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
