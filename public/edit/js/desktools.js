// 🔒 Dec 25 2026 16:20 (owner: do lists 1–5 of the missing things). Own file. All free, on the user's own computer:
// split scenes · edit by text (transcript, filler words, pauses) · sync video and sound · caption files in and out · compound clip · screen recording.
import { S, media, change, uid, layout, totalDur, findItem, probeMedia, defaultClipFields } from './store.js';
import * as player from './player.js';
import * as ops from './deskops.js';
import { ltOf } from './speedcurve.js';
import { toast, openPanel } from './tools.js';
import { listen, placeCaptions } from './autocaption.js';
import { exportVideo, canExport } from './export.js';
import { el, esc, ico } from './deskui.js';

const wait = (v, ev, ms) => new Promise(r => { const f = () => { clearTimeout(t); v.removeEventListener(ev, f); r(); }, t = setTimeout(f, ms); v.addEventListener(ev, f); });
const pct = p => Math.round(p * 100) + '%';
const clipHere = () => { const it = ops.chosen().map(findItem).find(x => x && x.type === 'video'); if (it) return it; const l = layout(S.P).find(q => S.t >= q.start && S.t < q.end); return l && l.clip.type === 'video' ? l.clip : null; };

// ---------- split scenes ----------
export async function splitScenes() {
  const it = clipHere(); if (!it) return toast('Choose a video clip first'); const m = media.get(it.media); player.pause();
  const v = document.createElement('video'); v.muted = true; v.playsInline = true; v.preload = 'auto'; v.src = m.url; await wait(v, 'loadeddata', 15000);
  const c = document.createElement('canvas'); c.width = 48; c.height = 27; const g = c.getContext('2d', { willReadFrequently: true });
  const shot = async t => { if (Math.abs(v.currentTime - t) > 1e-3) { const p = wait(v, 'seeked', 3000); v.currentTime = t; await p; } g.drawImage(v, 0, 0, 48, 27); return g.getImageData(0, 0, 48, 27).data; };
  const far = (a, b) => { let s = 0; const ha = new Float32Array(48), hb = new Float32Array(48); for (let i = 0; i < a.length; i += 4) { for (let k = 0; k < 3; k++) { s += Math.abs(a[i + k] - b[i + k]); ha[k * 16 + (a[i + k] >> 4)]++; hb[k * 16 + (b[i + k] >> 4)]++; } } let h = 0; for (let i = 0; i < 48; i++) h += Math.abs(ha[i] - hb[i]); return s / (a.length * 0.75) * 0.6 + h / (a.length / 4) / 6 * 100 * 0.6; }; // place + colours
  const step = Math.max(0.2, (it.out - it.in) / 900), T = [], D = [], F = []; let last = null;
  for (let t = it.in; t < it.out; t += step) { const q = new Uint8ClampedArray(await shot(t)); T.push(t); D.push(last ? far(last, q) : 0); F.push(q); last = q; if (T.length % 12 === 0) toast('Looking for scenes… ' + pct((t - it.in) / (it.out - it.in)), 9000); }
  const cuts = []; for (let i = 1; i < D.length; i++) { const near = D.slice(Math.max(1, i - 6), i).concat(D.slice(i + 1, i + 7)).sort((a, b) => a - b), mid = near.length ? near[near.length >> 1] : 0; if (D[i] < 24 || D[i] < mid * 2.6 || D[i] < (D[i + 1] || 0) || D[i] < D[i - 1]) continue; if (cuts.length && T[i] - cuts[cuts.length - 1] < 0.5) continue;
    let a = T[i - 1], b = T[i]; const A = F[i - 1], B = F[i]; while (b - a > 0.02) { const q = (a + b) / 2, x = await shot(q); if (far(A, x) < far(B, x)) a = q; else b = q; } cuts.push(b); }
  v.removeAttribute('src'); v.load(); const st = ops.startOf(it), n = cuts.length ? ops.splitMany(it.id, cuts.map(s => st + ltOf(it, s))) : 0; toast(n ? `${n + 1} scenes` : 'Only one scene in this clip', 3500);
}

