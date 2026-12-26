// 🔒 Dec 26 2026 10:23 (owner: IMPORT): reads products from an Excel (.xlsx) or CSV file on the device itself; nothing is sent anywhere.
// Knows the column names of Daraz Seller Center, Shopify and WooCommerce files and plain lists (Name, Price, Stock, …, or Bangla names).
// Rows of one product (sizes / colours) become one product. No library: an .xlsx is a zip of small XML files. Own file.
import type { FoundProduct } from './productImport';

type Rows = string[][];
const FIELDS: Array<[string, RegExp]> = [
  ['group', /^(handle|parent|parent ?sku|item ?group|group ?id|product ?id|item ?id)$/],
  ['sale', /^(special ?price|sale ?price|offer ?price|discount(ed)? ?price|বিক্রয় ?মূল্য|অফার ?মূল্য)$/],
  ['old', /^(variant compare at price|compare at price|old ?price|mrp|আগের দাম)$/],
  ['price', /^(price|variant price|regular ?price|selling ?price|unit ?price|product ?price|দাম|মূল্য)( ?\(?(bdt|tk|৳|taka)\)?)?$/],
  ['name', /^(name|title|product ?(name|title)|item ?name|product ?name ?\(?(english|bangla|bengali|en|bn)\)?|পণ্যের নাম|নাম|পণ্য)$/],
  ['stock', /^(stock|quantity|qty|inventory|variant inventory qty|stock ?quantity|available ?stock|sellable ?quantity|স্টক|পরিমাণ)$/],
  ['sku', /^(sku|seller ?sku|variant sku|product ?code|code|কোড)$/],
  ['cat', /^(category|categories|type|product ?type|primary ?category|category ?name|ক্যাটাগরি|ধরন)$/],
  ['short', /^(short ?description|highlights?|সংক্ষেপ)$/],
  ['desc', /^(description|body ?\(html\)|long ?description|main ?description|product ?description|details|বিবরণ)( ?\(?(english|bangla|bengali)\)?)?$/],
  ['label', /^(option1 name|attribute 1 name)$/],
  ['option', /^(option1 value|attribute 1 value\(s\)|size|variation|variant|colou?r ?family|সাইজ)$/],
  ['photo', /^(images?|photos?|pictures?|image ?(src|url|link)|main ?image|(product ?)?images? ?\d+|ছবি)$/],
];
const key = (h: string) => h.toLowerCase().replace(/[*_\n]+/g, ' ').replace(/\s+/g, ' ').trim();
const num = (v?: string) => { const n = Number(String(v || '').replace(/[০-৯]/g, (d) => String('০১২৩৪৫৬৭৮৯'.indexOf(d))).replace(/[^\d.]/g, '')); return Number.isFinite(n) ? n : 0; };
const plain = (h: string) => { if (!/<[a-z/]/i.test(h)) return h.trim(); const d = new DOMParser().parseFromString(h.replace(/<li[^>]*>/gi, '\n• ').replace(/<br\s*\/?>|<\/(p|div|h\d|tr|ul)>/gi, '\n'), 'text/html'); d.querySelectorAll('script,style').forEach((x) => x.remove()); return (d.body.textContent || '').replace(/[ \t]+/g, ' ').replace(/\n\s*\n+/g, '\n').trim(); };

export function readCsv(t: string): Rows {
  t = t.replace(/^\ufeff/, '');
  const head = t.slice(0, t.indexOf('\n') < 0 ? undefined : t.indexOf('\n')), sep = [',', ';', '\t'].sort((a, b) => head.split(b).length - head.split(a).length)[0];
  const rows: Rows = []; let row: string[] = [], cell = '', q = false;
  for (let i = 0; i < t.length; i++) {
    const c = t[i];
    if (q) { if (c === '"') { if (t[i + 1] === '"') { cell += '"'; i++; } else q = false; } else cell += c; }
    else if (c === '"' && !cell) q = true;
    else if (c === sep) { row.push(cell); cell = ''; }
    else if (c === '\n') { row.push(cell.replace(/\r$/, '')); rows.push(row); row = []; cell = ''; }
    else cell += c;
  }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  return rows;
}

