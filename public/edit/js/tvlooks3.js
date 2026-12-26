// 🔒 Dec 26 2026 (owner's recording 08:30: the cinematic ones). Own file: three more looks for tvbuild.js, drawn by our own code.
// cine = out of the dark, soft then sharp, a warm light passes · softrows = three pictures one under another with soft edges, then full · smoke = a face comes out of smoke
const rnd = s => { let x = s * 9301 + 49297; return () => ((x = (x * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff); };
const puff = (c, x, y, r, col, a) => { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${col},${a})`); g.addColorStop(0.55, `rgba(${col},${a * 0.45})`); g.addColorStop(1, `rgba(${col},0)`); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); };
const cloud = (seed, col, n, fade) => (c, w, h) => {
  const r = rnd(seed); for (let i = 0; i < n; i++) { const a = r() * 6.3, d = Math.sqrt(r()) * w * 0.34, x = w / 2 + Math.cos(a) * d, y = h / 2 + Math.sin(a) * d * h / w; puff(c, x, y, w * (0.05 + r() * 0.13), col, 0.1 + r() * 0.2); }
  c.globalCompositeOperation = 'destination-out'; for (let i = 0; i < n / 3; i++) puff(c, r() * w, r() * h, w * (0.03 + r() * 0.07), '0,0,0', 0.35 * r()); // darker holes: it looks like smoke, not like cotton
  if (fade) { c.globalCompositeOperation = 'destination-in'; const g = c.createRadialGradient(w / 2, h / 2, w * 0.18, w / 2, h / 2, w * 0.5); g.addColorStop(0, '#000'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(0, 0, w, h); }
};
export const DECO3 = {
  leak: [540, 960, (c, w, h) => { puff(c, w * 0.15, h * 0.05, w * 0.95, '255,120,40', 0.75); puff(c, w * 0.75, -h * 0.03, w * 0.75, '255,205,120', 0.7); puff(c, w * 0.02, h * 0.34, w * 0.5, '255,60,70', 0.4); }],
  leak2: [540, 960, (c, w, h) => { puff(c, w * 1.02, h * 0.55, w * 0.9, '255,140,60', 0.6); puff(c, w * 0.95, h * 0.85, w * 0.7, '255,220,150', 0.5); }],
  feather: [1080, 300, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(0.5, 'rgba(0,0,0,.96)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(0, 0, w, h); }],
  fogA: [1400, 1400, cloud(7, '235,238,242', 260, 1)], fogB: [1400, 1400, cloud(19, '205,210,218', 220, 1)], fogR: [1400, 1400, cloud(23, '214,60,96', 200, 1)],
};
export const LOOK3 = {
  async cine(b, t) {
    const o = b.o, X = b.X, N = t.p, k = o.k || (N === 1 ? 14 : 4), T = N * k, IN = ['vi:focus', 'vi:exposure-shows', 'vi:blurry-memory'];
    for (let i = 0; i < N; i++) b.clip(i, k, { fx: i % 2 ? 'zoomout' : 'slowzoom', an: i ? {} : { in: IN[0], dur: b.beat * 1.6 }, tr: i < N - 1 ? (o.tr || ['blur', 'fade'])[i % (o.tr || [1, 2]).length] : '', td: b.beat * 0.8 });
    await b.deco('dark', 0, 0, 1.01, 0, 1.6, { an: { in: 'none', out: 'fade', dur: b.beat * 1.5 }, op: 1 });
    for (let i = 0; i < N; i += 2) await b.deco(i % 4 ? 'leak2' : 'leak', 0, 0, 1, i * k + 0.6, 2.6, { an: { in: 'fade', out: 'fade', dur: b.beat }, op: 0.9 });
    await b.deco('shade', 0, 0, 1, 0, T, { op: 0.75 }); if (o.bars !== 0) for (const s of [-1, 1]) await b.deco('bar', 0, s * 0.845, 1, 0, T);
    const y0 = N < 3 ? 0.42 : -0.06; if (X[0]) b.text(X[0], o.f || 'serif', y0, o.z || 130, 1.2, N < 3 ? T - 1.2 : Math.max(4, k), { an: { in: 'p:blurIn', dur: 1 }, color: o.tc || '#fff' }); if (X[1]) b.text(X[1], 'thin', y0 + 0.14, 44, 2.2, N < 3 ? T - 2.2 : Math.max(3, k - 1), { an: { in: 'fade' } });
    for (let i = 2; i < X.length; i++) b.text(X[i], o.f || 'serif', 0.6, 74, (i - 1) * k + 0.6, k - 0.8, { an: { in: 'p:blurIn', dur: 0.7 } });
  },
  async softrows(b, t) {
    const o = b.o, X = b.X, N = t.p, T = 9, V = 1920 / 1080, h = V / 3; await b.bg('plain', T, ['#000']);
    for (let i = 0; i < 3; i++) b.pan(i, 0, (i - 1) * h, 1, h * 1.12, 0.5 + i * 2, T - 0.5 - i * 2, { an: { in: i % 2 ? 'vi:exposure-shows' : 'vi:focus', dur: b.beat }, fx: i % 2 ? 'zoomout' : 'slowzoom', fi: o.fi });
    for (const [y, s, n] of [[-0.5, 0.5, 2.02], [-0.5, 2.51, T - 2.51], [0.5, 2.51, 2.02], [0.5, 4.51, T - 4.51]]) await b.deco('feather', 0, y * h, 1, s, n); // again after each new row, so its edge is soft too
    if (X[0]) b.text(X[0], o.f || 'big', 0.285, o.z || 170, 6, 3, { an: { in: 'p:blurIn', dur: 0.6 } });
    for (let i = 3; i < N; i++) b.clip(i, 4, { fx: i % 2 ? 'beatzoom' : 'slowzoom', an: { in: 'vi:zoom-2', dur: 0.35 }, tr: i < N - 1 ? 'blur' : '', td: 0.35 }); for (let i = 1; i < X.length; i++) b.text(X[i], o.f || 'big', 0.55, o.f === 'thin' ? 62 : 110, T + (i - 1) * 4 + 0.5, 3.3, { an: { in: 'p:blurIn', dur: 0.5 } });
  },
  async smoke(b, t) {
    const o = b.o, X = b.X, N = t.p, k = o.k || 6, T = N * k, A = o.red ? 'fogR' : 'fogA';
    for (let i = 0; i < N; i++) { const s = i * k; b.clip(i, k, { fx: 'slowzoom', an: i ? {} : { in: 'vi:exposure-shows', dur: b.beat * 1.4 }, tr: i < N - 1 ? 'fade' : '', td: b.beat }); }
    for (let i = 0; i < N; i++) { const s = i * k; // thick when a picture comes, then it goes away to both sides
      await b.deco('fogB', 0.32, -0.42, 1.7, Math.max(0, s - 1.4), 4.4, { an: { in: 'fade', out: 'fade', dur: b.beat * 1.4 }, op: 0.9 }); await b.deco(A, -0.34, 0.38, 1.9, Math.max(0, s - 1.6), 4.8, { an: { in: 'fade', out: 'slideL', dur: b.beat * 1.7 }, op: 0.95 });
      await b.deco(A, 0.42, 0.62, 1.5, Math.max(0, s - 1.2), k + 1, { an: { in: 'slideR', out: 'fade', dur: b.beat * 1.5, combo: 'float' }, op: 0.75, rot: 40 }); }
    await b.deco('shade', 0, 0, 1, 0, T); if (X[0]) b.text(X[0], o.f || 'script', 0.5, o.z || 140, 2, T - 2, { an: { in: 'p:blurIn', dur: 0.9 }, color: o.tc || '#fff' }); if (X[1]) b.text(X[1], 'thin', 0.66, 44, 3, T - 3, { an: { in: 'fade' } });
  },
};
DECO3.bar = [1080, 170, (c, w, h) => { c.fillStyle = '#000'; c.fillRect(0, 0, w, h); }];

// one line = one template, same as tvdata.js
export const R3 = [
  ['Cinema Open', 'spark you selfie', 'cine', 1, 'epic_blockbuster_2', ['One moment', 'a small film'], '29'],
  ['Five Scenes', 'you travel daily', 'cine', 5, 'emotional_blockbuster_2', ['CINEMATIC', 'five small scenes', 'Look around', 'Slow down', 'Breathe', 'Remember'], 'alps boats tour 27 08', { f: 'serif' }],
  ['Forest Light', 'travel spark', 'cine', 6, 'inspiration', ['Into the light', 'morning walk'], '08 27 alps 22 tour boats', { fi: 'cinedark', k: 3 }],
  ['Slow Walk', 'fashion you selfie', 'cine', 2, 'velocity', ['SLOW', 'and sure'], '09 01', { f: 'big', z: 230, k: 8, bars: 0 }],
  ['Soft Rows', 'you spark velo', 'softrows', 5, 'night_drive', ['THREE', 'ONE', 'STORY'], '03 16 17 29 04'],
  ['Product Film', 'product pro you', 'softrows', 5, 'luxury', ['NEW', 'Made with care', 'Order today'], 'watch market home fashion watch', { f: 'thin', z: 150 }],
  ['Smoke Reveal', 'selfie you spark', 'smoke', 3, 'action_strike', ['who is it?', 'wait for it'], '26 09 28'],
  ['Rose Smoke', 'selfie love', 'smoke', 2, 'romantic_inspiration', ['rose', 'soft and strong'], '01 28', { red: 1, f: 'love', z: 190 }],
  ['ধোঁয়ার আড়ালে', 'bangla selfie you', 'smoke', 2, 'baul_breeze', ['ধোঁয়ার আড়ালে', 'আমার গল্প'], '14 25'],
  ['গ্রামের আলো', 'bangla travel daily', 'cine', 5, 'baul_breeze', ['গ্রামের আলো', 'আমার শেকড়', 'মাঠ', 'নদী', 'আকাশ', 'মা'], 'boats 08 alps tour 21', { fi: 'warm' }],
];
