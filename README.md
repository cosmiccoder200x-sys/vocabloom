# VocaBloom

A local-first Chrome extension for collecting technical vocabulary and practicing recall with spaced repetition. Save terms while reading, add your own definitions and examples, then review them when they are due.

![VocaBloom review screen](screenshots/review.png)

*Review screen shown with illustrative sample vocabulary.*

[Download the latest ready-to-load extension](https://github.com/cosmiccoder200x-sys/vocabloom/raw/refs/heads/main/downloads/VocaBloom-Chrome.zip) · [Report a bug](https://github.com/cosmiccoder200x-sys/vocabloom/issues)

## Features

- Save selected text from a webpage using the right-click menu. VocaBloom captures the selected text, available tab title and URL, and capture time.
- Add and edit cards with definitions, examples, personal explanations, tags, difficulty, favorites, source details, and review state.
- Practice due cards one at a time. The answer stays hidden until you reveal it. Rating buttons preview the exact next interval.
- Search across terms and notes, and filter by domain, difficulty, due status, and favorites.
- Export a readable CSV or a versioned JSON backup. Import validates the backup before replacing the current library.
- Optionally enable automatic deletion of cards 30 days after creation. This is off by default and can permanently remove cards. Cleanup runs at extension startup and daily while Chrome is available.
- Use dark or light appearance. Sample data is optional and clearly labeled.

## Install in Chrome

1. Download and extract [VocaBloom-Chrome.zip](https://github.com/cosmiccoder200x-sys/vocabloom/raw/refs/heads/main/downloads/VocaBloom-Chrome.zip).
2. Open `chrome://extensions` and enable **Developer mode**.
3. Select **Load unpacked** and choose the extracted folder containing `manifest.json`.
4. Pin VocaBloom from Chrome’s extensions menu to open the popup easily.

## Build from source

Requirements are Node.js 24, npm, and desktop Chrome 116 or later.

```sh
npm ci
npm test
npm run build
```

In `chrome://extensions`, choose **Load unpacked** and select `dist/`. After source changes, rebuild and click **Reload** for VocaBloom.

## Spaced repetition

New cards are due immediately. Before revealing the answer, try to explain the term in your own words, aloud if helpful. Rate what you recalled. The interval shown under each rating is the next scheduled review.

| Rating | Scheduling behavior                      |
| ------ | ---------------------------------------- |
| Again  | Return to box 1 and retry in 10 minutes. |
| Good   | Advance one box, up to box 5.            |
| Easy   | Advance two boxes, up to box 5.          |

Boxes 1–5 use intervals of 1, 3, 7, 14, and 30 days. After the answer is revealed, the rating controls show the interval based on the card’s current box.

## Data and privacy

Vocabulary and settings are stored in Chrome local storage. The extension does not have host permissions or content scripts and does not send data to a server. It does not scan pages, browsing history, or clipboard. Capturing happens only after selecting text and invoking the context menu. Selected text is shown as text.

| Permission     | Why it is used                                                    |
| -------------- | ----------------------------------------------------------------- |
| `storage`      | Save vocabulary, settings, and temporary capture handoff locally. |
| `contextMenus` | Show the selection capture action.                                |
| `sidePanel`    | Open the editor, library, and review panel.                       |
| `alarms`       | Run the optional daily cleanup for cards older than 30 days.      |

Source URLs can include private information and are included in exports. Turning on automatic cleanup permanently deletes expired cards. Keep a JSON backup if you want to preserve them. Removing the extension may remove locally stored data.

## Contributing

Bug reports and focused pull requests are welcome. Include Chrome and operating system versions, steps to reproduce, and expected behavior. Do not include private vocabulary exports or browsing URLs in public issues.

Before opening a pull request, run `npm test` and `npm run build`.

## License

VocaBloom is released under the MIT License. See [LICENSE](LICENSE) for details.
