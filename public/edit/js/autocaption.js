// MY ROSE BD Editing — auto captions like CapCut, white theme (owner, Dec 24 2026, mockup OK 17:09).
// Text → Auto captions: Generate from · Spoken language (Auto · বাংলা · English · हिन्दी) · Engine (Free on this device =
// open Whisper model in capworker.js, no key, no limit · Gemini key = the user's own key) · Accuracy · Templates · Auto highlight.
// Generate → waveform window with % until it is finished (Cancel any time) → every sentence becomes its own caption, cut at
// the pauses, on the timeline. Editing one caption's look changes all of them (capSync); only the words stay its own.
import { S, change, uid, totalDur, select, selected, on, scheduleSave, emit } from './store.js';
import * as player from './player.js';
import { openPanel, closePanel, toast } from './tools.js';
import { mixProject } from './audiomix.js';
import { userKey, transcribe } from './aikey.js';
import { drawText } from './render.js';
import { kfShift } from './keyframes.js';
import { linkFonts, wantFont } from './fonts.js';
import './stageview.js';
import { CAP_TPL, CAP_CATS, tplFields } from './captpl.js';

const el = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; };
const LANGS = [['bengali', 'Bangla', 'Bengali'], ['english', 'English', 'English'], ['hindi', 'Hindi', 'Hindi']];
const KEY = 'mrbd-cap';
const cfg = (() => { let c = {}; try { c = JSON.parse(localStorage.getItem(KEY) || '{}'); } catch (e) {} return { lang: 'bengali', engine: 'free', model: 'best', tpl: 'Karaoke', hl: true, ...c }; })();
if (!LANGS.some(l => l[0] === cfg.lang)) cfg.lang = 'bengali';
const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(cfg)); } catch (e) {} };
const tplOf = n => CAP_TPL.find(t => t.n === n) || CAP_TPL[0];

// ---------- template tiles (drawn by the real renderer: Bangla templates show Bangla, English ones English) ----------
const SAMPLE = { bn: ['MAKE', 'IT', 'YOURS'], en: ['THE', 'QUICK', 'BROWN'] };
function paintTile(cv, t) {
  const f = tplFields(t), words = t.bn ? SAMPLE.bn : SAMPLE.en;
  const c = cv.getContext('2d'), W = cv.width, H = cv.height;
  const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#3a4354'); g.addColorStop(1, '#232a36'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  const it = { id: 'ct', kind: 'text', text: t.a === 'p:capWord' ? words[1] : words[0] + ' ' + words[1] + '\n' + words[2], x: 0.5, y: 0.5, rot: 0, opacity: 1, dur: 1.5, wt: [0, 0.33, 0.7], ...f, size: (f.size || 90) * 4.1 };
  try { drawText(c, it, W, H, 0.7, null); } catch (e) {}
}
const tileIO = typeof IntersectionObserver !== 'undefined' ? new IntersectionObserver(es => { for (const e of es) if (e.isIntersecting) { tileIO.unobserve(e.target); e.target._p && e.target._p(); } }, { rootMargin: '150px' }) : null;
function tile(t, on, pick) {
  const x = el('button', 'cap-t' + (on ? ' a' : ''), `<canvas width="240" height="160"></canvas><span>${t.n}</span>`);
  const cv = x.querySelector('canvas'); const fam = t.s.font;
  cv._p = () => { linkFonts().then(() => Promise.all([document.fonts.load(`${t.s.weight || 800} 40px "${fam}"`, 'অকA').catch(() => {})])).then(() => paintTile(cv, t)); };
  if (tileIO) tileIO.observe(cv); else cv._p();
  x.onclick = () => pick(t, x);
  return x;
}
/** the template grid with category chips — used by the captions sheet and by the text panel's Templates tab */
export function capTemplates(body, current, onPick) {
  const chips = el('div', 'tp-chips'), grid = el('div', 'cap-grid'); body.append(chips, grid);
  let cat = (tplOf(current) || {}).c || 'Trending';
  const draw = () => {
    chips.innerHTML = ''; for (const c of CAP_CATS) { const b = el('button', c === cat ? 'a' : '', c); b.onclick = () => { cat = c; draw(); }; chips.appendChild(b); }
    grid.innerHTML = '';
    for (const t of CAP_TPL.filter(t => t.c === cat)) grid.appendChild(tile(t, t.n === current, (tp, x) => { current = tp.n; grid.querySelectorAll('.cap-t').forEach(n => n.classList.remove('a')); x.classList.add('a'); onPick(tp); }));
  };
  draw();
}

