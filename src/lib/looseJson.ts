/**
 * 🔒 Dec 27 2026 17:35 (test on his laptop: the picture was read, but the answer was cut off in the middle and was thrown away). A cut or untidy JSON
 * answer still gives the whole fields it holds; a plain sentence without JSON is the answer itself. Own file; pcEyes.ts uses it.
 */
export function looseJson(t: string): Record<string, unknown> | null {
  const s = String(t || '').trim();
  if (!s) return null;
  try { const j = JSON.parse(s.match(/\{[\s\S]*\}/)?.[0] || 'null'); if (j) return j; } catch { /* cut or untidy */ }
  const o: Record<string, unknown> = {};
  for (const m of s.matchAll(/"(app|page|where|what|blocked_by|answer)"\s*:\s*"((?:[^"\\]|\\.)*)"/g)) o[m[1]] = m[2].replace(/\\n/g, ' ').replace(/\\(.)/g, '$1');
  if (o.what || o.answer) return o;
  return !s.includes('{') && s.length > 15 ? { what: s.slice(0, 500), answer: s.slice(0, 500) } : null;
}
