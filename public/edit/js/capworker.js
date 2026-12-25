// MY ROSE BD Editing — speech → text on the user's own device (owner, Dec 24 2026: free, unlimited auto captions).
// Runs the open Whisper model (transformers.js, Apache-2.0) in this worker. The model downloads once from Hugging Face
// and the browser keeps it; after that it works without a key, without limits and without internet.
// the library comes from the public npm CDN (fixed version), like its wasm file; it is not kept in our repo
import { pipeline, env, Tensor } from 'https://cdn.jsdelivr.net/npm/@huggingface/transformers@4.3.2/dist/transformers.min.js';
import { loadBangla, hearBangla } from './capbangla.js?v=2';

env.allowLocalModels = false; env.useBrowserCache = true;
// the plain processor build of the engine: faster here than the default one, which is made for graphics cards
const ortAt = v => `https://cdn.jsdelivr.net/npm/onnxruntime-web@${v}/dist/`, ortV = (env.backends.onnx.versions && env.backends.onnx.versions.web) || '1.31.0-dev.20260914-8d85527a0';
const plainEngine = { mjs: ortAt(ortV) + 'ort-wasm-simd-threaded.mjs', wasm: ortAt(ortV) + 'ort-wasm-simd-threaded.wasm' }; env.backends.onnx.wasm.wasmPaths = plainEngine;
// several cores when the page allows it (asr.html), otherwise one
const cores = self.crossOriginIsolated ? Math.max(2, Math.min(8, Math.ceil((navigator.hardwareConcurrency || 4) / 2))) : 1;
if (cores > 1) env.backends.onnx.wasm.numThreads = cores;
// Bangla has its own model with its own code (capbangla.js): plain Whisper writes Bangla badly.
const MODELS = { fast: 'onnx-community/whisper-base', best: 'onnx-community/whisper-small' };
let asr = null, asrKey = '';

self.onmessage = async e => {
  const m = e.data || {};
  if (m.type !== 'run') return;
  try {
    const load = async key => {
      if (asr && asrKey === key) return; const files = {}; if (asr) { try { await asr.dispose(); } catch (x) {} asr = null; }
      asr = await pipeline('automatic-speech-recognition', key, {
        dtype: 'q8', device: 'wasm',
        progress_callback: p => {
          if (p.status === 'progress' && p.total) { files[p.file] = [p.loaded, p.total]; let a = 0, b = 0; for (const [l, t] of Object.values(files)) { a += l; b += t; } self.postMessage({ type: 'progress', stage: 'download', p: b ? a / b : 0, mb: Math.round(b / 1048576) }); }
        },
      });
      asrKey = key;
    };
    const sr = 16000, audio = m.audio, pieces = m.pieces, out = [];
    // Auto detect (Dec 25 2026): the small model listens to up to three parts and says which language it is
    if (!m.lang) {
      await load(MODELS.fast); const pick = [...pieces].sort((a, b) => (b[1] - b[0]) - (a[1] - a[0])).slice(0, 3), sum = new Map(), g = asr.model.generation_config.lang_to_id, start = asr.model.generation_config.decoder_start_token_id ?? 50258;
      for (const [a, b] of pick) {
        const inp = await asr.processor(audio.slice(Math.round(a * sr), Math.round(b * sr))), r = await asr.model({ ...inp, decoder_input_ids: new Tensor('int64', new BigInt64Array([BigInt(start)]), [1, 1]) }), d = r.logits.data, off = d.length - r.logits.dims.at(-1), ids = Object.entries(g).map(([t, i]) => [t.slice(2, -2), d[off + i]]), top = Math.max(...ids.map(x => x[1])); let z = 0; for (const x of ids) z += Math.exp(x[1] - top); for (const [t, v] of ids) sum.set(t, (sum.get(t) || 0) + Math.exp(v - top) / z * (b - a)); if (1 / z > 0.8) break; // sure already
      }
      m.lang = [...sum].sort((a, b) => b[1] - a[1])[0][0]; if (m.lang === 'bn' || m.lang === 'as') { m.lang = 'bn'; m.model = 'bangla'; }
    }
    const bangla = m.model === 'bangla'; if (bangla) {
      const ort = await import(ortAt(ortV) + 'ort.wasm.min.mjs'); ort.env.wasm.wasmPaths = plainEngine; ort.env.wasm.numThreads = cores;
      await loadBangla(ort, (p, mb) => self.postMessage({ type: 'progress', stage: 'download', p, mb }));
    } else await load(MODELS[m.model] || MODELS.best);
    self.postMessage({ type: 'progress', stage: 'listen', p: 0 });
    for (let i = 0; i < pieces.length; i++) {
      const [a, b] = pieces[i];
      if (bangla) { for (const q of await hearBangla(audio.slice(Math.round(a * sr), Math.round(b * sr)))) out.push({ s: a + q.s, e: a + q.e, t: q.w }); self.postMessage({ type: 'progress', stage: 'listen', p: (i + 1) / pieces.length }); continue; }
      const r = await asr(audio.slice(Math.round(a * sr), Math.round(b * sr)), { language: m.lang, task: 'transcribe', max_new_tokens: 400, return_timestamps: true });
      const ch = r.chunks || [];
      for (const c of ch) { const [s, e] = c.timestamp || [], t = String(c.text || '').trim(); if (t) out.push({ s: a + (s || 0), e: e == null ? b : Math.min(b, a + e), t }); }
      if (!ch.length && String(r.text || '').trim()) out.push({ s: a, e: b, t: String(r.text).trim() });
      self.postMessage({ type: 'progress', stage: 'listen', p: (i + 1) / pieces.length });
    }
    self.postMessage({ type: 'done', lines: out, lang: m.lang });
  } catch (err) { self.postMessage({ type: 'error', msg: String(err && err.message || err) }); }
};
