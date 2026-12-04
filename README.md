# VocaBloom

Keep a personal glossary of technical terms and practice explaining them from memory. VocaBloom runs entirely in Chrome.

## Install in Chrome

[Download VocaBloom-Chrome.zip](https://github.com/cosmiccoder200x-sys/vocabloom/raw/refs/heads/main/downloads/VocaBloom-Chrome.zip), extract it, then open `chrome://extensions`. Enable **Developer mode**, choose **Load unpacked**, and select the extracted folder containing `manifest.json`. The GitHub source download requires the build steps below.

## Install from source

Use Node.js 24 LTS, npm and desktop Chrome 116 or later. From the repository root run:

```sh
npm ci
npm test
npm run build
```

Open `chrome://extensions`, enable **Developer mode**, choose **Load unpacked**, and select the generated **dist** directory. Pin VocaBloom for quick access. After changing source, rebuild and click **Reload** on the extension.

## Use it

1. Highlight a term on a webpage and right-click **Save selection to VocaBloom**. The side panel opens an editable draft with the selected text, URL, capture time and title when available. Enter your definition and save. The popup also accepts a typed term.
2. Open **Library** to search words, definitions, examples, explanations and tags. Combine domain, difficulty, due and favorite filters. Open **Edit** for the full record, including editable source and schedule metadata. Deletion asks for confirmation.
3. Open **Review**, recall the term, then choose **Show answer**. Again retries in ten minutes. Good moves one box and Easy moves two, capped at five. Destination intervals are 1, 3, 7, 14 and 30 days. New cards start due immediately.
4. **Settings** offers dark/light themes, optional automatic deletion of cards 30 days after creation, an optional labeled sample, CSV export and a versioned JSON backup. Automatic cleanup is off by default. When enabled, cleanup runs on extension startup and daily. Import validates the entire backup before asking to replace all cards. Use JSON for restoration. CSV is for reading in a spreadsheet.

## Permissions and privacy

| Permission | Purpose |
| --- | --- |
| storage | Store cards and theme locally. A temporary session entry passes an explicit capture to the panel. |
| contextMenus | Offer a command only when text is selected. |
| sidePanel | Open the editor, library or review from a user gesture. |
| alarms | Run optional 30-day cleanup on a daily schedule. |

There are no host permissions, content scripts, accounts, analytics or server calls. Page titles may be unavailable under the minimal permissions. Selected text is displayed as plain text. Source URLs may contain private information and are included in exported files. Removing the extension also removes local data. Export JSON first if you want to keep it.

See [implementation and architecture](docs/IMPLEMENTATION_PLAN.md).
