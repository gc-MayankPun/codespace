import { useEffect, useRef, useState } from 'react';
import {
  Send,
  Square,
  Sparkles,
  User,
  Bot,
  FileSearch,
  FileEdit,
  CheckCircle2,
  Loader2,
  AlertCircle,
} from 'lucide-react';

const SUGGESTIONS = [
  'Build a modern dark-themed Tic-Tac-Toe game',
  'Create a sleek SaaS landing page with Tailwind',
  'Design an interactive analytics dashboard',
];

function classifyEventLine(line) {
  const trimmed = line.trim();
  if (trimmed.startsWith('Reading files...')) {
    return {
      kind: 'reading',
      label: 'Reading files',
      detail: trimmed.replace('Reading files...', '').trim(),
    };
  }
  if (trimmed.startsWith('Files read successfully')) {
    return { kind: 'read-done', label: trimmed };
  }
  if (trimmed.startsWith('Updating files...')) {
    return {
      kind: 'updating',
      label: 'Updating files',
      detail: trimmed.replace('Updating files...', '').trim(),
    };
  }
  if (trimmed.startsWith('Files updated successfully')) {
    return { kind: 'update-done', label: trimmed };
  }
  return { kind: 'text', label: trimmed };
}

function EventItem({ line }) {
  const item = classifyEventLine(line);

  if (item.kind === 'reading') {
    return (
      <div className="flex items-start gap-2 rounded-lg border border-sky-500/20 bg-sky-500/10 px-2.5 py-1.5 text-xs text-sky-300">
        <FileSearch className="mt-0.5 h-3.5 w-3.5 shrink-0 text-sky-400" />
        <div className="min-w-0">
          <span className="font-medium">{item.label}</span>
          {item.detail && (
            <p className="mt-0.5 truncate font-mono text-[11px] text-sky-300/80">
              {item.detail}
            </p>
          )}
        </div>
      </div>
    );
  }

  if (item.kind === 'read-done') {
    return (
      <div className="flex items-center gap-2 rounded-lg border border-zinc-700/60 bg-zinc-800/60 px-2.5 py-1.5 text-xs text-zinc-300">
        <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-sky-400" />
        <span>{item.label}</span>
      </div>
    );
  }

  if (item.kind === 'updating') {
    return (
      <div className="flex items-start gap-2 rounded-lg border border-amber-500/20 bg-amber-500/10 px-2.5 py-1.5 text-xs text-amber-300">
        <FileEdit className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-400" />
        <div className="min-w-0">
          <span className="font-medium">{item.label}</span>
          {item.detail && (
            <p className="mt-0.5 truncate font-mono text-[11px] text-amber-300/80">
              {item.detail}
            </p>
          )}
        </div>
      </div>
    );
  }

  if (item.kind === 'update-done') {
    return (
      <div className="flex items-center gap-2 rounded-lg border border-emerald-500/25 bg-emerald-500/10 px-2.5 py-1.5 text-xs text-emerald-300">
        <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
        <span className="font-medium">{item.label}</span>
      </div>
    );
  }

  return (
    <p className="whitespace-pre-wrap text-xs leading-relaxed text-zinc-200">
      {item.label}
    </p>
  );
}

