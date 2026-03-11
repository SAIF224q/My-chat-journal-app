/// <reference types="vite/client" />

import type {
  MediaDraft,
  SearchResult,
  VaultBundle,
} from "./vault/types";

declare global {
  interface Window {
    chatDiary: {
      initialize: () => Promise<VaultBundle>;
      selectVault: () => Promise<VaultBundle | null>;
      openNote: (vaultPath: string, notePath: string) => Promise<VaultBundle>;
      saveNote: (vaultPath: string, notePath: string, content: string) => Promise<VaultBundle>;
      openOrCreateLink: (vaultPath: string, target: string) => Promise<VaultBundle>;
      searchNotes: (vaultPath: string, query: string) => Promise<SearchResult[]>;
      saveMedia: (vaultPath: string, files: MediaDraft[]) => Promise<string[]>;
    };
  }
}

export {};
