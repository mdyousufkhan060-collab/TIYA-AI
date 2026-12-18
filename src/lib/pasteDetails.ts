/**
 * 🔒 PASTE FULL DETAILS (owner MD YOUSUF KHAN, Dec 18 2026, mockup Paste-details-mockup OK; "টোকেন খরচ হবে কিনা মাথায় রেখে").
 * The shop owner pastes one block of product text (copied from anywhere) and this splits it into the Add Product boxes:
 * name · short description · full description · PRODUCT INFO (the shop kind's spec boxes) · size options.
 * FREE: no AI, no tokens — it reads the text itself (label lines like "GSM: 180", "ফেব্রিক - কটন", sentences, lists).
 * Price and stock are NEVER touched (the owner gives them). Own file; used by components/workspace/PasteDetails.tsx.
 */
export type SpecField = [string, string, string, string]; // key, English label, Bangla label, example
export type PasteResult = { name?: string; short?: string; full?: string; specs: Record<string, string>; options?: string[]; optionsLabel?: string };

const norm = (s: string) => s.toLowerCase().replace(/[\s_().\-–—/]+/g, '').trim();

// extra words for spec keys used by the shop kinds (public/demos/stores.js ROSE_KINDS)
const SYN: Record<string, string[]> = {
  fabric: ['ফেব্রিক', 'ফেব্রিক্স', 'কাপড়', 'কাপড়', 'ম্যাটেরিয়াল', 'material', 'fabrics', 'cloth', 'gsm', 'জিএসএম', 'কাপড়েরধরন'],
  fit: ['ফিট', 'fitting', 'কাট'],
  care: ['যত্ন', 'ধোয়া', 'ধোয়ারনিয়ম', 'wash', 'washing', 'washcare', 'care'],
  origin: ['তৈরি', 'মেডইন', 'madein', 'country', 'দেশ', 'উৎস', 'origin'],
  material: ['উপকরণ', 'কাঠ', 'ম্যাটেরিয়াল', 'material', 'ফেব্রিক'],
  colour: ['রং', 'রঙ', 'color', 'colour', 'কালার'],
  warranty: ['ওয়ারেন্টি', 'ওয়ারেন্টি', 'গ্যারান্টি', 'guarantee'],
  brand: ['ব্র্যান্ড', 'ব্রান্ড', 'brand'],
  model: ['মডেল', 'model'],
  weight: ['ওজন', 'weight', 'নেটওজন', 'netweight'],
  expiry: ['মেয়াদ', 'মেয়াদ', 'expiry', 'expire', 'bestbefore'],
  storage: ['রাখারনিয়ম', 'storage', 'সংরক্ষণ'],
  ingredients: ['উপকরণ', 'ingredients', 'ingredient'],
  size: ['মাপ', 'size', 'dimension', 'dimensions'],
};
const NAME = ['নাম', 'পণ্যেরনাম', 'প্রোডাক্টনেম', 'productname', 'name', 'title', 'টাইটেল'];
const SHORT = ['সংক্ষেপ', 'ছোটবর্ণনা', 'শর্টডেসক্রিপশন', 'short', 'shortdescription', 'summary'];
const FULL = ['বিবরণ', 'বর্ণনা', 'ডেসক্রিপশন', 'description', 'details', 'ডিটেইলস', 'ডিটেলস', 'fulldescription'];
const SIZE = ['সাইজ', 'সাইজসমূহ', 'size', 'sizes', 'availablesize', 'availablesizes'];
const SKIP = ['দাম', 'মূল্য', 'প্রাইস', 'price', 'স্টক', 'stock', 'অফার', 'offerprice', 'regularprice', 'saleprice', 'ডিসকাউন্ট', 'discount'];

const hit = (label: string, list: string[]) => list.some((w) => label === norm(w));

/** split the pasted text into the product boxes; fields = the shop kind's PRODUCT INFO boxes (may be empty) */
export function splitDetails(text: string, fields: SpecField[]): PasteResult {
  const out: PasteResult = { specs: {} };
  const lines = String(text || '').replace(/\r/g, '').split('\n').map((l) => l.replace(/^[\s•●▪◆★✔✅☑️*\-–]+/, '').trim()).filter(Boolean);
  const free: string[] = []; // lines that are not "label: value"
  const extra: string[] = []; // label lines with no box of their own → kept in the full description
  for (const l of lines) {
    const c = l.match(/^([^:：]{1,32}?)\s*[:：]\s*(.+)$/);
    const d = c ? null : l.match(/^([^\-–—]{1,24}?)\s+[\-–—]\s+(.{1,80})$/);
    const m = c || d;
    if (!m || /https?$/i.test(m[1])) { free.push(l); continue; }
    const label = norm(m[1]); const value = m[2].trim();
    const known = [SKIP, NAME, SHORT, FULL, SIZE].some((w) => hit(label, w)) || fields.some((x) => label === norm(x[0]) || label === norm(x[1]) || label === norm(x[2]) || (SYN[x[0]] || []).some((w) => label === norm(w)));
    if (d && !known) { free.push(l); continue; } // "Cotton Shirt – Blue" is a name, not a label
    if (hit(label, SKIP)) continue; // price / stock are the owner's
    if (hit(label, NAME) && !out.name) { out.name = value; continue; }
    if (hit(label, SHORT) && !out.short) { out.short = value; continue; }
    if (hit(label, FULL)) { free.push(value); continue; }
    if (hit(label, SIZE) && !fields.some((f) => f[0] === 'size')) {
      const opts = value.split(/[,，/|]|\s+ও\s+|\s+and\s+/i).map((x) => x.trim()).filter((x) => x && x.length <= 20);
      if (opts.length) { out.options = opts.slice(0, 20); out.optionsLabel = 'Size'; }
      extra.push(`${m[1].trim()}: ${value}`);
      continue;
    }
    const f = fields.find((x) => label === norm(x[0]) || label === norm(x[1]) || label === norm(x[2]) || (SYN[x[0]] || []).some((w) => label === norm(w)));
    if (f) {
      // GSM goes with the fabric ("100% cotton, 180 GSM")
      const v = /^(gsm|জিএসএম)$/.test(label) && !/gsm/i.test(value) ? `${value} GSM` : value;
      out.specs[f[0]] = out.specs[f[0]] ? `${out.specs[f[0]]}, ${v}` : v;
      extra.push(`${m[1].trim()}: ${value}`);
      continue;
    }
    extra.push(`${m[1].trim()}: ${value}`);
  }
  if (!out.name && free.length) out.name = free.shift()!.replace(/[।.!]+$/, '').slice(0, 120);
  const body = free.join(' ').replace(/\s+/g, ' ').trim();
  if (!out.short) {
    const first = (body.match(/^.+?[।.!?](\s|$)/)?.[0] || body).trim();
    if (first) out.short = first.length > 160 ? first.slice(0, 157).replace(/\s+\S*$/, '') + '…' : first;
  }
  const full = [free.join('\n'), extra.join('\n')].filter(Boolean).join('\n\n').trim();
  if (full) out.full = full;
  return out;
}
