// 🔒 Dec 25 2026 16:20 — the export window of the computer editor: name, cover, video, only sound, GIF, a picture, captions. Own file.
import { S, scheduleSave, emit, totalDur, canvasSize } from './store.js';
import * as player from './player.js';
import { fullDur } from './ending.js';
import { exportVideo, canExport } from './export.js';
import { mixProject } from './audiomix.js';
import { capsText, saveCaps, saveBlob } from './desktools.js';
import { toast } from './tools.js';
import { openCover } from './coverpage.js';
import { win, el, esc, ico } from './deskui.js';
import { tm } from './desktl.js';

const RES = [[480, '480P'], [720, '720P'], [1080, '1080P'], [1440, '2K'], [2160, '4K']], FPS = [24, 25, 30, 50, 60], BR = { Lower: 0.6, Recommended: 1, Higher: 1.8 };
const set = { video: true, audio: false, gif: false, still: false, caps: false, br: 'Recommended', af: 'mp3', gs: 320, gl: 6, sf: 'png', cf: 'srt' };
const rec = (s, f) => { const [w, h] = canvasSize(S.P, s); return Math.max(2, w * h * f * 0.12 / 1e6 * (BR[set.br] || 1)); };
const rest = () => new Promise(r => setTimeout(r, 0));

export async function saveSound(kind, onP) {
  const total = totalDur(S.P); if (!total) return toast('Nothing on the timeline'); const b = await mixProject(S.P, total, 48000, p => onP(p * 0.4)); if (!b) return toast('There is no sound in this project');
  const n = b.length, L = b.getChannelData(0), R = b.numberOfChannels > 1 ? b.getChannelData(1) : L, pcm = (d, a, z) => { const o = new Int16Array(z - a); for (let i = a; i < z; i++) { const v = Math.max(-1, Math.min(1, d[i])); o[i - a] = v < 0 ? v * 32768 : v * 32767; } return o; };
  if (kind === 'wav') { const h = new DataView(new ArrayBuffer(44)), s = (o, t) => [...t].forEach((c, i) => h.setUint8(o + i, c.charCodeAt(0))); s(0, 'RIFF'); h.setUint32(4, 36 + n * 4, true); s(8, 'WAVEfmt '); h.setUint32(16, 16, true); h.setUint16(20, 1, true); h.setUint16(22, 2, true); h.setUint32(24, 48000, true); h.setUint32(28, 192000, true); h.setUint16(32, 4, true); h.setUint16(34, 16, true); s(36, 'data'); h.setUint32(40, n * 4, true); const parts = [h.buffer]; for (let i = 0; i < n; i += 480000) { const z = Math.min(n, i + 480000), l = pcm(L, i, z), r = pcm(R, i, z), o = new Int16Array(l.length * 2); for (let k = 0; k < l.length; k++) { o[k * 2] = l[k]; o[k * 2 + 1] = r[k]; } parts.push(o); onP(0.4 + 0.6 * z / n); await rest(); } saveBlob(new Blob(parts, { type: 'audio/wav' }), 'wav'); return true; }
  const { Mp3Encoder } = await import('../vendor/mp3/lamejs.js'), enc = new Mp3Encoder(2, 48000, 192), parts = []; for (let i = 0, c = 0; i < n; i += 1152, c++) { const z = Math.min(n, i + 1152), q = enc.encodeBuffer(pcm(L, i, z), pcm(R, i, z)); if (q.length) parts.push(new Uint8Array(q)); if (c % 120 === 0) { onP(0.4 + 0.6 * i / n); await rest(); } } const q = enc.flush(); if (q.length) parts.push(new Uint8Array(q)); saveBlob(new Blob(parts, { type: 'audio/mpeg' }), 'mp3'); return true;
}
export async function saveGif(size, len, onP) {
  const { GIFEncoder, quantize, applyPalette } = await import('../vendor/gif/gifenc.js'), total = totalDur(S.P), from = Math.min(S.t, Math.max(0, total - 0.2)), d = Math.min(len, total - from), g = GIFEncoder(), fps = 10; let c = null, x = null;
  const [w0, h0] = canvasSize(S.P, 480), k = size / Math.min(w0, h0), w = Math.round(w0 * k), h = Math.round(h0 * k); c = document.createElement('canvas'); c.width = w; c.height = h; x = c.getContext('2d', { willReadFrequently: true }); x.imageSmoothingQuality = 'high';
  await exportVideo(S.P, { short: 480, fps, from, len: d, onFrame: (cv, i, n) => { x.drawImage(cv, 0, 0, w, h); const p = x.getImageData(0, 0, w, h).data, pal = quantize(p, 256); g.writeFrame(applyPalette(p, pal), w, h, { palette: pal, delay: 1000 / fps }); onP(i / n); } }); g.finish(); saveBlob(new Blob([g.bytes()], { type: 'image/gif' }), 'gif'); return true;
}
/** the picture at the playhead in full quality */
export async function saveStill(kind = 'png') {
  if (!totalDur(S.P)) return toast('Nothing on the timeline'); player.pause(); let b = null; await exportVideo(S.P, { short: 1080, fps: 30, from: Math.min(S.t, Math.max(0, totalDur(S.P) - 0.02)), len: 1 / 30, onFrame: cv => new Promise(r => cv.toBlob(q => { b = q; r(); }, 'image/' + kind, 0.95)) }); saveBlob(b, kind === 'jpeg' ? 'jpg' : 'png'); toast('Picture saved in Downloads'); return true;
}
/** o: { exp, onVideo(), resBtn } */
export function openDeskExport(o) {
  const P = S.P, exp = o.exp; if (!P.clips.length && !P.texts.length && !P.overlays.length && !P.audios.length) return toast('Add a video or photo first'); player.pause(); if (!P.clips.length && !P.texts.length && !P.overlays.length) { set.video = false; set.audio = true; }
  win('Export', 'exp', (b, close) => {
    const cv = document.getElementById('cv'), t = document.createElement('canvas'), k = 520 / Math.max(cv.width, cv.height); t.width = cv.width * k; t.height = cv.height * k; let pic = P.cover || ''; if (!pic) try { t.getContext('2d').drawImage(cv, 0, 0, t.width, t.height); pic = t.toDataURL('image/jpeg', 0.85); } catch { /* shown empty */ }
    b.innerHTML = `<div class="de-l"><div class="de-c">${/^data:image\//.test(pic) ? `<img src="${pic}" alt="">` : ''}<button>${ico('pen', 14)} Edit cover</button></div></div><div class="de-r"><div class="de-f"><label for="deN">Name</label><input id="deN" value="${esc(P.name)}" maxlength="60"></div><div class="de-f"><label>Export to</label><span>Downloads</span></div><div class="de-s"></div></div><div class="de-b"><span></span><button class="btn-red">EXPORT</button><button class="cn">Cancel</button></div>`;
    b.querySelector('.de-c button').onclick = () => { close(); openCover(); }; b.querySelector('.cn').onclick = close; const box = b.querySelector('.de-s'), info = b.querySelector('.de-b span');
    const sec = (key, name, rows) => { const s = el('div', 'de-x' + (set[key] ? ' on' : ''), `<button class="ck" role="checkbox" aria-checked="${set[key]}">${ico('ok', 12)}</button><b>${name}</b><div></div>`), d = s.querySelector('div'); s.querySelector('.ck').onclick = s.querySelector('b').onclick = () => { set[key] = !set[key]; draw(); }; if (set[key]) for (const [n, opts, get, put] of rows) { const r = el('div', 'de-f', `<label>${n}</label>`); if (opts) { const q = el('select'); q.setAttribute('aria-label', n); for (const [v, l] of opts) { const z = el('option', '', l); z.value = v; q.appendChild(z); } q.value = get(); q.onchange = () => { put(q.value); size(); }; r.appendChild(q); } else r.appendChild(el('span', '', get())); d.appendChild(r); } box.appendChild(s); };
    const size = () => { const d = fullDur(P), v = rec(exp.short, exp.fps); exp.bitrate = +v.toFixed(1); info.textContent = `Duration: ${tm(d)}` + (set.video ? ` · Size: about ${Math.max(1, Math.round(d * (v * 1e6 + 160000) / 8 / 1048576)).toLocaleString('en-US')} MB` : ''); };
    const draw = () => { box.innerHTML = '';
      sec('video', 'Video', [['Resolution', RES, () => exp.short, v => { exp.short = +v; if (o.resBtn) o.resBtn.textContent = RES.find(r => r[0] === +v)[1].toLowerCase() + ' ▾'; }], ['Bit rate', Object.keys(BR).map(k => [k, k]), () => set.br, v => { set.br = v; }], ['Codec', null, () => 'H.264'], ['Format', null, () => 'mp4'], ['Frame rate', FPS.map(f => [f, f + 'fps']), () => exp.fps, v => { exp.fps = +v; }], ...(P.clips.length ? [['Ending (3 s)', [['1', 'MY ROSE BD logo'], ['', 'Off']], () => (P.endBanner ? '1' : ''), v => { P.endBanner = !!v; scheduleSave(); emit('edit'); }]] : [])]);
      sec('audio', 'Audio', [['Format', [['mp3', 'MP3'], ['wav', 'WAV']], () => set.af, v => { set.af = v; }]]); sec('gif', 'GIF', [['Resolution', [[240, '240P'], [320, '320P'], [480, '480P']], () => set.gs, v => { set.gs = +v; }], ['From the playhead', [[3, '3 seconds'], [6, '6 seconds'], [10, '10 seconds'], [15, '15 seconds']], () => set.gl, v => { set.gl = +v; }]]); sec('still', 'Picture at the playhead', [['Format', [['png', 'PNG'], ['jpeg', 'JPG']], () => set.sf, v => { set.sf = v; }]]); sec('caps', 'Captions', [['Format', [['srt', 'SRT'], ['txt', 'TXT']], () => set.cf, v => { set.cf = v; }]]); size(); };
    draw();
    b.querySelector('.btn-red').onclick = async e => {
      if (!(set.video || set.audio || set.gif || set.still || set.caps)) return toast('Tick what you want to export'); const n = b.querySelector('#deN').value.trim(); if (n && n !== P.name) { P.name = n.slice(0, 60); scheduleSave(); emit('edit'); } if ((set.video || set.gif || set.still) && !canExport()) return toast('This browser cannot export video. Use the latest Chrome or Edge', 4000);
      const bt = e.currentTarget; bt.disabled = true; const say = n => p => { info.textContent = `${n}… ${Math.round(p * 100)}%`; };
      try { if (set.caps) { if (!capsText('txt')) toast('There are no captions or texts yet'); else saveCaps(set.cf); } if (set.still) await saveStill(set.sf); if (set.audio) await saveSound(set.af, say('Sound')); if (set.gif) await saveGif(set.gs, set.gl, say('GIF')); } catch (x) { console.error(x); toast('Did not work: ' + String(x.message || x).slice(0, 80), 5000); bt.disabled = false; return size(); }
      close(); if (set.video) o.onVideo(); else toast('Saved in Downloads', 3000);
    };
  });
}
