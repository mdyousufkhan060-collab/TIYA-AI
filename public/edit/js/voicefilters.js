// 🔒 Dec 25 2026 (owner 11:25). Own file. Voice changer › Voice filters: the names and order he showed, every sound made by our own chain on the device.
// One line = one filter. p pitch · hp / lp cut · eq [type, Hz, dB, Q] · d distortion · e echo [s, feedback, amount] · r room [s, decay, amount] ·
// ring robot tone Hz · tr tremble [Hz, depth] · vb vibrato [Hz, s] · ch voices beside it [ratio …] · bit coarse steps · cut stutter [s, open] · nz [kind, amount] · w wide · g gain
import { media, uid, emit, loadInfo } from './store.js';
import { decode } from './audiomix.js';
import { wavBlob } from './denoise.js';
import { warp } from './stretch.js';

const PK = 'peaking', LS = 'lowshelf', HS = 'highshelf';
export const VOICES = {
  'Mic Echo': { e: [0.16, 0.3, 0.4], hp: 120 }, 'Echo': { e: [0.3, 0.42, 0.55] }, 'Fuller Voice': { eq: [[LS, 180, 6], [PK, 3000, 3, 0.8]], cmp: 1 }, 'High': { p: 1.32 }, 'Echo Siren': { e: [0.22, 0.6, 0.6], vb: [0.8, 0.006] }, 'Mic Hog': { hp: 250, lp: 5200, d: 5, eq: [[PK, 1200, 6, 1]] }, 'Sonic Destructor': { d: 26, ring: 38, bit: 40 },
  'Magnetic': { eq: [[LS, 140, 7], [HS, 6000, 4]], cmp: 1, p: 0.94 }, 'Echo Bell': { e: [0.12, 0.66, 0.5], eq: [[PK, 2600, 9, 4]] }, 'Shadow AI': { p: 0.8, ch: [1.01], ring: 90, rm: 0.35, r: [1.4, 3, 0.25] }, 'Cassette Tape': { hp: 160, lp: 5200, vb: [0.9, 0.0022], nz: ['hiss', 0.012], d: 1.5 }, 'Rap Attitude': { p: 0.93, eq: [[LS, 120, 6], [PK, 2400, 4, 1]], cmp: 1, e: [0.24, 0.2, 0.16] },
  'Voice Focus': { hp: 110, eq: [[PK, 260, -4, 1], [PK, 3200, 6, 0.8]], cmp: 1 }, 'Phantom Face': { p: 0.72, r: [3, 2, 0.5], tr: [4, 0.35] }, 'Glitch Wave': { cut: [0.11, 0.62], bit: 26, ring: 60, rm: 0.4 }, 'Accordroid': { ch: [0.75, 1.26, 1.5], tr: [7, 0.4], ring: 110, rm: 0.25 }, 'Full Voice': { eq: [[LS, 200, 4], [HS, 5000, 3]], cmp: 1, w: 0.012 }, 'Big House': { r: [1.6, 2.6, 0.42] }, 'Flat Bot': { ring: 80, d: 3, lp: 6000 },
  'Hive Mind': { ch: [0.97, 1.03, 0.94, 1.06], w: 0.02 }, 'Synth': { ring: 140, ch: [2], lp: 7000, tr: [3, 0.2] }, 'Super Reverb': { r: [4.5, 1.8, 0.7] }, 'Teenager': { p: 1.16 }, 'Echo Titan': { p: 0.7, e: [0.34, 0.5, 0.5], eq: [[LS, 120, 6]] }, 'Melody Droid': { ch: [1.25, 1.5], ring: 50, rm: 0.3 }, 'Voice Crisper': { eq: [[HS, 4500, 8], [PK, 300, -3, 1]], cmp: 1 }, 'Super Bass': { eq: [[LS, 160, 14]], p: 0.92 },
  'Sweet': { p: 1.12, eq: [[HS, 5000, 4], [PK, 400, -2, 1]], r: [0.8, 3, 0.12] }, 'PA Announcer': { hp: 420, lp: 4200, d: 4, e: [0.13, 0.35, 0.35], r: [1.8, 2.4, 0.25] }, 'Electro': { ring: 62, bit: 60, e: [0.18, 0.3, 0.25] }, 'Music Hall': { r: [2.8, 2.2, 0.45], eq: [[HS, 6000, 2]] }, 'Bass Boost': { eq: [[LS, 130, 10]] }, 'Church': { r: [5.5, 1.5, 0.6], eq: [[HS, 5000, -4]] }, 'Studio Mic': { hp: 80, eq: [[LS, 160, 3], [PK, 350, -3, 1], [HS, 7000, 4]], cmp: 1 },
  'Retro Droid': { bit: 14, ring: 70, lp: 4200 }, 'Singer Focus': { eq: [[PK, 2800, 5, 0.7], [HS, 8000, 4]], cmp: 1, r: [1.8, 2.6, 0.2] }, 'High Resolution': { eq: [[HS, 8000, 7], [LS, 90, 3]], cmp: 1 }, 'Music Enhancer': { eq: [[LS, 90, 6], [PK, 450, -2, 0.8], [HS, 7000, 5]], w: 0.008 }, 'Skipping': { cut: [0.18, 0.7] }, 'Fire Beast': { p: 0.58, d: 14, eq: [[LS, 120, 8]], r: [1, 3, 0.2] }, 'Reverb': { r: [2, 2.4, 0.4] }, 'Room': { r: [0.6, 3.2, 0.35] }, 'Muffler': { lp: 700 },
  'Cute Droid': { p: 1.45, ring: 95, rm: 0.35 }, 'Mad Gremlin': { p: 1.62, d: 9, tr: [9, 0.3] }, 'Bathroom': { r: [1.1, 1.8, 0.55], eq: [[PK, 1800, 5, 1.2]] }, 'Memories': { hp: 220, lp: 3800, r: [2.6, 2, 0.4], nz: ['crackle', 0.05] }, 'Distortion': { d: 18 }, 'Cat Translator': { p: 1.75, vb: [5.5, 0.004] }, 'Electro Shift': { ring: 35, ch: [0.5], bit: 50 }, 'Cubicle Echo': { e: [0.07, 0.55, 0.5] }, 'Trash Mic': { hp: 500, lp: 2800, d: 16, bit: 24 },
  'In The Wind': { nz: ['wind', 0.16], hp: 140, tr: [0.7, 0.35] }, 'Hamsters': { p: 1.7, ch: [1.08] }, 'Botilda': { p: 1.22, ring: 75, rm: 0.4, e: [0.09, 0.2, 0.2] }, 'Talk to the Hand': { lp: 1200, eq: [[PK, 600, 7, 1.4]] }, 'Analog Echo': { e: [0.36, 0.5, 0.45, 2200], d: 1.5 }, 'Tremble': { tr: [6.5, 0.65] }, 'Evil Spirit': { p: 0.64, ch: [1.5, 0.98], r: [3.4, 2, 0.45], d: 4 }, 'Harmony': { ch: [1.26, 1.5], r: [1.4, 2.6, 0.2] }, 'Commuting': { hp: 260, lp: 5200, nz: ['rumble', 0.14] },
  'PsyElectro': { vb: [2.4, 0.007], e: [0.27, 0.6, 0.45], ring: 45, rm: 0.3 }, 'Drone Speaker': { hp: 600, lp: 3600, d: 6, tr: [22, 0.45] }, 'Live Bounce': { e: [0.14, 0.38, 0.35], r: [1.9, 2.4, 0.3] }, 'Out of Signal': { hp: 420, lp: 3000, cut: [0.27, 0.74], nz: ['hiss', 0.05], d: 5 }, 'Sound Widener': { w: 0.016 }, 'Metallic Hell': { e: [0.012, 0.86, 0.7], d: 6, p: 0.84 }, 'Emergency': { hp: 520, lp: 3300, d: 7, nz: ['hiss', 0.02], tr: [2, 0.25] }, 'In Womb': { lp: 420, eq: [[LS, 120, 8]], r: [1.2, 2, 0.3], nz: ['heart', 0.5] },
  'In The Rain': { nz: ['rain', 0.13] }, 'Loud Breaths': { eq: [[HS, 3500, 9]], cmp: 2, d: 1 }, 'Faulty Robot': { ring: 55, cut: [0.13, 0.8], bit: 20 }, 'FunkBot': { ring: 65, ch: [1.5], tr: [5, 0.5], d: 3 }, 'Alien Radio': { p: 1.28, hp: 480, lp: 3800, ring: 170, rm: 0.5, nz: ['hiss', 0.02] }, 'Thunderstorm': { nz: ['storm', 0.24] }, 'Office': { r: [0.45, 3, 0.3], nz: ['rumble', 0.04] }, 'Space Intercom': { hp: 420, lp: 3400, d: 4, r: [2.4, 2.2, 0.4], e: [0.2, 0.3, 0.2] }, 'Starship Intercom': { hp: 520, lp: 3000, d: 6, ring: 120, rm: 0.25, e: [0.1, 0.4, 0.3] },
};
const shaped = k => { const c = new Float32Array(2048); for (let i = 0; i < 2048; i++) { const x = i / 1023.5 - 1; c[i] = (1 + k) * x / (1 + k * Math.abs(x)); } return c; };
const steps = n => { const c = new Float32Array(4096); for (let i = 0; i < 4096; i++) c[i] = Math.round((i / 2047.5 - 1) * n) / n; return c; };
export function shiftPitch(chs, sr, r) { const d = chs[0].length / sr, long = warp(chs, sr, d * r, t => t / r, true); return warp(long, sr, d, t => t * r, false); } // longer first, then faster: same length, other pitch
function noiseBuf(c, kind, len, sr) {
  const b = c.createBuffer(1, len, sr), d = b.getChannelData(0); let a = 0, w = 0, bolt = 0, z = 0;
  for (let i = 0; i < len; i++) { const r = Math.random() * 2 - 1, t = i / sr;
    if (kind === 'hiss') d[i] = r; else if (kind === 'crackle') d[i] = Math.random() < 0.0006 ? r * 4 : r * 0.12;
    else if (kind === 'rain') { a = a * 0.55 + r * 0.45; d[i] = a * 0.9 + (Math.random() < 0.002 ? r : 0); }
    else if (kind === 'wind') { a = a * 0.985 + r * 0.015; d[i] = a * 9 * (0.55 + 0.45 * Math.sin(t * 0.9) * Math.sin(t * 0.37 + 1)); }
    else if (kind === 'rumble') { a = a * 0.99 + r * 0.01; d[i] = a * 8; }
    else if (kind === 'heart') { const h = t % 0.86; d[i] = (Math.exp(-h * 22) + 0.7 * Math.exp(-Math.abs(h - 0.26) * 26)) * Math.sin(2 * Math.PI * 52 * h); }
    else if (kind === 'storm') { a = a * 0.55 + r * 0.45; w = w * 0.994 + r * 0.006; if (Math.random() < 1 / (sr * 5) || i === Math.round(sr * 0.4)) bolt = 1; bolt *= 1 - 1 / (sr * 1.1); z = bolt; d[i] = a * 0.4 + w * 16 * z; } }
  return b;
}
async function render(buf, V) {
  const sr = buf.sampleRate, n = buf.length, ch = Math.max(V.w ? 2 : 1, Math.min(2, buf.numberOfChannels)); let base = []; for (let c = 0; c < Math.min(2, buf.numberOfChannels); c++) base.push(buf.getChannelData(c));
  const mk = q => { const b = new AudioBuffer({ length: n, numberOfChannels: q.length, sampleRate: sr }); q.forEach((d, i) => b.copyToChannel(d.length === n ? d : d.slice(0, n), i)); return b; };
  if (V.p) base = shiftPitch(base, sr, V.p);
  const c = new OfflineAudioContext(ch, n, sr), s = c.createBufferSource(); s.buffer = mk(base); const bus = c.createGain(); s.connect(bus); s.start(); let x = bus; const go = q => { x.connect(q); x = q; return q; }, gain = v => { const g = c.createGain(); g.gain.value = v; return g; };
  if (V.ch) { bus.gain.value = 1; s.disconnect(); s.connect(gain(1)).connect(bus); V.ch.forEach((r, i) => { const q = c.createBufferSource(); q.buffer = mk(shiftPitch(base, sr, r)); const d = c.createDelay(0.1); d.delayTime.value = 0.006 + i * 0.007; q.connect(d); d.connect(gain(0.55)).connect(bus); q.start(); }); bus.gain.value = 1 / (1 + V.ch.length * 0.3); }
  const biq = (t, f, g, q) => { const b = c.createBiquadFilter(); b.type = t; b.frequency.value = Math.min(f, sr / 2 - 100); if (g != null) b.gain.value = g; if (q) b.Q.value = q; return go(b); };
  if (V.hp) { biq('highpass', V.hp); biq('highpass', V.hp); } if (V.lp) { biq('lowpass', V.lp); biq('lowpass', V.lp); } for (const [t, f, g, q] of V.eq || []) biq(t, f, g, q);
  if (V.ring) { const m = V.rm ?? 1, o = c.createOscillator(); o.frequency.value = V.ring; const g = gain(0), out = gain(1); o.connect(g.gain); o.start(); x.connect(gain(1 - m)).connect(out); x.connect(g); g.connect(gain(m * 1.3)).connect(out); x = out; }
  if (V.d) { const w = c.createWaveShaper(); w.curve = shaped(V.d); go(w); go(gain(1 / (1 + V.d * 0.05))); } if (V.bit) { const w = c.createWaveShaper(); w.curve = steps(V.bit); go(w); }
  if (V.tr) { const g = go(gain(1 - V.tr[1] / 2)), o = c.createOscillator(); o.frequency.value = V.tr[0]; o.connect(gain(V.tr[1] / 2)).connect(g.gain); o.start(); }
  if (V.vb) { const d = c.createDelay(0.1); d.delayTime.value = V.vb[1] * 1.5; const o = c.createOscillator(); o.frequency.value = V.vb[0]; o.connect(gain(V.vb[1])).connect(d.delayTime); o.start(); go(d); }
  if (V.cut) { const g = go(gain(1)); for (let t = 0, i = 0; t < n / sr; t += V.cut[0], i++) { const open = V.cut[1] * (0.75 + 0.5 * ((i * 7919) % 13) / 13); g.gain.setValueAtTime(1, t); if (open < 0.98) { g.gain.setTargetAtTime(0.02, t + V.cut[0] * open, 0.004); g.gain.setTargetAtTime(1, t + V.cut[0] * 0.98, 0.002); } } }
  if (V.e) { const [t, fb, m, lp] = V.e, d = c.createDelay(2), f = gain(fb), out = gain(1); d.delayTime.value = t; x.connect(out); x.connect(d); let q = d; if (lp) { const b = c.createBiquadFilter(); b.frequency.value = lp; d.connect(b); q = b; } q.connect(f); f.connect(d); q.connect(gain(m)).connect(out); x = out; }
  if (V.r) { const [t, k, m] = V.r, L = Math.round(sr * t), b = c.createBuffer(2, L, sr); for (let q = 0; q < 2; q++) { const d = b.getChannelData(q); for (let i = 0; i < L; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / L, k * 1.6); } const v = c.createConvolver(); v.buffer = b; const out = gain(1); x.connect(gain(1 - m * 0.45)).connect(out); x.connect(v); v.connect(gain(m * 1.25)).connect(out); x = out; }
  if (V.w) { const up = gain(1); up.channelCount = 2; up.channelCountMode = 'explicit'; go(up); const sp = c.createChannelSplitter(2), m = c.createChannelMerger(2), d = c.createDelay(0.05); d.delayTime.value = V.w; up.connect(sp); sp.connect(m, 0, 0); sp.connect(d, 1); d.connect(m, 0, 1); x = m; }
  if (V.nz) { const q = c.createBufferSource(); q.buffer = noiseBuf(c, V.nz[0], n, sr); const out = gain(1); x.connect(out); q.connect(gain(V.nz[1])).connect(out); q.start(); x = out; }
  if (V.cmp) { const k = c.createDynamicsCompressor(); k.threshold.value = -24; k.ratio.value = 3 * V.cmp; k.attack.value = 0.006; k.release.value = 0.14; go(k); }
  const lim = c.createDynamicsCompressor(); lim.threshold.value = -4; lim.knee.value = 3; lim.ratio.value = 14; lim.attack.value = 0.002; go(lim); x.connect(c.destination); const o = await c.startRendering();
  // as loud as it was
  const E = q => { let e = 0; const d = q.getChannelData(0); for (let i = 0; i < d.length; i += 7) e += d[i] * d[i]; return Math.sqrt(e / (d.length / 7)); }, a = E(buf), z = E(o); let pk = 0; for (let i = 0; i < o.numberOfChannels; i++) for (const v of o.getChannelData(i)) if (Math.abs(v) > pk) pk = Math.abs(v);
  const g = Math.min(4, a / Math.max(1e-5, z), 0.97 / Math.max(1e-4, pk)); const res = []; for (let i = 0; i < o.numberOfChannels; i++) res.push(o.getChannelData(i).map(v => v * g)); return res;
}
const done = new Map();
/** the sound of a media file with a voice filter → id of the new sound */
export async function voiceMedia(mid, name) {
  const key = mid + '|' + name; if (done.has(key) && media.get(done.get(key))) return done.get(key); const m = media.get(mid), buf = m && VOICES[name] && await decode(mid); if (!buf) return null;
  const blob = wavBlob(await render(buf, VOICES[name]), buf.sampleRate), id = uid(), cm = { id, blob, url: URL.createObjectURL(blob), kind: 'audio', name: (m.name || 'sound') + ' (' + name + ')', dur: buf.duration, w: 0, h: 0, thumb: '' };
  await loadInfo(cm); cm.dur = buf.duration; media.set(id, cm); done.set(key, id); emit('clean'); return id;
}
