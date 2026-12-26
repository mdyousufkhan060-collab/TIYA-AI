// 🔒 Dec 26 2026 (quick.js): the quick sound tools. Everything on the user's own device.
import { warp } from './stretch.js';
import { normGain } from './audiogain.js';
import { baseName, fail, clock } from './quick.js';
import { look, drop, clipOf, project, make } from './quickvideo.js';
const rest = () => new Promise(r => setTimeout(r, 0));
export async function readSound(f, rate = 48000) { const c = new OfflineAudioContext(2, 1, rate); try { return await c.decodeAudioData(await f.arrayBuffer()); } catch { throw fail(`There is no sound that can be read in ${f.name}`); } }
const chans = b => { const L = b.getChannelData(0); return [L, b.numberOfChannels > 1 ? b.getChannelData(1) : L]; };
const pcm = (d, a, z, g) => { const o = new Int16Array(z - a); for (let i = a; i < z; i++) { const v = Math.max(-1, Math.min(1, d[i] * g)); o[i - a] = v < 0 ? v * 32768 : v * 32767; } return o; };
export async function pack([L, R], sr, kind, ctx, g = 1, word = 'Making') {
  const n = L.length, parts = [];
  if (kind === 'wav') {
    const h = new DataView(new ArrayBuffer(44)), s = (o, t) => [...t].forEach((c, i) => h.setUint8(o + i, c.charCodeAt(0))); s(0, 'RIFF'); h.setUint32(4, 36 + n * 4, true); s(8, 'WAVEfmt '); h.setUint32(16, 16, true); h.setUint16(20, 1, true); h.setUint16(22, 2, true); h.setUint32(24, sr, true); h.setUint32(28, sr * 4, true); h.setUint16(32, 4, true); h.setUint16(34, 16, true); s(36, 'data'); h.setUint32(40, n * 4, true); parts.push(h.buffer);
    for (let i = 0; i < n; i += 480000) { if (ctx.off()) throw new Error('cancel'); const z = Math.min(n, i + 480000), l = pcm(L, i, z, g), r = pcm(R, i, z, g), o = new Int16Array(l.length * 2); for (let k = 0; k < l.length; k++) { o[k * 2] = l[k]; o[k * 2 + 1] = r[k]; } parts.push(o); ctx.on(z / n, word); await rest(); } return new Blob(parts, { type: 'audio/wav' });
  }
  const { Mp3Encoder } = await import('../vendor/mp3/lamejs.js'), e = new Mp3Encoder(2, sr, +kind || 192);
  for (let i = 0, c = 0; i < n; i += 1152, c++) { const z = Math.min(n, i + 1152), q = e.encodeBuffer(pcm(L, i, z, g), pcm(R, i, z, g)); if (q.length) parts.push(new Uint8Array(q)); if (c % 120 === 0) { if (ctx.off()) throw new Error('cancel'); ctx.on(i / n, word); await rest(); } } const q = e.flush(); if (q.length) parts.push(new Uint8Array(q)); return new Blob(parts, { type: 'audio/mpeg' });
}
const ext = k => (k === 'wav' ? 'wav' : 'mp3');
const KIND = { k: 'kind', label: 'Save as', opts: [['192', 'MP3'], ['320', 'MP3 best'], ['96', 'MP3 small'], ['wav', 'WAV']], def: '192' };
const LOUD = { k: 'loud', label: 'Loudness', opts: [['', 'As it is'], ['1', 'Even and clear']], def: '' };
const conv = async (files, v, ctx) => { const out = []; for (let i = 0; i < files.length; i++) { const f = files[i], b = await readSound(f); let g = 1; if (v.loud) { const q = await normGain(b, 0, b.duration); if (q) g = q.g; } out.push({ blob: await pack(chans(b), b.sampleRate, v.kind, { off: ctx.off, on: (p, w) => ctx.on((i + p) / files.length, w) }, g), name: `${baseName(f)}.${ext(v.kind)}`, note: clock(b.duration) }); } return out; };
const SND = 'audio/*,video/*,.mp3,.wav,.m4a,.aac,.ogg,.flac,.opus';
export const TOOLS = {
  q_mp3: { sub: 'Takes the sound out of a video.', accept: 'video/*,.mkv,.mov', multi: true, max: 10, go: 'TAKE THE SOUND', fields: [KIND, LOUD], run: conv },
  q_snd: { sub: 'M4A, OGG, WAV, FLAC or a voice message becomes MP3 or WAV.', accept: SND, multi: true, max: 20, go: 'CONVERT', fields: [KIND, LOUD], run: conv },
  q_pitch: {
    sub: 'Faster or slower, higher or lower, each on its own.', accept: SND, go: 'CHANGE', fields: [{ k: 'sp', label: 'Speed', range: [0.5, 2, 0.05], def: 1, fmt: x => x.toFixed(2) + '×' }, { k: 'pi', label: 'Pitch', range: [-12, 12, 1], def: 0, fmt: x => (x > 0 ? '+' : '') + x }, KIND],
    run: async ([f], v, ctx) => {
      if (v.sp === 1 && !v.pi) throw fail('Move Speed or Pitch first'); ctx.on(0.02, 'Reading'); const b = await readSound(f), sr = b.sampleRate, p = Math.pow(2, v.pi / 12); let c = chans(b); if (b.numberOfChannels < 2) c = [c[0]]; ctx.on(0.1, 'Changing'); await rest();
      const mid = b.duration / v.sp * p; if (Math.abs(v.sp / p - 1) > 1e-3) c = warp(c, sr, mid, t => t * v.sp / p, true); // own pitch kept: this only changes how long it is
      ctx.on(0.4, 'Changing'); await rest(); if (v.pi) c = warp(c, sr, b.duration / v.sp, t => t * p, false); // then higher or lower, which brings the length back
      return [{ blob: await pack([c[0], c[1] || c[0]], sr, v.kind, { off: ctx.off, on: q => ctx.on(0.5 + q / 2, 'Changing') }), name: `${baseName(f)}-changed.${ext(v.kind)}`, note: clock(b.duration / v.sp) }];
    },
  },
  q_sndvid: {
    sub: 'A song or a voice with one picture becomes a video. Choose the sound and, if you like, a photo.', accept: 'audio/*,image/*', multi: true, max: 2, order: false, pick: 'Choose a sound and a photo', go: 'MAKE VIDEO', fields: [{ k: 'r', label: 'Shape', opts: [['9:16', '9:16'], ['1:1', '1:1'], ['16:9', '16:9'], ['4:5', '4:5']], def: '9:16' }, { k: 't', label: 'Words on it', def: '', ph: 'Title (can stay empty)' }],
    run: async (files, v, ctx) => {
      const ms = []; try {
        const s = files.find(f => !/^image/.test(f.type)), p = files.find(f => /^image/.test(f.type)); if (!s) throw fail('Choose a sound'); const a = await look(s); ms.push(a); if (!a.dur) throw fail(`This browser cannot open ${s.name}`);
        let pic = p; if (!pic) { const c = document.createElement('canvas'); c.width = c.height = 1080; const x = c.getContext('2d'), g = x.createLinearGradient(0, 0, 1080, 1080); g.addColorStop(0, '#e11d48'); g.addColorStop(1, '#4c0519'); x.fillStyle = g; x.fillRect(0, 0, 1080, 1080); pic = new File([await new Promise(r => c.toBlob(r, 'image/png'))], 'back.png', { type: 'image/png' }); }
        const m = await look(pic); ms.push(m); if (!m.w) throw fail(`This browser cannot open ${pic.name}`); const P = project([clipOf(m, { out: a.dur, fit: p ? 'fit' : 'fill' })], { ratio: v.r, bgMode: 'blur' }); P.audios = [{ id: 'qs', media: a.id, start: 0, in: 0, out: a.dur, speed: 1, volume: 1, fadeIn: 0, fadeOut: 0 }];
        if (v.t.trim()) P.texts = [{ id: 'qt', kind: 'text', text: v.t.trim(), start: 0, dur: a.dur, x: 0.5, y: 0.82, size: 84, color: '#ffffff', stroke: '#000000', strokeW: 0.12, bg: '', shadow: true, weight: 700, font: 'Hind Siliguri', rot: 0, opacity: 1, anim: { in: 'none', out: 'none', dur: 0.4, combo: 'none' } }];
        return [{ blob: await make(P, { short: 1080, fps: 24, rate: 2.5 }, ctx, 'Making'), name: `${baseName(s)}-video.mp4`, note: clock(a.dur) }];
      } finally { drop(ms); }
    },
  },
};