export default function AiChatPanel({
  messages,
  isStreaming,
  onSendMessage,
  onStopStreaming,
}) {
  const [input, setInput] = useState('');
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isStreaming]);

  const handleSubmit = (e) => {
    e?.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || isStreaming) return;
    onSendMessage(trimmed);
    setInput('');
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  return (
    <div className="flex h-full flex-col bg-zinc-950">
      {/* Header */}
      <div className="flex h-10 shrink-0 items-center justify-between border-b border-zinc-800 px-3.5">
        <div className="flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-indigo-400" />
          <span className="text-xs font-semibold tracking-wide text-zinc-200 uppercase">
            AI Builder
          </span>
        </div>
        {isStreaming ? (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-500/15 px-2 py-0.5 text-[11px] font-medium text-indigo-300">
            <Loader2 className="h-3 w-3 animate-spin" />
            Generating
          </span>
        ) : (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-zinc-800 px-2 py-0.5 text-[11px] text-zinc-400">
            Ready
          </span>
        )}
      </div>

      {/* Message list */}
      <div className="flex-1 space-y-4 overflow-y-auto p-3.5">
        {messages.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center px-2 text-center">
            <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl border border-indigo-500/20 bg-indigo-500/10 text-indigo-400">
              <Sparkles className="h-5 w-5" />
            </div>
            <p className="text-sm font-medium text-zinc-200">
              What do you want to build?
            </p>
            <p className="mt-1 text-xs text-zinc-500">
              Describe your frontend UI or ask for changes to the current
              project.
            </p>
            <div className="mt-5 flex w-full flex-col gap-2">
              {SUGGESTIONS.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => onSendMessage(prompt)}
                  className="cursor-pointer rounded-lg border border-zinc-800 bg-zinc-900/70 px-3 py-2 text-left text-xs text-zinc-300 transition hover:border-indigo-500/40 hover:bg-zinc-900 hover:text-white"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>
        ) : (
          messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex gap-2.5 ${
                msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'
              }`}
            >
              <div
                className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border ${
                  msg.role === 'user'
                    ? 'border-indigo-500/30 bg-indigo-600/20 text-indigo-300'
                    : 'border-zinc-700 bg-zinc-900 text-zinc-300'
                }`}
              >
                {msg.role === 'user' ? (
                  <User className="h-3.5 w-3.5" />
                ) : (
                  <Bot className="h-3.5 w-3.5 text-indigo-400" />
                )}
              </div>

              <div
                className={`min-w-0 max-w-[85%] rounded-xl px-3 py-2.5 ${
                  msg.role === 'user'
                    ? 'bg-indigo-600 text-xs leading-relaxed text-white'
                    : 'border border-zinc-800 bg-zinc-900/80'
                }`}
              >
                {msg.role === 'user' ? (
                  <p className="whitespace-pre-wrap">{msg.content}</p>
                ) : (
                  <div className="space-y-2">
                    {msg.events?.length > 0 ? (
                      msg.events.map((ev, idx) => (
                        <EventItem key={idx} line={ev} />
                      ))
                    ) : msg.isStreaming ? (
                      <div className="flex items-center gap-2 text-xs text-zinc-400">
                        <Loader2 className="h-3.5 w-3.5 animate-spin text-indigo-400" />
                        <span>Thinking...</span>
                      </div>
                    ) : null}

                    {msg.error && (
                      <div className="flex items-start gap-2 rounded-lg border border-red-500/30 bg-red-500/10 px-2.5 py-1.5 text-xs text-red-300">
                        <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-red-400" />
                        <span>{msg.error}</span>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          ))
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <form
        onSubmit={handleSubmit}
        className="shrink-0 border-t border-zinc-800 bg-zinc-950 p-3"
      >
        <div className="flex items-end gap-2 rounded-xl border border-zinc-800 bg-zinc-900/80 p-2 focus-within:border-indigo-500/60">
          <textarea
            rows={2}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Describe the frontend you want..."
            disabled={isStreaming}
            className="max-h-32 flex-1 resize-none bg-transparent px-1.5 py-1 text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none disabled:opacity-60"
          />
          {isStreaming ? (
            <button
              type="button"
              onClick={onStopStreaming}
              title="Stop generation"
              className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg bg-red-500/20 text-red-300 transition hover:bg-red-500/30"
            >
              <Square className="h-3.5 w-3.5 fill-current" />
            </button>
          ) : (
            <button
              type="submit"
              disabled={!input.trim()}
              title="Send prompt"
              className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg bg-indigo-600 text-white transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Send className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </form>
    </div>
  );
}
