import { useCallback, useRef, useState } from 'react';
import {
  Sparkles,
  Code2,
  Eye,
  Columns2,
  PanelLeft,
  Plus,
  Copy,
  Check,
  Terminal as TerminalIcon,
} from 'lucide-react';
import StartScreen from './components/StartScreen';
import AiChatPanel from './components/AiChatPanel';
import FileExplorer from './components/FileExplorer';
import CodeEditor from './components/CodeEditor';
import PreviewPane from './components/PreviewPane';
import TerminalPanel from './components/TerminalPanel';
import {
  startSandbox,
  listFiles,
  readFile,
  updateFiles,
  invokeAiStream,
} from './services/sandboxApi';

export default function App() {
  const [sandbox, setSandbox] = useState(null);
  const [isStarting, setIsStarting] = useState(false);
  const [startError, setStartError] = useState(null);
  const [copiedId, setCopiedId] = useState(false);

  // File explorer & editor state
  const [files, setFiles] = useState([]);
  const [isLoadingFiles, setIsLoadingFiles] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [fileContent, setFileContent] = useState('');
  const [originalContent, setOriginalContent] = useState('');
  const [isLoadingFile, setIsLoadingFile] = useState(false);
  const [isSavingFile, setIsSavingFile] = useState(false);
  const [justSaved, setJustSaved] = useState(false);

  // AI chat state
  const [messages, setMessages] = useState([]);
  const [isStreaming, setIsStreaming] = useState(false);
  const abortControllerRef = useRef(null);

  // Layout state
  const [activeView, setActiveView] = useState('preview'); // 'preview' | 'code' | 'split'
  const [showChat, setShowChat] = useState(true);
  const [isTerminalCollapsed, setIsTerminalCollapsed] = useState(false);
  const [previewRefreshKey, setPreviewRefreshKey] = useState(0);

  const isDirty = selectedFile !== null && fileContent !== originalContent;

  const loadFileContent = useCallback(async (sandboxId, filePath) => {
    setSelectedFile(filePath);
    setIsLoadingFile(true);
    setJustSaved(false);
    try {
      const content = await readFile(sandboxId, filePath);
      setFileContent(content);
      setOriginalContent(content);
    } catch (err) {
      setFileContent(`// Error reading file: ${err.message}`);
      setOriginalContent('');
    } finally {
      setIsLoadingFile(false);
    }
  }, []);

  const refreshFiles = useCallback(
    async (sandboxId, { autoSelect = false } = {}) => {
      setIsLoadingFiles(true);
      try {
        const fileList = await listFiles(sandboxId);
        setFiles(fileList);
        if (autoSelect && fileList.length > 0) {
          const defaultFile =
            fileList.find((f) => f === 'src/App.jsx') ??
            fileList.find((f) => f.endsWith('App.jsx')) ??
            fileList[0];
          await loadFileContent(sandboxId, defaultFile);
        }
      } catch {
        // Keep existing files if transient error
      } finally {
        setIsLoadingFiles(false);
      }
    },
    [loadFileContent],
  );

  const handleStartSandbox = async () => {
    setIsStarting(true);
    setStartError(null);
    try {
      const data = await startSandbox();
      setSandbox(data);
      setMessages([]);
      setFiles([]);
      setSelectedFile(null);
      setFileContent('');
      setOriginalContent('');
      setPreviewRefreshKey(0);
      await refreshFiles(data.sandboxId, { autoSelect: true });
    } catch (err) {
      setStartError(err.message || 'Failed to create sandbox environment.');
    } finally {
      setIsStarting(false);
    }
  };

  const handleSaveFile = async () => {
    if (!sandbox || !selectedFile || !isDirty || isSavingFile) return;
    setIsSavingFile(true);
    try {
      await updateFiles(sandbox.sandboxId, [
        { file: selectedFile, content: fileContent },
      ]);
      setOriginalContent(fileContent);
      setJustSaved(true);
      setPreviewRefreshKey((k) => k + 1);
      setTimeout(() => setJustSaved(false), 2000);
    } catch (err) {
      alert(`Failed to save ${selectedFile}: ${err.message}`);
    } finally {
      setIsSavingFile(false);
    }
  };

  const handleSendMessage = async (prompt) => {
    if (!sandbox || isStreaming) return;

    const userMsgId = `u-${Date.now()}`;
    const aiMsgId = `a-${Date.now() + 1}`;

    setMessages((prev) => [
      ...prev,
      { id: userMsgId, role: 'user', content: prompt },
      { id: aiMsgId, role: 'assistant', events: [], isStreaming: true },
    ]);
    setIsStreaming(true);

    const controller = new AbortController();
    abortControllerRef.current = controller;

    let filesWereUpdated = false;

    await invokeAiStream({
      message: prompt,
      projectId: sandbox.sandboxId,
      signal: controller.signal,
      onEvent: (eventText) => {
        if (eventText.includes('Files updated successfully')) {
          filesWereUpdated = true;
        }
        setMessages((prev) =>
          prev.map((m) =>
            m.id === aiMsgId
              ? { ...m, events: [...(m.events ?? []), eventText] }
              : m,
          ),
        );
      },
      onDone: async () => {
        setIsStreaming(false);
        abortControllerRef.current = null;
        setMessages((prev) =>
          prev.map((m) =>
            m.id === aiMsgId ? { ...m, isStreaming: false } : m,
          ),
        );
        await refreshFiles(sandbox.sandboxId);
        if (selectedFile && !isDirty) {
          await loadFileContent(sandbox.sandboxId, selectedFile);
        }
        if (filesWereUpdated) {
          setPreviewRefreshKey((k) => k + 1);
        } else {
          setPreviewRefreshKey((k) => k + 1);
        }
      },
      onError: (err) => {
        setIsStreaming(false);
        abortControllerRef.current = null;
        setMessages((prev) =>
          prev.map((m) =>
            m.id === aiMsgId
              ? {
                  ...m,
                  isStreaming: false,
                  error: err.message || 'AI generation failed',
                }
              : m,
          ),
        );
      },
    });
  };

  const handleStopStreaming = () => {
    abortControllerRef.current?.abort();
    abortControllerRef.current = null;
    setIsStreaming(false);
    setMessages((prev) =>
      prev.map((m) => (m.isStreaming ? { ...m, isStreaming: false } : m)),
    );
  };

  const handleCopySandboxId = () => {
    if (!sandbox?.sandboxId) return;
    navigator.clipboard.writeText(sandbox.sandboxId);
    setCopiedId(true);
    setTimeout(() => setCopiedId(false), 1800);
  };

  if (!sandbox) {
    return (
      <StartScreen
        onStart={handleStartSandbox}
        isStarting={isStarting}
        error={startError}
      />
    );
  }

  return (
    <div className="flex h-screen w-screen flex-col overflow-hidden bg-zinc-950 text-zinc-100">
      {/* Top Navbar */}
      <header className="flex h-12 shrink-0 items-center justify-between border-b border-zinc-800 bg-zinc-950 px-3">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-600 text-white">
              <Sparkles className="h-4 w-4" />
            </div>
            <span className="text-sm font-semibold tracking-tight text-white">
              AI Sandbox
            </span>
          </div>

          <div className="hidden h-4 w-px bg-zinc-800 sm:block" />

          <button
            type="button"
            onClick={handleCopySandboxId}
            title="Copy Sandbox ID"
            className="hidden cursor-pointer items-center gap-1.5 rounded-md border border-zinc-800 bg-zinc-900 px-2.5 py-1 font-mono text-[11px] text-zinc-400 transition hover:border-zinc-700 hover:text-zinc-200 sm:inline-flex"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
            <span className="max-w-[140px] truncate">{sandbox.sandboxId}</span>
            {copiedId ? (
              <Check className="h-3 w-3 text-emerald-400" />
            ) : (
              <Copy className="h-3 w-3 text-zinc-500" />
            )}
          </button>
        </div>

        {/* View switcher */}
        <div className="flex items-center rounded-lg border border-zinc-800 bg-zinc-900 p-0.5">
          <button
            type="button"
            onClick={() => setActiveView('preview')}
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition ${
              activeView === 'preview'
                ? 'bg-zinc-800 text-white'
                : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            <Eye className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Preview</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveView('code')}
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition ${
              activeView === 'code'
                ? 'bg-zinc-800 text-white'
                : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            <Code2 className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Code</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveView('split')}
            className={`hidden cursor-pointer items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition lg:inline-flex ${
              activeView === 'split'
                ? 'bg-zinc-800 text-white'
                : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            <Columns2 className="h-3.5 w-3.5" />
            <span>Split</span>
          </button>
        </div>

        {/* Right actions */}
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setShowChat((v) => !v)}
            title="Toggle AI Chat"
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition ${
              showChat
                ? 'border-indigo-500/40 bg-indigo-500/10 text-indigo-300'
                : 'border-zinc-800 bg-zinc-900 text-zinc-400 hover:text-zinc-200'
            }`}
          >
            <PanelLeft className="h-3.5 w-3.5" />
            <span className="hidden md:inline">AI Chat</span>
          </button>

          <button
            type="button"
            onClick={() => setIsTerminalCollapsed((v) => !v)}
            title="Toggle Terminal"
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition ${
              !isTerminalCollapsed
                ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300'
                : 'border-zinc-800 bg-zinc-900 text-zinc-400 hover:text-zinc-200'
            }`}
          >
            <TerminalIcon className="h-3.5 w-3.5" />
            <span className="hidden md:inline">Terminal</span>
          </button>

          <button
            type="button"
            onClick={handleStartSandbox}
            disabled={isStarting}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-indigo-500 disabled:opacity-50"
          >
            <Plus className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">New Sandbox</span>
          </button>
        </div>
      </header>

      {/* Main Workspace */}
      <div className="flex min-h-0 flex-1 overflow-hidden">
        {/* Left: AI Chat Panel */}
        {showChat && (
          <aside className="w-80 shrink-0 border-r border-zinc-800 xl:w-96">
            <AiChatPanel
              messages={messages}
              isStreaming={isStreaming}
              onSendMessage={handleSendMessage}
              onStopStreaming={handleStopStreaming}
            />
          </aside>
        )}

        {/* Right: Code/Preview + Terminal */}
        <main className="flex min-w-0 flex-1 flex-col overflow-hidden">
          {/* Top Workspace: Code & Preview */}
          <div className="flex min-h-0 flex-1 overflow-hidden">
            {(activeView === 'code' || activeView === 'split') && (
              <div
                className={`flex min-w-0 overflow-hidden ${
                  activeView === 'split'
                    ? 'w-1/2 border-r border-zinc-800'
                    : 'flex-1'
                }`}
              >
                <div className="w-52 shrink-0">
                  <FileExplorer
                    files={files}
                    selectedFile={selectedFile}
                    onSelectFile={(path) =>
                      loadFileContent(sandbox.sandboxId, path)
                    }
                    onRefresh={() => refreshFiles(sandbox.sandboxId)}
                    isLoading={isLoadingFiles}
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <CodeEditor
                    filePath={selectedFile}
                    content={fileContent}
                    isDirty={isDirty}
                    isLoading={isLoadingFile}
                    isSaving={isSavingFile}
                    justSaved={justSaved}
                    onChange={setFileContent}
                    onSave={handleSaveFile}
                  />
                </div>
              </div>
            )}

            {(activeView === 'preview' || activeView === 'split') && (
              <div
                className={`min-w-0 overflow-hidden ${
                  activeView === 'split' ? 'w-1/2' : 'flex-1'
                }`}
              >
                <PreviewPane
                  previewUrl={sandbox.previewUrl}
                  refreshKey={previewRefreshKey}
                  onRefresh={() => setPreviewRefreshKey((k) => k + 1)}
                />
              </div>
            )}
          </div>

          {/* Bottom: Terminal */}
          <div
            className={`shrink-0 transition-[height] duration-200 ${
              isTerminalCollapsed ? 'h-9' : 'h-60'
            }`}
          >
            <TerminalPanel
              sandboxId={sandbox.sandboxId}
              isCollapsed={isTerminalCollapsed}
              onToggleCollapse={() => setIsTerminalCollapsed((v) => !v)}
            />
          </div>
        </main>
      </div>
    </div>
  );
}