// ---------- edit by text ----------
const FILL = /^(u+m+|u+h+|e+r+m*|h+m+|a+h+|m+h*m+|উ+ম+|উ+হ+|হু+ম+|এ+ম+|অ্যা+|আঁ+|এ্যা+|अ+ं*|उ+म+|हम्म+)[.,!?।]*$/i;
const stamp = () => layout(S.P).map(l => [l.clip.id, l.start.toFixed(2), l.dur.toFixed(2)].join()).join('|') + S.P.audios.map(a => [a.id, a.start.toFixed(2)].join()).join('|');
export function transcriptPanel() {
  openPanel('desklib', 'Transcript', b => {
    const pick = new Set(); let anchor = -1; b.classList.add('ts');
    const read = async () => { if (!S.P.clips.length && !S.P.audios.length) return toast('Add a video first'); player.pause(); const L = await listen(); if (!L) return; if (!L.length) return toast('No speech found'); const W = []; for (const l of L) { const w = l.t.split(' '), n = w.length, at = l.wt && l.wt.length === n ? l.wt : w.map((_, i) => i / n), d = l.e - l.s; w.forEach((x, i) => W.push({ w: x, s: +(l.s + at[i] * d).toFixed(3), e: +(l.s + (i + 1 < n ? at[i + 1] : 1) * d).toFixed(3) })); } change(P => { P.script = W; P.scriptAt = stamp(); }); draw(); };
    const cutNow = parts => { const n = ops.cutTimes(parts); if (n) { S.P.scriptAt = stamp(); toast(`${n.toFixed(1)} s cut. Ctrl + Z brings it back`, 3500); } pick.clear(); draw(); };
    function draw() {
      b.innerHTML = ''; const W = S.P.script; if (!W || !W.length) { b.appendChild(el('p', 'note', 'The app listens to your video and writes what is said. Delete words here and the same part of the video is cut. Free, on your own computer.')); const g = el('button', 'btn-red', 'Make transcript'); g.onclick = read; b.appendChild(g); return; }
      if (S.P.scriptAt !== stamp()) { const w = el('div', 'ts-w', '<span>The timeline has changed since the text was made.</span>'), g = el('button', '', 'Read again'); g.onclick = read; w.appendChild(g); b.appendChild(w); }
      const bar = el('div', 'ts-b'), bt = (n, f, c) => { const q = el('button', c || '', n); q.onclick = f; bar.appendChild(q); return q; };
      bt('Filler words', () => { pick.clear(); W.forEach((w, i) => { if (FILL.test(w.w)) pick.add(i); }); mark(); toast(pick.size ? `${pick.size} filler words chosen` : 'No filler words found'); });
      bt('Cut long pauses', () => { const p = []; for (let i = 0; i <= W.length; i++) { const a = i ? W[i - 1].e : 0, z = i < W.length ? W[i].s : totalDur(S.P); if (z - a > 0.7) p.push([a + (i ? 0.15 : 0), z - (i < W.length ? 0.15 : 0)]); } if (!p.length) return toast('No pause longer than 0.7 s'); cutNow(p); });
      const del = bt(ico('del', 14) + ' Delete', () => { if (!pick.size) return toast('Choose words first'); cutNow([...pick].map(i => [W[i].s, W[i].e])); }, 'btn-red'); bar.appendChild(el('span', 'sp')); bt('Read again', read);
      b.appendChild(bar); const tx = el('div', 'ts-t bn'); W.forEach((w, i) => { const gap = i && w.s - W[i - 1].e > 0.7; tx.insertAdjacentHTML('beforeend', `${gap ? `<i>${(w.s - W[i - 1].e).toFixed(1)}s</i>` : ''}<span data-i="${i}">${esc(w.w)}</span> `); }); b.appendChild(tx);
      const mark = () => { tx.querySelectorAll('span').forEach(q => q.classList.toggle('a', pick.has(+q.dataset.i))); del.classList.toggle('dim', !pick.size); }; mark();
      const at = e => { const q = e.target.closest('[data-i]'); return q ? +q.dataset.i : -1; }; let drag = false;
      tx.onpointerdown = e => { const i = at(e); if (i < 0) { pick.clear(); return mark(); } e.preventDefault(); drag = true; if (e.shiftKey && anchor >= 0) { for (let k = Math.min(i, anchor); k <= Math.max(i, anchor); k++) pick.add(k); } else if (e.ctrlKey || e.metaKey) { if (pick.has(i)) pick.delete(i); else pick.add(i); anchor = i; } else { pick.clear(); pick.add(i); anchor = i; player.seek(W[i].s + 0.02); } mark(); };
      tx.onpointerover = e => { if (!drag || !(e.buttons & 1)) return; const i = at(e); if (i < 0) return; pick.clear(); for (let k = Math.min(i, anchor); k <= Math.max(i, anchor); k++) pick.add(k); mark(); }; tx.onpointerup = () => { drag = false; };
      b.appendChild(el('p', 'note', 'Click a word to jump there, drag over words to choose them. The exact moment of a word is worked out from the sound and can be off by a few hundredths of a second.'));
    }
    draw();
  });
}