async function unzip(buf: ArrayBuffer, want: (n: string) => boolean): Promise<Record<string, string>> {
  const v = new DataView(buf), u = new Uint8Array(buf), out: Record<string, string> = {};
  let e = u.length - 22; while (e >= 0 && v.getUint32(e, true) !== 0x06054b50) e--;
  if (e < 0) throw new Error('file');
  let at = v.getUint32(e + 16, true);
  for (let i = v.getUint16(e + 10, true); i > 0 && v.getUint32(at, true) === 0x02014b50; i--) {
    const how = v.getUint16(at + 10, true), size = v.getUint32(at + 20, true), full = v.getUint32(at + 24, true), nl = v.getUint16(at + 28, true), pos = v.getUint32(at + 42, true), name = new TextDecoder().decode(u.subarray(at + 46, at + 46 + nl));
    at += 46 + nl + v.getUint16(at + 30, true) + v.getUint16(at + 32, true);
    if (!want(name)) continue;
    if (full > 60_000_000) throw new Error('big');
    const from = pos + 30 + v.getUint16(pos + 26, true) + v.getUint16(pos + 28, true), data = u.slice(from, from + size);
    out[name] = how === 0 ? new TextDecoder().decode(data) : await new Response(new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text();
  }
  return out;
}
/** every sheet of the workbook as rows of text */
export async function readXlsx(buf: ArrayBuffer): Promise<Rows[]> {
  const f = await unzip(buf, (n) => /^xl\/(sharedStrings\.xml|worksheets\/[^/]+\.xml)$/.test(n)), xml = (s: string) => new DOMParser().parseFromString(s, 'application/xml');
  const text = (el: Element) => [...el.getElementsByTagName('t')].filter((t) => (t.parentNode as Element)?.nodeName !== 'rPh').map((t) => t.textContent || '').join('');
  const words = f['xl/sharedStrings.xml'] ? [...xml(f['xl/sharedStrings.xml']).getElementsByTagName('si')].map(text) : [];
  return Object.keys(f).filter((n) => n.includes('worksheets/')).sort().map((n) => [...xml(f[n]).getElementsByTagName('row')].slice(0, 6000).map((r) => {
    const row: string[] = [];
    for (const c of Array.from(r.getElementsByTagName('c'))) {
      const a = (c.getAttribute('r') || '').replace(/\d/g, ''); let i = 0; for (const x of a) i = i * 26 + x.charCodeAt(0) - 64;
      const t = c.getAttribute('t'), val = c.getElementsByTagName('v')[0]?.textContent || '', to = a ? i - 1 : row.length;
      if (to < 400) row[to] = t === 's' ? words[Number(val)] || '' : t === 'inlineStr' ? text(c) : val;
    }
    return Array.from(row, (x) => x || '');
  }));
}

export function rowsToProducts(rows: Rows): FoundProduct[] {
  let at = -1, cols: Record<string, number[]> = {};
  for (let i = 0; i < Math.min(rows.length, 12); i++) {
    const c: Record<string, number[]> = {};
    rows[i].forEach((h, j) => { const f = FIELDS.find(([, re]) => re.test(key(h))); if (f) (c[f[0]] ||= []).push(j); });
    if (c.name && (c.price || c.sale)) { c.cat?.sort((x, y) => Number(/^type$/.test(key(rows[i][x]))) - Number(/^type$/.test(key(rows[i][y])))); at = i; cols = c; break; }
  }
  if (at < 0) return [];
  const list = new Map<string, FoundProduct>(); let last: FoundProduct | null = null, lastG = '';
  for (const r of rows.slice(at + 1)) {
    const g = (k: string) => { for (const j of cols[k] || []) if ((r[j] || '').trim()) return r[j].trim(); return ''; };
    const name = g('name').slice(0, 140), group = g('group'), pics = (cols.photo || []).flatMap((j) => (r[j] || '').split(/[\s,;|]+(?=https?:)/)).map((x) => x.trim()).filter((x) => /^https?:\/\//.test(x));
    const a = num(g('price')), s = num(g('sale')), price = s > 0 && (!a || s < a) ? s : a, old = num(g('old')) || (s > 0 && a > s ? a : 0), opt = g('option').slice(0, 40), stockText = g('stock');
    let p: FoundProduct | null = (group && list.get(group)) || (name && list.get(name)) || (!name && last && (!group || group === lastG) ? last : null) || null;
    if (!p) {
      if (!name || !(price > 0)) continue;
      const desc = plain(g('desc')).slice(0, 4000);
      p = { name, price, old: old > price ? old : null, stock: null, sku: g('sku').slice(0, 60), short: plain(g('short') || desc.split('\n')[0] || '').slice(0, 160), desc, cat: (g('cat').split(/[>/]/).pop() || '').split(',')[0].trim().slice(0, 60), images: [], label: '', options: [], optPrices: {}, specs: {}, url: '' };
      list.set(group || name, p);
    }
    p.images = [...new Set([...p.images, ...pics])].slice(0, 6);
    if (stockText) p.stock = (p.stock || 0) + Math.round(num(stockText));
    for (const o of opt.split(/\s*\|\s*|,\s*/).filter((x) => x && x !== 'Default Title')) if (!p.options.includes(o) && p.options.length < 60) { p.options.push(o); p.label ||= g('label') || (/colou?r/.test(key(rows[at][(cols.option || []).find((j) => (r[j] || '').trim()) ?? 0] || '')) ? 'Colour' : 'Size'); if (price > 0 && price !== p.price) p.optPrices[o] = price; }
    last = p; lastG = group;
  }
  return [...list.values()];
}

export async function readProductFile(file: File): Promise<FoundProduct[]> {
  if (file.size > 20 * 1024 * 1024) throw new Error('big');
  const buf = await file.arrayBuffer(), u = new Uint8Array(buf);
  if (u[0] === 0x50 && u[1] === 0x4b) { let best: FoundProduct[] = []; for (const s of await readXlsx(buf)) { const p = rowsToProducts(s); if (p.length > best.length) best = p; } return best; }
  if (u[0] === 0xd0 && u[1] === 0xcf) throw new Error('xls');
  return rowsToProducts(readCsv(new TextDecoder(u[0] === 0xff && u[1] === 0xfe ? 'utf-16le' : 'utf-8').decode(buf)));
}
