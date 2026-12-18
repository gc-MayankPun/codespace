import { useRef } from 'react';
import { Save, Loader2, FileCode2, Check } from 'lucide-react';

export default function CodeEditor({
  filePath,
  content,
  isDirty,
  isLoading,
  isSaving,
  justSaved,
  onChange,
  onSave,
}) {
  const gutterRef = useRef(null);

  const handleScroll = (e) => {
    if (gutterRef.current) {
      gutterRef.current.scrollTop = e.target.scrollTop;
    }
  };

  const handleKeyDown = (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
      e.preventDefault();
      if (filePath && isDirty && !isSaving) {
        onSave();
      }
      return;
    }

    if (e.key === 'Tab') {
      e.preventDefault();
      const target = e.target;
      const start = target.selectionStart;
      const end = target.selectionEnd;
      const next =
        content.substring(0, start) + '  ' + content.substring(end);
      onChange(next);
      requestAnimationFrame(() => {
        target.selectionStart = target.selectionEnd = start + 2;
      });
    }
  };

  if (!filePath) {
    return (
      <div className="flex h-full flex-col items-center justify-center bg-zinc-950 px-6 text-center">
        <FileCode2 className="mb-2.5 h-8 w-8 text-zinc-700" />
        <p className="text-xs font-medium text-zinc-400">
          Select a file from the explorer to view or edit
        </p>
      </div>
    );
  }

  const lineCount = Math.max(1, content.split('\n').length);

  return (
    <div className="flex h-full flex-col bg-zinc-950">
      {/* Editor tab bar */}
      <div className="flex h-9 shrink-0 items-center justify-between border-b border-zinc-800 bg-zinc-900/50 px-3">
        <div className="flex min-w-0 items-center gap-2">
          <FileCode2 className="h-3.5 w-3.5 shrink-0 text-sky-400" />
          <span className="truncate font-mono text-xs text-zinc-200">
            {filePath}
          </span>
          {isDirty && (
            <span
              title="Unsaved changes"
              className="h-2 w-2 shrink-0 rounded-full bg-amber-400"
            />
          )}
        </div>

        <button
          type="button"
          onClick={onSave}
          disabled={!isDirty || isSaving}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-zinc-700 bg-zinc-800 px-2.5 py-1 text-[11px] font-medium text-zinc-200 transition hover:bg-zinc-700 disabled:cursor-not-allowed disabled:opacity-45"
        >
          {isSaving ? (
            <>
              <Loader2 className="h-3 w-3 animate-spin" />
              <span>Saving</span>
            </>
          ) : justSaved ? (
            <>
              <Check className="h-3 w-3 text-emerald-400" />
              <span className="text-emerald-300">Saved</span>
            </>
          ) : (
            <>
              <Save className="h-3 w-3" />
              <span>Save</span>
            </>
          )}
        </button>
      </div>

      {/* Editor body */}
      {isLoading ? (
        <div className="flex flex-1 items-center justify-center gap-2 text-xs text-zinc-400">
          <Loader2 className="h-4 w-4 animate-spin text-indigo-400" />
          <span>Reading {filePath}...</span>
        </div>
      ) : (
        <div className="relative flex flex-1 overflow-hidden">
          <div
            ref={gutterRef}
            aria-hidden="true"
            className="w-12 shrink-0 overflow-hidden border-r border-zinc-800/80 bg-zinc-950 py-3 pr-2.5 text-right font-mono text-xs leading-5 text-zinc-600 select-none"
          >
            {Array.from({ length: lineCount }, (_, i) => (
              <div key={i}>{i + 1}</div>
            ))}
          </div>
          <textarea
            value={content}
            onChange={(e) => onChange(e.target.value)}
            onScroll={handleScroll}
            onKeyDown={handleKeyDown}
            spellCheck={false}
            className="h-full flex-1 resize-none bg-zinc-950 px-3.5 py-3 font-mono text-xs leading-5 text-zinc-200 focus:outline-none"
          />
        </div>
      )}
    </div>
  );
}
