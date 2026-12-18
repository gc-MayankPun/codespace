const getAgentBaseUrl = (sandboxId) => `http://${sandboxId}.agent.localhost`;

/**
 * Create and start a new sandbox environment.
 * Proxied through Vite `/api` -> `http://localhost/api`.
 */
export async function startSandbox() {
  const res = await fetch('/api/sandbox/start', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => '');
    throw new Error(errText || `Failed to start sandbox (${res.status})`);
  }

  return res.json();
}

/**
 * List all files in the sandbox workspace.
 */
export async function listFiles(sandboxId) {
  const res = await fetch(`${getAgentBaseUrl(sandboxId)}/list-files`);
  if (!res.ok) {
    throw new Error(`Failed to list files (${res.status})`);
  }
  const data = await res.json();
  return Array.isArray(data.files) ? data.files : [];
}

/**
 * Read one or more files from the sandbox workspace.
 * Returns a map of normalized filePath -> content.
 */
export async function readFile(sandboxId, filePath) {
  const cleanPath = filePath.replace(/^\/+/, '');
  const res = await fetch(
    `${getAgentBaseUrl(sandboxId)}/read-files?files=${encodeURIComponent(cleanPath)}`,
  );
  if (!res.ok) {
    throw new Error(`Failed to read file "${cleanPath}" (${res.status})`);
  }
  const data = await res.json();
  const filesArray = Array.isArray(data.files) ? data.files : [];

  for (const entry of filesArray) {
    if (entry && typeof entry === 'object') {
      const direct = entry[cleanPath] ?? entry[`/${cleanPath}`];
      if (typeof direct === 'string') return direct;
      const firstVal = Object.values(entry)[0];
      if (typeof firstVal === 'string') return firstVal;
    }
  }

  return '';
}

/**
 * Update one or more files in the sandbox workspace.
 */
export async function updateFiles(sandboxId, updates) {
  const normalizedUpdates = updates.map(({ file, content }) => ({
    file: file.replace(/^\/+/, ''),
    content,
  }));

  const res = await fetch(`${getAgentBaseUrl(sandboxId)}/update-files`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ updates: normalizedUpdates }),
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => '');
    throw new Error(errText || `Failed to update files (${res.status})`);
  }

  return res.json().catch(() => ({}));
}

/**
 * Invoke the AI agent with SSE streaming response.
 * Calls `onEvent(text)` for each parsed SSE data payload.
 */
export async function invokeAiStream({
  message,
  projectId,
  onEvent,
  onDone,
  onError,
  signal,
}) {
  try {
    const res = await fetch('/api/ai/invoke', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'text/event-stream',
      },
      body: JSON.stringify({ message, projectId }),
      signal,
    });

    if (!res.ok) {
      const errText = await res.text().catch(() => '');
      throw new Error(errText || `AI request failed (${res.status})`);
    }

    if (!res.body) {
      throw new Error('ReadableStream not supported in this browser.');
    }

    const reader = res.body.getReader();
    const decoder = new TextDecoder('utf-8');
    let buffer = '';

    const processLine = (rawLine) => {
      const line = rawLine.replace(/\r$/, '');
      if (!line.trim()) return;

      // Ignore SSE comments/event names/ids if not needed, extract data:
      if (line.startsWith('event:') || line.startsWith('id:') || line.startsWith(':')) {
        return;
      }

      let payload = line.startsWith('data:') ? line.slice(5).trimStart() : line;
      if (!payload || payload === '[DONE]' || payload === '(empty)') {
        return;
      }

      // Handle JSON-wrapped SSE payloads if the backend sends JSON
      if (payload.startsWith('{') || payload.startsWith('[')) {
        try {
          const parsed = JSON.parse(payload);
          if (typeof parsed === 'string') {
            payload = parsed;
          } else if (parsed && typeof parsed === 'object') {
            payload =
              parsed.message ??
              parsed.content ??
              parsed.text ??
              parsed.delta ??
              JSON.stringify(parsed);
          }
        } catch {
          // Keep raw payload if not valid JSON
        }
      }

      if (payload && payload !== '(empty)') {
        onEvent?.(payload);
      }
    };

    while (true) {
      const { value, done } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n');
      buffer = lines.pop() ?? '';

      for (const line of lines) {
        processLine(line);
      }
    }

    if (buffer.trim()) {
      processLine(buffer);
    }

    onDone?.();
  } catch (err) {
    if (err.name === 'AbortError') return;
    onError?.(err);
  }
}

export function getAgentSocketUrl(sandboxId) {
  return getAgentBaseUrl(sandboxId);
}
