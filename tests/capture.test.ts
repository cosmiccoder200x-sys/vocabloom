import assert from "node:assert/strict";
import test from "node:test";
// Exercise the Chrome event adapter without reading a page or launching Chrome.
test("selection menu forwards only explicit capture metadata", async () => {
  let installed: () => void,
    clicked: (info: object, tab: object) => void,
    menu: any,
    call: any;
  const chrome = {
    runtime: {
      onInstalled: { addListener: (cb: typeof installed) => (installed = cb) },
      onStartup: { addListener: () => {} },
    },
    contextMenus: {
      removeAll: (cb: () => void) => cb(),
      create: (spec: object) => (menu = spec),
      onClicked: { addListener: (cb: typeof clicked) => (clicked = cb) },
    },
  };
  Object.assign(globalThis, {
    chrome: {
      ...chrome,
      sidePanel: {
        open: ({ windowId }: { windowId: number }) => {
          call = [windowId];
        },
      },
      storage: {
        local: { get: async () => ({ autoDeleteAfter30Days: false }) },
        session: {
          set: (data: Record<string, unknown>) =>
            call.push(Object.values(data)[0]),
        },
        onChanged: { addListener: () => {} },
      },
      alarms: {
        clear: async () => true,
        create: () => {},
        onAlarm: { addListener: () => {} },
      },
    },
  });
  await import("../src/worker.ts");
  installed!();
  assert.equal(menu.title, "Save selection to VocaBloom");
  assert.deepEqual(Array.from(menu.contexts), ["selection"]);
  clicked!({ menuItemId: "other", selectionText: "Heap" }, { windowId: 1 });
  assert.equal(call, undefined);
  clicked!(
    {
      menuItemId: "save",
      selectionText: " <heap> ",
      pageUrl: "https://example.test/",
      irrelevant: "ignore",
    },
    { windowId: 2, title: "Notes" },
  );
  await navigator.locks.request("intent-2", () => {});
  assert.equal(call[0], 2);
  assert.equal(call[1].term, "<heap>");
  assert.equal(call[1].sourceTitle, "Notes");
  assert.equal(call[1].sourceUrl, "https://example.test/");
  assert.ok(Date.parse(call[1].capturedAt));
  assert.equal(call[1].irrelevant, undefined);
});
