// MY ROSE BD Editing — the Filters panel, laid out like CapCut:
// header tabs  Filters · Adjust · Video quality  ✓
// Filters: 🔍 search · ☆ saved · category row · Strength · 4 tall tiles showing YOUR video with the filter · Apply to all
// Adjust: Smart | Customize — round icons, one slider for the chosen one, Reset · Apply to all
// Video quality: Reduce image noise · Auto adjust · (Stabilize / Optical flow / Super resolution coming)
import { S, media, change, layout, on } from './store.js';
import { FILTERS, getFilter } from './render.js';
import { GEN_SECTIONS, sectionIds, genFilter, byTint } from './filtergen.js';
import { CC_CATS, ccIds } from './ccfilters.js';
import * as player from './player.js';
import { openPanel, toast } from './tools.js';
import { srcOf } from './speedcurve.js';
import { frameAt } from './strip.js';
import { adjustBoard, qualityBoard } from './filteradjust.js'; // 🔒 Dec 25 2026 (owner 14:01)
import { now } from './pui.js'; import { phone, tabItem, under, sheetHeight, lookAdjust, lookQuality, freshLook } from './looksheet.js'; // 🔒 Dec 31 2026 14:50
import { panelIs } from './tools.js';

const el = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; };
const CAT_COL = { Featured: '#e11d48', Life: '#16a34a', Portrait: '#ec4899', Landscape: '#0ea5e9', Warm: '#f97316', Cool: '#3b82f6', Night: '#7c3aed', Food: '#d97706', Retro: '#a16207', Film: '#b45309', Movies: '#0f766e', Mono: '#525252', Creamy: '#c08457', Mobile: '#2563eb' };
const OLD = (() => { const c = {}; for (const [k, f] of Object.entries(FILTERS)) if (f.c) (c[f.c] = c[f.c] || []).push(k); return c; })();
// picked mixes, like CapCut's Hits / NEW / holiday tabs
const mix = (secs, tones, tints, n) => { const out = []; for (const sec of secs) { const ids = sectionIds(sec); for (const id of ids) { const [, , , t, c] = id.split(':').map(Number); if (tones.includes(t) && tints.includes(c)) out.push(id); } } return out.slice(0, n); };
const SPECIAL = {
  Hits: () => [...(OLD.Featured || []), ...mix(['Beauty', 'Portrait', 'Cinematic', 'Vlog', 'Food'], [0, 1, 4], [0, 1, 3, 5], 120)],
  NEW: () => mix(['Anime', 'Party', 'Mobile', 'Seasons', 'Shop', 'News'], [0, 6, 7], [0, 2, 6, 7, 9], 120),
  'New Year 🎆': () => mix(['Party', 'Night', 'Cinematic'], [0, 4, 6], [0, 5, 6, 3], 80),
  'Christmas 🎄': () => mix(['Seasons', 'Wedding', 'Night'], [0, 1, 5], [0, 1, 3, 11], 80),
};
// tabs in CapCut's order, then our extra kinds of video
const O = n => OLD[n] || [], G = n => sectionIds(n);
// Dec 24 2026 (owner): CapCut's 32 sections in CapCut's order with CapCut's filter names first (ccfilters.js),
// then our related looks after them, then our extra kinds of video
const OLDTABS = {
  Featured: () => [...O('Featured'), ...mix(['Beauty', 'Portrait'], [0], [0, 1, 3, 5], 40)], Christmas: SPECIAL['Christmas 🎄'], 'New Year': SPECIAL['New Year 🎆'], NEW: SPECIAL.NEW, Hits: SPECIAL.Hits,
  Life: () => [...O('Life'), ...G('Vlog')], Landscape: () => [...O('Landscape'), ...G('Travel')], Portrait: () => [...O('Portrait'), ...G('Portrait')],
  'Winter Day': () => G('Seasons').filter(id => [0, 2, 9].includes(+id.split(':')[4]) || id.split(':')[2] === '1'), Mono: () => [...O('Mono'), ...G('B&W')], Movies: () => [...O('Movies'), ...G('Cinematic')],
  Retro: () => [...O('Retro'), ...G('Retro')], Tools: () => [...O('Mobile'), ...G('Mobile')], Alternative: () => [...G('Moody'), ...G('Anime')], Night: () => [...O('Night'), ...G('Night')],
  'Cool Filter': () => [...O('Cool'), ...byTint([2, 4, 7], 300)], 'Warm Filter': () => [...O('Warm'), ...byTint([1, 5, 10], 300)], Food: () => [...O('Food'), ...G('Food')],
  'Photo Booth': () => G('B&W').filter(id => +id.split(':')[2] >= 2).concat(G('Retro').filter(id => id.split(':')[2] === '3')), CCD: () => ['ccd', 'y2k', ...G('Mobile').filter(id => [6, 7].includes(+id.split(':')[3])), ...G('Retro').filter(id => id.split(':')[2] === '4')],
  Pet: () => G('Kids'), Natural: () => G('Nature'), Creamy: () => [...O('Creamy'), ...byTint([11, 8], 300)], Film: () => [...O('Film'), ...G('Film')], Sundown: () => G('Sunset'), Mobile: () => G('Mobile'),
};
const CC_LABEL = { Christmas: 'Christmas 🎄', 'New Year': 'New Year 🎆' };
const TABS = [
  ...CC_CATS.map(([n], i) => [CC_LABEL[n] || n, () => [...ccIds(i), ...(OLDTABS[n] ? OLDTABS[n]() : [])]]),
  ['Beauty', () => G('Beauty')], ['Selfie', () => G('Selfie')], ['Wedding', () => G('Wedding')], ['Islamic', () => G('Islamic')], ['Shop', () => G('Shop')], ['Party', () => G('Party')], ['Sports', () => G('Sports')], ['News', () => G('News')], ['Seasons', () => G('Seasons')],
];
const CATS = {}; for (const [n, f] of TABS) CATS[n] = f;
const CACHE_K = {};
const catKeys = n => CACHE_K[n] || (CACHE_K[n] = [...new Set((CATS[n] || (() => []))())]);
const COL2 = ['#e11d48', '#db2777', '#9333ea', '#d97706', '#0ea5e9', '#16a34a', '#f97316', '#7c3aed', '#be185d', '#ca8a04', '#2563eb', '#0d9488', '#b91c1c', '#475569', '#a16207', '#b45309', '#404040', '#c026d3', '#e11d48', '#15803d', '#0891b2', '#ea580c', '#1d4ed8', '#2563eb'];
GEN_SECTIONS.forEach((n, i) => { if (!CAT_COL[n]) CAT_COL[n] = COL2[i % COL2.length]; });
// sample photos on every tile (like CapCut's models): woman, and a man for every 3rd tile
import { modelPic } from './models.js'; // Dec 24 2026: owner's two people, background per section
const favs = () => { try { return JSON.parse(localStorage.getItem('mrbd-fav-filters') || '[]'); } catch (e) { return []; } };
const setFavs = a => { try { localStorage.setItem('mrbd-fav-filters', JSON.stringify(a)); } catch (e) {} };
let applyAll = false, lastCat = 'Featured', lastTab = 'Filters', lastAdj = 'br';

