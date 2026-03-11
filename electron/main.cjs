const { app, BrowserWindow, dialog, ipcMain } = require("electron");
const fs = require("node:fs/promises");
const path = require("node:path");

const CONFIG_FILENAME = "chat-diary-config.json";
const FRONTMATTER_BOUNDARY = "---";
const TAG_REGEX = /(^|\s)#([a-zA-Z0-9_-]+)/g;
const LINK_REGEX = /\[\[([^[\]]+)\]\]/g;
const DEFAULT_NOTE_TEMPLATE = (title) =>
  `# ${title}\n\nWrite your thoughts here.\n`;
const DAILY_NOTE_TEMPLATE = (date) =>
  `---\ndate: ${date}\ntags: []\n---\n\n# ${date}\n\nToday I feel:\n\n## Notes\n\nWrite your thoughts here.\n`;

let mainWindow = null;

function getDefaultVaultPath() {
  return path.join(app.getPath("documents"), "Chat Diary Vault");
}

function getConfigPath() {
  return path.join(app.getPath("userData"), CONFIG_FILENAME);
}

async function ensureDirectory(dirPath) {
  await fs.mkdir(dirPath, { recursive: true });
}

function formatDate(date = new Date()) {
  const year = String(date.getFullYear());
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function toDailyNotePath(vaultPath, dateString) {
  return path.join(vaultPath, dateString.slice(0, 4), `${dateString}.md`);
}

function sanitizeNoteName(input) {
  const trimmed = input.trim().replace(/\.md$/i, "");
  const safe = trimmed.replace(/[<>:"/\\|?*\u0000-\u001f]/g, " ").replace(/\s+/g, "_");
  return safe || "Untitled";
}

function toSlug(noteName) {
  return sanitizeNoteName(noteName).toLowerCase();
}

function stripFrontmatter(content) {
  if (!content.startsWith(`${FRONTMATTER_BOUNDARY}\n`)) {
    return { frontmatter: {}, body: content };
  }

  const closingBoundary = content.indexOf(`\n${FRONTMATTER_BOUNDARY}\n`, FRONTMATTER_BOUNDARY.length + 1);
  if (closingBoundary === -1) {
    return { frontmatter: {}, body: content };
  }

  const rawFrontmatter = content.slice(FRONTMATTER_BOUNDARY.length + 1, closingBoundary);
  const body = content.slice(closingBoundary + (`\n${FRONTMATTER_BOUNDARY}\n`).length);
  const frontmatter = {};

  for (const line of rawFrontmatter.split("\n")) {
    const separatorIndex = line.indexOf(":");
    if (separatorIndex === -1) {
      continue;
    }

    const key = line.slice(0, separatorIndex).trim();
    const rawValue = line.slice(separatorIndex + 1).trim();

    if (rawValue.startsWith("[") && rawValue.endsWith("]")) {
      frontmatter[key] = rawValue
        .slice(1, -1)
        .split(",")
        .map((value) => value.trim().replace(/^['"]|['"]$/g, ""))
        .filter(Boolean);
      continue;
    }

    frontmatter[key] = rawValue.replace(/^['"]|['"]$/g, "");
  }

  return { frontmatter, body };
}

function extractTags(content) {
  const tags = new Set();
  const { frontmatter, body } = stripFrontmatter(content);
  const frontmatterTags = Array.isArray(frontmatter.tags) ? frontmatter.tags : [];

  for (const tag of frontmatterTags) {
    if (typeof tag === "string" && tag.trim()) {
      tags.add(tag.trim().replace(/^#/, "").toLowerCase());
    }
  }

  for (const match of body.matchAll(TAG_REGEX)) {
    tags.add(match[2].toLowerCase());
  }

  return [...tags].sort();
}

function extractLinks(content) {
  const links = new Set();
  const { body } = stripFrontmatter(content);

  for (const match of body.matchAll(LINK_REGEX)) {
    links.add(toSlug(match[1]));
  }

  return [...links].sort();
}

function toTitleFromPath(filePath) {
  return path.basename(filePath, ".md").replace(/_/g, " ");
}

async function readFileIfExists(filePath) {
  try {
    return await fs.readFile(filePath, "utf8");
  } catch (error) {
    if (error && error.code === "ENOENT") {
      return null;
    }
    throw error;
  }
}

async function loadConfig() {
  const existing = await readFileIfExists(getConfigPath());
  if (!existing) {
    return { vaultPath: getDefaultVaultPath() };
  }

  try {
    return JSON.parse(existing);
  } catch {
    return { vaultPath: getDefaultVaultPath() };
  }
}

async function saveConfig(config) {
  await ensureDirectory(app.getPath("userData"));
  await fs.writeFile(getConfigPath(), JSON.stringify(config, null, 2), "utf8");
}

async function ensureVault(vaultPath) {
  await ensureDirectory(vaultPath);
  await ensureDirectory(path.join(vaultPath, "Notes"));
  await ensureDirectory(path.join(vaultPath, "media"));
}

async function listMarkdownFiles(rootDir) {
  const entries = await fs.readdir(rootDir, { withFileTypes: true });
  const files = [];

  for (const entry of entries) {
    const fullPath = path.join(rootDir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === "media") {
        continue;
      }
      files.push(...(await listMarkdownFiles(fullPath)));
      continue;
    }

    if (entry.isFile() && entry.name.toLowerCase().endsWith(".md")) {
      files.push(fullPath);
    }
  }

  return files;
}

async function buildNoteSummary(vaultPath, filePath) {
  const content = await fs.readFile(filePath, "utf8");
  const relativePath = path.relative(vaultPath, filePath).replaceAll("\\", "/");
  const fileName = path.basename(filePath);
  const title = toTitleFromPath(filePath);
  const slug = toSlug(title);
  const isDaily = /^\d{4}-\d{2}-\d{2}\.md$/i.test(fileName);
  const date = isDaily ? fileName.replace(/\.md$/i, "") : null;

  return {
    path: filePath,
    relativePath,
    title,
    slug,
    fileName,
    date,
    isDaily,
    tags: extractTags(content),
    links: extractLinks(content),
    preview: stripFrontmatter(content).body.trim().slice(0, 180),
    content,
  };
}

async function scanVault(vaultPath) {
  await ensureVault(vaultPath);
  const files = await listMarkdownFiles(vaultPath);
  const notes = await Promise.all(files.map((filePath) => buildNoteSummary(vaultPath, filePath)));
  const tagsMap = new Map();

  for (const note of notes) {
    for (const tag of note.tags) {
      const existing = tagsMap.get(tag);
      if (existing) {
        existing.notePaths.push(note.path);
        existing.count += 1;
      } else {
        tagsMap.set(tag, { tag, count: 1, notePaths: [note.path] });
      }
    }
  }

  return {
    notes: notes
      .map(({ content, ...note }) => note)
      .sort((a, b) => {
        if (a.isDaily && b.isDaily && a.date && b.date) {
          return b.date.localeCompare(a.date);
        }
        return a.title.localeCompare(b.title);
      }),
    tags: [...tagsMap.values()].sort((a, b) => {
      if (b.count !== a.count) {
        return b.count - a.count;
      }
      return a.tag.localeCompare(b.tag);
    }),
  };
}

async function createDailyNote(vaultPath) {
  const today = formatDate();
  const notePath = toDailyNotePath(vaultPath, today);
  await ensureDirectory(path.dirname(notePath));
  const existing = await readFileIfExists(notePath);

  if (existing === null) {
    await fs.writeFile(notePath, DAILY_NOTE_TEMPLATE(today), "utf8");
  }

  return notePath;
}

async function openNote(vaultPath, notePath) {
  const content = await fs.readFile(notePath, "utf8");
  const { notes, tags } = await scanVault(vaultPath);
  const activeSummary = notes.find((note) => note.path === notePath);

  if (!activeSummary) {
    throw new Error("Note not found in vault index.");
  }

  return {
    snapshot: { vaultPath, notes, tags },
    note: {
      ...activeSummary,
      content,
    },
  };
}

async function findNoteByTarget(vaultPath, target) {
  const slug = toSlug(target);
  const { notes } = await scanVault(vaultPath);
  return notes.find((note) => note.slug === slug || note.fileName.toLowerCase() === `${slug}.md`);
}

async function createLinkedNote(vaultPath, target) {
  const existing = await findNoteByTarget(vaultPath, target);
  if (existing) {
    return existing.path;
  }

  const safeName = sanitizeNoteName(target);
  const notePath = path.join(vaultPath, "Notes", `${safeName}.md`);
  await ensureDirectory(path.dirname(notePath));
  await fs.writeFile(notePath, DEFAULT_NOTE_TEMPLATE(target.trim() || safeName), "utf8");
  return notePath;
}

function buildSnippet(note, query) {
  const source = `${note.title}\n${stripFrontmatter(note.content).body}\n${note.tags.join(" ")}`;
  const haystack = source.toLowerCase();
  const index = haystack.indexOf(query);
  if (index === -1) {
    return note.preview || note.relativePath;
  }

  const start = Math.max(0, index - 40);
  const end = Math.min(source.length, index + 90);
  return source.slice(start, end).replace(/\s+/g, " ").trim();
}

async function searchNotes(vaultPath, rawQuery) {
  const query = rawQuery.trim().toLowerCase();
  if (!query) {
    return [];
  }

  const files = await listMarkdownFiles(vaultPath);
  const notes = await Promise.all(files.map((filePath) => buildNoteSummary(vaultPath, filePath)));
  const normalizedTagQuery = query.startsWith("#") ? query.slice(1) : query;

  return notes
    .map((note) => {
      let score = 0;

      if (note.title.toLowerCase().includes(query)) {
        score += 5;
      }

      if (note.relativePath.toLowerCase().includes(query)) {
        score += 4;
      }

      if (note.tags.some((tag) => tag.includes(normalizedTagQuery))) {
        score += 3;
      }

      if (note.content.toLowerCase().includes(query)) {
        score += 2;
      }

      if (note.links.some((link) => link.includes(normalizedTagQuery))) {
        score += 1;
      }

      if (score === 0) {
        return null;
      }

      return {
        path: note.path,
        title: note.title,
        relativePath: note.relativePath,
        snippet: buildSnippet(note, query),
        score,
      };
    })
    .filter(Boolean)
    .sort((a, b) => b.score - a.score || a.title.localeCompare(b.title));
}

async function saveNote(vaultPath, notePath, content) {
  await fs.writeFile(notePath, content, "utf8");
  return openNote(vaultPath, notePath);
}

function nextAvailableMediaName(targetDir, originalName) {
  const extension = path.extname(originalName);
  const baseName = path.basename(originalName, extension).replace(/[<>:"/\\|?*\u0000-\u001f]/g, "_");
  let candidate = `${baseName || "media"}${extension}`;
  let index = 1;

  return async function resolveCandidate() {
    while (true) {
      try {
        await fs.access(path.join(targetDir, candidate));
        candidate = `${baseName || "media"}_${String(index).padStart(3, "0")}${extension}`;
        index += 1;
      } catch {
        return candidate;
      }
    }
  };
}

async function saveMedia(vaultPath, files) {
  const now = new Date();
  const year = String(now.getFullYear());
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const targetDir = path.join(vaultPath, "media", year, month);
  await ensureDirectory(targetDir);

  const markdownSnippets = [];

  for (const file of files) {
    const resolveName = nextAvailableMediaName(targetDir, file.name || "media.bin");
    const fileName = await resolveName();
    const absolutePath = path.join(targetDir, fileName);
    const bytes = Buffer.from(file.data);
    await fs.writeFile(absolutePath, bytes);

    const relativePath = path.relative(vaultPath, absolutePath).replaceAll("\\", "/");
    const isImage = typeof file.mimeType === "string" && file.mimeType.startsWith("image/");
    const altText = path.basename(fileName, path.extname(fileName)).replace(/[_-]+/g, " ");

    markdownSnippets.push(
      isImage ? `![${altText}](${relativePath})` : `[${fileName}](${relativePath})`
    );
  }

  return markdownSnippets;
}

async function initializeVaultState(vaultPath) {
  await ensureVault(vaultPath);
  const todayPath = await createDailyNote(vaultPath);
  return openNote(vaultPath, todayPath);
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1540,
    height: 940,
    minWidth: 1100,
    minHeight: 720,
    title: "Chat Diary",
    backgroundColor: "#f6f0e4",
    webPreferences: {
      preload: path.join(__dirname, "preload.cjs"),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  if (app.isPackaged) {
    mainWindow.loadFile(path.join(__dirname, "..", "dist", "index.html"));
  } else {
    mainWindow.loadURL("http://127.0.0.1:5173");
    mainWindow.webContents.openDevTools({ mode: "detach" });
  }
}

ipcMain.handle("vault:initialize", async () => {
  const config = await loadConfig();
  const vaultPath = config.vaultPath || getDefaultVaultPath();
  await saveConfig({ vaultPath });
  return initializeVaultState(vaultPath);
});

ipcMain.handle("vault:select", async () => {
  if (!mainWindow) {
    throw new Error("Main window is not ready.");
  }

  const result = await dialog.showOpenDialog(mainWindow, {
    title: "Choose your Chat Diary vault",
    properties: ["openDirectory", "createDirectory"],
  });

  if (result.canceled || result.filePaths.length === 0) {
    return null;
  }

  const vaultPath = result.filePaths[0];
  await saveConfig({ vaultPath });
  return initializeVaultState(vaultPath);
});

ipcMain.handle("vault:open-note", async (_event, { vaultPath, notePath }) => {
  return openNote(vaultPath, notePath);
});

ipcMain.handle("vault:save-note", async (_event, { vaultPath, notePath, content }) => {
  return saveNote(vaultPath, notePath, content);
});

ipcMain.handle("vault:open-or-create-link", async (_event, { vaultPath, target }) => {
  const notePath = await createLinkedNote(vaultPath, target);
  return openNote(vaultPath, notePath);
});

ipcMain.handle("vault:search-notes", async (_event, { vaultPath, query }) => {
  return searchNotes(vaultPath, query);
});

ipcMain.handle("vault:save-media", async (_event, { vaultPath, files }) => {
  return saveMedia(vaultPath, files);
});

app.whenReady().then(() => {
  createWindow();

  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") {
    app.quit();
  }
});
