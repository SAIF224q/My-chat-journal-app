# Chat Diary

Chat Diary is a local-first markdown journaling desktop app built with React, TypeScript, and Electron. It stores every note as a plain `.md` file inside a user-owned vault folder, keeps media files local, and supports wiki links, tags, daily notes, and full-text search without a database.

## MVP features

- Vault manager with local filesystem storage
- Automatic daily note creation in `YYYY/YYYY-MM-DD.md`
- Markdown editor powered by CodeMirror
- Markdown preview powered by `markdown-it`
- Wiki links with open-or-create behavior for `[[NoteName]]`
- Tag indexing for `#tags`
- Drag-and-drop or paste media upload into `media/YYYY/MM/`
- Global search across filenames, note content, tags, and links

## Vault layout

The app creates and uses a markdown vault like this:

```text
Chat Diary Vault/
├── 2026/
│   └── 2026-03-11.md
├── Notes/
│   └── Interstellar.md
└── media/
    └── 2026/
        └── 03/
            └── photo.png
```

Daily notes are grouped by year. Wiki-created notes live in `Notes/` by default so they stay separate from daily entries.

## Development

### Prerequisites

- Node.js 22+

### Install

```bash
npm install
```

### Run

```bash
npm run dev
```

This starts the Vite dev server and launches the Electron desktop app together.

### Build the renderer

```bash
npm run build
```

## Notes on the desktop wrapper

The original spec preferred Tauri, but this implementation uses Electron because the current environment does not have the Rust/Cargo toolchain required for Tauri development. The app architecture still keeps the renderer isolated from filesystem access by routing file operations through a preload bridge and Electron IPC.

## Architecture summary

- `electron/main.cjs`: desktop shell and vault IPC handlers
- `electron/preload.cjs`: secure renderer bridge
- `src/vault`: renderer-side vault types and API client
- `src/editor`: CodeMirror editor integration
- `src/media`: media payload helpers
- `src/search`: search hook
- `src/components`: layout and UI sections
- `src/utils`: date and markdown helpers

## Data ownership rules

- Notes are always plain markdown files
- Media stays in the local vault
- The app does not require a database
- The app does not require cloud sync
- Users can open their vault in any markdown-capable tool
