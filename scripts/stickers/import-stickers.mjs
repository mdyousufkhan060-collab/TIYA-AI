#!/usr/bin/env node
// MY ROSE BD Editing — sticker importer (owner, Dec 24 2026).
// Reads a manifest (CSV or JSON), keeps only items whose licence allows use inside our app, checks each file
// (format, size, transparent background, file size), and writes public/edit/data/stickers-extra.json for the Stickers panel.
// It never downloads from websites: put the files you are allowed to use (official packs, API exports you own) on disk first.
// Usage:  node scripts/stickers/import-stickers.mjs manifest.csv  [--out public/edit/data/stickers-extra.json] [--min 256] [--max-kb 400]
import fs from 'node:fs';
import path from 'node:path';

const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const SRC = args.find(a => !a.startsWith('--') && !args[args.indexOf(a) - 1]?.startsWith('--'));
const OUT = opt('--out', 'public/edit/data/stickers-extra.json');
const MIN = +opt('--min', 256), MAXKB = +opt('--max-kb', 400);
if (!SRC) { console.error('Give a manifest file: node import-stickers.mjs manifest.csv'); process.exit(1); }

// licences that let us ship the file inside the app's sticker library (others are refused)
const OK = new Set(['CC0-1.0', 'MIT', 'Apache-2.0', 'OFL-1.1', 'CC-BY-4.0', 'CC-BY-SA-4.0', 'Lottie-Simple', 'OWN']);
const NEED_CREDIT = new Set(['CC-BY-4.0', 'CC-BY-SA-4.0']);
const CATS = new Set(['Trending', 'Love', 'Party', 'Islamic', 'Shop & Sale', 'Smileys', 'People', 'Animals & Nature', 'Food & Drink', 'Travel', 'Activities', 'Objects', 'Symbols', 'Arrows', 'Flags', 'Social', 'Callouts', 'Titles', 'Widgets', 'FX', 'Shapes', 'Frames', 'Text']);
const FORMATS = new Set(['svg', 'png', 'webp', 'lottie', 'gif']);

