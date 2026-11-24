// Returns the URL only when it uses a safe browsing scheme.
//
// User-entered URLs (for example a mentor's recommended learning resource) are
// rendered into anchor hrefs that other people click. Without this check a
// value such as `javascript:...` would execute in the reader's session.
export function safeHttpUrl(value: string | undefined | null): string | null {
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:' ? parsed.toString() : null;
  } catch {
    return null;
  }
}