// ---------- sync video and sound by their wave ----------
async function curve(mid) { const m = media.get(mid), b = await new OfflineAudioContext(1, 1, 8000).decodeAudioData(await m.blob.arrayBuffer()); return b.getChannelData(0); }
function env(d, hop) { const n = Math.floor(d.length / hop), o = new Float32Array(n); let p = 0; for (let i = 0; i < n; i++) { let s = 0; for (let k = i * hop, e = k + hop; k < e; k++) s += d[k] * d[k]; const v = Math.log1p(300 * Math.sqrt(s / hop)); o[i] = Math.max(0, v - p); p = v; } let a = 0; for (const v of o) a += v; a /= n || 1; for (let i = 0; i < n; i++) o[i] -= a; return o; }
function best(A, B, lo, hi) { let bv = -Infinity, bl = 0; const all = []; for (let L = lo; L <= hi; L++) { let s = 0; const a = Math.max(0, -L), z = Math.min(B.length, A.length - L); if (z - a < 20) continue; for (let i = a; i < z; i++) s += A[i + L] * B[i]; s /= Math.sqrt(z - a); all.push([L, s]); if (s > bv) { bv = s; bl = L; } } let sec = 0; for (const [L, s] of all) if (Math.abs(L - bl) > 6 && s > sec) sec = s; return { lag: bl, sure: bv > 0 ? bv / Math.max(1e-9, sec) : 0 }; }
export async function syncSound() {
  const L = ops.chosen().map(findItem).filter(x => x && x.media && x.type !== 'image'); if (L.length !== 2) return toast('Choose two things: the video and the sound (Ctrl + click)', 3500);
  if (L.some(x => (x.speed || 1) !== 1 || x.sc || x.reverse)) return toast('Works only at normal speed (1x)'); L.sort((a, b) => (S.P.audios.includes(a) ? 1 : 0) - (S.P.audios.includes(b) ? 1 : 0) || (S.P.clips.includes(a) ? 0 : 1) - (S.P.clips.includes(b) ? 0 : 1)); const [a, b] = L; if (S.P.clips.includes(b)) return toast('Put one of them on another track first');
  toast('Comparing the two sounds…', 20000); let A, B; try { [A, B] = [await curve(a.media), await curve(b.media)]; } catch { return toast('One of them has no sound'); }
  const r = best(env(A, 400), env(B, 400), -Math.floor(B.length / 400), Math.floor(A.length / 400)); if (r.sure < 1.12) return toast('These two sounds do not match', 3500);
  const h = 16, off = r.lag * 400, from = Math.max(0, -off), cut = 8000 * 40, mid = Math.max(from + 1200, Math.min(B.length, A.length - off) / 2 - cut / 2 | 0), sa = A.subarray(Math.max(0, mid + off - 800), mid + off + cut + 800), sb = B.subarray(mid, mid + cut), f = best(env(sa, h), env(sb, h), 0, 100), lag = (Math.max(0, mid + off - 800) + f.lag * h - mid) / 8000;
  let st = ops.startOf(a) + b.in + lag - a.in, cutIn = 0; if (st < 0) { cutIn = -st; st = 0; } if (b.in + cutIn > b.out - 0.1) return toast('They do not overlap on the timeline'); change(() => { b.in += cutIn; b.start = +st.toFixed(4); }); player.refresh(); toast('Sound and picture are in sync. Mute the clip to hear only the new sound', 4500);
}

