// MY ROSE BD Editing — makes the final MP4 on the user's own device (WebCodecs), with the MY ROSE BD ending banner.
import { needsVision, processItem, visEl } from './vision.js';
import { media, layout, clipDur, totalDur, canvasSize } from './store.js';
import { renderCover } from './cover.js'; // Dec 25 2026: the project's cover = the first picture of the file
import { ensureFonts } from './fonts.js'; // Dec 24 2026: load the fonts the texts use before the first frame
import { drawFrame } from './render.js';
import { srcOf } from './speedcurve.js';
import { mixProject } from './audiomix.js';
import { Mp4Writer } from './mp4.js';
import { endPick, drawEnd } from './endcard.js';
import { endLen as endingOf } from './ending.js';

const logoW = new Image(); logoW.src = '/edit/img/rose-white.png';
const logoB = new Image(); logoB.src = '/edit/img/rose-black.png';

export function canExport() { return typeof window.VideoEncoder === 'function' && typeof window.VideoFrame === 'function'; }

async function pickVideoConfig(W, H, fps, bitrate) {
  const codecs = W * H > 1920 * 1088 ? ['avc1.640033', 'avc1.4d0033', 'avc1.640028'] : ['avc1.640028', 'avc1.4d0028', 'avc1.42e028', 'avc1.42001f'];
  for (const codec of codecs) {
    for (const hw of ['prefer-hardware', 'no-preference']) {
      const cfg = { codec, width: W, height: H, bitrate, framerate: fps, avc: { format: 'avc' }, hardwareAcceleration: hw, latencyMode: 'quality' };
      try { const r = await VideoEncoder.isConfigSupported(cfg); if (r.supported) return r.config; } catch (e) {}
    }
  }
  return null;
}
async function pickAudioConfig() {
  if (typeof window.AudioEncoder !== 'function') return null;
  for (const c of [{ codec: 'mp4a.40.2', kind: 'aac' }, { codec: 'opus', kind: 'opus' }]) {
    const cfg = { codec: c.codec, sampleRate: 48000, numberOfChannels: 2, bitrate: 160000 };
    try { const r = await AudioEncoder.isConfigSupported(cfg); if (r.supported) return { cfg: r.config, kind: c.kind }; } catch (e) {}
  }
  return null;
}

function waitEvent(el, ev, ms) {
  return new Promise(res => { let done = false; const f = () => { if (done) return; done = true; el.removeEventListener(ev, f); res(); }; el.addEventListener(ev, f); setTimeout(f, ms); });
}
async function makeVideoEl(url) {
  const v = document.createElement('video'); v.muted = true; v.playsInline = true; v.preload = 'auto'; v.src = url;
  await waitEvent(v, 'loadeddata', 15000);
  return v;
}
async function seekTo(v, t, tol) {
  if (v.readyState >= 2 && Math.abs(v.currentTime - t) < tol) return;
  const p = waitEvent(v, 'seeked', 4000);
  try { v.currentTime = t; } catch (e) { return; }
  await p;
}