// ---------- the sheet ----------
export function autoCaptionPanel() {
  if (!S.P.clips.length && !S.P.audios.length) return toast('Add a video first');
  linkFonts();
  openPanel('captions', 'Auto captions', b => {
    b.classList.add('tp');
    const row = (label, right) => { const r = el('div', 'tp-row'); r.appendChild(el('b', '', label)); const c = el('div', 'tp-ctl'); if (right) c.append(right); r.appendChild(c); b.appendChild(r); return c; };
    const segs = (c, list, get, set) => { const d = () => { c.innerHTML = ''; for (const [k, n] of list) { const x = el('button', 'tp-btn' + (get() === k ? ' a' : ''), n); x.onclick = () => { set(k); keep(); d(); }; c.appendChild(x); } }; d(); };
    segs(row('Generate from'), [['video', 'Video + sound']], () => 'video', () => {});
    segs(row('Spoken language'), LANGS.map(([k, n]) => [k, n]), () => cfg.lang, k => { cfg.lang = k; acc(); });
    segs(row('Engine'), [['free', 'Free · this device'], ['gemini', 'Gemini key']], () => cfg.engine, k => { cfg.engine = k; acc(); });
    const ac = row('Accuracy'), one = () => cfg.engine !== 'free' || cfg.lang === 'bengali';
    function acc() { segs(ac, one() ? [['one', cfg.engine === 'free' ? 'Bangla model (~290 MB)' : 'Best']] : [['fast', 'Fast (~80 MB)'], ['best', 'Best (~250 MB)']], () => (one() ? 'one' : cfg.model), k => { if (k !== 'one') cfg.model = k; }); }
    acc();
    segs(row('Auto highlight'), [['on', 'On'], ['off', 'Off']], () => (cfg.hl ? 'on' : 'off'), k => { cfg.hl = k === 'on'; });
    b.appendChild(el('div', 'tp-h', 'Templates'));
    capTemplates(b, cfg.tpl, t => { cfg.tpl = t.n; keep(); });
    const go = el('button', 'bigbtn', 'Generate'); go.onclick = () => run(); b.appendChild(go);
    b.appendChild(el('p', 'tp-note', cfg.engine === 'free' ? 'Free and unlimited: runs on your own device. The model downloads once, the first time. Long videos or slow phones can take a few minutes. With a Gemini key it is much faster.' : 'Runs on your own free Gemini key.'));
  });
}

// ---------- the "Generating captions…" window ----------
function modal(onCancel) {
  const m = el('div', 'cap-modal', `<div class="cap-box"><div class="cap-wave">${Array.from({ length: 16 }, (_, i) => `<i style="animation-delay:${(i * 0.07).toFixed(2)}s"></i>`).join('')}</div><b class="cap-tt">Generating captions… <span>0%</span></b><div class="cap-bar"><i></i></div><small></small><button class="cap-x">Cancel</button></div>`);
  document.body.appendChild(m);
  const sp = m.querySelector('.cap-tt span'), bar = m.querySelector('.cap-bar i'), sm = m.querySelector('small');
  m.querySelector('.cap-x').onclick = () => { onCancel(); m.remove(); };
  return { set(p, note) { const v = Math.max(0, Math.min(100, Math.round(p * 100))); sp.textContent = v + '%'; bar.style.width = v + '%'; if (note != null) sm.textContent = note; }, close() { m.remove(); } };
}

