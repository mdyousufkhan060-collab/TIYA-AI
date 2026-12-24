// MY ROSE BD Editing — one text editor laid out like CapCut's (owner, Dec 24 2026, mockup OK 16:40).
// Top: the text box + ✓. Tabs: Text (Basic · Presets) · Bubble · Effects · Animation (In · Out · Loop) · Voice.
// Basic = Font (21 Bangla + 80 English), Font size, B / U / I, Case, Color, Character & Line spacing, Alignment,
// Transform (position, rotation), Opacity, Stroke, Background, Glow, Shadow, Curve. White theme from the editor's colours.
import { S, change, snapshot, scheduleSave, emit } from './store.js';
import * as player from './player.js';
import { openPanel, closePanel, toast, addAudioFile } from './tools.js';
import { drawText, ANIMS, TEXT_ANIMS, COMBOS } from './render.js';
import { BN_FONTS, EN_FONTS, isBnFont, wantFont, linkFonts } from './fonts.js';
import { textFxGrid } from './textfxpanel.js';
import { IN_CATS, OUT_CATS, COMBO_CATS, TEXT_CATS } from './animlib.js';
import { TAP_IN_CATS, TAP_OUT_CATS, TAP_LOOP_CATS, TAP_PART_CATS } from './textanimpro.js';
import { tapDemo } from './tapdemo.js';
import { animDemo, libDemo, startLibDemos } from './demos.js';
import { userKey, speak, VOICES } from './aikey.js';
import { capAll, setCapAll, capSync, applyCapTpl, capTemplates } from './autocaption.js'; // captions: Templates tab + apply to all

const el = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; };
const SW = ['#ffffff', '#000000', '#e11d48', '#facc15', '#22c55e', '#3b82f6', '#a855f7', '#f97316', '#ec4899', '#14b8a6', '#6b7280', '#7f1d1d'];
let lastTab = 'Text', lastSeg = 'Basic', animSeg = 'In', fontLang = null;
const TAB_OF = { Edit: 'Text', Style: 'Text', Fonts: 'Text', Size: 'Text', Effects: 'Effects', Animations: 'Animation', Templates: 'Text' };

// one undo step per drag, then save
function live(fn) { let snapped = false; return { input: v => { if (!snapped) { snapshot(); snapped = true; } fn(v); capSync(curIt); player.refresh(); emit('live'); }, done: () => { snapped = false; scheduleSave(); emit('edit'); } }; }
let curIt = null; // the text being edited (captions copy its look to the others)
const doChange = f => { change(P => { f(P); capSync(curIt); }); player.refresh(); };

export function textEditor(it, tab) {
  linkFonts(); curIt = it;
  const start = TAB_OF[tab] || tab || lastTab;
  if (tab === 'Fonts') lastSeg = 'Font';
  openPanel('text', 'Text', b => {
    b.classList.add('tp');
    // ----- text box + ✓ -----
    const row = el('div', 'tp-inp'), ta = el('textarea'); ta.rows = 1; ta.value = it.text || ''; ta.placeholder = 'Enter text';
    const fit = () => { ta.style.height = 'auto'; ta.style.height = Math.min(96, ta.scrollHeight) + 'px'; };
    const L = live(v => { it.text = v; if (it.wt && v.trim().split(/\s+/).length !== it.wt.length) delete it.wt; });
    ta.addEventListener('input', () => { L.input(ta.value); fit(); });
    ta.addEventListener('change', L.done);
    const ok = el('button', 'tp-ok', '✓'); ok.setAttribute('aria-label', 'Done'); ok.onclick = () => { ta.blur(); L.done(); };
    row.append(ta, ok); b.appendChild(row); setTimeout(fit, 0);
    if ((tab === 'Edit' || !tab) && !it.caption) setTimeout(() => { ta.focus(); ta.select(); }, 80);
    // ----- tabs -----
    const bar = el('div', 'tp-tabs'), body = el('div', 'tp-body');
    const TABS = { ...(it.caption ? { Templates: capTab } : {}), Text: textTab, Bubble: bubbleTab, Effects: effectsTab, Animation: animTab, Voice: voiceTab };
    let cur = it.caption && (!tab || tab === 'Edit') ? 'Templates' : TABS[start] ? start : 'Text';
    const draw = () => { lastTab = cur; bar.innerHTML = ''; for (const n of Object.keys(TABS)) { const t = el('button', n === cur ? 'a' : '', n); t.onclick = () => { cur = n; draw(); }; bar.appendChild(t); } body.innerHTML = ''; TABS[cur](body, it, ta); };
    if (it.caption) { const ck = el('label', 'cap-all', `<input type="checkbox" ${capAll() ? 'checked' : ''}> Apply to all captions`); ck.querySelector('input').onchange = e => { setCapAll(e.target.checked); if (e.target.checked) doChange(() => {}); }; b.append(bar, ck, body); draw(); return; }
    b.append(bar, body); draw();
  });
}

