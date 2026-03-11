# Chat Diary — Development Roadmap

This file contains a **step-by-step build plan for the MVP**.

AI coding tools like Codex or Cursor can follow these tasks sequentially.

---

# Phase 1 — Project Setup

Create project structure.

Example:

```
chat-diary/
│
├── src/
├── components/
├── vault/
├── utils/
│
├── PROJECT_SPEC.md
├── ARCHITECTURE.md
├── TASKS.md
```

Install dependencies.

Example stack:

```
React
TypeScript
Markdown editor
File system access
```

---

# Phase 2 — Vault System

Implement vault manager.

Functions to implement:

```
createVault()
openVault(path)
readNote(file)
saveNote(file)
listNotes()
```

Vault must operate entirely on local files.

---

# Phase 3 — Daily Notes

Implement daily note creation.

Steps:

```
getCurrentDate()
generateFilename()
checkIfFileExists()
createIfMissing()
openNote()
```

Filename format:

```
YYYY-MM-DD.md
```

---

# Phase 4 — Markdown Editor

Integrate markdown editor.

Required features:

* typing markdown
* preview rendering
* saving notes
* basic formatting

Possible libraries:

```
CodeMirror
TipTap
```

---

# Phase 5 — Linking System

Implement wiki links.

Syntax:

```
[[NoteName]]
```

Steps:

1. detect links
2. make them clickable
3. open or create note

---

# Phase 6 — Tag System

Detect tags in notes.

Syntax:

```
#tag
```

Steps:

1. parse note
2. extract tags
3. build tag index
4. allow filtering

---

# Phase 7 — Media Upload

Implement drag-and-drop media.

Steps:

```
detect dropped file
save to media folder
generate unique name
insert markdown reference
```

Example inserted markdown:

```
![image](media/2026/03/photo.png)
```

---

# Phase 8 — Search

Implement global search.

Search across:

```
note content
tags
links
```

Display results as list of notes.

---

# Phase 9 — UI Layout

Basic UI layout:

Left sidebar:

```
Daily Notes
Projects
People
Memories
Tags
```

Center:

```
Markdown editor
```

Right sidebar (optional):

```
Preview
Backlinks
```

---

# Phase 10 — Testing

Test:

* daily note creation
* link navigation
* tag extraction
* media saving
* search accuracy

Ensure:

* no file corruption
* media not overwritten

---

# Phase 11 — Packaging

Build desktop application.

Possible options:

```
Electron
Tauri
```

Final output:

```
Chat Diary Desktop App
```

---

# MVP Feature Checklist

Minimum features for version 1:

* Markdown editor
* Daily notes
* Media attachments
* Tags
* Search
* Link system
* Local vault storage

---

# Future Enhancements

These features should be added later:

Graph View

Calendar View

Timeline View

Media Gallery

Mobile App

Cloud Sync

---

# End Goal

Create a **minimal, durable personal memory system** where users store their life as markdown files.

The user always owns their data.

No lock-in.

No proprietary formats.

Just files and memories.