function parseCSV(txt) {
  const rows = []; let row = [], cell = '', q = false;
  for (let i = 0; i < txt.length; i++) {
    const ch = txt[i];
    if (q) { if (ch === '"' && txt[i + 1] === '"') { cell += '"'; i++; } else if (ch === '"') q = false; else cell += ch; continue; }
    if (ch === '"') q = true; else if (ch === ',') { row.push(cell); cell = ''; } else if (ch === '\n' || ch === '\r') { if (ch === '\r' && txt[i + 1] === '\n') i++; row.push(cell); cell = ''; if (row.some(c => c !== '')) rows.push(row); row = []; } else cell += ch;
  }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  const [head, ...body] = rows; return body.map(r => Object.fromEntries(head.map((h, i) => [h.trim(), (r[i] ?? '').trim()])));
}
function load(file) {
  const txt = fs.readFileSync(file, 'utf8');
  const list = file.endsWith('.json') ? JSON.parse(txt) : parseCSV(txt);
  return list.map(r => ({ ...r, tags: Array.isArray(r.tags) ? r.tags : String(r.tags || '').split(/[|;]/).map(s => s.trim()).filter(Boolean), animated: r.animated === true || r.animated === 'true' }));
}
// read size + transparency from the file header (no extra packages needed)
function inspect(fp, format) {
  const b = fs.readFileSync(fp), info = { bytes: b.length };
  if (format === 'png') {
    if (b.toString('ascii', 1, 4) !== 'PNG') throw new Error('not a PNG');
    info.width = b.readUInt32BE(16); info.height = b.readUInt32BE(20);
    const ct = b[25]; info.has_alpha = ct === 4 || ct === 6 || b.includes(Buffer.from('tRNS'));
  } else if (format === 'webp') {
    if (b.toString('ascii', 0, 4) !== 'RIFF' || b.toString('ascii', 8, 12) !== 'WEBP') throw new Error('not a WebP');
    const kind = b.toString('ascii', 12, 16);
    if (kind === 'VP8X') { info.has_alpha = !!(b[20] & 0x10); info.width = 1 + b.readUIntLE(24, 3); info.height = 1 + b.readUIntLE(27, 3); info.animated_file = !!(b[20] & 0x02); }
    else if (kind === 'VP8L') { const v = b.readUInt32LE(21); info.width = 1 + (v & 0x3fff); info.height = 1 + ((v >> 14) & 0x3fff); info.has_alpha = !!((v >> 28) & 1); }
    else { info.width = b.readUInt16LE(26) & 0x3fff; info.height = b.readUInt16LE(28) & 0x3fff; info.has_alpha = false; }
  } else if (format === 'gif') {
    if (b.toString('ascii', 0, 3) !== 'GIF') throw new Error('not a GIF');
    info.width = b.readUInt16LE(6); info.height = b.readUInt16LE(8); info.has_alpha = b.includes(Buffer.from([0x21, 0xf9])); // graphic control block (may hold transparency)
  } else if (format === 'svg') {
    const s = b.toString('utf8'); if (!/<svg[\s>]/i.test(s)) throw new Error('not an SVG');
    if (/<script|on\w+\s*=|javascript:/i.test(s)) throw new Error('SVG has scripts — refused for safety');
    const vb = s.match(/viewBox\s*=\s*["']\s*[-\d.]+[\s,]+[-\d.]+[\s,]+([\d.]+)[\s,]+([\d.]+)/i);
    info.width = vb ? Math.round(+vb[1]) : 0; info.height = vb ? Math.round(+vb[2]) : 0; info.has_alpha = true; info.vector = true;
  } else if (format === 'lottie') {
    const j = JSON.parse(b.toString('utf8')); if (!j.layers || !j.fr) throw new Error('not a Lottie JSON');
    info.width = j.w; info.height = j.h; info.has_alpha = true; info.vector = true; info.animated_file = true;
  }
  return info;
}

const rows = load(SRC), out = [], bad = [], seen = new Set(), credits = new Map();
for (const r of rows) {
  const why = [];
  if (!r.id || !/^[a-z0-9][a-z0-9._-]{1,80}$/.test(r.id)) why.push('bad id');
  if (seen.has(r.id)) why.push('duplicate id'); seen.add(r.id);
  if (!r.title) why.push('no title');
  if (!CATS.has(r.category)) why.push('unknown category ' + r.category);
  if (!r.tags.length) why.push('no tags');
  if (!FORMATS.has(r.format)) why.push('format must be svg/png/webp/lottie/gif');
  if (!OK.has(r.license)) why.push('licence not allowed in the app: ' + r.license);
  if (NEED_CREDIT.has(r.license) && !r.author) why.push('licence needs credit but author is empty');
  if (!/^https?:\/\//.test(r.source_url || '')) why.push('no source_url');
  let info = {};
  const isUrl = /^https?:\/\//.test(r.file_path || '');
  if (!why.length && !isUrl) {
    if (!fs.existsSync(r.file_path)) why.push('file missing: ' + r.file_path);
    else try {
      info = inspect(r.file_path, r.format);
      if (!info.vector && Math.min(info.width, info.height) < MIN) why.push(`too small ${info.width}×${info.height} (min ${MIN}px)`);
      if (!info.has_alpha) why.push('no transparent background');
      if (info.bytes > MAXKB * 1024) why.push(`file too big ${(info.bytes / 1024) | 0} KB (max ${MAXKB} KB)`);
    } catch (e) { why.push(e.message); }
  }
  if (why.length) { bad.push({ id: r.id, why }); continue; }
  if (NEED_CREDIT.has(r.license)) credits.set(`${r.pack || r.author} (${r.license})`, r.source_url);
  out.push({ id: r.id, n: r.title, bn: r.title_bn || '', c: r.category, t: r.tags, f: r.format, a: r.animated || !!info.animated_file, l: r.license, by: r.author || '', src: r.source_url,
    url: isUrl ? r.file_path : '/' + path.posix.relative('public', r.file_path.split(path.sep).join('/')), w: info.width || null, h: info.height || null });
}
fs.mkdirSync(path.dirname(OUT), { recursive: true });
fs.writeFileSync(OUT, JSON.stringify({ made: new Date().toISOString(), count: out.length, credits: [...credits].map(([name, url]) => ({ name, url })), items: out }));
console.log(`✓ ${out.length} stickers written to ${OUT}`);
if (bad.length) { console.log(`✗ ${bad.length} refused:`); for (const b of bad.slice(0, 50)) console.log('  ' + b.id + ': ' + b.why.join('; ')); if (bad.length > 50) console.log(`  …and ${bad.length - 50} more`); }
