import { useEffect, useRef, useState } from 'react';
import { Terminal as XTerm } from '@xterm/xterm';
import { FitAddon } from '@xterm/addon-fit';
import '@xterm/xterm/css/xterm.css';
import { io } from 'socket.io-client';
import {
  Terminal as TerminalIcon,
  Trash2,
  RotateCcw,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { getAgentSocketUrl } from '../services/sandboxApi';

export default function TerminalPanel({
  sandboxId,
  isCollapsed,
  onToggleCollapse,
}) {
  const containerRef = useRef(null);
  const termRef = useRef(null);
  const fitAddonRef = useRef(null);
  const socketRef = useRef(null);
  const isCollapsedRef = useRef(isCollapsed);
  const [status, setStatus] = useState('connecting');
  const [reconnectTick, setReconnectTick] = useState(0);

  useEffect(() => {
    if (!sandboxId || !containerRef.current) return;

    setStatus('connecting');

    const term = new XTerm({
      cursorBlink: true,
      fontSize: 13,
      lineHeight: 1.35,
      fontFamily:
        'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
      theme: {
        background: '#09090b',
        foreground: '#e4e4e7',
        cursor: '#818cf8',
        selectionBackground: 'rgba(99, 102, 241, 0.35)',
        black: '#18181b',
        red: '#f87171',
        green: '#34d399',
        yellow: '#fbbf24',
        blue: '#60a5fa',
        magenta: '#c084fc',
        cyan: '#22d3ee',
        white: '#f4f4f5',
      },
    });

    const fitAddon = new FitAddon();
    term.loadAddon(fitAddon);
    term.open(containerRef.current);

    termRef.current = term;
    fitAddonRef.current = fitAddon;

    requestAnimationFrame(() => {
      try {
        fitAddon.fit();
      } catch {
        // Ignore fit errors if container is hidden/collapsed
      }
    });

    const socketUrl = getAgentSocketUrl(sandboxId);
    const socket = io(socketUrl, {
      transports: ['websocket', 'polling'],
    });
    socketRef.current = socket;

    socket.on('connect', () => {
      setStatus('connected');
      term.writeln('\x1b[32m● Connected to sandbox terminal\x1b[0m');
    });

    socket.on('disconnect', () => {
      setStatus('disconnected');
      term.writeln('\r\n\x1b[33m● Disconnected from sandbox terminal\x1b[0m');
    });

    socket.on('connect_error', (err) => {
      setStatus('error');
      term.writeln(
        `\r\n\x1b[31m● Connection error: ${err?.message || 'Unable to connect'}\x1b[0m`,
      );
    });

    socket.on('terminal-output', (data) => {
      if (typeof data === 'string') {
        term.write(data);
      } else if (data instanceof ArrayBuffer) {
        term.write(new Uint8Array(data));
      } else if (data != null) {
        term.write(String(data));
      }
    });

    const dataDisposable = term.onData((data) => {
      socket.emit('terminal-input', data);
    });

    const resizeObserver = new ResizeObserver(() => {
      if (!isCollapsedRef.current) {
        try {
          fitAddon.fit();
        } catch {
          // Ignore fit errors when collapsed
        }
      }
    });
    resizeObserver.observe(containerRef.current);

    return () => {
      resizeObserver.disconnect();
      dataDisposable.dispose();
      socket.disconnect();
      term.dispose();
      termRef.current = null;
      fitAddonRef.current = null;
      socketRef.current = null;
    };
  }, [sandboxId, reconnectTick]);

  // Refit when un-collapsing
  useEffect(() => {
    isCollapsedRef.current = isCollapsed;
    if (!isCollapsed && fitAddonRef.current) {
      requestAnimationFrame(() => {
        try {
          fitAddonRef.current?.fit();
        } catch {
          // Ignore
        }
      });
    }
  }, [isCollapsed]);

  const handleClear = () => {
    termRef.current?.clear();
  };

  const handleReconnect = () => {
    setReconnectTick((n) => n + 1);
  };

  const statusConfig = {
    connected: {
      dot: 'bg-emerald-400',
      label: 'Connected',
      text: 'text-emerald-400',
    },
    connecting: {
      dot: 'bg-amber-400 animate-pulse',
      label: 'Connecting',
      text: 'text-amber-400',
    },
    disconnected: {
      dot: 'bg-zinc-500',
      label: 'Disconnected',
      text: 'text-zinc-400',
    },
    error: {
      dot: 'bg-red-400',
      label: 'Error',
      text: 'text-red-400',
    },
  }[status];

  return (
    <div className="flex h-full flex-col border-t border-zinc-800 bg-zinc-950">
      {/* Terminal Header */}
      <div className="flex h-9 shrink-0 items-center justify-between border-b border-zinc-800/80 bg-zinc-900/60 px-3">
        <div className="flex items-center gap-2.5">
          <div className="flex items-center gap-1.5 text-xs font-medium text-zinc-200">
            <TerminalIcon className="h-3.5 w-3.5 text-emerald-400" />
            <span>Terminal</span>
          </div>
          <div className="flex items-center gap-1.5 rounded-full border border-zinc-800 bg-zinc-950 px-2 py-0.5 text-[11px]">
            <span className={`h-1.5 w-1.5 rounded-full ${statusConfig.dot}`} />
            <span className={statusConfig.text}>{statusConfig.label}</span>
          </div>
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={handleReconnect}
            title="Reconnect terminal"
            className="cursor-pointer rounded p-1 text-zinc-400 transition hover:bg-zinc-800 hover:text-zinc-200"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={handleClear}
            title="Clear terminal"
            className="cursor-pointer rounded p-1 text-zinc-400 transition hover:bg-zinc-800 hover:text-zinc-200"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={onToggleCollapse}
            title={isCollapsed ? 'Expand terminal' : 'Collapse terminal'}
            className="cursor-pointer rounded p-1 text-zinc-400 transition hover:bg-zinc-800 hover:text-zinc-200"
          >
            {isCollapsed ? (
              <ChevronUp className="h-3.5 w-3.5" />
            ) : (
              <ChevronDown className="h-3.5 w-3.5" />
            )}
          </button>
        </div>
      </div>

      {/* xterm.js mount point */}
      <div
        ref={containerRef}
        className={`min-h-0 flex-1 overflow-hidden p-2 ${
          isCollapsed ? 'hidden' : 'block'
        }`}
      />
    </div>
  );
}
