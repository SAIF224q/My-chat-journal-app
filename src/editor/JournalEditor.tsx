import { markdown } from "@codemirror/lang-markdown";
import type { EditorView } from "@codemirror/view";
import CodeMirror from "@uiw/react-codemirror";
import { useMemo } from "react";
import type { ClipboardEventHandler, DragEventHandler } from "react";
import type { NoteDocument } from "../vault/types";
import { prettyDate } from "../utils/date";

interface JournalEditorProps {
  note: NoteDocument | null;
  value: string;
  saveState: "idle" | "saving" | "saved" | "error";
  onChange: (value: string) => void;
  onEditorReady: (view: EditorView) => void;
  onDropFiles: (files: FileList) => void;
  onPasteFiles: (files: FileList) => void;
}

export function JournalEditor({
  note,
  value,
  saveState,
  onChange,
  onEditorReady,
  onDropFiles,
  onPasteFiles,
}: JournalEditorProps) {
  const extensions = useMemo(() => [markdown()], []);

  const handleDrop: DragEventHandler<HTMLDivElement> = (event) => {
    if (!event.dataTransfer.files.length) {
      return;
    }

    event.preventDefault();
    onDropFiles(event.dataTransfer.files);
  };

  const handlePaste: ClipboardEventHandler<HTMLDivElement> = (event) => {
    if (!event.clipboardData.files.length) {
      return;
    }

    event.preventDefault();
    onPasteFiles(event.clipboardData.files);
  };

  return (
    <section className="editor-panel" onDrop={handleDrop} onDragOver={(event) => event.preventDefault()} onPaste={handlePaste}>
      <header className="editor-header">
        <div>
          <span className="eyebrow">{note?.isDaily ? "Daily note" : "Linked note"}</span>
          <h1>{note?.title ?? "Loading your journal..."}</h1>
          <p>{note?.date ? prettyDate(note.date) : note?.relativePath ?? "Preparing vault..."}</p>
        </div>
        <span className={`save-pill save-pill--${saveState}`}>{saveState === "saved" ? "Saved" : saveState}</span>
      </header>

      <div className="editor-surface">
        <CodeMirror
          basicSetup={{
            lineNumbers: false,
            foldGutter: false,
            highlightActiveLine: false,
            highlightActiveLineGutter: false,
          }}
          className="journal-codemirror"
          extensions={extensions}
          value={value}
          onChange={onChange}
          onCreateEditor={onEditorReady}
          theme="light"
        />
      </div>
    </section>
  );
}