// ---------- caption files ----------
const sec = t => { const m = String(t).trim().match(/(?:(\d+):)?(\d+):(\d+)(?:[.,:](\d+))?/); return m ? (+m[1] || 0) * 3600 + +m[2] * 60 + +m[3] + (m[4] ? +('0.' + m[4]) : 0) : NaN; };
export function parseCaps(txt, name = '') {
  const s = txt.replace(/^\uFEFF/, '').replace(/\r/g, ''), clean = q => q.replace(/<[^>]+>|\{[^}]*\}/g, '').replace(/\\N/gi, '\n').trim(), out = [];
  if (s.includes('-->')) for (const m of s.matchAll(/([\d:.,]+)\s*-->\s*([\d:.,]+)[^\n]*\n([\s\S]*?)(?=\n\s*\n|\n\d+\n[\d:.,]+\s*-->|$)/g)) out.push({ s: sec(m[1]), e: sec(m[2]), t: clean(m[3]) });
  else if (/^Dialogue:/m.test(s)) for (const l of s.split('\n')) { if (!l.startsWith('Dialogue:')) continue; const p = l.slice(9).split(','); out.push({ s: sec(p[1]), e: sec(p[2]), t: clean(p.slice(9).join(',')) }); }
  else if (/^\[\d+:\d+/m.test(s)) { for (const l of s.split('\n')) { const m = l.match(/^\[(\d+:\d+(?:[.:]\d+)?)\](.*)/); if (m && m[2].trim()) out.push({ s: sec(m[1]), e: 0, t: clean(m[2]) }); } out.forEach((q, i) => { q.e = i + 1 < out.length ? Math.min(out[i + 1].s, q.s + 6) : q.s + 4; }); }
  else { const L = s.split(/\n+|(?<=[.!?।])\s+/).map(clean).filter(Boolean), all = L.reduce((a, q) => a + q.length, 0) || 1, T = Math.max(L.length * 1.2, totalDur(S.P) || L.length * 2.5); let t = 0; for (const q of L) { const d = T * q.length / all; out.push({ s: t, e: t + d, t: q }); t += d; } }
  return out.filter(q => q.t && isFinite(q.s) && q.e > q.s);
}
export async function capsFrom(file) { const L = parseCaps(await file.text(), file.name); if (!L.length) return toast('No captions found in this file'); placeCaptions(L.map(q => { const w = q.t.split(/\s+/), all = w.join(' ').length + 1; let c = 0; return { ...q, wt: w.map(x => { const v = +(c / all).toFixed(4); c += x.length + 1; return v; }) }; })); toast(`${L.length} captions added`); }
export function pickCaps() { const f = document.createElement('input'); f.type = 'file'; f.accept = '.srt,.vtt,.txt,.lrc,.ass'; f.onchange = () => f.files[0] && capsFrom(f.files[0]); f.click(); }
const clock = (t, c) => { const p = (n, k = 2) => String(n).padStart(k, '0'), ms = Math.round(t * 1000); return `${p(Math.floor(ms / 3600000))}:${p(Math.floor(ms / 60000) % 60)}:${p(Math.floor(ms / 1000) % 60)}${c}${p(ms % 1000, 3)}`; };
export function capsText(kind) { const cap = S.P.texts.filter(x => x.caption), L = (cap.length ? cap : S.P.texts.filter(x => x.kind === 'text')).filter(x => (x.text || '').trim()).sort((a, b) => a.start - b.start); return L.length ? (kind === 'txt' ? L.map(x => x.text.replace(/\n/g, ' ')).join('\n') : L.map((x, i) => `${i + 1}\n${clock(x.start, ',')} --> ${clock(x.start + x.dur, ',')}\n${x.text.trim()}\n`).join('\n')) : ''; }
export function saveBlob(blob, ext) { const n = (S.P.name || 'video').replace(/[^\w\u0980-\u09FF -]+/g, '').trim().replace(/\s+/g, '-') || 'video', u = URL.createObjectURL(blob), a = document.createElement('a'); a.href = u; a.download = `${n}-myrosebd.${ext}`; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 60000); }
export function saveCaps(kind) { const t = capsText(kind); if (!t) return toast('There are no captions or texts yet'); saveBlob(new Blob(['\uFEFF' + t], { type: 'text/plain;charset=utf-8' }), kind); toast('Saved in Downloads'); return true; }