// ---------- small controls ----------
function seg(body, names, get, set) { const s = el('div', 'tp-seg'); const d = () => { s.innerHTML = ''; for (const n of names) { const x = el('button', get() === n ? 'a' : '', n); x.onclick = () => { set(n); d(); }; s.appendChild(x); } }; d(); body.appendChild(s); return s; }
function rowOf(body, label) { const r = el('div', 'tp-row'); r.appendChild(el('b', '', label)); const c = el('div', 'tp-ctl'); r.appendChild(c); body.appendChild(r); return c; }
function rng(c, get, set, o) {
  const r = el('input'); r.type = 'range'; r.min = o.min; r.max = o.max; r.step = o.step; r.value = get();
  const n = el('span', 'tp-num', o.fmt(get())); const L = live(v => set(v));
  r.oninput = () => { L.input(+r.value); n.textContent = o.fmt(+r.value); }; r.onchange = L.done;
  c.append(r, n); return r;
}
function toggles(c, list, get, set) { const d = () => { c.innerHTML = ''; for (const [k, lab] of list) { const x = el('button', 'tp-btn' + (get(k) ? ' a' : ''), lab); x.onclick = () => { doChange(() => set(k)); d(); }; c.appendChild(x); } }; d(); }
function swatches(c, get, set, withNone) {
  const d = () => {
    c.innerHTML = '';
    for (const col of withNone ? ['', ...SW] : SW) { const x = el('button', 'tp-sw' + (get() === col ? ' a' : '')); x.style.background = col || 'repeating-linear-gradient(45deg,#ddd 0 4px,#fff 4px 8px)'; x.title = col || 'None'; x.onclick = () => { doChange(() => set(col)); d(); }; c.appendChild(x); }
    const pick = el('input', 'tp-pick'); pick.type = 'color'; pick.value = /^#[0-9a-f]{6}$/i.test(get() || '') ? get() : '#ffffff'; pick.title = 'More colours';
    pick.oninput = () => { set(pick.value); capSync(curIt); player.refresh(); }; pick.onchange = () => { scheduleSave(); emit('edit'); d(); }; c.appendChild(pick);
  };
  d();
}
// CapCut-style section with a tick box and an arrow that opens its settings
function section(body, label, on, setOn, build) {
  const wrap = el('div', 'tp-sec'), head = el('div', 'tp-sech'), inner = el('div', 'tp-seci');
  const ck = el('input'); ck.type = 'checkbox'; ck.checked = on();
  const arrow = el('span', 'tp-arr', '▾'); head.append(ck, el('b', '', label), arrow);
  let open = false; const show = () => { inner.style.display = open ? '' : 'none'; arrow.textContent = open ? '▴' : '▾'; if (open && !inner.childNodes.length) build(inner); };
  ck.onchange = () => { doChange(() => setOn(ck.checked)); if (ck.checked) { open = true; } show(); };
  head.onclick = e => { if (e.target === ck) return; open = !open; show(); };
  wrap.append(head, inner); body.appendChild(wrap); show();
}

