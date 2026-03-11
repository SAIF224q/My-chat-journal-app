import type { EditorView } from "@codemirror/view";
import { useEffect, useMemo, useRef, useState } from "react";
import { NoteSidebar } from "./components/NoteSidebar";
import { InspectorSidebar } from "./components/InspectorSidebar";
import { JournalEditor } from "./editor/JournalEditor";
import { filesToMediaDrafts } from "./media/filePayload";
import { useSearch } from "./search/useSearch";
import { renderMarkdown } from "./utils/markdown";
import { vaultApi } from "./vault/api";
import type { NoteDocument, NoteSummary, VaultBundle } from "./vault/types";

function App() {
  const [bundle, setBundle] = useState<VaultBundle | null>(null);
  const [draft, setDraft] = useState("");
  const [loading, setLoading] = useState(true);
  const [saveState, setSaveState] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const [searchQuery, setSearchQuery] = useState("");
  const editorRef = useRef<EditorView | null>(null);
  const lastSyncedContentRef = useRef("");
  const lastSyncedPathRef = useRef<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    const bootstrap = async () => {
      setLoading(true);
      const nextBundle = await vaultApi.initialize();
      if (cancelled) {
        return;
      }

      setBundle(nextBundle);
      setDraft(nextBundle.note.content);
      lastSyncedContentRef.current = nextBundle.note.content;
      lastSyncedPathRef.current = nextBundle.note.path;
      setSaveState("saved");
      setLoading(false);
    };

    void bootstrap();

    return () => {
      cancelled = true;
    };
  }, []);

  const activeNote = bundle?.note ?? null;
  const vaultPath = bundle?.snapshot.vaultPath ?? null;
  const { results: searchResults, isSearching } = useSearch(vaultPath, searchQuery);

  useEffect(() => {
    if (!activeNote) {
      return;
    }

    const pathChanged = activeNote.path !== lastSyncedPathRef.current;
    if (pathChanged) {
      lastSyncedPathRef.current = activeNote.path;
      lastSyncedContentRef.current = activeNote.content;
      setDraft(activeNote.content);
      setSaveState("saved");
    }
  }, [activeNote]);

  useEffect(() => {
    if (!activeNote || !bundle || draft === lastSyncedContentRef.current) {
      return;
    }

    setSaveState("saving");
    const timeout = window.setTimeout(async () => {
      try {
        const nextBundle = await vaultApi.saveNote(bundle.snapshot.vaultPath, activeNote.path, draft);
        setBundle(nextBundle);
        lastSyncedContentRef.current = nextBundle.note.content;
        lastSyncedPathRef.current = nextBundle.note.path;
        setSaveState("saved");
      } catch {
        setSaveState("error");
      }
    }, 400);

    return () => window.clearTimeout(timeout);
  }, [activeNote, bundle, draft]);

  const previewHtml = useMemo(() => renderMarkdown(draft), [draft]);

  const backlinks = useMemo(() => {
    if (!bundle || !activeNote) {
      return [];
    }

    return bundle.snapshot.notes.filter(
      (note) => note.path !== activeNote.path && note.links.includes(activeNote.slug),
    );
  }, [activeNote, bundle]);

  const syncBundle = (nextBundle: VaultBundle) => {
    setBundle(nextBundle);
    setDraft(nextBundle.note.content);
    lastSyncedContentRef.current = nextBundle.note.content;
    lastSyncedPathRef.current = nextBundle.note.path;
    setSaveState("saved");
  };

  const openNotePath = async (notePath: string) => {
    if (!bundle) {
      return;
    }

    const nextBundle = await vaultApi.openNote(bundle.snapshot.vaultPath, notePath);
    syncBundle(nextBundle);
  };

  const openOrCreateLink = async (target: string) => {
    if (!bundle) {
      return;
    }

    const nextBundle = await vaultApi.openOrCreateLink(bundle.snapshot.vaultPath, target);
    syncBundle(nextBundle);
  };

  const insertTextAtCursor = (snippet: string) => {
    const view = editorRef.current;
    if (!view) {
      setDraft((current) => `${current}${current.endsWith("\n") ? "" : "\n"}${snippet}\n`);
      return;
    }

    const { from, to } = view.state.selection.main;
    view.dispatch({
      changes: {
        from,
        to,
        insert: `${snippet}\n`,
      },
    });
    view.focus();
  };

  const handleMediaInput = async (files: FileList) => {
    if (!bundle || !files.length) {
      return;
    }

    const payloads = await filesToMediaDrafts(files);
    const markdownSnippets = await vaultApi.saveMedia(bundle.snapshot.vaultPath, payloads);
    if (!markdownSnippets.length) {
      return;
    }

    insertTextAtCursor(markdownSnippets.join("\n"));
  };

  const handlePickVault = async () => {
    const nextBundle = await vaultApi.selectVault();
    if (!nextBundle) {
      return;
    }

    syncBundle(nextBundle);
    setSearchQuery("");
  };

  if (loading || !bundle) {
    return (
      <main className="app-shell app-shell--loading">
        <div className="loading-card">
          <span className="eyebrow">Chat Diary</span>
          <h1>Preparing your local-first journal</h1>
          <p>Checking your vault, creating today&apos;s note, and opening the editor.</p>
        </div>
      </main>
    );
  }

  return (
    <main className="app-shell">
      <NoteSidebar
        activeNotePath={activeNote?.path ?? null}
        isSearching={isSearching}
        notes={bundle.snapshot.notes}
        onOpenNote={openNotePath}
        onPickVault={handlePickVault}
        onSearchChange={setSearchQuery}
        onTagClick={(tag) => setSearchQuery(`#${tag}`)}
        searchQuery={searchQuery}
        searchResults={searchResults}
        tags={bundle.snapshot.tags}
        vaultPath={bundle.snapshot.vaultPath}
      />

      <JournalEditor
        note={activeNote}
        onChange={setDraft}
        onDropFiles={handleMediaInput}
        onEditorReady={(view) => {
          editorRef.current = view;
        }}
        onPasteFiles={handleMediaInput}
        saveState={saveState}
        value={draft}
      />

      <InspectorSidebar
        backlinks={backlinks as NoteSummary[]}
        html={previewHtml}
        note={activeNote as NoteDocument | null}
        onOpenLink={openOrCreateLink}
        onOpenNote={openNotePath}
      />
    </main>
  );
}

export default App;
