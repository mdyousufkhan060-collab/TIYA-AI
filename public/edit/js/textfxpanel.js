// MY ROSE BD Editing — Text effects + Text template panel, laid out like CapCut's Text tab (owner, Dec 24 2026).
// Two tabs (Text effects · Text template), CapCut's sections in CapCut's order, picture tiles.
// Text effects: tap = the selected text gets that word-art look (or a new text is added with it). 22 × 40 = 880 looks.
// Text template: tap = a ready design is added (own words for each section, Edit to change). 37 × 15 = 555 designs.
import { S, change, uid } from './store.js';
import * as player from './player.js';
import { openPanel, toast } from './tools.js';
import { drawText } from './render.js';
import { WA_SECTIONS, WA_PER, waStyle, waCount, waName } from './textfx.js';
import { TT_SECTIONS } from './texttpldata.js';
import { ensureFonts } from './fonts.js';
import { newTpl, newTplCount } from './tpldraw.js'; // 🔒 Dec 25 2026: 3,800 more templates
export const ttCount = si => TT_SECTIONS[si][1].length + newTplCount(TT_SECTIONS[si][0]);

const el = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; };
let tab = 'fx', secFx = 0, secTt = 0;

// ---------- templates: own words × own looks ----------
const TT_WA = { Christmas: 'Christmas', 'Vision Board': 'Pink', Classic: 'Classic', NEW: 'NEW', Hits: 'Hits', Ducky: 'Ducky', Icons: 'Classic', Title: 'Trending', '3D': 'Metal', Retro: 'Glow', Advertisement: 'Red', 'Social media': 'Blue', Vlog: 'Yellow', Tag: 'Purple', Chapter: 'Mono', Daily: 'Textured', Travel: 'Blue', Autumn: 'Food', Life: 'Green', Makeup: 'Pink', Spark: 'Metal', Music: 'Glow', Sports: 'Animation', Festival: 'New Year', Caption: 'Classic', Message: 'Classic', Game: 'Animation', News: 'Red', Time: 'Mono', Technology: 'Glow', Food: 'Food', Summer: 'Yellow', Kaomoji: 'Multicolor', Campus: 'Textile Art', Pet: 'Ducky', Outro: 'Trending' };
const PLATES = {
  Advertisement: ['tag', 'box', 'banner', 'none'], 'Social media': ['box', 'none', 'bubble'], News: ['news', 'banner', 'lower'], Message: ['bubble', 'bubble', 'box'], Caption: ['box', 'none', 'bubble'],
  Title: ['lower', 'none', 'box', 'banner', 'underline'], Icons: ['box', 'bubble', 'tag', 'none'], Chapter: ['box', 'underline', 'outline'], Tag: ['box', 'none'], Time: ['box', 'none', 'outline'], Vlog: ['none', 'underline', 'box'],
};
const isBn = s => /[\u0980-\u09FF]/.test(s);
// Dec 24 2026 23:42 (owner's recording): every template in letters that suit it, not all in Poppins
const TF = ['Lilita One', 'Bangers', 'Luckiest Guy', 'Archivo Black', 'Pacifico', 'Titan One', 'Racing Sans One', 'Anton', 'Rammetto One', 'Lobster', 'Chewy', 'Bowlby One', 'Kaushan Script', 'Baloo 2', 'Shrikhand', 'Oleo Script', 'Black Ops One', 'Bagel Fat One', 'Permanent Marker', 'Carter One', 'Paytone One', 'Knewave', 'Playfair Display'];
const TBN = ['Hind Siliguri', 'Baloo Da 2', 'Atma', 'Galada', 'Anek Bangla', 'Hind Siliguri', 'Noto Serif Bengali'];
export function ttTemplate(si, i) {
  const [sec, words] = TT_SECTIONS[si]; if (i >= words.length) return newTpl(sec, i - words.length, words); const text = words[i];
  const plates = PLATES[sec] || ['none', 'none', 'box', 'underline', 'outline'];
  const pt = plates[i % plates.length];
  const wa = waStyle(TT_WA[sec] || 'Trending', (i * 7 + si) % WA_PER);
  const col = ['#e11d48', '#111111', '#facc15', '#1877f2', '#16a34a', '#ffffff'][(i + si) % 6];
  const plate = pt === 'none' ? null : { type: pt, color: pt === 'box' && sec === 'Caption' ? 'rgba(0,0,0,.6)' : col, accent: col === '#ffffff' ? '#e11d48' : '#ffffff' };
  const plain = plate && ['box', 'tag', 'bubble', 'news', 'lower', 'banner'].includes(pt);
  const t = { text, font: isBn(text) ? TBN[(i + si) % TBN.length] : TF[(i * 5 + si * 3) % TF.length], weight: 800, size: text.length > 18 ? 70 : text.length > 10 ? 96 : 130, x: 0.5, y: pt === 'news' || pt === 'lower' ? 0.82 : 0.5 };
  if (plain) { t.color = col === '#ffffff' || col === '#facc15' ? '#111111' : '#ffffff'; t.plate = plate; }
  else { t.wa = wa; if (plate) t.plate = plate; }
  if (i % 4 === 1 && !plain) t.sub = sec === 'Outro' ? 'MY ROSE BD' : sec;
  return t;
}

