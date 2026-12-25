// 🔒 Dec 25 2026 (owner 11:25). Own file. Audio tab: Basic (volume in dB, fades, loudness, voice, noise, separate, channel) · Voice changer.
import { S, clipDur } from './store.js';
import { el, num, seg, section, note, edit, soon, pickList } from './pui.js';
import { toDb, fromDb, CHANNELS } from './audiogain.js';
import { soundOf, setSound, setNorm, hasSound } from './soundchain.js';
import { VOICES } from './voicefilters.js';
import { AFX } from './audiofx.js';
import { toast, runTool } from './tools.js';

let tab = 'Basic'; export const openVoice = () => { tab = 'Voice changer'; }, openBasic = () => { tab = 'Basic'; };
export function audioTab(b, A) {
  seg(b, ['Basic', 'Voice changer'], () => tab, n => { tab = n; draw(); }); const h = el('div'); b.appendChild(h);
  const draw = () => { h.innerHTML = ''; (tab === 'Basic' ? basic : voice)(h, A, draw); }; draw();
}
async function run(A, put, done) {
  toast('Working…', 60000); const r = await setSound(A.it(), put, t => toast(t, 60000)).catch(() => false);
  if (r === false) toast('No sound found in this clip'); else if (r) toast(done); return r;
}
function basic(b, A, again) {
  const it = A.it, max = () => Math.max(0.1, Math.min(10, clipDur(it())));
  const v = section(b, { t: 'Basic', id: 'a-basic', kf: true, reset: () => { edit(() => { it().volume = 1; it().fadeIn = it().fadeOut = 0; }); again(); } });
  num(v, { l: 'Volume', get: () => toDb(it().volume ?? 1), set: d => { it().volume = +fromDb(d).toFixed(4); }, min: -60, max: 20, step: 0.1, dec: 1, unit: 'dB', def: 0, nomid: true, show: d => (d <= -60 ? '-∞ dB' : d.toFixed(1) + 'dB') });
  num(v, { l: 'Fade in', get: () => it().fadeIn || 0, set: d => { it().fadeIn = d; }, min: 0, max: max(), step: 0.1, dec: 1, unit: 's' }); num(v, { l: 'Fade out', get: () => it().fadeOut || 0, set: d => { it().fadeOut = d; }, min: 0, max: max(), step: 0.1, dec: 1, unit: 's' });
  const n = section(b, { t: 'Normalize loudness', on: () => !!(it().norm && it().norm.on), set: async q => { const ok = await setNorm(it(), q); if (!ok) return toast('No sound found in this clip'); if (q) toast(`Loudness was ${it().norm.lufs} LUFS, now about -14`); } }); note(n, 'Brings quiet and loud clips to the same level (-14 LUFS, the level of YouTube and Facebook).');
  const s = () => soundOf(it()); const line = (t, k, sub, done) => { const x = section(b, { t, on: () => !!s()[k], set: async q => { await run(A, { [k]: q }, q ? done : t + ' off'); } }); note(x, sub); };
  line('Enhance voice', 'enh', 'Clearer and louder voice, less room noise.', 'Voice enhanced'); if (A.kind !== 'audio') { const t = section(b, { t: 'Video translator', id: 'a-tr', open: false }), q = el('button', 'pu-btn', 'Open translator'); q.onclick = () => runTool('translate', 'ok'); t.appendChild(q); }
  line('Reduce noise', 'noise', 'Fan, AC, wind and hiss go away.', 'Noise reduced'); line('Separate audio: voice only', 'iso', 'Keeps the voice, pushes music and crowd far down.', 'Only the voice is left');
  const c = section(b, { t: 'Fill channel', on: () => !!(it().chan && it().chan !== 'none'), set: q => edit(() => { it().chan = q ? it().chanLast || 'left' : 'none'; }), id: 'a-ch' });
  pickList(c, '', CHANNELS, () => it().chan || 'none', k => { edit(() => { it().chan = k; if (k !== 'none') it().chanLast = k; }); again(); }); note(c, 'For a recording heard in one ear only.');
  void hasSound(it()).then(ok => { if (!ok && b.isConnected) b.prepend(el('p', 'pu-note', 'This clip has no sound.')); });
}
const FAV = 'mrbd-fav-voice', favs = () => { try { return JSON.parse(localStorage.getItem(FAV) || '[]'); } catch (e) { return []; } };
let grp = 'Voice filters', all = false;
function voice(b, A, again) {
  const it = A.it, top = el('label', 'pu-all', `<input type="checkbox" ${all ? 'checked' : ''}> Apply to all`), q = el('input', 'ap-q'), row = el('div', 'ap-row'), g = el('div', 'vc-g'); top.querySelector('input').onchange = e => { all = e.target.checked; };
  q.type = 'search'; q.placeholder = 'Search voices'; b.append(top, q, row, g); let busy = '';
  const pick = async fx => { if (busy) return; busy = fx || 'none'; draw(); const list = all ? [...S.P.clips, ...S.P.overlays].filter(c => c.type !== 'image') : [it()]; let n = 0; for (const c of list) { const r = await setSound(c, { fx }, t => toast((list.length > 1 ? `${n + 1}/${list.length} · ` : '') + t, 60000)).catch(() => false); if (r) n++; } busy = ''; toast(!n ? 'No sound found in this clip' : fx ? (fx.startsWith('v:') ? fx.slice(2) : AFX[fx.slice(2)]) + ' on' : 'Original sound'); draw(); if (n) A.play(A.start(), Math.min(5, clipDur(it()))); };
  const draw = () => {
    const f = favs(), cur = soundOf(it()).fx || '', src = grp === 'Voice characters' ? Object.entries(AFX).map(([k, t]) => ['c:' + k, t]) : Object.keys(VOICES).map(n => ['v:' + n, n]), S1 = q.value.trim().toLowerCase(), every = [...Object.entries(AFX).map(([k, t]) => ['c:' + k, t]), ...Object.keys(VOICES).map(n => ['v:' + n, n])];
    const list = S1 ? every.filter(x => x[1].toLowerCase().includes(S1)) : grp === '★' ? every.filter(x => f.includes(x[0])) : src;
    row.innerHTML = ''; for (const n of ['★', 'Voice filters', 'Voice characters']) { const t = el('button', n === grp && !S1 ? 'a' : '', n); t.onclick = () => { grp = n; q.value = ''; draw(); }; row.appendChild(t); }
    g.innerHTML = ''; for (const [k, n] of [...(S1 ? [] : [['', 'Original']]), ...list]) { const t = el('button', (k === cur ? 'a' : '') + (busy && busy === (k || 'none') ? ' busy' : ''), `<b>${n}</b>${k ? `<i class="${f.includes(k) ? 'on' : ''}">★</i>` : ''}`); t.onclick = e => { if (e.target.tagName === 'I') { const a = favs(), i = a.indexOf(k); if (i >= 0) a.splice(i, 1); else a.unshift(k); try { localStorage.setItem(FAV, JSON.stringify(a)); } catch (x) { /* full */ } return draw(); } void pick(k); }; g.appendChild(t); }
    if (!list.length) g.appendChild(el('p', 'ap-e', S1 ? 'No voice with this name.' : 'Tap ★ on a voice to keep it here.'));
  }; q.oninput = draw; draw(); if (A.kind !== 'audio') soon(b, ['Speech to song']);
}
