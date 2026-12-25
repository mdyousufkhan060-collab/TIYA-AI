// MY ROSE BD Editing — Auto cut: finds the quiet parts (no talking) in every video clip and cuts them out,
// so the video becomes tight and fast like a pro edit. Undo brings everything back.
import { media, uid } from './store.js';
import { decode } from './audiomix.js';

// returns kept parts [{in,out}] in source seconds for one clip
export async function talkParts(it, opt = {}) {
  const m = media.get(it.media); if (!m || m.kind !== 'video') return null;
  const buf = await decode(it.media); if (!buf) return null;
  const sr = buf.sampleRate, d = buf.getChannelData(0), d2 = buf.numberOfChannels > 1 ? buf.getChannelData(1) : null;
  const hop = Math.round(sr * 0.02), n = Math.floor(d.length / hop), rms = new Float32Array(n);
  for (let f = 0; f < n; f++) { let s = 0; for (let i = f * hop; i < (f + 1) * hop; i++) { const v = d2 ? (d[i] + d2[i]) / 2 : d[i]; s += v * v; } rms[f] = Math.sqrt(s / hop); }
  const sorted = Array.from(rms).sort((a, b) => a - b);
  const floor = sorted[Math.floor(n * 0.1)] || 0, loud = sorted[Math.floor(n * 0.9)] || 0;
  if (loud < 0.003) return null; // no sound at all
  const th = floor + (loud - floor) * (opt.strength ?? 0.18);
  const minGap = opt.minGap ?? 0.45, pad = 0.12;
  const a = it.in || 0, b = it.out ?? m.dur;
  const parts = []; let cur = null, quiet = 0;
  for (let f = Math.floor(a / 0.02); f < Math.min(n, Math.ceil(b / 0.02)); f++) {
    const t = f * 0.02, on = rms[f] > th;
    if (on) { if (!cur) cur = { in: Math.max(a, t - pad), out: t }; cur.out = t + 0.02; quiet = 0; }
    else if (cur) { quiet += 0.02; if (quiet >= minGap) { cur.out = Math.min(b, cur.out + pad); parts.push(cur); cur = null; quiet = 0; } }
  }
  if (cur) { cur.out = Math.min(b, cur.out + pad); parts.push(cur); }
  // join parts that are very close, drop tiny bits
  const out = [];
  for (const p of parts) { if (out.length && p.in - out[out.length - 1].out < 0.15) out[out.length - 1].out = p.out; else out.push(p); }
  return out.filter(p => p.out - p.in > 0.25);
}
// replace clips by their talking parts; returns seconds removed
export async function autoCut(P, opt) {
  let removed = 0; const next = [];
  for (const c of P.clips) {
    if (c.type === 'image' || c.reverse) { next.push(c); continue; }
    const parts = await talkParts(c, opt);
    if (!parts || !parts.length) { next.push(c); continue; }
    const before = (c.out - c.in);
    let kept = 0;
    parts.forEach((p, i) => { const x = JSON.parse(JSON.stringify(c)); if (i) x.id = uid(); x.in = p.in; x.out = p.out; if (i) x.trans = { type: "none", dur: 0.4 }; delete x.sc; next.push(x); kept += p.out - p.in; });
    removed += Math.max(0, before - kept) / (c.speed || 1);
  }
  return { clips: next, removed };
}
