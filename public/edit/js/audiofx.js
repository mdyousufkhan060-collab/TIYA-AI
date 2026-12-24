// MY ROSE BD Editing — Audio effects (voice changer) made on the device: the changed sound is saved as its own
// file and played instead of the clip's sound (same way as Reduce noise). Length never changes.
import { media, uid, emit, loadInfo } from './store.js';
import { decode } from './audiomix.js';
import { wavBlob } from './denoise.js';

export const AFX = {
  robot: 'Robot', chipmunk: 'Chipmunk', deep: 'Deep voice', echo: 'Echo', hall: 'Big hall', telephone: 'Telephone',
  radio: 'Old radio', megaphone: 'Megaphone', underwater: 'Underwater', vibrato: 'Vibrato', monster: 'Monster', girl: 'Sweet voice',
};

// pitch change without changing length (two overlapping grains, crossfaded)
function pitchShift(x, ratio, sr) {
  const N = Math.round(sr * 0.06), y = new Float32Array(x.length);
  let p1 = 0, p2 = N / 2;
  for (let i = 0; i < x.length; i++) {
    const ph1 = (p1 % N) / N, ph2 = (p2 % N) / N;
    const w1 = Math.sin(Math.PI * ph1), w2 = Math.sin(Math.PI * ph2);
    const r1 = i - (p1 % N) + (p1 % N) * ratio, r2 = i - (p2 % N) + (p2 % N) * ratio;
    const s = (r) => { const a = Math.floor(r); if (a < 0 || a + 1 >= x.length) return 0; const f = r - a; return x[a] * (1 - f) + x[a + 1] * f; };
    y[i] = (s(r1) * w1 * w1 + s(r2) * w2 * w2);
    p1++; p2++;
  }
  return y;
}
function impulse(ctx, sec, decay) {
  const n = Math.round(ctx.sampleRate * sec), b = ctx.createBuffer(2, n, ctx.sampleRate);
  for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, decay); }
  return b;
}
function curve(k) { const n = 2048, c = new Float32Array(n); for (let i = 0; i < n; i++) { const x = i / n * 2 - 1; c[i] = (1 + k) * x / (1 + k * Math.abs(x)); } return c; }

async function render(buf, kind) {
  const sr = buf.sampleRate, ch = Math.min(2, buf.numberOfChannels), len = buf.length;
  let src = buf;
  if (['chipmunk', 'deep', 'monster', 'girl'].includes(kind)) {
    const ratio = { chipmunk: 1.6, deep: 0.78, monster: 0.6, girl: 1.25 }[kind];
    const nb = new AudioBuffer({ length: len, numberOfChannels: ch, sampleRate: sr });
    for (let c = 0; c < ch; c++) nb.copyToChannel(pitchShift(buf.getChannelData(c), ratio, sr), c);
    src = nb;
  }
  const ctx = new OfflineAudioContext(ch, len, sr);
  const s = ctx.createBufferSource(); s.buffer = src;
  let node = s; const chain = n => { node.connect(n); node = n; return n; };
  const out = ctx.createGain(); out.gain.value = 1;
  switch (kind) {
    case 'robot': { const osc = ctx.createOscillator(); osc.frequency.value = 55; const g = ctx.createGain(); g.gain.value = 0; osc.connect(g.gain); osc.start(); chain(g); const ws = ctx.createWaveShaper(); ws.curve = curve(4); chain(ws); break; }
    case 'echo': { const d = ctx.createDelay(2); d.delayTime.value = 0.28; const fb = ctx.createGain(); fb.gain.value = 0.42; const wet = ctx.createGain(); wet.gain.value = 0.6; node.connect(out); node.connect(d); d.connect(fb); fb.connect(d); d.connect(wet); wet.connect(out); node = null; break; }
    case 'hall': { const cv = ctx.createConvolver(); cv.buffer = impulse(ctx, 2.6, 2.5); const wet = ctx.createGain(); wet.gain.value = 0.45; node.connect(out); node.connect(cv); cv.connect(wet); wet.connect(out); node = null; break; }
    case 'telephone': { const hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 400; chain(hp); const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 3200; chain(lp); const ws = ctx.createWaveShaper(); ws.curve = curve(2); chain(ws); break; }
    case 'radio': { const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 1500; bp.Q.value = 0.8; chain(bp); const ws = ctx.createWaveShaper(); ws.curve = curve(3); chain(ws); break; }
    case 'megaphone': { const hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 800; chain(hp); const ws = ctx.createWaveShaper(); ws.curve = curve(12); chain(ws); const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 4500; chain(lp); break; }
    case 'underwater': { const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 450; lp.Q.value = 4; chain(lp); const lfo = ctx.createOscillator(); lfo.frequency.value = 0.7; const lg = ctx.createGain(); lg.gain.value = 150; lfo.connect(lg); lg.connect(lp.frequency); lfo.start(); break; }
    case 'vibrato': case 'monster': case 'girl': case 'chipmunk': case 'deep': {
      if (kind === 'vibrato') { const d = ctx.createDelay(0.05); d.delayTime.value = 0.008; const lfo = ctx.createOscillator(); lfo.frequency.value = 6; const lg = ctx.createGain(); lg.gain.value = 0.004; lfo.connect(lg); lg.connect(d.delayTime); lfo.start(); chain(d); }
      if (kind === 'monster') { const ws = ctx.createWaveShaper(); ws.curve = curve(2); chain(ws); }
      break;
    }
  }
  if (node) node.connect(out);
  // keep the level safe
  const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -6; comp.ratio.value = 8; out.connect(comp); comp.connect(ctx.destination);
  s.start();
  return await ctx.startRendering();
}

const cache = new Map();
export async function fxMediaFor(mid, kind) {
  const key = mid + '|' + kind; if (cache.has(key) && media.get(cache.get(key))) return cache.get(key);
  const m = media.get(mid); if (!m) return null;
  const buf = await decode(mid); if (!buf) return null;
  const r = await render(buf, kind);
  const chs = []; for (let c = 0; c < r.numberOfChannels; c++) chs.push(r.getChannelData(c));
  const blob = wavBlob(chs, r.sampleRate), id = uid();
  const cm = { id, blob, url: URL.createObjectURL(blob), kind: 'audio', name: (m.name || 'sound') + ' (' + AFX[kind] + ')', dur: buf.duration, w: 0, h: 0, thumb: '' };
  await loadInfo(cm); cm.dur = buf.duration; media.set(id, cm); cache.set(key, id); emit('clean');
  return id;
}
