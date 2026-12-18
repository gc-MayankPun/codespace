import {
  Sparkles,
  Terminal,
  Eye,
  FolderCode,
  Play,
  Loader2,
  AlertCircle,
} from 'lucide-react';

export default function StartScreen({ onStart, isStarting, error }) {
  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-zinc-950 px-6 py-12 text-zinc-100">
      {/* Subtle ambient background glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-40 left-1/2 h-[480px] w-[720px] -translate-x-1/2 rounded-full bg-indigo-600/15 blur-[120px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 right-1/4 h-[320px] w-[420px] rounded-full bg-violet-600/10 blur-[100px]"
      />

      <div className="relative z-10 w-full max-w-2xl text-center">
        <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-indigo-500/30 bg-indigo-500/10 px-3.5 py-1.5 text-xs font-medium text-indigo-300">
          <Sparkles className="h-3.5 w-3.5" />
          <span>AI-Powered Frontend Sandbox</span>
        </div>

        <h1 className="text-4xl font-bold tracking-tight text-white sm:text-5xl">
          Build &amp; Preview Frontends{' '}
          <span className="bg-gradient-to-r from-indigo-400 via-violet-400 to-fuchsia-400 bg-clip-text text-transparent">
            in Seconds
          </span>
        </h1>

        <p className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-zinc-400">
          Spin up an isolated container workspace with live AI code generation,
          an interactive shell terminal, file editor, and real-time browser
          preview.
        </p>

        <div className="mt-8 flex flex-col items-center gap-4">
          <button
            type="button"
            onClick={onStart}
            disabled={isStarting}
            className="group inline-flex cursor-pointer items-center gap-2.5 rounded-xl bg-indigo-600 px-7 py-3.5 text-sm font-semibold text-white shadow-lg shadow-indigo-600/25 transition-all hover:bg-indigo-500 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isStarting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Provisioning Sandbox...</span>
              </>
            ) : (
              <>
                <Play className="h-4 w-4 fill-current transition-transform group-hover:translate-x-0.5" />
                <span>Start Sandbox</span>
              </>
            )}
          </button>

          {error && (
            <div className="flex max-w-md items-start gap-2.5 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-left text-xs text-red-300">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-400" />
              <div>
                <p className="font-medium text-red-200">
                  Could not start sandbox
                </p>
                <p className="mt-0.5 text-red-300/90">{error}</p>
              </div>
            </div>
          )}
        </div>

        <div className="mt-14 grid grid-cols-1 gap-3 text-left sm:grid-cols-3">
          <div className="rounded-xl border border-zinc-800/80 bg-zinc-900/50 p-4 backdrop-blur">
            <div className="mb-2.5 flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-500/15 text-indigo-400">
              <Sparkles className="h-4 w-4" />
            </div>
            <h2 className="text-sm font-semibold text-zinc-100">AI Chat</h2>
            <p className="mt-1 text-xs leading-relaxed text-zinc-400">
              Describe UI changes and watch live SSE file reads and updates.
            </p>
          </div>

          <div className="rounded-xl border border-zinc-800/80 bg-zinc-900/50 p-4 backdrop-blur">
            <div className="mb-2.5 flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500/15 text-emerald-400">
              <Terminal className="h-4 w-4" />
            </div>
            <h2 className="text-sm font-semibold text-zinc-100">
              Live Terminal
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-zinc-400">
              Full xterm.js shell over Socket.IO for running commands &amp; logs.
            </p>
          </div>

          <div className="rounded-xl border border-zinc-800/80 bg-zinc-900/50 p-4 backdrop-blur">
            <div className="mb-2.5 flex h-8 w-8 items-center justify-center rounded-lg bg-violet-500/15 text-violet-400">
              <div className="flex items-center gap-0.5">
                <FolderCode className="h-3.5 w-3.5" />
                <Eye className="h-3.5 w-3.5" />
              </div>
            </div>
            <h2 className="text-sm font-semibold text-zinc-100">
              Code &amp; Preview
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-zinc-400">
              Browse, edit, and save files alongside a live iframe preview.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