// ---------- tiles ----------
const TC = document.createElement('canvas'); TC.width = TC.height = 900; const TX = TC.getContext('2d', { willReadFrequently: true });
// draw big, find where the ink is, and fit that into the tile (so long words never spill out)
function paint(cv, item, k = 2.4) {
  TX.setTransform(1, 0, 0, 1, 0, 0); TX.clearRect(0, 0, 900, 900);
  try { drawText(TX, { ...item, id: 'tile', x: 0.5, y: 0.5, anim: null, size: (item.size || 100) * k, opacity: 1, rot: 0 }, 900, 900, 1.2, null); } catch (e) {}
  const d = TX.getImageData(0, 0, 900, 900).data; let x0 = 900, y0 = 900, x1 = 0, y1 = 0;
  for (let y = 0; y < 900; y += 3) for (let x = 0; x < 900; x += 3) if (d[(y * 900 + x) * 4 + 3] > 8) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  const c = cv.getContext('2d'); c.clearRect(0, 0, cv.width, cv.height);
  if (x1 <= x0) return;
  const w = x1 - x0 + 6, h = y1 - y0 + 6, T = cv.width, sc = Math.min((T * 0.86) / w, (T * 0.86) / h, T / 260);
  c.drawImage(TC, x0 - 3, y0 - 3, w, h, (T - w * sc) / 2, (T - h * sc) / 2, w * sc, h * sc);
}
/** the Templates tab's tile; 'pale' / 'deep' = needs the other tile colour to be seen (texttplgrid.js) */
export function paintTile(cv, item) {
  paint(cv, item); const d = cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data; let l = 0, n = 0, hi = 0, lo = 0;
  for (let i = 0; i < d.length; i += 16) if (d[i + 3] > 120) { const y = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2]; l += y; n++; if (y > 190) hi++; if (y < 60) lo++; }
  if (!n) return 'x'; const m = l / n; return m > 160 && lo / n < 0.25 ? 'pale' : m < 105 && hi / n < 0.2 ? 'deep' : 'x';
}
const lazy = new IntersectionObserver(es => { for (const e of es) if (e.isIntersecting) { lazy.unobserve(e.target); const f = e.target._paint; if (f) document.fonts.ready.then(f); } }, { rootMargin: '200px' });

export function textFxPanel(o = {}) {
  if (o.tab) tab = o.tab;
  openPanel('textfx', '', b => {
    const head = b.parentElement.querySelector('.ph2 span');
    head.className = 'fp-tabs';
    const body = el('div', 'fp'); b.appendChild(body);
    const row = el('div', 'fp-row'), grid = el('div', 'fp-grid tfx-grid');
    const drawHead = () => {
      head.innerHTML = '';
      for (const [k, n] of [['fx', 'Text effects'], ['tt', 'Text template']]) { const t = el('button', k === tab ? 'a' : '', n); t.onclick = () => { tab = k; drawHead(); drawRow(); drawGrid(); }; head.appendChild(t); }
    };
    const drawRow = () => {
      row.innerHTML = '';
      const cats = el('div', 'fp-cats');
      const list = tab === 'fx' ? WA_SECTIONS : TT_SECTIONS.map(x => x[0]);
      list.forEach((n, i) => { const t = el('button', i === (tab === 'fx' ? secFx : secTt) ? 'a' : '', n); t.onclick = () => { if (tab === 'fx') secFx = i; else secTt = i; drawRow(); drawGrid(); }; cats.appendChild(t); });
      row.appendChild(cats);
      const a = cats.querySelector('.a'); if (a) setTimeout(() => a.scrollIntoView({ inline: 'center', block: 'nearest' }), 0);
    };
    const target = () => { const s = S.sel; if (!s || s.kind !== 'text') return null; const it = S.P.texts.find(x => x.id === s.id); return it && it.kind !== 'sticker' && !it.pro ? it : null; };
    const drawGrid = () => {
      grid.innerHTML = '';
      if (tab === 'fx') {
        const sec = WA_SECTIONS[secFx], tg = target();
        const none = el('button', 'fp-t none tfx-t' + (tg && !tg.wa ? ' a' : ''), '<div class="fp-img"><span>⊘</span></div>');
        none.title = 'None'; none.onclick = () => { const it = target(); if (it) { change(() => { delete it.wa; }); player.refresh(); toast('Effect removed'); } };
        grid.appendChild(none);
        for (let i = 0; i < waCount(sec); i++) {
          const st = waStyle(sec, i), nm = waName(sec, i), t = el('button', 'fp-t tfx-t', '<canvas width="160" height="160"></canvas>' + (nm ? `<i class="tfx-n">${nm}</i>` : ''));
          if (nm) t.title = nm;
          const cv = t.querySelector('canvas'); cv._paint = () => paint(cv, { text: 'ART', font: 'Poppins', wa: st, size: 120 }); lazy.observe(cv);
          t.onclick = () => {
            const it = target();
            if (it) { change(() => { it.wa = { ...st }; }); player.refresh(); toast('✦ Text effect applied'); }
            else {
              const x = { id: uid(), kind: 'text', text: 'Enter text', start: S.t, dur: 3, x: 0.5, y: 0.5, size: 110, color: '#ffffff', weight: 900, font: 'Hind Siliguri', rot: 0, opacity: 1, wa: { ...st }, anim: { in: 'pop', out: 'fade', dur: 0.4, combo: 'none' } };
              change(P => P.texts.push(x), 'project'); if (o.onAdd) o.onAdd(x); player.refresh(); toast('✦ Text added. Tap Edit to change it'); setTimeout(() => textFxPanel(o), 60); return;
            }
            grid.querySelectorAll('.tfx-t').forEach(x => x.classList.remove('a')); t.classList.add('a');
          };
          grid.appendChild(t);
        }
      } else {
        for (let i = 0; i < ttCount(secTt); i++) {
          const tpl = ttTemplate(secTt, i), t = el('button', 'fp-t tfx-t', '<canvas width="160" height="160"></canvas>');
          const cv = t.querySelector('canvas'); cv._paint = () => ensureFonts([tpl]).then(() => paint(cv, tpl)); lazy.observe(cv);
          t.title = tpl.text.replace(/\n/g, ' · ');
          t.onclick = () => {
            const x = { id: uid(), kind: 'text', start: S.t, dur: 4, rot: 0, opacity: 1, color: '#ffffff', anim: { in: tpl.tp ? 'none' : 'slideU', out: 'fade', dur: 0.45, combo: 'none' }, ...JSON.parse(JSON.stringify(tpl)) };
            change(P => P.texts.push(x), 'project'); if (o.onAdd) o.onAdd(x); player.refresh(); toast('▤ Template added. Tap Edit to change the text');
          };
          grid.appendChild(t);
        }
      }
    };
    body.appendChild(row); body.appendChild(grid);
    drawHead(); drawRow(); drawGrid();
  });
}