// ---------- run ----------
let worker = null, abort = null;
const killWorker = () => { if (worker) { worker.stop(); worker = null; } if (abort) { abort(new Error('cancelled')); abort = null; } };
// where somebody is speaking: [[from, to]…] in seconds (loudness against the quiet parts of the same sound)
export function voicedParts(mono, sr) {
  const hop = Math.round(sr * 0.02), n = Math.floor(mono.length / hop), v = new Float32Array(n);
  for (let f = 0; f < n; f++) { let s = 0; for (let i = f * hop, e = i + hop; i < e; i++) s += mono[i] * mono[i]; v[f] = Math.sqrt(s / hop); }
  const so = Float32Array.from(v).sort(), q = p => so[Math.min(n - 1, Math.floor(n * p))] || 0;
  const th = Math.min(q(0.95) * 0.35, Math.max(q(0.1) * 2.2, q(0.95) * 0.07, 0.002)), out = [];
  for (let f = 0; f < n; f++) { if (v[f] < th) continue; const t = f * 0.02, l = out[out.length - 1]; if (l && t - l[1] < 0.22) l[1] = t + 0.02; else out.push([t, t + 0.02]); }
  const parts = out.filter(p => p[1] - p[0] >= 0.08);
  return { parts, level: v };
}
// pieces for the model: cut at pauses, at most `max` seconds each; a long part without a pause is cut at its quietest moment
export function makePieces(voice, total, max) {
  const long = [];
  for (const [a0, b] of voice.parts) {
    let a = a0;
    while (b - a > max) { let best = a + max, bv = Infinity; for (let t = a + max * 0.55; t < a + max; t += 0.02) { const x = voice.level[Math.floor(t / 0.02)] || 0; if (x < bv) { bv = x; best = t; } } long.push([a, best]); a = best; }
    long.push([a, b]);
  }
  const out = [];
  for (const [a, b] of long) { const l = out[out.length - 1]; if (l && b - l[0] <= max && a - l[1] < 1.2) l[1] = b; else out.push([a, b]); }
  return out.map(([a, b], i) => [Math.max(i ? (out[i - 1][1] + a) / 2 : 0, a - 0.15), Math.min(i + 1 < out.length ? (b + out[i + 1][0]) / 2 : total, b + 0.2)]);
}
// the speech engine lives in the hidden page /edit/asr.html (it may use several cores there)
function engine() {
  return new Promise((res, rej) => {
    const f = document.createElement('iframe'); f.src = '/edit/asr.html?v=3'; f.style.cssText = 'position:absolute;width:1px;height:1px;border:0;opacity:0;pointer-events:none'; f.setAttribute('aria-hidden', 'true'); f.tabIndex = -1;
    const h = { onmessage: null, postMessage: d => f.contentWindow.postMessage({ capRun: d }, location.origin), stop() { removeEventListener('message', on2); f.remove(); } };
    const on2 = e => { if (e.source !== f.contentWindow || e.origin !== location.origin || !e.data || !e.data.cap) return; const d = e.data.d; if (d.type === 'ready') { clearTimeout(tm); h.fast = d.fast; res(h); } else if (h.onmessage) h.onmessage({ data: d }); };
    const tm = setTimeout(() => { h.stop(); rej(new Error('engine did not start')); }, 20000);
    addEventListener('message', on2); document.body.appendChild(f);
  });
}
async function freeTranscribe(P, m, isStopped) {
  const total = totalDur(P);
  const buf = await mixProject(P, total, 16000, p => m.set(p * 0.05, 'Reading the sound'));
  if (!buf) throw Object.assign(new Error('nosound'), { nosound: true });
  const n = buf.length, mono = new Float32Array(n); for (let c = 0; c < buf.numberOfChannels; c++) { const d = buf.getChannelData(c); for (let i = 0; i < n; i++) mono[i] += d[i] / buf.numberOfChannels; }
  const voice = voicedParts(mono, 16000); if (!voice.parts.length) throw Object.assign(new Error('nosound'), { nosound: true });
  const bn = cfg.lang === 'bengali', pieces = makePieces(voice, total, bn ? 9 : 16);
  try { navigator.storage && navigator.storage.persist && navigator.storage.persist(); } catch (e) {} // keep the model on this device
  if (isStopped()) throw new Error('cancelled');
  if (!worker) worker = await engine();
  if (isStopped()) { killWorker(); throw new Error('cancelled'); }
  // one piece can take a while on a slow device: keep the bar moving and say how long is left
  let done = 0, t0 = 0, tick = 0; const N = pieces.length;
  const show = () => {
    const run = (performance.now() - t0) / 1000, per = done ? (lastAt - t0) / 1000 / done : 40, now = done + Math.min(0.92, (run - done * per) / per * 0.92);
    const left = done ? Math.max(0, per * N - run) : 0;
    m.set(0.3 + Math.max(done, now) / N * 0.68, `Listening to the voice · ${Math.min(N, done + 1)}/${N}` + (left > 5 ? ` · about ${left > 90 ? Math.round(left / 60) + ' min' : Math.ceil(left / 10) * 10 + ' s'} left` : ''));
  };
  let lastAt = 0; const stopTick = () => clearInterval(tick);
  return new Promise((res0, rej0) => {
    const res = v => { stopTick(); res0(v); }, rej = e => { stopTick(); rej0(e); };
    abort = rej;
    worker.onmessage = ev => {
      const d = ev.data || {};
      if (d.type === 'progress') {
        if (d.stage === 'download') m.set(0.05 + d.p * 0.25, 'Downloading the model (first time only)' + (d.mb ? ` · ${d.mb} MB` : ''));
        else { if (!t0) { t0 = lastAt = performance.now(); tick = setInterval(show, 500); } const n = Math.round(d.p * N); if (n > done) { done = n; lastAt = performance.now(); } show(); }
      } else if (d.type === 'done') { abort = null; res({ lines: d.lines, parts: voice.parts }); } else if (d.type === 'error') { killWorker(); rej(new Error(d.msg)); }
    };
    worker.postMessage({ type: 'run', audio: mono, pieces, lang: cfg.lang, model: bn ? 'bangla' : cfg.model });
  });
}
// the model sometimes says the same words again and again: keep them once
export function calm(words) {
  const out = words.map(w => w.replace(/(.{1,6}?)\1{5,}/g, '$1'));
  for (let n = 1; n <= 6; n++) for (let i = 0; i + n * 3 <= out.length;) { const k = out.slice(i, i + n).join(' '); let c = 1; while (out.slice(i + n * c, i + n * (c + 1)).join(' ') === k) c++; if (c >= 3) out.splice(i + n, n * (c - 1)); else i++; }
  return out;
}
// sentences → short captions. Words share the time in which somebody really speaks; a new caption starts at a pause,
// at the end of a sentence, after 5 words or after 2.6 s
export function splitLines(lines, total, parts) {
  const out = [];
  for (const L of lines) {
    const words = calm(String(L.t).replace(/\s+/g, ' ').trim().split(' ').filter(Boolean)); if (!words.length) continue;
    const s = Math.max(0, L.s), e = Math.max(s + 0.3, Math.min(total, L.e));
    let sp = (parts || []).map(([a, b]) => [Math.max(a, s), Math.min(b, e)]).filter(p => p[1] - p[0] > 0.05); if (!sp.length) sp = [[s, e]];
    const len = sp.reduce((a, p) => a + p[1] - p[0], 0), sum = words.reduce((a, w) => a + w.length + 1, 0);
    const at = (x, end) => { let r = x * len; for (const [a, b] of sp) { const d = b - a; if (r < d - 1e-6 || (end && r <= d + 1e-6)) return a + r; r -= d; } return sp[sp.length - 1][1]; };
    let c = 0; const wt = words.map(w => { const a = at(c / sum), b = at((c + w.length + 1) / sum, true); c += w.length + 1; return [w, a, Math.max(b, a + 0.05)]; });
    let cur = [];
    const flush = () => { if (!cur.length) return; const a = cur[0][1], b = cur[cur.length - 1][2]; out.push({ t: cur.map(x => x[0]).join(' '), s: a, e: b, wt: cur.map(x => +((x[1] - a) / Math.max(0.05, b - a)).toFixed(4)) }); cur = []; };
    wt.forEach((w, i) => { cur.push(w); const nx = wt[i + 1]; if (cur.length >= 5 || w[2] - cur[0][1] > 2.6 || /[।.!?,;:]$/.test(w[0]) || (nx && nx[1] - w[2] > 0.35)) flush(); });
    flush();
  }
  out.sort((a, b) => a.s - b.s);
  for (let i = 0; i < out.length; i++) { const nx = out[i + 1]; const want = Math.min(total, Math.max(out[i].e + 0.12, out[i].s + 0.45)); const end = nx ? Math.min(want, Math.max(nx.s, out[i].s + 0.2)) : want; const k = (out[i].e - out[i].s) / (end - out[i].s); out[i].wt = out[i].wt.map(w => +Math.min(0.98, w * k).toFixed(4)); out[i].e = end; }
  return out;
}
function place(lines) {
  const t = tplOf(cfg.tpl), f = tplFields(t), g = 'cap' + uid();
  if (!cfg.hl && /^p:cap(Hl|HlBox|PopHl|Reveal|Bounce|Glow)$/.test(f.anim.in)) f.anim.in = 'none';
  change(P => {
    P.texts = P.texts.filter(x => !x.caption);
    for (const l of lines) P.texts.push({ id: uid(), kind: 'text', caption: true, capG: g, capTpl: t.n, text: l.t, wt: l.wt, start: +l.s.toFixed(2), dur: +Math.max(0.35, l.e - l.s).toFixed(2), x: 0.5, y: 0.8, size: 80, rot: 0, opacity: 1, ...JSON.parse(JSON.stringify(f)) });
  }, 'project');
  wantFont(f.font, f.weight); player.refresh();
  const first = S.P.texts.find(x => x.caption); if (first) { select('text', first.id); player.seek(first.start + 0.05); }
}
async function run() {
  if (cfg.engine === 'gemini' && !userKey()) { toast('Gemini key not found. Choose "Free · this device" in Engine, or add your key in ROSE.', 5000); return; }
  let lock = null; try { lock = navigator.wakeLock && await navigator.wakeLock.request('screen'); } catch (e) {} // phone screen stays on
  let stopped = false; const m = modal(() => { stopped = true; killWorker(); });
  try {
    let lines, parts = null;
    if (cfg.engine === 'gemini') { m.set(0.05, 'Listening to the voice'); lines = await transcribe(S.P, p => m.set(p * 0.95, 'Listening to the voice')); }
    else ({ lines, parts } = await freeTranscribe(S.P, m, () => stopped));
    if (stopped) return;
    m.set(0.98, 'Splitting captions');
    const caps = splitLines(lines, totalDur(S.P), parts);
    if (!caps.length) { m.close(); return toast('No speech found in the video'); }
    place(caps); m.set(1, 'Done'); m.close(); closePanel();
    toast(`${caps.length.toLocaleString('en-US')} captions added. Tap one to edit`, 4500);
  } catch (e) {
    m.close(); if (stopped || /cancelled/.test(e.message)) return toast('Cancelled');
    toast(e.nosound ? 'No speech or sound found in the video' : e.nokey ? 'Gemini key not found' : 'Did not work: ' + String(e.message || e).slice(0, 120), 6000);
  } finally { try { lock && lock.release(); } catch (e) {} }
}

