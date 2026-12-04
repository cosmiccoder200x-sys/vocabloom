# VocaBloom implementation plan

## Product goal

Build a Chrome extension that helps Rang grow practical technical vocabulary while reading documentation, studying IITM Data Science and KTU coursework, coding, and preparing to explain project decisions to engineers, interviewers, founders, and hackathon judges.

The product should make it effortless to capture a term in context, then practice recalling and explaining it later. It is a vocabulary tool, not a focus tracker or a generic AI chatbot.

## Target user and main job

**Target user:** a CS-oriented engineering student who reads technical material and wants stronger command of software, data science, engineering, and professional communication vocabulary.

**Main job:** “When I meet a useful term, save it with enough context to understand it later, then practice explaining it in my own words.”

## MVP scope

### 1. Capture a term from a webpage

- Add a Chrome context-menu action: **Save selection to VocaBloom**.
- Save the selected phrase, source page title and URL, date captured, and a short optional context excerpt if the platform provides one safely.
- Do not inject scripts into every website or collect page text in the background.
- When the term already exists, offer to open/edit the existing card instead of creating a duplicate.

### 2. Add and edit vocabulary cards

Each card supports:

- Term
- Plain-language definition
- Example sentence
- Optional “explain it in my words” note
- Domain tags (for example: Python, DSA, AI/ML, databases, electronics, business)
- Difficulty level: Foundation, Intermediate, Advanced
- Source URL/title and captured date
- Review box, due date, and last-reviewed date

Allow manual creation for terms that were not selected on a page. Definitions remain editable and user-controlled; do not fabricate technical meanings.

### 3. Practice with spaced repetition

- Create a review screen that shows one term at a time.
- First ask the user to recall the meaning. Reveal the definition and example only after the user chooses **Show answer**.
- Offer **Again**, **Good**, and **Easy**.
- Use a transparent Leitner schedule with boxes 1–5 and intervals of 1, 3, 7, 14, and 30 days. **Again** returns the card to box 1 with a short retry delay. **Good** advances one box. **Easy** advances two boxes, capped at box 5.
- Show due count, reviewed today, and a simple streak only if it can be calculated from real local data.
- Make the schedule logic a pure function so it can be verified independently.

### 4. Browse and maintain the library

- Provide search across terms, definitions, examples, notes, and tags.
- Filter by domain, difficulty, due status, and favorites.
- Allow editing, deleting with a clear undo/confirmation path, and favoriting.
- Include JSON backup/restore and CSV export so users can keep a portable copy.
- Validate imported files and show helpful errors instead of silently discarding data.

## UX direction

- Premium but restrained dark interface, with a clear light theme option if straightforward.
- Compact popup for quick capture and today’s due count.
- Chrome side panel for the review flow and full vocabulary library.
- Mobile-friendly sizing where Chrome’s extension surface allows it, plus keyboard access and visible focus states.
- Keep the main action obvious: save a term or start a review.
- Use helpful empty states with a sample card and clear first action.
- Avoid streak pressure, noisy badges, and decorative charts that do not help the user learn.

## Technical plan

### Stack

- Chrome Manifest V3
- TypeScript
- Vite for development/build output
- React for popup and side-panel UI
- chrome.storage.local as the initial data store
- Chrome contextMenus API for explicit selection capture
- Chrome sidePanel API for the persistent library/review surface

Use maintained, compatible package versions at implementation time. Keep business logic and storage access out of UI components.

### Proposed structure

    src/
      background/
        service-worker.ts
      popup/
        index.html
        main.tsx
      sidepanel/
        index.html
        main.tsx
      components/
      domain/
        vocabulary.ts
        review-schedule.ts
        validation.ts
      storage/
        vocabulary-repository.ts
      styles/
        tokens.css
        global.css
    public/
      manifest.json
      icons/

Adjust this structure if the build tool needs a different layout, but keep the domain, storage, background, popup, and side-panel responsibilities separate.

### Permissions and privacy

Request only what the MVP needs: storage, contextMenus, and sidePanel (plus any permissions that the selected Chrome API strictly requires). Avoid <all_urls>, broad host permissions, analytics, remote scripts, and remote AI calls.

The service worker should receive only the selected text and tab metadata supplied by the context-menu event. Do not add content scripts that scan pages. Do not store credentials or secrets in the extension.

### Data model and reliability

- Give each card a stable ID and ISO timestamps.
- Centralize schema validation, duplicate detection, migration, and storage operations.
- Handle missing/corrupt storage safely and explain recovery options.
- Debounce search only; never debounce durable saves in a way that can lose edits.
- Export/import should preserve IDs, tags, schedule fields, and dates.
- Keep scheduling math timezone-safe by storing due dates as ISO dates/timestamps and comparing consistently.

## Build milestones

1. **Foundation:** scaffold Vite + React + TypeScript MV3 app; create popup and side panel; verify unpacked load.
2. **Capture and storage:** context-menu capture, data model, local repository, manual add/edit.
3. **Review loop:** reveal-answer interaction, Again/Good/Easy scheduling, due counts.
4. **Library:** search, tags, filters, favorites, edit/delete, empty states.
5. **Portability and polish:** JSON import/export, CSV export, responsive layout, accessible keyboard states, error handling.
6. **Release readiness:** README setup steps, icons, permissions audit, verify the main user flows, and prepare a Chrome Web Store checklist without publishing automatically.

## Acceptance criteria

- Selecting a word/phrase and using the context menu creates a card with the correct term and source URL.
- The user can add, edit, search, favorite, and delete cards.
- Reloading Chrome preserves all saved cards.
- Review does not reveal an answer before the user asks; each rating updates the due date according to the documented schedule.
- Due count and reviewed-today count match stored data.
- JSON export/import round-trips the library; malformed imports are rejected with a readable message.
- The extension works without a network connection after installation.
- No page content is collected unless the user explicitly selects a term; no vocabulary data leaves the device.
- Keyboard users can operate capture forms, search, review, and dialogs.
- README explains how to install the unpacked extension.

## Out of scope for the MVP

- Login, cloud sync, social features, payments, or admin dashboard
- AI-generated definitions or examples
- Automatic scanning of pages, PDFs, or code
- Browser-history analysis
- Publishing to the Chrome Web Store

These can be reconsidered after the local-first capture and review loop works well.
