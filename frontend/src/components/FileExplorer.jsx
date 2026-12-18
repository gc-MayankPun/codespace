import { useMemo, useState } from 'react';
import {
  ChevronRight,
  ChevronDown,
  FileCode2,
  Folder,
  FolderOpen,
  RefreshCw,
} from 'lucide-react';
import { buildFileTree } from '../utils/fileTree';

function TreeNode({
  node,
  depth,
  selectedFile,
  onSelectFile,
  expandedFolders,
  onToggleFolder,
}) {
  const isFolder = node.type === 'folder';
  const isExpanded = expandedFolders.has(node.path);
  const isSelected = !isFolder && selectedFile === node.path;

  return (
    <div>
      <button
        type="button"
        onClick={() =>
          isFolder ? onToggleFolder(node.path) : onSelectFile(node.path)
        }
        style={{ paddingLeft: `${depth * 12 + 10}px` }}
        className={`flex w-full cursor-pointer items-center gap-1.5 py-1 pr-2 text-left text-xs transition ${
          isSelected
            ? 'bg-indigo-500/15 font-medium text-indigo-300'
            : 'text-zinc-400 hover:bg-zinc-800/70 hover:text-zinc-200'
        }`}
      >
        {isFolder ? (
          <>
            {isExpanded ? (
              <ChevronDown className="h-3.5 w-3.5 shrink-0 text-zinc-500" />
            ) : (
              <ChevronRight className="h-3.5 w-3.5 shrink-0 text-zinc-500" />
            )}
            {isExpanded ? (
              <FolderOpen className="h-3.5 w-3.5 shrink-0 text-amber-400/90" />
            ) : (
              <Folder className="h-3.5 w-3.5 shrink-0 text-amber-400/80" />
            )}
          </>
        ) : (
          <>
            <span className="w-3.5 shrink-0" />
            <FileCode2 className="h-3.5 w-3.5 shrink-0 text-sky-400/80" />
          </>
        )}
        <span className="truncate">{node.name}</span>
      </button>

      {isFolder && isExpanded && node.children && (
        <div>
          {node.children.map((child) => (
            <TreeNode
              key={child.path}
              node={child}
              depth={depth + 1}
              selectedFile={selectedFile}
              onSelectFile={onSelectFile}
              expandedFolders={expandedFolders}
              onToggleFolder={onToggleFolder}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export default function FileExplorer({
  files,
  selectedFile,
  onSelectFile,
  onRefresh,
  isLoading,
}) {
  const [expandedFolders, setExpandedFolders] = useState(
    () => new Set(['src', 'src/components', 'public']),
  );

  const tree = useMemo(() => buildFileTree(files), [files]);

  const handleToggleFolder = (folderPath) => {
    setExpandedFolders((prev) => {
      const next = new Set(prev);
      if (next.has(folderPath)) {
        next.delete(folderPath);
      } else {
        next.add(folderPath);
      }
      return next;
    });
  };

  return (
    <div className="flex h-full flex-col border-r border-zinc-800 bg-zinc-950">
      <div className="flex h-9 shrink-0 items-center justify-between border-b border-zinc-800 px-3">
        <span className="text-[11px] font-semibold tracking-wider text-zinc-400 uppercase">
          Explorer
        </span>
        <button
          type="button"
          onClick={onRefresh}
          disabled={isLoading}
          title="Refresh files"
          className="cursor-pointer rounded p-1 text-zinc-400 transition hover:bg-zinc-800 hover:text-zinc-200 disabled:opacity-50"
        >
          <RefreshCw
            className={`h-3.5 w-3.5 ${isLoading ? 'animate-spin' : ''}`}
          />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto py-1.5">
        {tree.length === 0 ? (
          <p className="px-3 py-4 text-xs text-zinc-500">
            {isLoading ? 'Loading files...' : 'No files found'}
          </p>
        ) : (
          tree.map((node) => (
            <TreeNode
              key={node.path}
              node={node}
              depth={0}
              selectedFile={selectedFile}
              onSelectFile={onSelectFile}
              expandedFolders={expandedFolders}
              onToggleFolder={handleToggleFolder}
            />
          ))
        )}
      </div>
    </div>
  );
}