// ---------- compound clip: the chosen things become one clip; what they were made of is kept inside ----------
export async function compound() {
  const ids = new Set(ops.chosen()), L = layout(S.P).filter(l => ids.has(l.clip.id)); if (!L.length || ids.size < 2) return toast('Choose two or more things, at least one from the main track', 3500); if (L[L.length - 1].i - L[0].i !== L.length - 1) return toast('Choose clips that are next to each other'); if (!canExport()) return toast('This browser cannot do it. Use the latest Chrome or Edge');
  const P = S.P, t0 = L[0].start, cp = x => JSON.parse(JSON.stringify(x)), take = k => (P[k] || []).filter(x => ids.has(x.id)).map(x => ({ ...cp(x), start: Math.max(0, x.start - t0) })), sub = { id: uid(), name: 'Compound', ratio: P.ratio, ratioWH: P.ratioWH, bg: P.bg, bgMode: P.bgMode, clips: L.map(l => cp(l.clip)), overlays: take('overlays'), texts: take('texts'), audios: take('audios'), fxs: take('fxs'), beats: [], endBanner: false }; sub.clips[sub.clips.length - 1].trans = { type: 'none', dur: 0.5 };
  if (P.ratio === 'original') { sub.ratio = 'custom'; const { canvasSize } = await import('./store.js'); sub.ratioWH = canvasSize(P, 1080); } player.pause(); let stop = false; toast('Making the compound clip… 0%', 60000);
  try { const r = await exportVideo(sub, { short: 1080, fps: 30, bitrate: 20, endBanner: false, isCancelled: () => stop || S.P !== P && !S.P.clips.some(c => c.id === L[0].clip.id), onProgress: p => toast('Making the compound clip… ' + pct(p), 60000) }), m = await probeMedia(new File([r.blob], 'compound.mp4', { type: 'video/mp4' }), 'Compound clip'), last = L[L.length - 1].clip, c = { id: uid(), media: m.id, type: 'video', in: 0, out: m.dur, ...defaultClipFields(), sub, trans: cp(last.trans || { type: 'none', dur: 0.5 }) };
    change(Q => { const i = Q.clips.findIndex(x => ids.has(x.id)); Q.clips = Q.clips.filter(x => !ids.has(x.id)); Q.clips.splice(i, 0, c); for (const k of ['overlays', 'texts', 'audios', 'fxs']) Q[k] = (Q[k] || []).filter(x => !ids.has(x.id)); }, 'project'); ops.choose([c.id]); toast('Compound clip ready');
  } catch (e) { toast('Did not work: ' + String(e.message || e).slice(0, 80), 4000); }
}
export function openCompound() { const c = ops.chosen().map(findItem).find(x => x && x.sub); if (!c) return toast('Choose a compound clip first'); const st = ops.startOf(c), sub = JSON.parse(JSON.stringify(c.sub)), ids = []; change(P => { const i = P.clips.findIndex(x => x.id === c.id); sub.clips[sub.clips.length - 1].trans = c.trans; P.clips.splice(i, 1, ...sub.clips); ids.push(...sub.clips.map(x => x.id)); for (const k of ['overlays', 'texts', 'audios', 'fxs']) for (const x of sub[k] || []) { x.start += st; delete x.tr; P[k].push(x); ids.push(x.id); } }, 'project'); ops.choose(ids); }

// ---------- record the screen (the browser asks every time; a red line shows while it records) ----------
export async function recordScreen(done, cam) {
  let st; try { st = cam ? await navigator.mediaDevices.getUserMedia({ video: { width: 1920, height: 1080 }, audio: true }) : await navigator.mediaDevices.getDisplayMedia({ video: { frameRate: 30 }, audio: true }); } catch { return toast(cam ? 'Allow the camera to record' : 'Nothing was recorded'); }
  const type = ['video/mp4;codecs=avc1,mp4a.40.2', 'video/webm;codecs=vp9,opus', 'video/webm'].find(t => MediaRecorder.isTypeSupported(t)) || '', rec = new MediaRecorder(st, { ...(type ? { mimeType: type } : {}), videoBitsPerSecond: 12e6 }), parts = [], bar = el('div', 'd-rec', '<i></i><b>Recording</b><span>00:00</span><button>STOP</button>'), t0 = Date.now();
  if (cam) { const v = el('video'); v.muted = true; v.autoplay = true; v.srcObject = st; bar.prepend(v); } document.body.appendChild(bar); const tk = setInterval(() => { const s = (Date.now() - t0) / 1000 | 0; bar.querySelector('span').textContent = String(s / 60 | 0).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); }, 300), stop = () => rec.state !== 'inactive' && rec.stop();
  rec.ondataavailable = e => e.data.size && parts.push(e.data); st.getVideoTracks()[0].onended = stop; bar.querySelector('button').onclick = stop; rec.onstop = () => { clearInterval(tk); st.getTracks().forEach(t => t.stop()); bar.remove(); const x = /mp4/.test(rec.mimeType) ? 'mp4' : 'webm'; done(new File(parts, (cam ? 'Camera ' : 'Screen ') + new Date().toTimeString().slice(0, 5).replace(':', '-') + '.' + x, { type: 'video/' + x })); }; rec.start(1000);
}
