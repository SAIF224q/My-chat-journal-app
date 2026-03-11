# Chat Diary — Markdown-Based Memory Vault

## Project Overview

Chat Diary is a **local-first journaling and memory tracking application** inspired by the philosophy of tools like Obsidian.

The goal is to create a **simple chat-like interface where users write daily thoughts, memories, and conversations with themselves**, while all data is stored as **plain Markdown (.md) files** that the user fully owns.

The system prioritizes:

* Local ownership of data
* Plain text storage
* Zero vendor lock-in
* Long-term durability of memories
* Simple organization through dates, tags, and links

The application behaves like a **chat with yourself**, but the backend storage is **a structured Markdown vault**.

---

# Core Philosophy

The system follows three main principles:

1. **Local First**
   All notes are stored locally in folders.

2. **Plain Text Forever**
   Data is stored in `.md` files so that even if the app stops existing, the files remain readable.

3. **Memory Network**
   Notes can reference each other using wiki-style links, forming a connected web of memories.

---

# Vault Structure

All data lives inside a single root folder called:

```
MyMemoryVault/
```

Example structure:

```
MyMemoryVault/
│
├── 2026/
│   ├── 2026-03-11.md
│   ├── 2026-03-10.md
│   └── ...
│
├── Projects/
│   ├── Vacation_Ideas.md
│   └── Learning_Spanish.md
│
├── People/
│   ├── Family.md
│   └── Friends.md
│
├── Memories/
│   ├── 2025_Trip.md
│   └── Kids_Growth.md
│
└── media/
    ├── 2026/
    │   ├── 03/
    │   │   ├── image_001.png
    │   │   └── video_001.mp4
```

### Explanation

**Year folders**
Contain daily markdown notes.

**Thematic folders**
Used for longer notes about projects, people, or specific memories.

**Media folder**
Stores attachments like images and videos.

Markdown files only store references to media.

---

# Daily Notes System

The app automatically creates a new note each day.

Filename format:

```
YYYY-MM-DD.md
```

Example:

```
2026-03-11.md
```

When the user opens the app, it should:

1. Check if today's note exists
2. If not, create it automatically
3. Open it in the editor

---

# Markdown File Format

Each daily note starts with **YAML frontmatter**.

Example:

```yaml
---
date: 2026-03-11
mood: happy
weather: sunny
location: home
tags: [family, photo]
---
```

Then the user writes entries below.

Example content:

```
Today I watched [[Interstellar]] again.

It reminded me of our [[2025_Trip]] when we watched it together.

#memory #movie #nostalgia
```

---

# Linking System

The app supports **wiki-style links**.

Syntax:

```
[[NoteName]]
```

Example:

```
[[2025_Trip]]
[[Interstellar]]
[[Family]]
```

Behavior:

1. Clicking the link opens the referenced note
2. If the note does not exist, the app creates it automatically

This allows memories to become interconnected.

---

# Tag System

Tags use hashtag syntax.

Example:

```
#family
#work
#achievement
#sad
#travel
#photo
#video
```

Tags allow filtering across all notes.

---

# Media Handling

Users should be able to:

* Paste images
* Drag and drop images
* Upload videos

When media is added:

1. File is saved inside

```
media/YYYY/MM/
```

Example:

```
media/2026/03/image_001.png
```

2. Markdown automatically inserts reference:

```
![image](media/2026/03/image_001.png)
```

Important rules:

* Never overwrite existing files
* Generate unique filenames
* Preserve original media

---

# Core Features (MVP)

The first version should include:

### Markdown Editor

Basic editor supporting:

* Markdown formatting
* Links
* Tags

### Daily Notes

Automatic daily note creation.

### Media Attachments

Drag and drop images.

### Tag Autocomplete

Suggest tags while typing.

### Global Search

Search across all `.md` files.

---

# Advanced Features (Future)

These features can be added later.

## Graph View

A visual network of linked notes.

Similar to Obsidian's graph visualization.

---

## Calendar View

Calendar showing which days have entries.

Clicking a day opens its note.

---

## Timeline View

Scan notes for dates and display events chronologically.

---

## Media Gallery

Scan markdown files for image links and display them in a gallery.

---

## Export System

Export the entire vault as a ZIP file.

Export must preserve:

* Folder structure
* Markdown files
* Media files

---

# Technology Suggestions

Possible tech stack:

### Desktop

Electron or Tauri

### Editor

Markdown editor component.

Examples:

* CodeMirror
* TipTap
* Monaco

### Backend Logic

Local file system operations.

### Language Options

Possible choices:

* JavaScript / TypeScript
* Python
* Rust (if using Tauri)

---

# Example Entry Template

Example template for a new daily note:

```
# {{date}}

Today I feel:

Mood:

---

## Notes

Write your thoughts here.

---

## Tags

#memory
```

---

# Sync Options

The system itself does not require built-in sync.

Users can sync their vault using:

* Google Drive
* Dropbox
* iCloud
* Git
* USB backups

---

# Core Promise of the App

Even if the application disappears, the user's memories remain safe because they exist as:

* Plain text files
* Organized folders
* Standard Markdown
* Simple media references

The user owns their data forever.

---

# Summary

Chat Diary is a **minimal, local-first journaling system built on Markdown files**.

It combines:

* Chat-like journaling
* Obsidian-style linking
* Tag-based organization
* Local media storage

The result is a **personal memory vault that will remain readable for decades**.
