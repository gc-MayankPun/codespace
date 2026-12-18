import { useState } from 'react';
import {
  RotateCw,
  ExternalLink,
  Monitor,
  Tablet,
  Smartphone,
  Globe,
} from 'lucide-react';

const VIEWPORTS = [
  { id: 'desktop', label: 'Desktop', width: '100%', icon: Monitor },
  { id: 'tablet', label: 'Tablet', width: '768px', icon: Tablet },
  { id: 'mobile', label: 'Mobile', width: '375px', icon: Smartphone },
];

export default function PreviewPane({ previewUrl, refreshKey, onRefresh }) {
  const [viewport, setViewport] = useState('desktop');

  const activeViewport =
    VIEWPORTS.find((v) => v.id === viewport) ?? VIEWPORTS[0];

  return (
    <div className="flex h-full flex-col bg-zinc-950">
      {/* Browser chrome bar */}
      <div className="flex h-9 shrink-0 items-center justify-between gap-2 border-b border-zinc-800 bg-zinc-900/60 px-2.5">
        <div className="flex min-w-0 flex-1 items-center gap-2">
          <button
            type="button"
            onClick={onRefresh}
            title="Reload preview"
            className="cursor-pointer rounded p-1 text-zinc-400 transition hover:bg-zinc-800 hover:text-zinc-100"
          >
            <RotateCw className="h-3.5 w-3.5" />
          </button>

          <div className="flex min-w-0 flex-1 items-center gap-1.5 rounded-md border border-zinc-800 bg-zinc-950 px-2.5 py-1 text-[11px] text-zinc-400">
            <Globe className="h-3 w-3 shrink-0 text-emerald-400" />
            <span className="truncate font-mono">{previewUrl}</span>
          </div>
        </div>

        <div className="flex items-center gap-1">
          <div className="hidden items-center rounded-md border border-zinc-800 bg-zinc-950 p-0.5 sm:flex">
            {VIEWPORTS.map((vp) => {
              const Icon = vp.icon;
              const isActive = vp.id === viewport;
              return (
                <button
                  key={vp.id}
                  type="button"
                  onClick={() => setViewport(vp.id)}
                  title={vp.label}
                  className={`cursor-pointer rounded p-1 transition ${
                    isActive
                      ? 'bg-zinc-800 text-zinc-100'
                      : 'text-zinc-500 hover:text-zinc-300'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                </button>
              );
            })}
          </div>

          <a
            href={previewUrl}
            target="_blank"
            rel="noopener noreferrer"
            title="Open preview in new tab"
            className="rounded p-1.5 text-zinc-400 transition hover:bg-zinc-800 hover:text-zinc-100"
          >
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>

      {/* Iframe container */}
      <div className="flex flex-1 items-center justify-center overflow-auto bg-zinc-900/40 p-2">
        <div
          style={{ width: activeViewport.width }}
          className="h-full max-w-full overflow-hidden rounded-lg border border-zinc-800 bg-white shadow-xl transition-[width] duration-200"
        >
          <iframe
            key={refreshKey}
            src={previewUrl}
            title="Sandbox Preview"
            className="h-full w-full border-0 bg-white"
            sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-modals"
          />
        </div>
      </div>
    </div>
  );
}
