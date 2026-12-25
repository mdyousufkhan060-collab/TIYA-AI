// 🔒 Dec 25 2026 16:52 — works beside the page so nothing hangs. Gets one piece of sound (48 kHz, one channel), gives back only the voice.
import { DeepFilter } from '../vendor/voice/voice.js';
let df = null;
onmessage = async e => {
  const { x, warm } = e.data;
  try {
    df = await DeepFilter.create({ wasmUrl: new URL('../vendor/voice/voice1.wasm', import.meta.url).href }); postMessage({ ready: true });
    const L = df.frameLength, LAG = L * 3, y = new Float32Array(x.length + LAG + L), f = new Float32Array(L); let last = 0; // it answers 30 ms late: put back, so lips and words fit
    for (let i = 0; i < x.length + LAG; i += L) { f.fill(0); if (i < x.length) f.set(x.subarray(i, i + L)); y.set(df.process(f), i); const n = performance.now(); if (n - last > 150) { last = n; postMessage({ p: i / (x.length + LAG) }); } }
    const out = y.slice(LAG + warm, LAG + x.length); postMessage({ out }, [out.buffer]);
  } catch (err) { postMessage({ err: String(err && err.message || err) }); }
};