// Dec 24 2026: the same Text effects grid inside the new text editor's "Effects" tab (textpanel.js) — search + sections
export function textFxGrid(body, it, after = () => {}) {
  const q = el('input', 'tp-search'); q.placeholder = 'Search text effects'; body.appendChild(q);
  const row = el('div', 'fp-cats'), grid = el('div', 'fp-grid tfx-grid'); body.append(row, grid);
  const drawRow = () => { row.innerHTML = ''; WA_SECTIONS.forEach((n, i) => { const t = el('button', i === secFx && !q.value ? 'a' : '', n); t.onclick = () => { secFx = i; q.value = ''; drawRow(); drawGrid(); }; row.appendChild(t); }); };
  const tile = (sec, i) => {
    const st = waStyle(sec, i), nm = waName(sec, i), t = el('button', 'fp-t tfx-t', '<canvas width="160" height="160"></canvas>' + (nm ? `<i class="tfx-n">${nm}</i>` : ''));
    if (nm) t.title = nm;
    const cv = t.querySelector('canvas'); cv._paint = () => paint(cv, { text: 'ART', font: 'Poppins', wa: st, size: 120 }); lazy.observe(cv);
    t.onclick = () => { change(() => { it.wa = { ...st }; after(); }); player.refresh(); grid.querySelectorAll('.tfx-t').forEach(x => x.classList.remove('a')); t.classList.add('a'); };
    grid.appendChild(t);
  };
  const drawGrid = () => {
    grid.innerHTML = '';
    const none = el('button', 'fp-t none tfx-t' + (!it.wa ? ' a' : ''), '<div class="fp-img"><span>⊘</span></div>');
    none.title = 'None'; none.onclick = () => { change(() => { delete it.wa; after(); }); player.refresh(); grid.querySelectorAll('.tfx-t').forEach(x => x.classList.remove('a')); none.classList.add('a'); };
    grid.appendChild(none);
    const s = q.value.trim().toLowerCase();
    if (s) { // search the named PRO looks and section names
      const pro = waCount('PRO'); for (let i = 0; i < pro; i++) if (waName('PRO', i).toLowerCase().includes(s)) tile('PRO', i);
      WA_SECTIONS.forEach(sec => { if (sec !== 'PRO' && sec.toLowerCase().includes(s)) for (let i = 0; i < waCount(sec); i++) tile(sec, i); });
      return;
    }
    const sec = WA_SECTIONS[secFx]; for (let i = 0; i < waCount(sec); i++) tile(sec, i);
  };
  q.oninput = () => { drawRow(); drawGrid(); };
  drawRow(); drawGrid();
}