const IC = {
  br: '<circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2"/>',
  ct: '<circle cx="12" cy="12" r="9"/><path d="M12 3a9 9 0 0 1 0 18z" fill="currentColor"/>',
  sat: '<path d="M12 3s6 7 6 11a6 6 0 0 1-12 0c0-4 6-11 6-11z"/>',
  warm: '<path d="M14 14.8V5a2 2 0 0 0-4 0v9.8a4 4 0 1 0 4 0z"/>',
  hl: '<circle cx="12" cy="12" r="8"/><path d="M12 4v16M12 8h6M12 12h8M12 16h6"/>',
  fade: '<rect x="4" y="4" width="16" height="16"/><path d="M4 20L20 4"/>',
  sharp: '<path d="M12 3l9 16H3z"/>',
  vig: '<rect x="3" y="5" width="18" height="14"/><ellipse cx="12" cy="12" rx="5" ry="4"/>',
  blur: '<circle cx="12" cy="12" r="3"/><circle cx="12" cy="12" r="7" stroke-dasharray="2 3"/>',
  auto: '<circle cx="12" cy="12" r="9"/><path d="M12 6l1.6 4.4L18 12l-4.4 1.6L12 18l-1.6-4.4L6 12l4.4-1.6z"/>',
  match: '<circle cx="9" cy="12" r="6"/><circle cx="15" cy="12" r="6"/>',
  dn: '<rect x="4" y="4" width="16" height="16"/><path d="M8 8h1M12 8h1M16 8h1M8 12h1M12 12h1M16 12h1M8 16h1M12 16h1M16 16h1"/>',
  stab: '<rect x="7" y="4" width="10" height="16"/><path d="M3 8v8M21 8v8"/>',
  flow: '<rect x="3" y="7" width="8" height="10"/><rect x="13" y="7" width="8" height="10"/><path d="M11 12h2"/>',
  sr: '<rect x="3" y="5" width="18" height="14"/><path d="M7 15V9l3 3 3-3v6M16 9v6"/>',
  search: '<circle cx="11" cy="11" r="6"/><path d="M16 16l5 5"/>',
  star: '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>',
  reset: '<path d="M4 12a8 8 0 1 0 2.3-5.7M4 4v4h4"/>',
};
const svg = (k, fill) => `<svg viewBox="0 0 24 24" width="22" height="22" fill="${fill || 'none'}" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${IC[k]}</svg>`;

