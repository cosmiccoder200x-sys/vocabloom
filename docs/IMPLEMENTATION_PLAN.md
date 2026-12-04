# Implementation and architecture

The toolbar popup offers typed capture and shortcuts. The service worker registers a selection-only menu and opens the side panel in the click handler, while a per-window session entry delivers the draft. No selection inspection or surrounding-text lookup runs on the page. Navigation within the side panel is local React state. Save a draft before navigating away or starting another capture.

| Module | Responsibility |
| --- | --- |
| src/worker.ts | Register the Chrome menu and forward explicit capture events. |
| src/repo.ts | Read and validate local records, serialize read-modify-write operations with Web Locks, open the side panel and deliver intents. |
| src/domain.ts | Card schema, duplicate checking, strict UTC timestamps, pure schedule, backup validation and spreadsheet escaping. |
| src/shared.tsx | Subscribe to local storage updates and calculate current due cards. |
| src/popup.tsx | Quick capture, due count and panel shortcuts. |
| src/panel.tsx and src/editor.tsx | Dashboard, filtered library, review reveal/rating, editor and portability settings. |

## Implementation decisions

- Vite builds two root HTML entries and an ES-module service worker. All assets ship inside the unpacked directory.
- Chrome 116 is the minimum for opening a panel from a user gesture. Capture uses only metadata present in the click event. Transient handoff data uses session storage. Saved vocabulary uses local storage exclusively.
- One version-1 JSON backup preserves all IDs and dates. Restore validates before replacing the collection. Duplicate IDs and normalized terms are rejected. Read or quota errors are surfaced.
- Cards start in box 1 due immediately. Reviews use elapsed UTC milliseconds. Reviewed today counts distinct cards whose last review falls on the local calendar day.
- Stable IDs are generated automatically. An explicit metadata edit can change an ID subject to uniqueness checks. Editing a stale card requires reopening the current record.
- Sample data is opt-in. Definitions on normal captures start blank. Chrome Web Store publication is outside this build.

- Optional 30-day cleanup defaults off. When enabled, a Chrome alarm checks cards daily and on extension startup, using creation timestamps. Disabling the setting clears the alarm.
