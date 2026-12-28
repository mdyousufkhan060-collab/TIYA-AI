/** 🔒 Dec 28 2026 23:42 (owner): the shop admin in two languages, one button beside the moon. বাংলা = every label Bangla, English = every line English.
 *  Nobody chose yet = the admin as it always was. The pages stay as they are written; a text is changed while it is put on the screen (words in lang/, loaded
 *  only when needed). What the shop itself wrote (names, products, messages, boxes to write in) and what gets printed is never changed. Own file. */
import { useEffect, useState } from 'react';

const KEY = 'rose_admin_lang', BN = /[\u0980-\u09FF]/, EN = /[A-Za-z]{2}/, SKIP = 'script,style,textarea,[contenteditable],[data-raw],iframe';
export type AdminLang = '' | 'bn' | 'en';
export const adminLang = (): AdminLang => { try { const v = localStorage.getItem(KEY); return v === 'bn' || v === 'en' ? v : ''; } catch { return ''; } };
const norm = (s: string) => s.replace(/\s+/g, ' ').trim().toLowerCase();
const dig = (s: string) => s.replace(/\d/g, (d) => '০১২৩৪৫৬৭৮৯'[+d]);
const MON: Record<string, string> = { january: 'জানুয়ারি', february: 'ফেব্রুয়ারি', march: 'মার্চ', april: 'এপ্রিল', may: 'মে', june: 'জুন', july: 'জুলাই', august: 'আগস্ট', september: 'সেপ্টেম্বর', october: 'অক্টোবর', november: 'নভেম্বর', december: 'ডিসেম্বর', jan: 'জানু', feb: 'ফেব্রু', mar: 'মার্চ', apr: 'এপ্রিল', jun: 'জুন', jul: 'জুলাই', aug: 'আগস্ট', sep: 'সেপ্টে', oct: 'অক্টো', nov: 'নভে', dec: 'ডিসে' };

function words(txt: string): Map<string, string> {
  const m = new Map<string, string>();
  txt.split('\n').forEach((l) => { const at = l.indexOf(' ==> ') > 0 ? [l.indexOf(' ==> '), 5] : [l.indexOf(' = '), 3]; if (at[0] > 0) m.set(norm(l.slice(0, at[0])), l.slice(at[0] + at[1]).trim()); });
  return m;
}
function change(s: string, m: Map<string, string>, bn: boolean): string {
  const t = s.trim(); if (!t) return s;
  const put = (x: string) => s.replace(t, () => x), hit = m.get(norm(t));
  if (hit) return put(hit);
  if (!bn) return s;
  if (!EN.test(t)) return /\d/.test(t) && /^[৳\s\d.,:%×x+\-–−·()#/★☆]+$/.test(t) && t.replace(/\D/g, '').length < 9 ? put(dig(t)) : s; // a price or a count, never a phone number
  let r = /^([\d,.]+) (.+)$/.exec(t); if (r && m.get(norm(r[2]))) return put(`${dig(r[1])} ${m.get(norm(r[2]))}`);
  r = /^(of|last|\+) ([\d,]+)$/i.exec(t); if (r) return put(r[1].toLowerCase() === 'of' ? `মোট ${dig(r[2])}` : `${r[1] === '+' ? '+' : 'শেষ'} ${dig(r[2])}টা`);
  r = /^([\d,]+) of ([\d,]+)$/.exec(t); if (r) return put(`${dig(r[2])}-এর ${dig(r[1])}`);
  r = /^Search ([\d,]+) customers: name, phone, district$/i.exec(t); if (r) return put(`${dig(r[1])} জন কাস্টমারে খুঁজুন: নাম, ফোন, জেলা`);
  r = /^· ([\d,]+) left$/.exec(t); if (r) return put(`· আরো ${dig(r[1])}টা দেওয়া যাবে`);
  if (/^[\d\s–\-,:]*((jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*|am|pm|[\d\s–\-,:])+$/i.test(t) && /\d/.test(t)) return put(dig(t.replace(/[A-Za-z]+/g, (w) => MON[w.toLowerCase()] || w)));
  if (t.includes(' · ')) { const p = t.split(' · '), q = p.map((x) => m.get(norm(x)) || (EN.test(x) ? '' : dig(x))); if (q.every(Boolean)) return put(q.join(' · ')); }
  return s;
}

/** keeps everything under `root` in the chosen language */
async function run(root: HTMLElement, l: 'bn' | 'en', alive: () => boolean): Promise<MutationObserver | null> {
  const m = words(l === 'bn' ? (await import('./lang/adminBn')).ADMIN_BN : (await import('./lang/adminEn')).ADMIN_EN); if (!alive()) return null;
  const want = l === 'bn' ? /[A-Za-z\d]/ : BN, AT = ['placeholder', 'title', 'aria-label'];
  const one = (n: Node) => {
    if (n.nodeType === 3) { const v = n.nodeValue || ''; if (!want.test(v) || (n.parentElement && n.parentElement.closest(SKIP))) return; const t = change(v, m, l === 'bn'); if (t !== v) n.nodeValue = t; return; }
    if (!(n instanceof Element) || n.matches(SKIP)) { if (n instanceof HTMLTextAreaElement) attrs(n); return; }
    attrs(n); n.childNodes.forEach(one);
  };
  const attrs = (e: Element) => AT.forEach((k) => { const v = e.getAttribute(k); if (v && want.test(v)) { const t = change(v, m, l === 'bn'); if (t !== v) e.setAttribute(k, t); } });
  one(root);
  const o = new MutationObserver((list) => list.forEach((x) => { if (x.type === 'childList') x.addedNodes.forEach(one); else if (x.type === 'attributes') attrs(x.target as Element); else one(x.target); }));
  o.observe(root, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: AT });
  return o;
}
/** used once, by the frame of the admin; a new choice opens the page again so every text starts clean */
export function useAdminLang(ref: React.RefObject<HTMLElement | null>, first: AdminLang): [AdminLang, () => void] {
  const [mine] = useState<AdminLang>(adminLang), l = mine || first; // 23:49 (owner): MY ROSE FASHION starts in English
  useEffect(() => {
    if (!l || !ref.current) return; let on = true, o: MutationObserver | null = null;
    void run(ref.current, l, () => on).then((x) => { if (on) o = x; else x?.disconnect(); });
    return () => { on = false; o?.disconnect(); };
  }, [l, ref]);
  return [l, () => { try { localStorage.setItem(KEY, l === 'bn' ? 'en' : 'bn'); } catch { /* private window */ } window.location.reload(); }];
}