// 🔒 Dec 25 2026 16:20 (desktools.js): the words with their times without putting captions on the timeline, and captions from a file
export async function listen() {
  if (cfg.engine === 'gemini' && !userKey()) cfg.engine = 'free';
  let stopped = false; const m = modal(() => { stopped = true; killWorker(); });
  try {
    let lines, parts = null; if (cfg.engine === 'gemini') lines = await transcribe(S.P, p => m.set(p * 0.95, 'Listening to the voice')); else ({ lines, parts } = await freeTranscribe(S.P, m, () => stopped));
    m.close(); return stopped ? null : splitLines(lines, totalDur(S.P), parts);
  } catch (e) { m.close(); if (!stopped && !/cancelled/.test(e.message)) toast(e.nosound ? 'No speech or sound found in the video' : 'Did not work: ' + String(e.message || e).slice(0, 120), 6000); return null; }
}
export const placeCaptions = lines => place(lines);

// ---------- one change → every caption (CapCut: "Apply to all main captions") ----------
let applyAll = true;
export const capAll = () => applyAll;
export const setCapAll = v => { applyAll = !!v; };
const SYNC = ['font', 'weight', 'italic', 'underline', 'tcase', 'color', 'stroke', 'strokeW', 'bg', 'glow', 'shadow', 'spacing', 'lineH', 'align', 'curve', 'size', 'x', 'y', 'rot', 'opacity', 'wa', 'plate', 'anim', 'hlColor', 'capTpl'];
export function capSync(it) {
  if (!it || !it.caption || !applyAll) return;
  const src = JSON.parse(JSON.stringify(Object.fromEntries(SYNC.map(k => [k, it[k] === undefined ? null : it[k]]))));
  for (const x of S.P.texts) if (x !== it && x.caption && x.capG === it.capG) for (const k of SYNC) { if (it[k] === undefined) delete x[k]; else x[k] = src[k] && typeof src[k] === 'object' ? JSON.parse(JSON.stringify(src[k])) : src[k]; }
}
/** apply a caption template to this caption (and all of them when "Apply to all" is on) */
export function applyCapTpl(it, t) {
  change(() => { Object.assign(it, JSON.parse(JSON.stringify(tplFields(t))), { capTpl: t.n }); capSync(it); });
  wantFont(it.font, it.weight); player.refresh();
}

