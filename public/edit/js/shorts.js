// 🔒 Dec 26 2026 (quick.js): a long video → short ones. It listens to the sound: the liveliest parts, cut where the voice pauses. Own code, on the device.
import { readSound } from './quicksound.js';
import { look, drop, clipOf, project, make } from './quickvideo.js';
import { baseName, fail, clock } from './quick.js';
const STEP = 0.1, phone = matchMedia('(pointer:coarse)').matches, MAX = phone ? 15 : 40; // minutes: the sound of a longer one does not fit in the memory
/** loudness of every tenth of a second → the best pieces, none over another */
export function pickParts(db, total, len, count) {
  const s = [...db].sort((a, b) => a - b), lo = s[Math.floor(s.length * 0.1)], hi = s[Math.floor(s.length * 0.95)], span = Math.max(6, hi - lo), quiet = lo + span * 0.3, N = db.length, W = Math.round(len / STEP), live = db.map(x => Math.max(0, Math.min(1, (x - quiet) / (hi - quiet || 1))));
  const sum = [0], talk = [0], mv = [0]; for (let i = 0; i < N; i++) { sum.push(sum[i] + live[i]); talk.push(talk[i] + (db[i] > quiet ? 1 : 0)); mv.push(mv[i] + Math.abs(live[i] - (live[i - 3] ?? live[i]))); }
  const w = Math.min(W, N), sc = []; for (let i = 0; i + w <= N; i += 5) { const f = (x) => (x[i + w] - x[i]) / w, first = (sum[Math.min(N, i + 30)] - sum[i]) / 30; sc.push([i, f(sum) + 0.5 * f(talk) + 0.6 * f(mv) + 0.35 * first]); } // the first 3 seconds count more: a good beginning
  const gap = (at, a, b) => { let best = at, v = Infinity; for (let i = Math.max(0, at + a); i <= Math.min(N - 1, at + b); i++) { const q = Math.max(db[i], db[i + 1] ?? db[i]) + Math.abs(i - at) * 0.08; if (q < v) { v = q; best = i; } } return best; };
  const out = []; for (const [i] of sc.sort((a, b) => b[1] - a[1])) { if (out.length >= count) break; const a = i < 5 ? 0 : gap(i, -25, 15), b = Math.min(N, Math.max(a + Math.round(w * 0.6), i + w >= N - 3 ? N : gap(i + w, -20, 20))); if (out.some(o => a < o.b - 5 && b > o.a + 5)) continue; out.push({ a, b }); }
  return out.map(o => ({ a: o.a * STEP, b: Math.min(total, o.b * STEP) })).filter(o => o.b - o.a > 3).sort((x, y) => x.a - y.a);
}
export const TOOLS = {
  q_shorts: {
    sub: 'Finds the liveliest parts of a long video by its sound and makes 9:16 shorts of them.', accept: 'video/*,.mkv,.mov', go: 'FIND PARTS',
    fields: [{ k: 'len', label: 'Each one', opts: [[15, '15s'], [30, '30s'], [45, '45s'], [60, '60s']], def: 30 }, { k: 'n', label: 'How many', opts: [[3, '3'], [5, '5'], [8, '8']], def: 3 }, { k: 'fit', label: 'Picture', opts: [['blur', 'Whole picture, blurred sides'], ['fill', 'Fill the screen']], def: 'blur' }],
    info: async fs => { const m = await look(fs[0]); return m.dur ? `This video is ${clock(m.dur)} long` : ''; },
    find: async (f, v, ctx) => {
      const m = await look(f); if (m.kind !== 'video' || !m.dur) throw fail(`This browser cannot open ${f.name}`); if (m.dur > MAX * 60) throw fail(`Up to ${MAX} minutes on this device`); if (m.dur < v.len + 5) throw fail('This video is too short for that length');
      ctx.on(0.1, 'Listening'); const b = await readSound(f, 8000), d = b.getChannelData(0), h = Math.round(b.sampleRate * STEP), db = []; for (let i = 0; i + h <= d.length; i += h) { let e = 0; for (let j = i; j < i + h; j++) e += d[j] * d[j]; db.push(10 * Math.log10(e / h + 1e-8)); } ctx.on(0.9, 'Listening'); return pickParts(db, m.dur, v.len, v.n);
    },
    run: async ([f], v, ctx, parts) => {
      const m = await look(f), out = []; try { let i = 0; for (const p of parts) { const P = project([clipOf(m, { in: p.a, out: p.b, fit: v.fit === 'fill' ? 'fill' : 'fit', fadeIn: 0.05, fadeOut: 0.2 })], { ratio: '9:16', bgMode: v.fit === 'blur' ? 'blur' : 'color' }), k = i; out.push({ blob: await make(P, { short: 1080 }, { off: ctx.off, on: q => ctx.on((k + q) / parts.length, `Short ${k + 1} of ${parts.length}`) }), name: `${baseName(f)}-short-${i + 1}.mp4`, note: `${clock(p.a)} – ${clock(p.b)}` }); i++; } } finally { drop([m]); } return out;
    },
  },
};