// opts: {short:1080, fps:30, endBanner:true, onProgress(p,text), isCancelled()}
export async function exportVideo(P, opts) {
  const fps = opts.fps || 30;
  let short = opts.short || 1080;
  const total = totalDur(P);
  if (total <= 0) throw new Error('empty');
  const endLen = opts.endBanner ? endingOf(P) : 0;
  const pick = endPick(P);
  await ensureFonts(P.texts); await document.fonts.ready;

  let W, H, vcfg = null;
  for (const s of [short, 1080, 720, 480]) {
    if (s > short) continue;
    [W, H] = canvasSize(P, s);
    vcfg = await pickVideoConfig(W, H, fps, opts.bitrate ? Math.round(opts.bitrate * 1e6) : Math.round(W * H * fps * 0.12));
    if (vcfg) break;
  }
  if (!vcfg) throw new Error('codec');
  const acfg = await pickAudioConfig();

  opts.onProgress && opts.onProgress(0, 'sound');
  let mixed = null;
  if (acfg) mixed = await mixProject(P, total + endLen, 48000, p => opts.onProgress && opts.onProgress(p * 0.05, 'sound'));

  const writer = new Mp4Writer({ width: W, height: H }, mixed ? { codec: acfg.kind, sampleRate: 48000, channels: 2 } : null);
  let encErr = null;
  const venc = new VideoEncoder({ output: (c, m) => writer.addVideoChunk(c, m), error: e => { encErr = e; } });
  venc.configure(vcfg);

  // one hidden video element per video item, used for exact-frame seeking
  const els = new Map();
  const all = [...P.clips, ...P.overlays];
  for (const it of all) {
    const m = media.get(it.media); if (!m) continue;
    if (m.kind === 'video') els.set(it.id, await makeVideoEl(m.url));
  }
  const getEl = it => { const m = media.get(it.media); if (!m) return null; return m.kind === 'image' ? m.img : els.get(it.id); };

  const canvas = document.createElement('canvas'); canvas.width = W; canvas.height = H;
  const ctx = canvas.getContext('2d', { alpha: false });
  const L = layout(P);
  const frames = Math.max(1, Math.round(total * fps)), endFrames = Math.round(endLen * fps);
  const tol = 0.5 / fps;
  const srcTime = (it, lt) => it.reverse ? Math.max(it.in, srcOf(it, lt)) : Math.min(it.out - 0.001, srcOf(it, lt)); // speedcurve.js

  const paintAt = async (c, t, tag) => {
    const seeks = [];
    for (const l of L) if (t >= l.start && t < l.end) { const v = els.get(l.clip.id); if (v) seeks.push(seekTo(v, srcTime(l.clip, t - l.start), l.clip.slowm ? 0.003 : tol)); }
    for (const o of P.overlays) { const d = clipDur(o); if (t >= o.start && t < o.start + d) { const v = els.get(o.id); if (v) seeks.push(seekTo(v, srcTime(o, t - o.start), o.slowm ? 0.003 : tol)); } }
    await Promise.all(seeks);
    const vis = [];
    for (const l of L) if (t >= l.start && t < l.end && needsVision(l.clip)) vis.push(processItem(l.clip, getEl(l.clip), tag));
    for (const o of P.overlays) { const d = clipDur(o); if (t >= o.start && t < o.start + d && needsVision(o)) vis.push(processItem(o, getEl(o), tag)); }
    await Promise.all(vis);
    drawFrame(c, P, t, W, H, it => { const e = getEl(it); return needsVision(it) ? visEl(it, e) : e; }, { logo: logoW });
  };
  let cover = null; try { cover = await renderCover(P, W, H, (c, t) => paintAt(c, Math.min(t, Math.max(0, (L.length ? L[L.length - 1].end : total) - 0.04)), 'cov')); } catch (e) { console.warn('cover', e); }

  for (let i = 0; i < frames + endFrames; i++) {
    if (opts.isCancelled && opts.isCancelled()) { try { venc.close(); } catch (e) {} throw new Error('cancel'); }
    if (encErr) throw encErr;
    const t = i / fps;
    if (i < frames) {
      await paintAt(ctx, t, 'x' + i);
      if (cover && i < 2) ctx.drawImage(cover, 0, 0); // too short to notice, but galleries take it as the picture of the file
    } else {
      drawEnd(ctx, W, H, (i - frames) / Math.max(1, endFrames - 1), pick, logoB, logoW);
    }
    const frame = new VideoFrame(canvas, { timestamp: Math.round(t * 1e6), duration: Math.round(1e6 / fps) });
    venc.encode(frame, { keyFrame: i % (fps * 2) === 0 });
    frame.close();
    while (venc.encodeQueueSize > 6) await new Promise(r => setTimeout(r, 4));
    if (i % 3 === 0) { opts.onProgress && opts.onProgress(0.05 + 0.85 * (i / (frames + endFrames)), 'video'); await new Promise(r => setTimeout(r, 0)); }
  }
  await venc.flush(); venc.close();

  if (mixed) {
    opts.onProgress && opts.onProgress(0.92, 'sound');
    const aenc = new AudioEncoder({ output: (c, m) => writer.addAudioChunk(c, m), error: e => { encErr = e; } });
    aenc.configure(acfg.cfg);
    const n = mixed.length, CH = 2, step = 1024;
    const L0 = mixed.getChannelData(0), R0 = mixed.numberOfChannels > 1 ? mixed.getChannelData(1) : L0;
    for (let s = 0; s < n; s += step) {
      const len = Math.min(step, n - s);
      const data = new Float32Array(len * CH);
      data.set(L0.subarray(s, s + len), 0); data.set(R0.subarray(s, s + len), len);
      const ad = new AudioData({ format: 'f32-planar', sampleRate: 48000, numberOfFrames: len, numberOfChannels: CH, timestamp: Math.round(s / 48000 * 1e6), data });
      aenc.encode(ad); ad.close();
      while (aenc.encodeQueueSize > 20) await new Promise(r => setTimeout(r, 2));
    }
    await aenc.flush(); aenc.close();
    if (encErr) throw encErr;
  }
  for (const v of els.values()) { v.removeAttribute('src'); v.load(); }
  opts.onProgress && opts.onProgress(1, 'done');
  return { blob: writer.finish(), W, H, cover };
}

// photo projects: one picture at full quality
export async function exportPhoto(P, type = 'image/jpeg') {
  await ensureFonts(P.texts); await document.fonts.ready;
  const c0 = P.clips[0]; const m = c0 && media.get(c0.media);
  const short = m && m.w ? Math.min(4096, Math.min(m.w, m.h)) : 1080;
  const [W, H] = canvasSize(P, Math.max(480, short));
  const canvas = document.createElement('canvas'); canvas.width = W; canvas.height = H;
  const ctx = canvas.getContext('2d');
  drawFrame(ctx, P, 0, W, H, it => { const mm = media.get(it.media); return mm ? mm.img : null; }, { logo: logoW });
  return await new Promise(res => canvas.toBlob(b => res({ blob: b, W, H }), type, 0.95));
}