// ---------- Edit captions: every line in one list (fix the words quickly) ----------
export function editCaptions(it) {
  openPanel('capedit', 'Edit captions', b => {
    b.classList.add('tp');
    const all = S.P.texts.filter(x => x.caption && (!it || !it.capG || x.capG === it.capG)).sort((a, z) => a.start - z.start);
    b.appendChild(el('p', 'tp-note', 'Fix wrong words here. Tap a time to jump there.'));
    const fmt = t => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
    for (const x of all) {
      const r = el('div', 'cap-line'), tm = el('button', 'cap-tm', fmt(x.start)), ta = el('textarea'); ta.rows = 1; ta.value = x.text;
      const del = el('button', 'cap-del', '🗑'); del.title = 'Delete';
      tm.onclick = () => { select('text', x.id); player.seek(x.start + 0.05); };
      ta.onfocus = () => player.seek(x.start + 0.05);
      ta.oninput = () => { x.text = ta.value; delete x.wt; player.refresh(); };
      ta.onchange = () => { scheduleSave(); emit('edit'); };
      del.onclick = () => { change(P => { P.texts = P.texts.filter(t => t !== x); }, 'project'); r.remove(); player.refresh(); };
      r.append(tm, ta, del); b.appendChild(r);
    }
  });
}
/** highlight on/off for all captions */
export function toggleHighlight(it) {
  const on = !/^p:cap/.test(it.anim && it.anim.in || '');
  change(() => { it.anim = { ...(it.anim || { out: 'none', combo: 'none', dur: 0.4 }), in: on ? 'p:capHl' : 'none' }; if (on && !it.hlColor) it.hlColor = '#facc15'; const old = applyAll; applyAll = true; capSync(it); applyAll = old; });
  player.refresh(); toast(on ? 'Highlight on' : 'Highlight off');
}

