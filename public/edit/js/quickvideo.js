// 🔒 Dec 26 2026 (quick.js): the quick video tools. They use the editor's own maker (export.js), so the result is the same quality as an export.
import { newProject, probeMedia, media, defaultClipFields, uid, totalDur } from './store.js';
import { exportVideo, canExport } from './export.js';
import { forgetSound } from './audiomix.js';
import { Mp4Writer } from './mp4.js';
import { baseName, fail, mb, clock } from './quick.js';

const cache = new WeakMap(); // file → what it is (asked once)
export async function look(f) {
  let m = cache.get(f); if (m && media.has(m.id)) return m; const ty = f.type && !/octet|matroska/.test(f.type) ? f : new File([f], f.name, { type: /\.(mp3|wav|m4a|aac|ogg|flac)$/i.test(f.name) ? 'audio/mpeg' : f.type || 'video/mp4' });
  m = await probeMedia(ty, f.name); cache.set(f, m); return m;
}
export function drop(ms) { for (const m of ms) { forgetSound(m.id); media.delete(m.id); URL.revokeObjectURL(m.url); } }
export const clipOf = (m, more = {}) => ({ id: uid(), media: m.id, type: m.kind, in: 0, out: m.kind === 'image' ? 3 : Math.max(0.1, m.dur), ...defaultClipFields(), ...more });
export function project(clips, more = {}) { const P = newProject({ name: 'Quick' }); Object.assign(P, { ratio: 'original', endBanner: false, clips }, more); return P; }
const need = async f => { const m = await look(f); if (m.kind !== 'video' || !m.w || !m.dur) { drop([m]); throw fail(`This browser cannot open ${f.name}`); } return m; };
const shortOf = m => Math.min(m.w, m.h);
/** makes the MP4; never bigger in pixels than asked */
export async function make(P, o, ctx, word) {
  if (!canExport()) throw new Error('codec'); if (totalDur(P) <= 0) throw fail('Nothing to make');
  const r = await exportVideo(P, { short: Math.max(240, Math.round(o.short / 2) * 2), fps: o.fps || 30, bitrate: o.rate, onProgress: p => ctx.on(p, word), isCancelled: ctx.off }); return r.blob;
}
const mp4 = (blob, f, tail, from, note) => ({ blob: new Blob([blob], { type: 'video/mp4' }), name: `${baseName(f)}-${tail}.mp4`, from, note });
const RATE = { s: 0.045, m: 0.075, h: 0.12 }; // bits for each point of each picture
const rate = (m, short, fps, q) => { const k = short / shortOf(m); return Math.max(0.25, m.w * k * m.h * k * fps * RATE[q] / 1e6); };
const side = (m, v) => (v === 'same' ? Math.min(2160, shortOf(m)) : Math.min(+v, shortOf(m)));
const SIZE = ['size', 'Picture size', [['same', 'Same'], ['1080', '1080p'], ['720', '720p'], ['480', '480p'], ['360', '360p']]], FPS = ['fps', 'Frames in a second', [[24, '24'], [30, '30'], [60, '60']]];
const fld = ([k, label, opts], def) => ({ k, label, opts, def });
const BACK = { k: 'fit', label: 'Empty space', opts: [['blur', 'Blurred video'], ['black', 'Black'], ['white', 'White'], ['fill', 'Fill, cut the sides']], def: 'blur' };
const backOf = v => ({ bgMode: v === 'blur' ? 'blur' : 'color', bg: v === 'white' ? '#ffffff' : '#000000' });
const VID = 'video/*,.mkv,.mov,.webm,.3gp,.m4v';
const one = (fn) => async (files, v, ctx) => { const out = []; let i = 0; for (const f of files) { const m = await need(f); try { out.push(await fn(m, v, { ...ctx, on: (p, w) => ctx.on((i + p) / files.length, w) }, f)); } finally { drop([m]); } i++; } return out; };

