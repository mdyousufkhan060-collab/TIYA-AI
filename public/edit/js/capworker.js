// MY ROSE BD Editing — speech → text on the user's own device (owner, Dec 24 2026: free, unlimited auto captions).
// Runs the open Whisper model (transformers.js, Apache-2.0) in this worker. The model downloads once from Hugging Face
// and the browser keeps it; after that it works without a key, without limits and without internet.
// the library comes from the public npm CDN (fixed version), like its wasm file; it is not kept in our repo
import { pipeline, env } from 'https://cdn.jsdelivr.net/npm/@huggingface/transformers@4.3.2/dist/transformers.min.js';

env.allowLocalModels = false; env.useBrowserCache = true;
// the plain processor build of the engine: faster here than the default one, which is made for graphics cards
{ const v = (env.backends.onnx.versions && env.backends.onnx.versions.web) || '1.31.0-dev.20260914-8d85527a0', u = `https://cdn.jsdelivr.net/npm/onnxruntime-web@${v}/dist/ort-wasm-simd-threaded`; env.backends.onnx.wasm.wasmPaths = { mjs: u + '.mjs', wasm: u + '.wasm' }; }
// several cores when the page allows it (asr.html), otherwise one
if (self.crossOriginIsolated) env.backends.onnx.wasm.numThreads = Math.max(2, Math.min(8, Math.ceil((navigator.hardwareConcurrency || 4) / 2)));
// Bangla has its own model (plain Whisper writes Bangla badly): whisper-small trained on Bangla, Apache-2.0, 8-bit.
// It gives no times, so autocaption.js sends short pieces cut at the pauses and shares the voiced time between the words.
const MODELS = { fast: 'onnx-community/whisper-base', best: 'onnx-community/whisper-small', bangla: 'shamim1122/whisper-small-bangla-onnx' };
let asr = null, asrKey = '';

self.onmessage = async e => {
  const m = e.data || {};
  if (m.type !== 'run') return;
  try {
    const key = MODELS[m.model] || MODELS.best;
    if (!asr || asrKey !== key) {
      const files = {};
      asr = await pipeline('automatic-speech-recognition', key, {
        dtype: 'q8', device: 'wasm',
        progress_callback: p => {
          if (p.status === 'progress' && p.total) { files[p.file] = [p.loaded, p.total]; let a = 0, b = 0; for (const [l, t] of Object.values(files)) { a += l; b += t; } self.postMessage({ type: 'progress', stage: 'download', p: b ? a / b : 0, mb: Math.round(b / 1048576) }); }
        },
      });
      asrKey = key;
    }
    const sr = 16000, audio = m.audio, pieces = m.pieces, out = [], plain = m.model === 'bangla';
    self.postMessage({ type: 'progress', stage: 'listen', p: 0 });
    for (let i = 0; i < pieces.length; i++) {
      const [a, b] = pieces[i];
      const r = await asr(audio.slice(Math.round(a * sr), Math.round(b * sr)), { language: m.lang, task: 'transcribe', max_new_tokens: 400, ...(plain ? {} : { return_timestamps: true }) });
      const ch = plain ? [] : (r.chunks || []);
      for (const c of ch) { const [s, e] = c.timestamp || [], t = String(c.text || '').trim(); if (t) out.push({ s: a + (s || 0), e: e == null ? b : Math.min(b, a + e), t }); }
      if (!ch.length && String(r.text || '').trim()) out.push({ s: a, e: b, t: String(r.text).trim() });
      self.postMessage({ type: 'progress', stage: 'listen', p: (i + 1) / pieces.length });
    }
    self.postMessage({ type: 'done', lines: out });
  } catch (err) { self.postMessage({ type: 'error', msg: String(err && err.message || err) }); }
};
