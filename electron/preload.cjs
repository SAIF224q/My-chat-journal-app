const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("chatDiary", {
  initialize: () => ipcRenderer.invoke("vault:initialize"),
  selectVault: () => ipcRenderer.invoke("vault:select"),
  openNote: (vaultPath, notePath) =>
    ipcRenderer.invoke("vault:open-note", { vaultPath, notePath }),
  saveNote: (vaultPath, notePath, content) =>
    ipcRenderer.invoke("vault:save-note", { vaultPath, notePath, content }),
  openOrCreateLink: (vaultPath, target) =>
    ipcRenderer.invoke("vault:open-or-create-link", { vaultPath, target }),
  searchNotes: (vaultPath, query) =>
    ipcRenderer.invoke("vault:search-notes", { vaultPath, query }),
  saveMedia: (vaultPath, files) =>
    ipcRenderer.invoke("vault:save-media", { vaultPath, files }),
});
