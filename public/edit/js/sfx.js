// MY ROSE BD Editing — free sound effects made right on the device (no downloads, no copyright problems).
export const SFX = { whoosh: 'Whoosh', pop: 'Pop', ding: 'Ding', click: 'Click', boom: 'Boom', rise: 'Rise', coin: 'Coin', swipe: 'Swipe', heartbeat: 'Heartbeat', applause: 'Applause' };

function wav(buf) {
  const ch = buf.numberOfChannels, sr = buf.sampleRate, n = buf.length;
  const ab = new ArrayBuffer(44 + n * ch * 2), v = new DataView(ab);
  const w = (o, s) => { for (let i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i)); };
  w(0, 'RIFF'); v.setUint32(4, 36 + n * ch * 2, true); w(8, 'WAVE'); w(12, 'fmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true);
  v.setUint16(22, ch, true); v.setUint32(24, sr, true); v.setUint32(28, sr * ch * 2, true); v.setUint16(32, ch * 2, true); v.setUint16(34, 16, true);
  w(36, 'data'); v.setUint32(40, n * ch * 2, true);
  let o = 44; const data = []; for (let c = 0; c < ch; c++) data.push(buf.getChannelData(c));
  for (let i = 0; i < n; i++) for (let c = 0; c < ch; c++) { const x = Math.max(-1, Math.min(1, data[c][i])); v.setInt16(o, x < 0 ? x * 0x8000 : x * 0x7fff, true); o += 2; }
  return new Blob([ab], { type: 'audio/wav' });
}
function noise(ctx, dur) {
  const b = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * dur), ctx.sampleRate); const d = b.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const s = ctx.createBufferSource(); s.buffer = b; return s;
}
export async function makeSfx(kind) {
  const durs = { whoosh: 0.8, pop: 0.25, ding: 1.4, click: 0.12, boom: 1.6, rise: 2, coin: 0.6, swipe: 0.45, heartbeat: 1.6, applause: 3 };
  const dur = durs[kind] || 1, sr = 44100;
  const ctx = new OfflineAudioContext(2, Math.ceil(sr * dur), sr);
  const out = ctx.createGain(); out.connect(ctx.destination); out.gain.value = 0.8;
  const env = (g, a, peak, d) => { g.gain.setValueAtTime(0.0001, 0); g.gain.exponentialRampToValueAtTime(peak, a); g.gain.exponentialRampToValueAtTime(0.0001, d); };
  if (kind === 'whoosh' || kind === 'swipe' || kind === 'rise') {
    const n = noise(ctx, dur), f = ctx.createBiquadFilter(), g = ctx.createGain(); f.type = 'bandpass'; f.Q.value = 1.2;
    f.frequency.setValueAtTime(kind === 'rise' ? 200 : 400, 0); f.frequency.exponentialRampToValueAtTime(kind === 'rise' ? 6000 : 3000, dur * (kind === 'rise' ? 0.95 : 0.5));
    if (kind !== 'rise') f.frequency.exponentialRampToValueAtTime(300, dur);
    n.connect(f); f.connect(g); g.connect(out); env(g, kind === 'rise' ? dur * 0.9 : dur * 0.4, 1, dur); n.start();
  } else if (kind === 'pop' || kind === 'click') {
    const o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'sine';
    o.frequency.setValueAtTime(kind === 'pop' ? 900 : 2000, 0); o.frequency.exponentialRampToValueAtTime(kind === 'pop' ? 180 : 800, dur);
    o.connect(g); g.connect(out); env(g, 0.005, 1, dur); o.start(); o.stop(dur);
  } else if (kind === 'ding' || kind === 'coin') {
    const notes = kind === 'coin' ? [988, 1319] : [1046.5, 2093];
    notes.forEach((fq, i) => { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = kind === 'coin' ? 'square' : 'sine'; o.frequency.value = fq; o.connect(g); g.connect(out);
      const st = kind === 'coin' ? i * 0.08 : 0; g.gain.setValueAtTime(0.0001, st); g.gain.exponentialRampToValueAtTime(kind === 'coin' ? 0.3 : (i ? 0.25 : 0.7), st + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, dur); o.start(st); o.stop(dur); });
  } else if (kind === 'boom') {
    const o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(110, 0); o.frequency.exponentialRampToValueAtTime(32, dur);
    o.connect(g); g.connect(out); env(g, 0.01, 1, dur); o.start(); o.stop(dur);
    const n = noise(ctx, 0.5), f = ctx.createBiquadFilter(), g2 = ctx.createGain(); f.type = 'lowpass'; f.frequency.value = 900; n.connect(f); f.connect(g2); g2.connect(out); env(g2, 0.005, 0.8, 0.5); n.start();
  } else if (kind === 'heartbeat') {
    [0, 0.25, 0.8, 1.05].forEach((st, i) => { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(70, st); o.frequency.exponentialRampToValueAtTime(40, st + 0.2);
      o.connect(g); g.connect(out); g.gain.setValueAtTime(0.0001, st); g.gain.exponentialRampToValueAtTime(i % 2 ? 0.6 : 1, st + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, st + 0.22); o.start(st); o.stop(st + 0.25); });
  } else if (kind === 'applause') {
    for (let k = 0; k < 90; k++) { const st = Math.random() * (dur - 0.2); const n = noise(ctx, 0.06), f = ctx.createBiquadFilter(), g = ctx.createGain(); f.type = 'bandpass'; f.frequency.value = 1200 + Math.random() * 1800; f.Q.value = 2;
      n.connect(f); f.connect(g); g.connect(out); const lvl = 0.5 * Math.min(1, st / 0.4) * Math.min(1, (dur - st) / 0.8); g.gain.setValueAtTime(0.0001, st); g.gain.exponentialRampToValueAtTime(Math.max(0.001, lvl), st + 0.005); g.gain.exponentialRampToValueAtTime(0.0001, st + 0.06); n.start(st); }
  }
  const buf = await ctx.startRendering();
  return wav(buf);
}