// ---------- Text tab ----------
function textTab(body, it) {
  seg(body, ['Basic', 'Font', 'Presets'], () => lastSeg, n => { lastSeg = n; body.innerHTML = ''; textTab(body, it); });
  if (lastSeg === 'Font') return fontList(body, it);
  if (lastSeg === 'Presets') return presetGrid(body, it);
  const fb = rowOf(body, 'Font'), fbtn = el('button', 'tp-font', `<span style="font-family:'${it.font || 'Hind Siliguri'}'">${it.font || 'Hind Siliguri'}</span> ›`);
  fbtn.onclick = () => { lastSeg = 'Font'; body.innerHTML = ''; textTab(body, it); }; fb.appendChild(fbtn);
  rng(rowOf(body, 'Font size'), () => it.size || 90, v => { it.size = v; }, { min: 20, max: 320, step: 1, fmt: v => Math.round(v) });
  toggles(rowOf(body, 'Pattern'), [['b', '<b>B</b>'], ['u', '<u>U</u>'], ['i', '<i>I</i>']], k => (k === 'b' ? (it.weight || 700) >= 700 : k === 'u' ? !!it.underline : !!it.italic),
    k => { if (k === 'b') it.weight = (it.weight || 700) >= 700 ? 500 : 800; else if (k === 'u') it.underline = !it.underline; else it.italic = !it.italic; });
  toggles(rowOf(body, 'Case'), [['upper', 'TT'], ['lower', 'tt'], ['title', 'Tt']], k => it.tcase === k, k => { it.tcase = it.tcase === k ? '' : k; });
  swatches(rowOf(body, 'Color'), () => it.color || '#ffffff', c => { it.color = c; delete it.wa; });
  rng(rowOf(body, 'Character'), () => it.spacing || 0, v => { it.spacing = v; }, { min: -0.05, max: 0.5, step: 0.01, fmt: v => Math.round(v * 100) });
  rng(rowOf(body, 'Line'), () => it.lineH || 0, v => { it.lineH = v; }, { min: -0.3, max: 1, step: 0.02, fmt: v => Math.round(v * 100) });
  toggles(rowOf(body, 'Alignment'), [['left', '⫷'], ['center', '☰'], ['right', '⫸']], k => (it.align || 'center') === k, k => { it.align = k; });
  body.appendChild(el('div', 'tp-h', 'Transform'));
  rng(rowOf(body, 'Position X'), () => it.x ?? 0.5, v => { it.x = v; }, { min: 0, max: 1, step: 0.005, fmt: v => Math.round(v * 100) });
  rng(rowOf(body, 'Position Y'), () => it.y ?? 0.5, v => { it.y = v; }, { min: 0, max: 1, step: 0.005, fmt: v => Math.round(v * 100) });
  rng(rowOf(body, 'Rotation'), () => it.rot || 0, v => { it.rot = v; }, { min: -180, max: 180, step: 1, fmt: v => Math.round(v) + '°' });
  rng(rowOf(body, 'Opacity'), () => it.opacity ?? 1, v => { it.opacity = v; }, { min: 0.05, max: 1, step: 0.01, fmt: v => Math.round(v * 100) + '%' });
  section(body, 'Stroke', () => !!(it.stroke && it.strokeW), on => { if (on) { it.stroke = it.stroke || '#000000'; it.strokeW = it.strokeW || 0.1; } else it.strokeW = 0; delete it.wa; }, b => {
    swatches(rowOf(b, 'Color'), () => it.stroke || '#000000', c => { it.stroke = c; if (!it.strokeW) it.strokeW = 0.1; delete it.wa; });
    rng(rowOf(b, 'Width'), () => it.strokeW || 0, v => { it.strokeW = v; }, { min: 0, max: 0.3, step: 0.01, fmt: v => Math.round(v * 100) });
  });
  section(body, 'Background', () => !!it.bg, on => { it.bg = on ? (it.bg || 'rgba(0,0,0,.6)') : ''; }, b => swatches(rowOf(b, 'Color'), () => it.bg || '', c => { it.bg = c; }, true));
  section(body, 'Glow', () => !!it.glow, on => { it.glow = on ? (it.glow || '#ff4fa3') : ''; }, b => swatches(rowOf(b, 'Color'), () => it.glow || '', c => { it.glow = c; }, true));
  section(body, 'Shadow', () => !!it.shadow, on => { it.shadow = on; }, b => b.appendChild(el('p', 'tp-note', 'লেখার নিচে নরম ছায়া।')));
  section(body, 'Curve', () => !!it.curve, on => { it.curve = on ? (it.curve || 0.4) : 0; }, b => rng(rowOf(b, 'Bend'), () => it.curve || 0, v => { it.curve = v; }, { min: -1, max: 1, step: 0.02, fmt: v => Math.round(v * 100) }));
}