/** cut a caption at the playhead: the words before it stay, the words after it go to the new one */
export function splitCaption(it) {
  const u = (S.t - it.start) / it.dur, words = String(it.text).split(/\s+/).filter(Boolean), n = words.length;
  if (u <= 0.03 || u >= 0.97) return toast('Move the playhead to the middle of the caption');
  if (n < 2) return toast('A one-word caption cannot be split');
  const wt = Array.isArray(it.wt) && it.wt.length === n ? it.wt : words.map((_, i) => i / n);
  let k = wt.findIndex(w => w >= u); if (k < 1) k = n - 1;
  const cut = wt[k], part = (a, b, from, to) => wt.slice(a, b).map(w => +((w - from) / (to - from)).toFixed(4));
  change(P => {
    const B = JSON.parse(JSON.stringify(it)); B.id = uid();
    B.text = words.slice(k).join(' '); B.wt = part(k, n, cut, 1); B.start = +(it.start + it.dur * cut).toFixed(3); B.dur = +(it.dur * (1 - cut)).toFixed(3);
    if (B.kf) B.kf = kfShift(B.kf, B.start - it.start);
    it.text = words.slice(0, k).join(' '); it.wt = part(0, k, 0, cut); it.dur = +(it.dur * cut).toFixed(3);
    P.texts.splice(P.texts.indexOf(it) + 1, 0, B);
  });
  player.refresh(); toast('Split');
}
// dragging / pinching one caption on the preview moves all of them (only when its place really changed)
const POS = ['x', 'y', 'size', 'rot'];
let was = null;
const posOf = it => ({ id: it.id, v: POS.map(k => it[k]).join() });
on(what => {
  const it = S.P && selected(); if (!it || !it.caption || (it.kf && it.kf.length)) { was = null; return; }
  if (what === 'edit' && applyAll && was && was.id === it.id && was.v !== posOf(it).v) for (const x of S.P.texts) if (x !== it && x.caption && x.capG === it.capG) for (const k of POS) x[k] = it[k];
  if (what === 'edit' || !was || was.id !== it.id) was = posOf(it);
});
