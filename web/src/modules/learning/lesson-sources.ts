/** Imported provenance is untrusted plain text. Only credential-free HTTP(S) links become anchors. */
export function lessonSources(attribution?: string | null): { url: string; label: string }[] {
  const sources: { url: string; label: string }[] = [];
  for (const match of attribution?.match(/https?:\/\/[^\s<>"'\]]+/g) ?? []) {
    try {
      let candidate = match.replace(/[.,;]+$/, '');
      // API anchors contain balanced parentheses; attribution prose may add one more.
      while (candidate.endsWith(')') && candidate.split(')').length > candidate.split('(').length) {
        candidate = candidate.slice(0, -1).replace(/[.,;]+$/, '');
      }
      const url = new URL(candidate);
      if (url.username || url.password || !['http:', 'https:'].includes(url.protocol) || sources.some(source => source.url === url.href)) continue;
      const page = url.pathname.split('/').filter(Boolean).at(-1)?.replace(/\.html$/, '').replace(/[-_]/g, ' ');
      sources.push({ url: url.href, label: `${url.hostname}${page ? ' · ' + page : ''}` });
    } catch { /* Malformed imported links remain plain provenance text. */ }
  }
  return sources.slice(0, 12);
}