function fontList(body, it) {
  if (!fontLang) fontLang = isBnFont(it.font) || !it.font ? 'বাংলা' : 'English';
  const top = el('div', 'tp-frow');
  const back = el('button', 'tp-btn', '‹ Basic'); back.onclick = () => { lastSeg = 'Basic'; body.innerHTML = ''; textTab(body, it); };
  const q = el('input', 'tp-search'); q.placeholder = 'Search fonts';
  top.append(back, q); body.appendChild(top);
  seg(body, ['বাংলা', 'English'], () => fontLang, n => { fontLang = n; list(); });
  const box = el('div', 'tp-fonts'); body.appendChild(box);
  const list = () => {
    box.innerHTML = '';
    const src = fontLang === 'বাংলা' ? BN_FONTS : EN_FONTS, s = q.value.trim().toLowerCase();
    for (const [f, label, cat] of src) {
      if (s && !(f.toLowerCase().includes(s) || label.toLowerCase().includes(s) || cat.toLowerCase().includes(s))) continue;
      const sample = fontLang === 'বাংলা' ? 'আমার সোনার বাংলা' : 'The quick brown fox';
      const x = el('button', 'tp-f' + (it.font === f ? ' a' : ''), `<span class="tp-fn" style="font-family:'${f}',sans-serif">${label}</span><span class="tp-fs" style="font-family:'${f}',sans-serif">${sample}</span><i>${cat}</i>`);
      x.onclick = () => { doChange(() => { it.font = f; }); wantFont(f, it.weight || 700); box.querySelectorAll('.tp-f').forEach(n => n.classList.remove('a')); x.classList.add('a'); toast('Font: ' + f); };
      box.appendChild(x);
    }
  };
  q.oninput = list; list();
}

// ready looks (own presets, not CapCut's)
const PRESETS = [
  ['Classic', { color: '#ffffff', stroke: '#000000', strokeW: 0.12, bg: '', glow: '', shadow: true }], ['Subtitle', { color: '#ffffff', stroke: '', strokeW: 0, bg: 'rgba(0,0,0,.6)', glow: '', shadow: false }],
  ['Offer', { color: '#ffffff', stroke: '', strokeW: 0, bg: '#e11d48', glow: '', shadow: false }], ['Yellow', { color: '#facc15', stroke: '#000000', strokeW: 0.14, bg: '', glow: '', shadow: true }],
  ['Black', { color: '#111111', stroke: '#ffffff', strokeW: 0.12, bg: '', glow: '', shadow: false }], ['Clean', { color: '#111111', stroke: '', strokeW: 0, bg: '#ffffff', glow: '', shadow: false }],
  ['Neon pink', { color: '#ffffff', stroke: '', strokeW: 0, bg: '', glow: '#ff4fa3', shadow: false }], ['Neon blue', { color: '#e9fdff', stroke: '', strokeW: 0, bg: '', glow: '#22d3ee', shadow: false }],
  ['Red outline', { color: '#ffffff', stroke: '#e11d48', strokeW: 0.1, bg: '', glow: '', shadow: true }], ['Green', { color: '#22c55e', stroke: '#052e16', strokeW: 0.12, bg: '', glow: '', shadow: true }],
  ['Blue box', { color: '#ffffff', stroke: '', strokeW: 0, bg: '#1d4ed8', glow: '', shadow: false }], ['Yellow box', { color: '#111111', stroke: '', strokeW: 0, bg: '#facc15', glow: '', shadow: false }],
  ['Purple', { color: '#a855f7', stroke: '#ffffff', strokeW: 0.1, bg: '', glow: '', shadow: true }], ['Orange', { color: '#f97316', stroke: '#111111', strokeW: 0.12, bg: '', glow: '', shadow: true }],
  ['Gold glow', { color: '#fff3c4', stroke: '', strokeW: 0, bg: '', glow: '#f59e0b', shadow: false }], ['Soft', { color: '#ffffff', stroke: '', strokeW: 0, bg: '', glow: '', shadow: true }],
];
function presetGrid(body, it) {
  const g = el('div', 'tp-grid');
  const none = el('button', 'tp-tile', '<div class="tp-thumb">⊘</div>None');
  none.onclick = () => doChange(() => Object.assign(it, { stroke: '', strokeW: 0, bg: '', glow: '', shadow: false, wa: undefined, color: '#ffffff' }));
  g.appendChild(none);
  for (const [n, p] of PRESETS) {
    const x = el('button', 'tp-tile', `<div class="tp-thumb" style="background:${p.bg && p.bg !== 'rgba(0,0,0,.6)' ? 'transparent' : '#2b3340'}"><span style="font-family:'${it.font || 'Hind Siliguri'}';font-weight:800;font-size:18px;color:${p.color};${p.bg ? `background:${p.bg};padding:1px 5px;` : ''}${p.strokeW ? `-webkit-text-stroke:1px ${p.stroke};` : ''}${p.glow ? `text-shadow:0 0 6px ${p.glow},0 0 12px ${p.glow};` : ''}">Aa</span></div>${n}`);
    x.onclick = () => { doChange(() => Object.assign(it, p, { wa: undefined })); };
    g.appendChild(x);
  }
  body.appendChild(g);
}

