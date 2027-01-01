/**
 * 🔒 HIS OWN NAME ON HIS OWN CV (owner MD YOUSUF KHAN, Jan 1 2027 23:12: an English CV came out with "ইউসুফ খান", a short name in Bangla). The writer only knew the name ROSE calls him by.
 * Now: the full name and the email of the signed-in person (his own profile row, nobody else's) go to the writer, and an English paper about HIM always carries that name as it stands there.
 * A favourite colour, a licence date or a link he never gave do not belong on a CV: taken out here, whatever the AI wrote. Own file; officeJob.ts calls it.
 */
import { supabase } from '../supabase';
import type { DocSpec } from './docx';

export type Him = { name: string; email: string };
export async function whoIsHe(): Promise<Him> {
  try {
    const u = (await supabase.auth.getSession()).data.session?.user;
    if (!u) return { name: '', email: '' };
    const { data } = await supabase.from('profiles').select('full_name,email').eq('id', u.id).maybeSingle();
    const p = data as { full_name?: string | null; email?: string | null } | null;
    return { name: String(p?.full_name || u.user_metadata?.full_name || '').replace(/\s+/g, ' ').trim(), email: String(p?.email || u.email || '').trim() };
  } catch { return { name: '', email: '' }; }
}

const n = (t: unknown) => String(t ?? '').normalize('NFC');
const BN = /[\u0980-\u09FF]/;
export const isCv = (t: string): boolean => new RegExp('সিভি|\\bcv\\b|resume|রিজিউম|curriculum'.normalize('NFC'), 'i').test(n(t));
/** the paper itself is in English (its sentences, not its names) */
export function english(d: DocSpec | null): boolean {
  const all = n((d?.blocks || []).map((b) => (b.t === 'p' || b.t === 'h' ? b.text : b.t === 'job' ? (b.points || []).join(' ') : b.t === 'list' ? (b.items || []).join(' ') : '')).join(' '));
  return (all.match(/[A-Za-z]/g) || []).length > (all.match(/[\u0980-\u09FF]/g) || []).length * 2;
}
/** for docFaults: what a reader of a CV sees at once */
export function cvFaults(task: string, d: DocSpec | null): string[] {
  const head = (d?.blocks || []).find((b) => b.t === 'head') as { name?: string; contact?: string[] } | undefined;
  if (!d || !head || !(isCv(task) || isCv(n(d.title)))) return [];
  const out: string[] = [];
  if (english(d) && BN.test(n(JSON.stringify(d.blocks)))) out.push('an English CV has no Bangla letter in it: the full name, every label, value and every [ ] hint in English');
  if (!d.blocks.some((b) => b.t === 'h' && /educat|শিক্ষা/i.test(n(b.text)))) out.push('the Education part is missing (a table; unknown facts as [ ])');
  return out;
}
const NOT_HERE = new RegExp('colou?r|favou?rite|hobby song|trade licen[sc]e|প্রিয় রং|পছন্দের রং|ট্রেড লাইসেন্স'.normalize('NFC'), 'i');
const LABEL = /^(full |candidate'?s? )?name$/i;
/** known = everything he or his notes really said; a link that is not in it was made up */
export function ownPaper(d: DocSpec, forHim: boolean, him: Him, task: string, known: string): DocSpec {
  const cv = isCv(task) || isCv(n(d.title)), en = english(d), src = n(known).toLowerCase();
  if (!cv) return d;
  const name = forHim && him.name && (!en || !BN.test(him.name)) ? him.name : '';
  return { ...d, blocks: d.blocks.map((b) => {
    if (b.t === 'head') {
      const contact = (b.contact || []).map((c) => (forHim && him.email && /^\[.*(e-?mail|ইমেইল).*\]$/i.test(n(c)) ? him.email : c))
        .filter((c) => !/https?:|www\.|github|linkedin/i.test(c) || /^\[/.test(c) || src.includes(n(c).toLowerCase().replace(/^https?:\/\//, '').replace(/\/$/, '')));
      return { ...b, name: en && name ? name : b.name, contact };
    }
    if (b.t === 'kv') return { ...b, rows: (b.rows || []).filter((r) => !NOT_HERE.test(n(r[0]))).map((r) => (en && name && LABEL.test(n(r[0]).trim()) ? [r[0], name] : r)) as typeof b.rows };
    return b;
  }) };
}
