# Chat Diary — System Architecture

## Overview

Chat Diary is a **local-first markdown journaling application** designed to store personal memories as structured `.md` files.

The system is intentionally simple:

* Local filesystem storage
* Markdown editor interface
* Automatic daily note creation
* Media attachment management
* Tag and link system

The application acts as a **visual interface for managing a markdown vault**.

---

# High Level Architecture

System layers:

```
UI Layer
↓
Editor Engine
↓
Vault Manager
↓
Filesystem
```

### UI Layer

Handles:

* Editor interface
* Navigation
* Calendar view
* Search
* Media preview

### Editor Engine

Responsible for:

* Markdown editing
* Link detection
* Tag autocomplete
* Rendering markdown preview

Possible libraries:

* CodeMirror
* TipTap
* Monaco Editor

---

# Vault Manager

The **Vault Manager** is the core logic layer.

Responsibilities:

1. Create daily notes
2. Load markdown files
3. Manage links between notes
4. Manage tags
5. Handle media storage
6. Provide search functionality

Main functions:

```
createDailyNote()
openNote(noteName)
saveNote(content)
searchNotes(query)
extractTags()
extractLinks()
```

---

# Filesystem Layer

All user data lives in a vault folder.

Example structure:

```
MyMemoryVault/
│
├── 2026/
│   ├── 2026-03-11.md
│   └── 2026-03-10.md
│
├── Projects/
├── People/
├── Memories/
│
└── media/
```

The system **never stores data in databases**.

Everything is:

* Markdown files
* Media files

---

# Daily Note Engine

When the application launches:

```
Check today's date
↓
Check if YYYY-MM-DD.md exists
↓
If not → create new note
↓
Open note in editor
```

Example filename:

```
2026-03-11.md
```

---

# Link Engine

The application supports **wiki-style links**.

Syntax:

```
[[NoteName]]
```

Behavior:

If note exists:
→ open it

If note does not exist:
→ create note
→ open it

---

# Tag Engine

Tags follow hashtag format.

Example:

```
#family
#travel
#work
```

Tags should be indexed during note parsing.

Tag index structure:

```
tagIndex = {
  "family": [note1, note5, note9],
  "travel": [note2, note8]
}
```

---

# Media Manager

Media files are stored outside markdown files.

Storage structure:

```
media/YYYY/MM/
```

Example:

```
media/2026/03/photo_001.png
```

When a user pastes or uploads media:

Process:

```
User adds image
↓
Save file to media folder
↓
Generate unique filename
↓
Insert markdown reference
```

Example inserted markdown:

```
![image](media/2026/03/photo_001.png)
```

---

# Search Engine

Search should scan all `.md` files in the vault.

Search targets:

* text
* tags
* links

Possible implementation:

Simple approach:

```
read all md files
index content
search using string match
```

Future improvement:

Use lightweight indexing.

---

# Future Architecture Components

These features are not part of MVP but should be considered.

### Graph Engine

Build graph of links between notes.

Example structure:

```
Node: Note
Edge: Link
```

Used for visual graph.

---

### Calendar Engine

Calendar UI mapping dates → notes.

Data source:

Filename date.

---

### Timeline Engine

Scan notes for:

```
date fields
events
```

Render chronological timeline.

---

# Technology Options

### Desktop

Option 1:
Electron + React

Option 2:
Tauri + React

---

### Language

Recommended:

TypeScript

Alternative:

Python (with GUI framework)

---

### Markdown Rendering

Possible libraries:

```
markdown-it
remark
marked
```

---

# Data Safety Rules

The application must guarantee:

1. Never delete user files automatically
2. Never overwrite media
3. Always preserve folder structure
4. Always use plain markdown

---

# Design Principles

The system should prioritize:

* simplicity
* local data ownership
* long-term readability
* minimal dependencies
* fast performance

This is a **personal memory vault**, not a complex productivity system.
