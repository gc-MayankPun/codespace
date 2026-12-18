/**
 * Convert a flat array of file paths (e.g. ["src/App.jsx", "index.html"])
 * into a sorted nested tree of folders and files.
 */
export function buildFileTree(filePaths) {
  const root = [];

  for (const rawPath of filePaths) {
    const cleanPath = rawPath.replace(/^\/+/, '');
    if (!cleanPath) continue;

    const parts = cleanPath.split('/');
    let currentLevel = root;

    parts.forEach((part, idx) => {
      const isFile = idx === parts.length - 1;
      const fullPath = parts.slice(0, idx + 1).join('/');
      let existing = currentLevel.find((node) => node.name === part);

      if (!existing) {
        existing = {
          name: part,
          path: fullPath,
          type: isFile ? 'file' : 'folder',
          children: isFile ? undefined : [],
        };
        currentLevel.push(existing);
      }

      if (!isFile && existing.children) {
        currentLevel = existing.children;
      }
    });
  }

  const sortNodes = (nodes) => {
    nodes.sort((a, b) => {
      if (a.type !== b.type) {
        return a.type === 'folder' ? -1 : 1;
      }
      return a.name.localeCompare(b.name);
    });
    for (const node of nodes) {
      if (node.children) sortNodes(node.children);
    }
    return nodes;
  };

  return sortNodes(root);
}