// name band colour from the filter's own colour (like CapCut)
function bandColor(F) {
  const m = F.t && F.t.match(/rgba?\((\d+),(\d+),(\d+)/);
  if (m) { const [r, g, b] = [+m[1], +m[2], +m[3]].map(v => Math.round(v * 0.62 + 40)); return `rgb(${r},${g},${b})`; }
  if (/grayscale\(1\)/.test(F.f)) return '#555';
  if (/sepia/.test(F.f)) return '#8a6a4a';
  return CAT_COL[F.c] || '#a07850';
}
function thumbFor(it) {
  const m = media.get(it.media) || {};
  if (m.kind === 'image') return m.url || m.thumb || '';
  const l = layout(S.P).find(x => x.clip.id === it.id);
  const lt = l ? Math.max(0, S.t - l.start) : 0;
  const src = srcOf(it, lt);
  return frameAt(m, src) || m.thumb || '';
}

function slider(b, label, get, set, o) {
  const row = el('div', 'fp-sl');
  const fmt = o.fmt || (v => Math.round(v * 100));
  row.innerHTML = `<span class="fp-sll">${label}</span><input type="range" min="${o.min}" max="${o.max}" step="${o.step || 0.01}" value="${get()}"><b>${fmt(get())}</b>`;
  const inp = row.querySelector('input'), out = row.querySelector('b');
  let first = true;
  inp.oninput = () => { const v = +inp.value; if (first) { change(() => set(v)); first = false; } else { set(v); } out.textContent = fmt(v); player.refresh(); };
  inp.onchange = () => { change(() => set(+inp.value)); first = true; o.after && o.after(); };
  b.appendChild(row); return row;
}
function bottomBar(b, onReset, onAll) {
  const bar = el('div', 'fp-bot');
  if (onReset) { const r = el('button', 'fp-reset', svg('reset') + 'Reset'); r.onclick = onReset; bar.appendChild(r); }
  if (onAll) { const ck = el('label', 'fp-all', `<input type="checkbox" ${applyAll ? 'checked' : ''}> Apply to all`); ck.querySelector('input').onchange = e => { applyAll = e.target.checked; if (applyAll) onAll(); }; bar.appendChild(ck); }
  b.appendChild(bar);
}

export function filterPanel(it, tab) {
  if (typeof tab === 'string' && ['Filters', 'Adjust', 'Video quality'].includes(tab)) lastTab = tab;
  if (phone()) { sheetHeight(); freshLook(); }
  openPanel('filters', '', b => {
    const head = b.parentElement.querySelector('.ph2 span');
    head.className = 'fp-tabs';
    const body = el('div', 'fp' + (phone() && it.id !== 'cover' ? ' lk' : ''));
    b.appendChild(body);
    const draw = () => {
      head.innerHTML = '';
      for (const n of it.kind === 'fx' && !phone() ? [it.fxk === 'filter' ? 'Filters' : 'Adjust'] : ['Filters', 'Adjust', 'Video quality']) { const t = el('button', n === lastTab ? 'a' : '', n); t.onclick = () => { lastTab = n; if (phone()) { it = tabItem(it, n); if (open) open.it = it; } draw(); }; head.appendChild(t); }
      body.innerHTML = ''; body.classList.remove('ls', 'fa');
      if (lastTab === 'Filters') filtersTab(it, body);
      else if (it.id === 'cover') (lastTab === 'Adjust' ? adjustTab : qualityTab)(it, body);
      else if (phone()) lastTab === 'Adjust' ? lookAdjust(it, body) : lookQuality(it.kind === 'fx' ? under() : it, body);
      else (lastTab === 'Adjust' ? adjustBoard : qualityBoard)(it, body);
    };
    draw(); open = { it, b, redo: r => { it = r; draw(); } };
  });
}
// Undo and redo make new objects: the panel goes on with the values that came back
let open = null;
on(w => { if (!open || (w !== 'edit' && w !== 'project')) return; if (!panelIs('filters') || !open.b.isConnected) { open = null; return; } const r = now(open.it.id); if (r && r !== open.it) { open.it = r; open.redo(r); } });

function filtersTab(it, b) {
  let mode = 'cat', q = '';
  const row = el('div', 'fp-row'), strength = el('div', ''), grid = el('div', 'fp-grid');
  b.appendChild(row); b.appendChild(strength); b.appendChild(grid);
  const drawRow = () => {
    row.innerHTML = '';
    const s = el('button', 'fp-ib' + (mode === 'search' ? ' a' : ''), svg('search')); s.title = 'Search';
    s.onclick = () => { mode = mode === 'search' ? 'cat' : 'search'; q = ''; drawRow(); drawGrid(); };
    const f = el('button', 'fp-ib' + (mode === 'fav' ? ' a' : ''), svg('star', mode === 'fav' ? 'currentColor' : 'none')); f.title = 'Saved';
    f.onclick = () => { mode = mode === 'fav' ? 'cat' : 'fav'; drawRow(); drawGrid(); };
    row.appendChild(s); row.appendChild(f);
    if (mode === 'search') {
      const inp = el('input', 'fp-q'); inp.placeholder = 'Search filters'; inp.value = q;
      inp.oninput = () => { q = inp.value.trim().toLowerCase(); drawGrid(); };
      row.appendChild(inp); setTimeout(() => inp.focus(), 30);
    } else {
      const cats = el('div', 'fp-cats');
      for (const c of Object.keys(CATS)) { const t = el('button', mode === 'cat' && c === lastCat ? 'a' : '', c); t.onclick = () => { mode = 'cat'; lastCat = c; drawRow(); drawGrid(); }; cats.appendChild(t); }
      row.appendChild(cats);
      const a = cats.querySelector('.a'); if (a) setTimeout(() => a.scrollIntoView({ inline: 'center', block: 'nearest' }), 0);
    }
  };
  const drawStrength = () => {
    strength.innerHTML = '';
    if (it.filter && it.filter !== 'none') slider(strength, 'Strength', () => it.filterAmt ?? 1, v => { it.filterAmt = v; if (applyAll && it.id !== 'cover' && it.kind !== 'fx') S.P.clips.forEach(c => { if (c.filter === it.filter) c.filterAmt = v; }); }, { min: 0, max: 1, step: 0.01 });
  };
  const pick = k => {
    change(() => { it.filter = k; if (k !== 'none' && it.filterAmt == null) it.filterAmt = 1; if (applyAll && it.id !== 'cover' && it.kind !== 'fx') S.P.clips.forEach(c => { c.filter = k; c.filterAmt = it.filterAmt ?? 1; }); });
    player.refresh(); grid.querySelectorAll('.fp-t').forEach(b => b.classList.remove('a')); const btn = [...grid.querySelectorAll('.fp-t')].find(b => b._k === k); if (btn) btn.classList.add('a'); else if (k === 'none') grid.querySelector('.fp-t.none').classList.add('a'); drawStrength();
  };
  let more = null;
  const drawGrid = () => {
    grid.innerHTML = ''; if (more) { more.disconnect(); more = null; }
    let keys;
    if (mode === 'search') { keys = []; if (q) CC_CATS.forEach(([cn, names], si) => names.forEach((nm, fi) => { if (nm.toLowerCase().includes(q) || cn.toLowerCase().includes(q)) keys.push(`c:${si}:${fi}`); })); keys.push(...Object.keys(FILTERS).filter(k => k !== 'none' && (!q || FILTERS[k].n.toLowerCase().includes(q) || (FILTERS[k].c || '').toLowerCase().includes(q)))); if (q) for (const n of GEN_SECTIONS) for (const k of sectionIds(n)) { const F = genFilter(k); if (F.n.toLowerCase().includes(q) || n.toLowerCase().includes(q)) keys.push(k); } }
    else if (mode === 'fav') keys = favs().filter(k => getFilter(k));
    else keys = catKeys(lastCat) || [];
    const none = el('button', 'fp-t none' + (!it.filter || it.filter === 'none' ? ' a' : ''), '<div class="fp-img"><span>⊘</span></div>');
    none.onclick = () => pick('none'); grid.appendChild(none);
    const fv = favs();
    let shown = 0;
    const page = () => {
      const end = Math.min(keys.length, shown + 48);
      for (; shown < end; shown++) {
        const k = keys[shown], F = getFilter(k); if (!F) continue;
        const col = bandColor(F);
        const pic = modelPic(mode === 'cat' ? lastCat : 'Featured', shown % 2 === 1, shown);
        const t = el('button', 'fp-t' + (it.filter === k ? ' a' : ''),
          `<div class="fp-img" style="background-image:url('${pic}');filter:${F.f}"></div>${F.t ? `<div class="fp-tint" style="background:${F.t};mix-blend-mode:${F.m || 'soft-light'}"></div>` : ''}${F.pb ? '<div class="fp-pb"></div>' : ''}<span class="fp-star${fv.includes(k) ? ' on' : ''}" title="Save">★</span><div class="fp-n" style="background:${col}">${F.gl ? '✨ ' : ''}${F.pb ? '◎ ' : ''}${F.n}</div>`);
        t._k = k;
        t.onclick = e => {
          if (e.target.classList.contains('fp-star')) { const a = favs(); const i = a.indexOf(k); if (i >= 0) a.splice(i, 1); else a.push(k); setFavs(a); toast(i >= 0 ? 'Removed from Saved' : '☆ Added to Saved'); e.target.classList.toggle('on', i < 0); return; }
          pick(k);
        };
        grid.appendChild(t);
      }
      if (shown < keys.length) {
        const sent = el('div', 'fp-more', `${(keys.length - shown).toLocaleString('en-US')} more filters…`); grid.appendChild(sent);
        more = new IntersectionObserver(es => { if (es.some(x => x.isIntersecting)) { more.disconnect(); more = null; sent.remove(); page(); } }, { rootMargin: '200px' });
        more.observe(sent);
      }
    };
    page();
    if (mode === 'fav' && !keys.length) grid.appendChild(el('div', 'fp-empty', 'Tap ★ on a filter to keep it here.'));
    if (mode === 'search' && !keys.length) grid.appendChild(el('div', 'fp-empty', 'No filter with this name.'));
  };
  drawRow(); drawStrength(); drawGrid();
  if (it.kind !== 'fx') bottomBar(b, null, () => { change(() => S.P.clips.forEach(c => { c.filter = it.filter; c.filterAmt = it.filterAmt ?? 1; })); toast('Filter applied to all clips'); player.refresh(); });
}

const ADJ = [['br', 'Brightness', -1, 1], ['ct', 'Contrast', -1, 1], ['sat', 'Saturation', -1, 1], ['warm', 'Warmth', -1, 1], ['hl', 'Highlight', -1, 1], ['fade', 'Fade', 0, 1], ['sharp', 'Sharpen', 0, 1], ['vig', 'Vignette', 0, 1], ['blur', 'Blur', 0, 1]];
const AUTO = { br: 0.06, ct: 0.14, sat: 0.2, warm: 0.05 };
let adjSub = 'Customize';
function iconRow(b, items, cur, onPick) {
  const r = el('div', 'fp-icons');
  for (const [k, n, state, changed] of items) {
    const bt = el('button', 'fp-ic' + (k === cur ? ' a' : '') + (state === 'next' || state === 'soon' ? ' dim' : ''), `<span class="c">${svg(k)}</span>${n}${changed ? '<i></i>' : ''}${state === 'soon' ? '<em>SOON</em>' : state === 'next' ? '<em>NEXT</em>' : ''}`);
    bt.onclick = () => onPick(k, state); r.appendChild(bt);
  }
  b.appendChild(r);
}
function adjustTab(it, b) {
  const a = it.adj = it.adj || {};
  const sub = el('div', 'fp-sub');
  for (const n of ['Smart', 'Customize']) { const t = el('button', n === adjSub ? 'a' : '', n); t.onclick = () => { adjSub = n; b.innerHTML = ''; adjustTab(it, b); }; sub.appendChild(t); }
  b.appendChild(sub);
  const all = () => { change(() => S.P.clips.forEach(c => { c.adj = { ...a }; })); toast('Applied to all clips'); player.refresh(); };
  const reset = () => { change(() => { for (const [k] of ADJ) a[k] = 0; }); player.refresh(); b.innerHTML = ''; adjustTab(it, b); };
  if (adjSub === 'Smart') {
    const on = Object.entries(AUTO).every(([k, v]) => Math.abs((a[k] || 0) - v) < 1e-6);
    iconRow(b, [['auto', 'Auto adjust', 'ok', on], ['match', 'Color match', 'ok', !!a.match]], on ? 'auto' : a.match ? 'match' : '', k => {
      if (k === 'match') return void colorMatch(it, () => { b.innerHTML = ''; adjustTab(it, b); });
      change(() => { for (const [kk, v] of Object.entries(AUTO)) a[kk] = on ? 0 : v; });
      toast(on ? 'Auto adjust off' : 'Auto adjust: light, colour and clarity fixed'); player.refresh(); b.innerHTML = ''; adjustTab(it, b);
    });
    b.appendChild(el('div', 'fp-note', 'Fixes light, colour and clarity in one tap. Tap Customize to do it yourself.'));
  } else {
    iconRow(b, ADJ.map(([k, n]) => [k, n, 'ok', !!a[k]]), lastAdj, k => { lastAdj = k; b.innerHTML = ''; adjustTab(it, b); });
    const d = ADJ.find(x => x[0] === lastAdj) || ADJ[0];
    slider(b, d[1], () => a[d[0]] || 0, v => { a[d[0]] = v; if (applyAll && it.id !== 'cover') S.P.clips.forEach(c => { c.adj = c.adj || {}; c.adj[d[0]] = v; }); }, { min: d[2], max: d[3], after: () => { b.innerHTML = ''; adjustTab(it, b); } });
  }
  bottomBar(b, reset, all);
}
// Color match (colormatch.js): this clip gets the light and colour of another clip of the project. Dec 24 2026
async function colorMatch(it, again) {
  const a = it.adj;
  if (a.match) { change(() => { for (const k of ['br', 'ct', 'sat', 'warm']) a[k] = 0; delete a.match; }); player.refresh(); toast('Color match off'); return again(); }
  const L = [...S.P.clips, ...S.P.overlays], i = L.indexOf(it), ref = L[i - 1] || L[i + 1];
  if (!ref) return toast('Color match needs at least two clips', 3500);
  toast('Matching colours…', 20000);
  const { matchColor } = await import('./colormatch.js'), r = await matchColor(it, ref).catch(() => null);
  if (!r) return toast('Could not match colours on this device');
  change(() => { Object.assign(a, r.adj, { match: true }); }); player.refresh(); toast(L[i - 1] ? 'Colours matched to the previous clip' : 'Colours matched to the next clip'); again();
}
let vqCur = 'dn';
function qualityTab(it, b) {
  const a = it.adj = it.adj || {};
  const on = Object.entries(AUTO).every(([k, v]) => Math.abs((a[k] || 0) - v) < 1e-6);
  iconRow(b, [['dn', 'Reduce image noise', 'ok', !!a.dn], ['auto', 'Auto adjust', 'ok', on], ['stab', 'Stabilize', it.type === 'image' ? 'soon' : 'ok', !!it.stab], ['flow', 'Optical flow', 'soon'], ['sr', 'Super resolution', 'soon']], vqCur, (k, st) => {
    if (k === 'stab' && it.type === 'image') return toast('Stabilize works only on video');
    if (k === 'stab') return void import('./tools.js').then(m => m.runTool('stabilize', 'ok')).then(() => { if (b.isConnected) { b.innerHTML = ''; qualityTab(it, b); } });
    if (st === 'soon') return toast('Coming soon');
    if (k === 'auto') { change(() => { for (const [kk, v] of Object.entries(AUTO)) a[kk] = on ? 0 : v; }); toast(on ? 'Auto adjust off' : 'Auto adjust on'); player.refresh(); b.innerHTML = ''; qualityTab(it, b); return; }
    vqCur = k; if (!a.dn) { change(() => { a.dn = 0.5; }); player.refresh(); toast('Noise reduced'); }
    b.innerHTML = ''; qualityTab(it, b);
  });
  if (vqCur === 'dn') slider(b, 'Reduce image noise', () => a.dn || 0, v => { a.dn = v; }, { min: 0, max: 1, after: () => { b.innerHTML = ''; qualityTab(it, b); } });
  bottomBar(b, () => { change(() => { a.dn = 0; for (const k of Object.keys(AUTO)) a[k] = 0; }); player.refresh(); b.innerHTML = ''; qualityTab(it, b); }, () => { change(() => S.P.clips.forEach(c => { c.adj = c.adj || {}; c.adj.dn = a.dn || 0; })); toast('Applied to all clips'); });
}
