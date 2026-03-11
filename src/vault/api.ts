import type { MediaDraft } from "./types";

function ensureApi() {
  if (!window.chatDiary) {
    throw new Error("Chat Diary desktop bridge is unavailable.");
  }

  return window.chatDiary;
}

export const vaultApi = {
  initialize() {
    return ensureApi().initialize();
  },
  selectVault() {
    return ensureApi().selectVault();
  },
  openNote(vaultPath: string, notePath: string) {
    return ensureApi().openNote(vaultPath, notePath);
  },
  saveNote(vaultPath: string, notePath: string, content: string) {
    return ensureApi().saveNote(vaultPath, notePath, content);
  },
  openOrCreateLink(vaultPath: string, target: string) {
    return ensureApi().openOrCreateLink(vaultPath, target);
  },
  searchNotes(vaultPath: string, query: string) {
    return ensureApi().searchNotes(vaultPath, query);
  },
  saveMedia(vaultPath: string, files: MediaDraft[]) {
    return ensureApi().saveMedia(vaultPath, files);
  },
};
