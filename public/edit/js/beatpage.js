// 🔒 Dec 30 2026 13:29 (owner's picture): the Beats sheet. The sound runs under a fixed line, + Add beat, Auto-generate with Light … Intense. Own file.
// it.bts = { v: 0…1 strength when Auto-generate is on, m: beats set by hand (seconds of the file) }. The marks themselves stay in P.beats (seconds of the project), as before.
import { S, findItem, layout, clipDur, change, on } from './store.js';
import * as player from './player.js';
import { openPanel, panelIs, toast } from './tools.js';
import { peaks, RATE } from './deskwave.js';
import { decode } from './audiomix.js';
import { srcOf, ltOf } from './speedcurve.js';
const PX = 48, near = 0.09, startOf = it => { const l = layout(S.P).find(x => x.clip.id === it.id); return l ? l.start : it.start || 0; };
const known = new Map();
/** the hits of a sound: [{ t, s }], s = how strong. Rise of the low and of the whole sound every 10 ms */
export async function hits(mid) {
  if (known.has(mid)) return known.get(mid); const buf = await decode(mid); if (!buf) { known.set(mid, null); return null; }
  const d = buf.getChannelData(0), sr = buf.sampleRate, hop = Math.round(sr / 100), n = Math.floor(d.length / hop), k = 1 - Math.exp(-2 * Math.PI * 150 / sr), lo = new Float32Array(n), al = new Float32Array(n); let y = 0;
  for (let i = 0; i < n; i++) { let a = 0, b = 0; for (let j = i * hop, e = j + hop; j < e; j++) { y += (d[j] - y) * k; a += y * y; b += d[j] * d[j]; } lo[i] = Math.log10(1e-6 + a / hop); al[i] = Math.log10(1e-6 + b / hop); if (i % 6000 === 5999) await new Promise(r => setTimeout(r)); }
  const f = new Float32Array(n); for (let i = 3; i < n; i++) f[i] = Math.max(0, lo[i] - (lo[i - 2] + lo[i - 3]) / 2) + 0.6 * Math.max(0, al[i] - (al[i - 2] + al[i - 3]) / 2);
  const out = []; for (let i = 3; i < n - 6; i++) { let top = true, m = 0, q = 0; for (let j = Math.max(0, i - 6); j <= i + 6; j++) if (f[j] > f[i] || (f[j] === f[i] && j < i)) { top = false; break; } if (!top || f[i] < 0.12) continue; for (let j = Math.max(0, i - 80); j < Math.min(n, i + 80); j++) { m += f[j]; q++; } const loud = Math.max(al[i], al[i + 2]); if (loud < -4.6) continue; const s = f[i] - m / q; if (s > 0.08) out.push({ t: i / 100, s: s * (1 + Math.max(0, loud + 4) * 0.35) }); }
  known.set(mid, out); if (known.size > 6) known.delete(known.keys().next().value); return out;
}
/** Light = only the strongest, far apart · Intense = nearly all */
export function pickBeats(H, a, b, v) {
  const L = H.filter(h => h.t >= a && h.t < b).sort((x, y) => y.s - x.s), gap = 1.6 * Math.pow(0.11, v), keep = Math.ceil(L.length * (0.35 + 0.65 * v)), out = [];
  for (const h of L.slice(0, keep)) if (out.every(t => Math.abs(t - h.t) >= gap)) out.push(h.t); return out.sort((x, y) => x - y);
}
export function beatPage(it) {
  const id = it.id, now = () => findItem(id) || it;
  openPanel('beats', 'Beats', b => {
    b.classList.add('bt-p'); b.innerHTML = '<div class="bt-w"><canvas></canvas><i></i></div><button class="bt-add"></button><div class="bt-f"><div><button class="switch" role="switch" aria-label="Auto-generate"><i></i></button><span>Auto-generate</span></div><s></s><label><input type="range" min="0" max="1" step="0.25" aria-label="Light to intense"><span>Light<em>Intense</em></span></label></div>';
    const w = b.querySelector('.bt-w'), cv = w.querySelector('canvas'), add = b.querySelector('.bt-add'), sw = b.querySelector('.switch'), rg = b.querySelector('input'); let busy = false;
    const range = () => { const s = startOf(now()); return [s, s + clipDur(now())]; }, at = () => (S.P.beats || []).findIndex(t => Math.abs(t - S.t) < near), inside = () => { const [a, z] = range(); return S.t >= a - 0.01 && S.t <= z + 0.01; };
    const draw = () => {
      if (!cv.isConnected) return; const W = w.clientWidth, H = w.clientHeight, q = Math.min(3, window.devicePixelRatio || 1); if (cv.width !== Math.round(W * q)) { cv.width = Math.round(W * q); cv.height = Math.round(H * q); } const g = cv.getContext('2d'), st = getComputedStyle(b); g.setTransform(q, 0, 0, q, 0, 0); g.clearRect(0, 0, W, H);
      const c = now(), [a, z] = range(), pk = peaks(c.media), X = t => W / 2 + (t - S.t) * PX; g.fillStyle = st.getPropertyValue('--red') || '#e11d48';
      if (pk) { g.beginPath(); const x0 = Math.max(0, X(a)), x1 = Math.min(W, X(z)); g.moveTo(x0, H - 6); for (let x = x0; x <= x1; x += 2) { const v = pk[Math.floor(srcOf(c, S.t + (x - W / 2) / PX - a) * RATE)] || 0; g.lineTo(x, H - 6 - Math.max(1, v * (H - 24))); } g.lineTo(x1, H - 6); g.fill(); }
      else { g.fillStyle = st.getPropertyValue('--mut') || '#999'; g.font = '12px sans-serif'; g.textAlign = 'center'; g.fillText(pk === null ? 'This clip has no sound. You can still add beats' : 'Reading the sound…', W / 2, H / 2); }
      g.fillStyle = '#facc15'; for (const t of S.P.beats || []) { const x = X(t); if (x > -6 && x < W + 6) { g.beginPath(); g.arc(x, H - 6, Math.abs(t - S.t) < near ? 5 : 3.4, 0, 7); g.fill(); } }
      const on1 = at() >= 0; add.textContent = on1 ? '− Delete beat' : '+ Add beat'; add.classList.toggle('del', on1); add.disabled = !inside() && !on1;
    };
    const state = () => { const s = now().bts, y = !!(s && s.v != null); sw.classList.toggle('on', y); sw.setAttribute('aria-checked', y); rg.disabled = !y; rg.parentElement.classList.toggle('dim', !y); if (y && document.activeElement !== rg) rg.value = s.v; draw(); };
    const put = (c, auto) => { const [a, z] = range(), s0 = a, T = [...auto, ...((c.bts && c.bts.m) || [])].filter(t => t >= c.in - 0.001 && t <= c.out + 0.001).map(t => +(s0 + ltOf(c, t)).toFixed(2)); return [...new Set([...(S.P.beats || []).filter(t => t < a - 0.001 || t > z + 0.001), ...T])].sort((x, y) => x - y); };
    const auto = async v => {
      if (busy) return; busy = true; try { if (v == null) { change(P => { const c = now(); const m = (c.bts && c.bts.m) || []; c.bts = { m }; P.beats = put(c, []); }); return; }
        if (!known.has(now().media)) toast('Finding the beats…', 20000); const H = await hits(now().media); if (!H || !H.length) return toast(H ? 'No clear beat in this sound' : 'No sound found in this clip'); if (!b.isConnected) return; const c0 = now(), L = pickBeats(H, c0.in, c0.out, v);
        change(P => { const c = now(); c.bts = { v, m: (c.bts && c.bts.m) || [] }; P.beats = put(c, L); }); toast(L.length + ' beats marked');
      } finally { busy = false; state(); }
    };
    sw.onclick = () => auto(sw.classList.contains('on') ? null : 0.5); rg.onchange = () => auto(+rg.value);
    add.onclick = () => { const i = at(), t = +S.t.toFixed(2); change(P => { const c = now(), [a] = range(), s = c.bts || {}, m = s.m || []; if (i >= 0) { const q = P.beats[i], z = srcOf(c, q - a); P.beats = P.beats.filter((_, j) => j !== i); c.bts = { ...s, m: m.filter(x => Math.abs(x - z) > 0.03) }; } else { P.beats = [...(P.beats || []), t].sort((x, y) => x - y); c.bts = { ...s, m: [...m, +srcOf(c, t - a).toFixed(3)] }; } }); draw(); };
    let x0 = null, t0 = 0; w.addEventListener('pointerdown', e => { player.pause(); x0 = e.clientX; t0 = S.t; w.setPointerCapture(e.pointerId); }); w.addEventListener('pointermove', e => { if (x0 == null) return; const [a, z] = range(); player.seek(Math.max(a, Math.min(z - 0.02, t0 - (e.clientX - x0) / PX))); }); for (const n of ['pointerup', 'pointercancel']) w.addEventListener(n, () => { x0 = null; });
    const off = on(k => { if (!cv.isConnected || !panelIs('beats')) return off(); if (k === 'edit' || k === 'project') state(); else if (['time', 'strip', 'live', 'play'].includes(k)) draw(); }); requestAnimationFrame(state); setTimeout(draw, 250);
  });
}
