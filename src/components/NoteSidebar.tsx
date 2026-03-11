import { SidebarSection } from "./SidebarSection";
import type { NoteSummary, SearchResult, TagSummary } from "../vault/types";
import { relativeNoteLabel } from "../utils/date";

interface NoteSidebarProps {
  vaultPath: string;
  notes: NoteSummary[];
  tags: TagSummary[];
  activeNotePath: string | null;
  searchQuery: string;
  searchResults: SearchResult[];
  isSearching: boolean;
  onSearchChange: (value: string) => void;
  onOpenNote: (notePath: string) => void;
  onTagClick: (tag: string) => void;
  onPickVault: () => void;
}

export function NoteSidebar({
  vaultPath,
  notes,
  tags,
  activeNotePath,
  searchQuery,
  searchResults,
  isSearching,
  onSearchChange,
  onOpenNote,
  onTagClick,
  onPickVault,
}: NoteSidebarProps) {
  const dailyNotes = notes.filter((note) => note.isDaily).slice(0, 21);
  const libraryNotes = notes.filter((note) => !note.isDaily).slice(0, 14);

  return (
    <aside className="sidebar sidebar--left">
      <div className="vault-card">
        <div>
          <span className="eyebrow">Vault</span>
          <strong>Chat Diary Vault</strong>
          <p title={vaultPath}>{vaultPath}</p>
        </div>
        <button className="ghost-button" onClick={onPickVault} type="button">
          Change
        </button>
      </div>

      <SidebarSection title="Search">
        <label className="search-box">
          <span className="sr-only">Search notes</span>
          <input
            value={searchQuery}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="Search notes, tags, or files"
          />
        </label>

        {searchQuery.trim() ? (
          <div className="search-results">
            {isSearching ? <p className="empty-state">Searching...</p> : null}
            {!isSearching && searchResults.length === 0 ? (
              <p className="empty-state">No results for “{searchQuery.trim()}”.</p>
            ) : null}
            {searchResults.map((result) => (
              <button
                className="list-item list-item--search"
                key={result.path}
                onClick={() => onOpenNote(result.path)}
                type="button"
              >
                <strong>{result.title}</strong>
                <span>{result.relativePath}</span>
                <p>{result.snippet}</p>
              </button>
            ))}
          </div>
        ) : null}
      </SidebarSection>

      <SidebarSection title="Daily Notes">
        <div className="list">
          {dailyNotes.map((note) => (
            <button
              className={`list-item ${note.path === activeNotePath ? "list-item--active" : ""}`}
              key={note.path}
              onClick={() => onOpenNote(note.path)}
              type="button"
            >
              <strong>{relativeNoteLabel(note.date)}</strong>
              <span>{note.date}</span>
            </button>
          ))}
        </div>
      </SidebarSection>

      <SidebarSection title="Tags">
        <div className="tag-grid">
          {tags.slice(0, 24).map((tag) => (
            <button className="tag-chip" key={tag.tag} onClick={() => onTagClick(tag.tag)} type="button">
              #{tag.tag}
              <span>{tag.count}</span>
            </button>
          ))}
        </div>
      </SidebarSection>

      <SidebarSection title="Library">
        <div className="list">
          {libraryNotes.length === 0 ? <p className="empty-state">Linked notes will appear here.</p> : null}
          {libraryNotes.map((note) => (
            <button
              className={`list-item ${note.path === activeNotePath ? "list-item--active" : ""}`}
              key={note.path}
              onClick={() => onOpenNote(note.path)}
              type="button"
            >
              <strong>{note.title}</strong>
              <span>{note.relativePath}</span>
            </button>
          ))}
        </div>
      </SidebarSection>
    </aside>
  );
}
