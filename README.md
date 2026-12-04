# VocaBloom

A privacy-first Chrome extension for collecting and practicing technical vocabulary.

VocaBloom is designed for a CS student who reads documentation, studies data science, builds software, and wants to explain technical ideas clearly in interviews and team discussions.

## What it will do

- Save a selected term from a webpage with its source URL and optional surrounding context.
- Let you add or edit a definition, example, domain, and difficulty level.
- Review saved terms with short recall cards and a simple spaced-repetition schedule.
- Search, filter, export, and import your personal vocabulary library.
- Keep your library in Chrome local storage by default; no account or remote service is required.

## Project status

Planning and build prompt are ready. The extension implementation has not started yet.

- [Implementation plan](docs/IMPLEMENTATION_PLAN.md)
- [Build prompt](prompts/BUILD_PROMPT.md)

## Planned stack

Chrome Extension Manifest V3, TypeScript, Vite, React, and Chrome extension storage APIs. The MVP will avoid broad website access and remote AI/API dependencies.

## Local development

The setup and unpacked-extension instructions will be added with the first implementation.

## Privacy

VocaBloom should only capture a term when you explicitly select it and choose **Save to VocaBloom**. It should not read whole pages, upload browsing history, or send vocabulary data to a server in the MVP.

## License

To be selected before the first code release.