// ---------- Bubble tab: frames behind the text ----------
const BUB_TYPES = ['box', 'bubble', 'lower', 'tag', 'banner', 'outline', 'underline', 'news'];
const BUB_COL = [['#e11d48', '#ffffff'], ['#111111', '#facc15'], ['#ffffff', '#e11d48'], ['#facc15', '#111111'], ['#1d4ed8', '#ffffff'], ['#16a34a', '#ffffff']];
function bubbleThumb(cv, it, plate) {
  const c = cv.getContext('2d'); c.clearRect(0, 0, cv.width, cv.height); c.fillStyle = '#2b3340'; c.fillRect(0, 0, cv.width, cv.height);
  const light = plate && ['#ffffff', '#facc15'].includes(plate.color) && ['box', 'bubble', 'lower', 'tag', 'banner', 'news'].includes(plate.type);
  try { drawText(c, { id: 'bt', kind: 'text', text: isBnFont(it.font) ? 'আমার' : 'Abc', font: it.font || 'Hind Siliguri', weight: 800, color: light ? '#111111' : '#ffffff', size: 330, x: 0.5, y: 0.5, rot: 0, opacity: 1, plate, sub: plate && plate.type === 'news' ? 'NEWS' : '', anim: null }, cv.width, cv.height, 1, null); } catch (e) {}
}
function bubbleTab(body, it) {
  const g = el('div', 'tp-grid');
  const add = (plate, name) => {
    const x = el('button', 'tp-tile' + ((!plate && !(it.plate && it.plate.type)) || (plate && it.plate && it.plate.type === plate.type && it.plate.color === plate.color) ? ' a' : ''), '<canvas width="150" height="150"></canvas>' + name);
    const cv = x.querySelector('canvas'); if (plate) bubbleThumb(cv, it, plate); else { const c = cv.getContext('2d'); c.fillStyle = '#eef0f3'; c.fillRect(0, 0, 150, 150); c.fillStyle = '#888'; c.font = '700 60px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('⊘', 75, 78); }
    x.onclick = () => {
      doChange(() => {
        it.plate = plate ? { ...plate } : null;
        if (plate && ['box', 'bubble', 'lower', 'tag', 'banner', 'news'].includes(plate.type)) { it.color = ['#ffffff', '#facc15'].includes(plate.color) ? '#111111' : '#ffffff'; it.bg = ''; delete it.wa; }
        if (plate && plate.type === 'news' && !it.sub) it.sub = 'NEWS';
      });
      g.querySelectorAll('.tp-tile').forEach(n => n.classList.remove('a')); x.classList.add('a');
    };
    g.appendChild(x);
  };
  add(null, 'None');
  for (const t of BUB_TYPES) BUB_COL.forEach(([color, accent], i) => add({ type: t, color, accent }, t[0].toUpperCase() + t.slice(1) + ' ' + (i + 1)));
  body.appendChild(g);
  document.fonts.ready.then(() => g.querySelectorAll('canvas').forEach((cv, i) => { if (i) { const t = BUB_TYPES[Math.floor((i - 1) / BUB_COL.length)], [color, accent] = BUB_COL[(i - 1) % BUB_COL.length]; bubbleThumb(cv, it, { type: t, color, accent }); } }));
}

// ---------- Effects tab ----------
function effectsTab(body, it) { textFxGrid(body, it, () => capSync(it)); }
// ---------- Templates tab (captions only) ----------
function capTab(body, it) {
  capTemplates(body, it.capTpl, t => applyCapTpl(it, t));
  const c = rowOf(body, 'Highlight color'); swatches(c, () => it.hlColor || '', v => { it.hlColor = v; });
}

// ---------- Animation tab: In · Out · Loop, search, ☆, names ----------
const FAVK = 'mrbd-fav-tanim';
const favs = () => { try { return JSON.parse(localStorage.getItem(FAVK) || '[]'); } catch (e) { return []; } };
const setFavs = a => { try { localStorage.setItem(FAVK, JSON.stringify(a)); } catch (e) {} };
const noNone = o => { const x = { ...o }; delete x.none; return x; };
function animCats(kind) {
  if (kind === 'in') return { Basic: noNone(TEXT_ANIMS), ...TAP_PART_CATS(), ...TAP_IN_CATS(), ...TEXT_CATS(), ...IN_CATS() };
  if (kind === 'out') return { Basic: noNone(ANIMS), ...TAP_OUT_CATS(), ...OUT_CATS() };
  return { Basic: noNone(COMBOS), ...TAP_LOOP_CATS(), ...COMBO_CATS() };
}
function animTab(body, it) {
  if (!it.anim) it.anim = { in: 'none', out: 'none', combo: 'none', dur: 0.5 };
  seg(body, ['In', 'Out', 'Loop'], () => animSeg, n => { animSeg = n; draw(); });
  const kind = () => (animSeg === 'In' ? 'in' : animSeg === 'Out' ? 'out' : 'combo');
  const slot = () => (animSeg === 'In' ? 'in' : animSeg === 'Out' ? 'out' : 'combo');
  const q = el('input', 'tp-search'); q.placeholder = 'Search animations'; body.appendChild(q);
  const chipsBox = el('div', 'tp-chips'), grid = el('div', 'tp-grid tp-agrid'), foot = el('div', 'tp-foot');
  body.append(chipsBox, grid, foot);
  let cat = 'All';
  const basicKeys = () => Object.keys(animCats(kind()).Basic);
  const demo = (k) => (k.startsWith('p:') ? tapDemo(k, kind()) : basicKeys().includes(k) ? animDemo(k, kind(), true) : libDemo(kind(), k, true));
  function items() {
    const C = animCats(kind()); const s = q.value.trim().toLowerCase(); let list = [];
    if (s) { for (const m of Object.values(C)) for (const [k, n] of Object.entries(m)) if (String(n).toLowerCase().includes(s)) list.push([k, n]); return list.slice(0, 120); }
    if (cat === '☆') { const f = favs(); for (const m of Object.values(C)) for (const [k, n] of Object.entries(m)) if (f.includes(k)) list.push([k, n]); return list; }
    if (cat === 'All') { for (const [c, m] of Object.entries(C)) if (c === 'Basic' || c.startsWith('PRO')) list.push(...Object.entries(m)); return list; }
    return Object.entries(C[cat] || {});
  }
  function draw() {
    const C = animCats(kind());
    chipsBox.innerHTML = '';
    for (const c of ['☆', 'All', ...Object.keys(C)]) { const x = el('button', c === cat ? 'a' : '', c.replace(/^PRO /, '')); x.onclick = () => { cat = c; q.value = ''; draw(); }; chipsBox.appendChild(x); }
    grid.innerHTML = '';
    const curK = it.anim[slot()] || 'none', f = favs();
    const none = el('button', 'tp-tile' + (curK === 'none' ? ' a' : ''), '<div class="tp-thumb">⊘</div>None');
    none.onclick = () => { doChange(() => { it.anim[slot()] = 'none'; }); draw(); }; grid.appendChild(none);
    for (const [k, n] of items()) {
      const x = el('button', 'tp-tile' + (curK === k ? ' a' : ''), `<div class="tp-thumb sw dmw">${demo(k)}</div><span class="tp-an">${n}</span><i class="tp-star${f.includes(k) ? ' on' : ''}" title="Favourite">★</i>`);
      x.onclick = e => {
        if (e.target.classList.contains('tp-star')) { const a = favs(); const i = a.indexOf(k); if (i >= 0) a.splice(i, 1); else a.push(k); setFavs(a); e.target.classList.toggle('on'); return; }
        doChange(() => { it.anim[slot()] = k; });
        grid.querySelectorAll('.tp-tile').forEach(t => t.classList.remove('a')); x.classList.add('a');
        const st = it.start || 0; if (slot() === 'out') player.seek(Math.max(st, st + (it.dur || 3) - (it.anim.dur || 0.5) - 0.2)); else player.seek(st);
        try { player.play && player.play(); setTimeout(() => player.pause && player.pause(), Math.min(2600, ((it.anim.dur || 0.5) + 1.2) * 1000)); } catch (er) {}
      };
      grid.appendChild(x);
    }
    startLibDemos(grid);
    foot.innerHTML = '';
    const fr = rowOf(foot, slot() === 'combo' ? 'Speed' : 'Duration');
    if (slot() === 'combo') rng(fr, () => it.anim.speed || 1, v => { it.anim.speed = v; }, { min: 0.25, max: 3, step: 0.05, fmt: v => (+v).toFixed(2) + '×' });
    else rng(fr, () => it.anim.dur || 0.5, v => { it.anim.dur = v; }, { min: 0.2, max: 3, step: 0.1, fmt: v => (+v).toFixed(1) + 's' });
  }
  q.oninput = draw; draw();
}

// ---------- Voice tab: say this text ----------
function voiceTab(body, it) {
  if (!userKey()) { body.appendChild(el('p', 'tp-note', 'লেখা থেকে ভয়েস বানাতে আপনার নিজের ফ্রি Gemini key লাগবে। ROSE-এ একবার key বসালে এখানেও কাজ করবে।')); const a = el('a', 'bigbtn', 'ROSE-এ key বসান ›'); a.href = '/app'; body.appendChild(a); return; }
  let voice = Object.keys(VOICES)[0];
  const c = rowOf(body, 'Voice'); c.classList.add('tp-wrap');
  const d = () => { c.innerHTML = ''; for (const [k, n] of Object.entries(VOICES)) { const x = el('button', 'tp-btn' + (voice === k ? ' a' : ''), n); x.onclick = () => { voice = k; d(); }; c.appendChild(x); } }; d();
  const go = el('button', 'bigbtn', '♪ Make voice from this text'); body.appendChild(go);
  body.appendChild(el('p', 'tp-note', 'উপরের লেখাটা কণ্ঠে বলা হবে, আর আওয়াজটা লেখার জায়গায় অডিও লাইনে বসবে।'));
  go.onclick = async () => {
    const t = (it.text || '').trim(); if (!t) return toast('আগে কিছু লিখুন');
    go.disabled = true; toast('কণ্ঠ বানানো হচ্ছে…', 90000);
    try { const blob = await speak(t.slice(0, 3000), voice); await addAudioFile(new File([blob], 'voice.wav', { type: 'audio/wav' }), 'Voice: ' + t.slice(0, 24)); toast('ভয়েস বসানো হয়েছে'); }
    catch (e) { toast(e.nokey ? 'Gemini key পাওয়া যায়নি' : 'হলো না: ' + String(e.message || e).slice(0, 80), 5000); }
    go.disabled = false;
  };
}
export { closePanel };
