/**
 * 🔒 Dec 28 2026 10:45 (owner MD YOUSUF KHAN OK on Copy-Memory-Design.jpg): COPY MEMORY. Everything ROSE remembers about THIS person goes into one
 * file (his pen drive, his new phone) and can be brought back. Three places are read: ROSE Brain (rose_memories), Companion memory
 * (rose_companion) and the notes on this phone. No e-mail, no account number, no password or key goes into the file. Bringing back only ADDS what
 * is missing (server: rose_memory_import, his own rows only); nothing is deleted or changed. Own file; MemoryCopyCard.tsx shows it.
 */
import { supabase } from './supabase';
import { loadMemories } from '../utils/storage';

export type CopyItem = { from: 'brain' | 'companion' | 'phone'; kind: string; text: string; weight?: number; pinned?: boolean; day?: string };
const MAX = 1000;
/** never into a file, never back out of one */
const SECRET = /api[\s-]?keys?|secret|token|password|passcode|পাসওয়ার্ড|পাসওয়ার্ড|পিন ?(নম্বর|নাম্বার|কোড)|\bpin\b|\botp\b|ওটিপি|cvv|AIza[0-9A-Za-z_-]{10,}|gsk_[0-9A-Za-z]{10,}|\b\d{13,19}\b/i;
const clean = (t: unknown) => String(t ?? '').replace(/[\u0000-\u001f<>]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 1000);
export const sameKey = (t: string) => clean(t).toLowerCase().replace(/[\s।.,!?"'“”‘’()-]+/g, '');

export async function readMemory(): Promise<CopyItem[]> {
  const [{ data: a, error: e1 }, { data: b, error: e2 }] = await Promise.all([
    supabase.from('rose_memories').select('category,content,importance,pinned').order('updated_at', { ascending: false }).limit(MAX),
    supabase.from('rose_companion').select('kind,text,weight,day').neq('kind', 'mood').order('updated_at', { ascending: false }).limit(MAX),
  ]);
  if (e1 && e2) throw new Error('read');
  const all: CopyItem[] = [
    ...((a || []) as Array<{ category: string; content: string; importance: number; pinned: boolean }>).map((m) => ({ from: 'brain' as const, kind: m.category, text: clean(m.content), weight: m.importance, pinned: m.pinned })),
    ...((b || []) as Array<{ kind: string; text: string; weight: number; day: string | null }>).map((m) => ({ from: 'companion' as const, kind: m.kind, text: clean(m.text), weight: m.weight, day: m.day || undefined })),
    ...loadMemories().map((m) => ({ from: 'phone' as const, kind: 'fact', text: clean(m.text) })),
  ];
  const seen = new Set<string>();
  return all.filter((x) => { const k = sameKey(x.text); if (x.text.length < 2 || SECRET.test(x.text) || seen.has(k)) return false; seen.add(k); return true; });
}

export const fileName = (d = new Date()) => `ROSE-Memory-${d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }).replace(/\s/g, '-')}.json`;
export const fileText = (items: CopyItem[]) => JSON.stringify({ app: 'ROSE', type: 'memory-copy', version: 1, made: new Date().toISOString(), items }, null, 1);

/** the ROSE app keeps it in Download/ROSE/Memory; a computer or browser puts it in Downloads (or asks where) */
export function saveCopy(name: string, text: string): 'phone' | 'download' {
  const n = (window as unknown as { TiyaNative?: { saveFile?: (f: string, n: string, t: string, a: boolean, y: boolean) => string } }).TiyaNative;
  if (typeof n?.saveFile === 'function') {
    let r: { ok?: boolean } = {};
    try { r = JSON.parse(n.saveFile('Memory', name, text, false, true)); } catch { /* the download below */ }
    if (r.ok) return 'phone';
  }
  const url = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
  const a = document.createElement('a');
  a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 30000);
  return 'download';
}

/** the lines of a chosen file; throws 'big' or 'not_ours' */
export function parseCopy(text: string): CopyItem[] {
  if (text.length > 2_000_000) throw new Error('big');
  let j: { app?: string; type?: string; items?: unknown };
  try { j = JSON.parse(text); } catch { throw new Error('not_ours'); }
  if (j?.app !== 'ROSE' || j.type !== 'memory-copy' || !Array.isArray(j.items)) throw new Error('not_ours');
  const seen = new Set<string>();
  return (j.items as Array<Record<string, unknown>>).slice(0, MAX).map((x) => ({
    from: x?.from === 'companion' ? 'companion' as const : 'brain' as const, kind: clean(x?.kind).slice(0, 30), text: clean(x?.text),
    weight: Math.min(5, Math.max(1, Math.round(Number(x?.weight) || 3))), pinned: x?.pinned === true, day: /^\d{4}-\d{2}-\d{2}$/.test(String(x?.day || '')) ? String(x.day) : undefined,
  })).filter((x) => { const k = sameKey(x.text); if (x.text.length < 2 || SECRET.test(x.text) || seen.has(k)) return false; seen.add(k); return true; });
}
export const onlyNew = (file: CopyItem[], have: CopyItem[]) => { const h = new Set(have.map((x) => sameKey(x.text))); return file.filter((x) => !h.has(sameKey(x.text))); };

/** adds the missing lines to HIS OWN memory; gives back how many were added */
export async function bringBack(items: CopyItem[]): Promise<number> {
  let n = 0;
  for (let i = 0; i < items.length; i += 200) {
    const { data, error } = await supabase.rpc('rose_memory_import', { p_items: items.slice(i, i + 200) });
    if (error) throw error;
    n += Number(data) || 0;
  }
  return n;
}
