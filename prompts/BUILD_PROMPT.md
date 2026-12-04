# Build prompt — VocaBloom Chrome extension

Paste this prompt into your coding agent while it is working in the vocabloom repository.

---

Act as a senior Chrome extension engineer, TypeScript developer, product designer, and privacy-minded reviewer. Build the VocaBloom Chrome extension in this repository as a complete, working MVP.

## Product

VocaBloom helps a CS-oriented engineering student build useful technical vocabulary while reading documentation, studying IITM Data Science and KTU topics, coding, and preparing to explain technical decisions in interviews, team discussions, and hackathons.

The core loop is:

1. Select a technical term on a webpage.
2. Choose **Save selection to VocaBloom** from Chrome’s context menu.
3. Add or edit its meaning, example, domain, and difficulty.
4. Practice recalling it later with a short spaced-repetition review.

This is a vocabulary-learning extension, not a focus tracker or generic chatbot.

## First steps

- Inspect the whole repository and read README.md and docs/IMPLEMENTATION_PLAN.md before changing files.
- Follow existing project conventions and reuse working code.
- If the repository contains only planning files, scaffold the implementation cleanly and update the README with setup and install instructions.
- Create a concise task checklist before implementation and mark it as work progresses.
- Implement the app; do not stop at mockups, placeholders, or another plan.
- If a requirement conflicts with Chrome APIs or build tooling, explain the constraint briefly, choose the smallest practical solution, and keep the main user flow working.

## Technical requirements

- Chrome Extension Manifest V3.
- TypeScript, Vite, and React for the popup and side-panel UI.
- Use maintained compatible dependency versions available at implementation time.
- Use Chrome storage.local for all vocabulary data in the MVP.
- Use the Chrome contextMenus API for explicit selection capture and the sidePanel API for library/review.
- Keep scheduling, validation, duplicate detection, and storage logic in testable domain/repository modules.
- Keep all UI usable by keyboard and at narrow popup widths.
- Provide clear loading, empty, success, and error states.

## Required features

### Capture

- Create a context menu item named **Save selection to VocaBloom** that appears for selected text.
- Capture only selected text plus available tab title/URL and timestamp from the click event.
- Open the side panel or popup in an appropriate way to complete the card.
- Do not add a content script or read entire pages.
- Detect duplicates case-insensitively after trimming whitespace and offer to open the existing entry.

### Vocabulary cards

Store a stable ID, term, definition, example, personal explanation, domain tags, difficulty (Foundation / Intermediate / Advanced), source URL/title, captured date, favorite state, review box, last-reviewed date, due date, and timestamps.

Allow manual add/edit. Keep every field editable. Definitions and examples must remain user-controlled; do not invent meanings.

### Review

- Show due cards one at a time.
- Hide definition/example until Show answer is clicked.
- After reveal, offer Again, Good, and Easy.
- Implement a pure scheduling function with this exact simple Leitner behavior:
  - Boxes 1–5 have intervals of 1, 3, 7, 14, and 30 days.
  - Again returns the card to box 1 and schedules a retry in 10 minutes.
  - Good advances one box, capped at box 5.
  - Easy advances two boxes, capped at box 5.
- Persist review updates before moving to the next card.
- Handle a zero-due state with a useful path to browse or add words.

### Library and portability

- Search terms, definitions, examples, personal explanations, and tags.
- Filter by domain, difficulty, due status, and favorites.
- Support edit, favorite, and delete with confirmation or undo.
- Export/import a versioned JSON backup that preserves IDs and review state.
- Export a readable CSV.
- Validate imports and report malformed files clearly.

### UI

- Create a polished, restrained dark interface with strong contrast and clear typography.
- Popup: quick capture, add-term shortcut, due count, and link/open action for the library.
- Side panel: dashboard summary, review, search/filter library, card details, and settings for theme/export/import.
- Avoid fake statistics, nonfunctional buttons, decorative clutter, and guilt-inducing streaks.
- Use real user data for all counts and progress indicators.
- Use accessible labels, focus states, keyboard interactions, and responsive layouts.

## Privacy and security constraints

- Request the fewest Chrome permissions possible: storage, contextMenus, and sidePanel, plus only a permission proven necessary by the selected implementation.
- Do not request <all_urls> or broad host permissions.
- Do not scan tabs, browsing history, page content, or clipboard.
- Do not upload words, page URLs, or user data to a server.
- Do not add analytics, telemetry, remote scripts, or AI API calls.
- Never put API keys or secrets in extension code.
- Treat selected webpage text as untrusted user content; render it as text, never as HTML.

## Deliverables

- Working source code and production build configuration.
- README.md with prerequisites, install/build commands, unpacked Chrome installation steps, feature list, permission explanation, and privacy behavior.
- docs/IMPLEMENTATION_PLAN.md updated to reflect actual implementation and any justified deviations.
- A short architecture note and a sample-data option that is clearly labeled as sample.
- Basic unit coverage for schedule calculation, data validation, duplicate detection, and import/export if the project’s tooling supports it.
- Do not claim tests passed unless you ran them and observed a passing result.

## Completion checklist

Before finishing:

1. Build the extension and resolve build errors.
2. Load the unpacked output in Chrome if browser testing is available; otherwise report that this step was not run.
3. Verify capture, manual add/edit, persistence after reload, search/filter, favorite/delete, review ratings, and backup round-trip.
4. Check that the manifest contains no unnecessary permissions and that the extension has no outbound network requests.
5. Update documentation to match the real code.
6. Summarize the implemented features, commands run, checks and their results, known limitations, and the next sensible step.

Do not publish the extension to the Chrome Web Store or make external deployments.
