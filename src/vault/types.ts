export interface NoteSummary {
  path: string;
  relativePath: string;
  title: string;
  slug: string;
  fileName: string;
  date: string | null;
  isDaily: boolean;
  tags: string[];
  links: string[];
  preview: string;
}

export interface TagSummary {
  tag: string;
  count: number;
  notePaths: string[];
}

export interface VaultSnapshot {
  vaultPath: string;
  notes: NoteSummary[];
  tags: TagSummary[];
}

export interface NoteDocument extends NoteSummary {
  content: string;
}

export interface VaultBundle {
  snapshot: VaultSnapshot;
  note: NoteDocument;
}

export interface SearchResult {
  path: string;
  title: string;
  relativePath: string;
  snippet: string;
  score: number;
}

export interface MediaDraft {
  name: string;
  mimeType: string;
  data: number[];
}
