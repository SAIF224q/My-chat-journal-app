import type { MouseEvent } from "react";
import { SidebarSection } from "./SidebarSection";
import type { NoteDocument, NoteSummary } from "../vault/types";
import { prettyDate } from "../utils/date";

interface InspectorSidebarProps {
  note: NoteDocument | null;
  html: string;
  backlinks: NoteSummary[];
  onOpenLink: (target: string) => void;
  onOpenNote: (notePath: string) => void;
}

export function InspectorSidebar({
  note,
  html,
  backlinks,
  onOpenLink,
  onOpenNote,
}: InspectorSidebarProps) {
  const handlePreviewClick = (event: MouseEvent<HTMLDivElement>) => {
    const target = event.target;
    if (!(target instanceof HTMLElement)) {
      return;
    }

    const anchor = target.closest("a");
    if (!(anchor instanceof HTMLAnchorElement)) {
      return;
    }

    const href = anchor.getAttribute("href");
    if (!href || !href.startsWith("chatdiary://note/")) {
      return;
    }

    event.preventDefault();
    const encodedTarget = href.replace("chatdiary://note/", "");
    onOpenLink(decodeURIComponent(encodedTarget));
  };

  return (
    <aside className="sidebar sidebar--right">
      <SidebarSection title="Preview">
        {note ? (
          <div className="preview-pane" dangerouslySetInnerHTML={{ __html: html }} onClick={handlePreviewClick} />
        ) : (
          <p className="empty-state">Open a note to see the markdown preview.</p>
        )}
      </SidebarSection>

      <SidebarSection title="Backlinks">
        {!note ? <p className="empty-state">Backlinks appear once a note is open.</p> : null}
        {note && backlinks.length === 0 ? (
          <p className="empty-state">No backlinks yet. Link this note from another entry to build your memory graph.</p>
        ) : null}
        <div className="list">
          {backlinks.map((backlink) => (
            <button className="list-item" key={backlink.path} onClick={() => onOpenNote(backlink.path)} type="button">
              <strong>{backlink.title}</strong>
              <span>{backlink.date ? prettyDate(backlink.date) : backlink.relativePath}</span>
            </button>
          ))}
        </div>
      </SidebarSection>
    </aside>
  );
}