export const TOOLS = {
  q_comp: {
    sub: 'Makes the file small enough for WhatsApp, Messenger or email.', accept: VID, multi: true, max: 10, go: 'COMPRESS', fields: [{ k: 'q', label: 'How small', opts: [['s', 'Smallest'], ['m', 'Balanced'], ['h', 'Best picture']], def: 'm' }, fld(SIZE, '720')],
    info: async (fs, v) => { const m = await look(fs[0]); return m.w && m.dur ? `About ${mb((rate(m, side(m, v.size), 30, v.q) + 0.16) * 1e6 / 8 * m.dur)} for ${clock(m.dur)}${fs.length > 1 ? ' (first video)' : ''}` : ''; },
    run: one(async (m, v, ctx, f) => { const s = side(m, v.size), b = await make(project([clipOf(m)]), { short: s, rate: rate(m, s, 30, v.q) }, ctx, 'Compressing'); return mp4(b, f, 'small', f.size, b.size >= f.size ? 'this video was already small' : ''); }),
  },
  q_conv: { sub: 'MOV, MKV, WEBM or 3GP becomes an MP4 that opens everywhere.', accept: VID, multi: true, max: 10, go: 'CONVERT', fields: [fld(SIZE, 'same'), fld(FPS, 30)], run: one(async (m, v, ctx, f) => mp4(await make(project([clipOf(m)]), { short: side(m, v.size), fps: v.fps }, ctx, 'Converting'), f, 'mp4')) },
  q_join: {
    sub: 'Puts videos and photos one after another in one video.', accept: VID + ',image/*', multi: true, max: 20, go: 'JOIN', fields: [{ k: 'r', label: 'Shape', opts: [['original', 'As the first'], ['9:16', '9:16'], ['16:9', '16:9'], ['1:1', '1:1'], ['4:5', '4:5']], def: 'original' }, BACK, { k: 'tr', label: 'Between them', opts: [['none', 'Nothing'], ['fade', 'Soft change']], def: 'none' }],
    run: async (files, v, ctx) => {
      if (files.length < 2) throw fail('Choose two or more files'); const ms = []; try {
        for (const f of files) { const m = await look(f); if (!m.w || m.kind === 'audio') throw fail(`This browser cannot open ${f.name}`); ms.push(m); }
        const P = project(ms.map(m => clipOf(m, { fit: v.fit === 'fill' ? 'fill' : 'fit', trans: { type: v.tr, dur: 0.5 } })), { ratio: v.r, ...backOf(v.fit) }); return [mp4(await make(P, { short: Math.min(1080, Math.max(480, ...ms.map(shortOf))) }, ctx, 'Joining'), files[0], 'joined', 0, clock(totalDur(P)))];
      } finally { drop(ms); }
    },
  },
  q_size: { sub: 'The same video in the right shape for each app.', accept: VID, multi: true, max: 10, go: 'RESIZE', fields: [{ k: 'r', label: 'Shape', opts: [['9:16', '9:16 Reels, TikTok'], ['1:1', '1:1 Square'], ['4:5', '4:5 Feed'], ['16:9', '16:9 YouTube'], ['4:3', '4:3'], ['3:4', '3:4']], def: '9:16' }, BACK, fld(['short', 'Picture size', [[1080, '1080p'], [720, '720p'], [480, '480p']]], 1080)], run: one(async (m, v, ctx, f) => mp4(await make(project([clipOf(m, { fit: v.fit === 'fill' ? 'fill' : 'fit' })], { ratio: v.r, ...backOf(v.fit) }), { short: v.short }, ctx, 'Resizing'), f, v.r.replace(':', 'x'))) },
  q_mute: { sub: 'The video stays, its sound goes.', accept: VID, multi: true, max: 10, go: 'REMOVE SOUND', fields: [], run: one(async (m, v, ctx, f) => mp4(await make(project([clipOf(m, { volume: 0 })]), { short: side(m, 'same') }, ctx, 'Working'), f, 'no-sound')) },
  q_turn: {
    sub: 'For a video that lies on its side or shows the wrong way round.', accept: VID, multi: true, max: 10, go: 'TURN', fields: [{ k: 'a', label: 'Turn', opts: [[0, 'No turn'], [90, 'Right 90°'], [-90, 'Left 90°'], [180, 'Upside down']], def: 90 }, { k: 'm', label: 'Mirror', opts: [['', 'No'], ['h', 'Left and right'], ['v', 'Up and down']], def: '' }],
    run: one(async (m, v, ctx, f) => { if (!v.a && !v.m) throw fail('Choose a turn or a mirror'); const q = Math.abs(v.a) === 90, c = clipOf(m); c.tf = { ...c.tf, rot: v.a, scale: q ? Math.max(m.w / m.h, m.h / m.w) : 1, flip: v.m === 'h', flipV: v.m === 'v' }; return mp4(await make(project([c], q ? { ratio: 'custom', ratioWH: [m.h, m.w] } : {}), { short: side(m, 'same') }, ctx, 'Turning'), f, 'turned'); }),
  },
  q_gif: {
    sub: 'A short moving picture without sound.', accept: VID, go: 'MAKE GIF', fields: [{ k: 'from', label: 'Start at second', num: true, def: 0 }, { k: 'len', label: 'Length', opts: [[2, '2s'], [3, '3s'], [5, '5s'], [8, '8s']], def: 3 }, { k: 'w', label: 'Size', opts: [[240, 'Small'], [320, 'Medium'], [480, 'Big']], def: 320 }],
    info: async fs => { const m = await look(fs[0]); return m.dur ? `This video is ${clock(m.dur)} long` : ''; },
    run: one(async (m, v, ctx, f) => {
      if (!canExport()) throw new Error('codec'); if (v.from >= m.dur) throw fail(`The video is only ${Math.floor(m.dur)} seconds long`); const { GIFEncoder, quantize, applyPalette } = await import('../vendor/gif/gifenc.js'), g = GIFEncoder(), fps = 10, k = v.w / shortOf(m), c = document.createElement('canvas'); c.width = Math.round(m.w * k); c.height = Math.round(m.h * k); const x = c.getContext('2d', { willReadFrequently: true }); x.imageSmoothingQuality = 'high';
      await exportVideo(project([clipOf(m)]), { short: Math.max(240, Math.min(480, shortOf(m) & ~1)), fps, from: v.from, len: Math.min(v.len, m.dur - v.from), isCancelled: ctx.off, onFrame: (cv, i, n) => { x.drawImage(cv, 0, 0, c.width, c.height); const p = x.getImageData(0, 0, c.width, c.height).data, pal = quantize(p, 256); g.writeFrame(applyPalette(p, pal), c.width, c.height, { palette: pal, delay: 1000 / fps }); ctx.on(i / n, 'Making'); } });
      g.finish(); return { blob: new Blob([g.bytes()], { type: 'image/gif' }), name: baseName(f) + '.gif' };
    }),
  },
  q_gifmp4: {
    sub: 'A GIF becomes a video you can post on TikTok, Facebook or YouTube.', accept: 'image/gif', go: 'MAKE MP4', fields: [{ k: 'n', label: 'Play it', opts: [[1, 'Once'], [3, '3 times'], [6, '6 times']], def: 3 }],
    run: async ([f], v, ctx) => {
      if (typeof window.ImageDecoder !== 'function' || !canExport()) throw new Error('codec'); const d = new ImageDecoder({ data: await f.arrayBuffer(), type: 'image/gif' }); await d.tracks.ready; await d.completed; const n = d.tracks.selectedTrack.frameCount, first = (await d.decode({ frameIndex: 0 })).image, k = Math.max(1, Math.min(4, 480 / Math.min(first.displayWidth, first.displayHeight))), W = Math.min(1920, Math.round(first.displayWidth * k)) & ~1, H = Math.min(1920, Math.round(first.displayHeight * k)) & ~1; first.close();
      const w = new Mp4Writer({ width: W, height: H }, null), c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d', { alpha: false }); let bad = null, t = 0; const e = new VideoEncoder({ output: (a, m) => w.addVideoChunk(a, m), error: q => { bad = q; } }); const cfg = { codec: 'avc1.640028', width: W, height: H, bitrate: Math.max(1e6, W * H * 30 * 0.12), framerate: 30, avc: { format: 'avc' } }; if (!(await VideoEncoder.isConfigSupported(cfg)).supported) cfg.codec = 'avc1.42e028'; e.configure(cfg);
      for (let r = 0; r < v.n; r++) for (let i = 0; i < n; i++) { if (ctx.off()) { e.close(); throw new Error('cancel'); } if (bad) throw bad; const im = (await d.decode({ frameIndex: i })).image, dur = Math.max(20000, im.duration || 100000); x.fillStyle = '#fff'; x.fillRect(0, 0, W, H); x.drawImage(im, 0, 0, W, H); im.close(); const fr = new VideoFrame(c, { timestamp: t, duration: dur }); e.encode(fr, { keyFrame: i % 30 === 0 }); fr.close(); t += dur; while (e.encodeQueueSize > 6) await new Promise(z => setTimeout(z, 4)); ctx.on((r * n + i) / (v.n * n), 'Making'); }
      await e.flush(); e.close(); return [mp4(w.finish(), f, 'video', 0, clock(t / 1e6))];
    },
  },
};
