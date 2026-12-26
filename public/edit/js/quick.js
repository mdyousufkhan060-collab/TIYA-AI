// 🔒 Dec 26 2026 16:50 (owner: check the big editors' whole tool list, say what is missing and make it). Own file.
// QUICK TOOLS: one file in, one button, the finished file out. No timeline, nothing is uploaded: everything is made on the user's own device.
// The page only (choose files, choices, progress, result). What each tool does: quickvideo.js, quicksound.js, quickimage.js, shorts.js.
import { TOOL_ICONS } from './icons.js';
const ico = n => TOOL_ICONS[n] || '';
export const QUICK = [
  ['Quick video tools', [['q_comp', 'Compress video', 'aiquality'], ['q_conv', 'Convert to MP4', 'replace'], ['q_join', 'Join videos', 'layerup'], ['q_size', 'Resize video', 'ratio'], ['q_mute', 'Remove sound', 'volume'], ['q_turn', 'Rotate and flip', 'transform'], ['q_gif', 'Video to GIF', 'stickers'], ['q_gifmp4', 'GIF to MP4', 'media'], ['q_shorts', 'Long video to shorts', 'autocut']]],
  ['Quick sound tools', [['q_mp3', 'Video to MP3', 'extract'], ['q_snd', 'Convert sound', 'audio'], ['q_pitch', 'Speed and pitch', 'speed'], ['q_sndvid', 'Sound to video', 'sounds']]],
  ['Quick photo tools', [['q_pcomp', 'Compress photos', 'aiquality'], ['q_pconv', 'Convert photos', 'replace'], ['q_psize', 'Resize photos', 'crop'], ['q_pdf', 'Photos to PDF', 'duplicate'], ['q_grid', 'Photo grid', 'canvas'], ['q_pjoin', 'Join photos', 'tooverlay'], ['q_meme', 'Meme maker', 'addtext'], ['q_pal', 'Color palette', 'adjust']]],
];
export const isQuick = k => /^q_/.test(k);
export const quickIcon = k => { for (const [, l] of QUICK) for (const x of l) if (x[0] === k) return TOOL_ICONS[x[2]] || ''; return ''; };
const nameOf = k => { for (const [, l] of QUICK) for (const x of l) if (x[0] === k) return x[1]; return ''; };
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const mb = n => (n >= 1048576 ? (n / 1048576).toFixed(n > 1e8 ? 0 : 1) + ' MB' : Math.max(1, Math.round(n / 1024)) + ' KB');
export const clock = s => { s = Math.max(0, Math.round(s)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
export const baseName = f => String(f.name || 'file').replace(/\.\w+$/, '').replace(/[^\p{L}\p{M}\p{N} _-]+/gu, '').trim().slice(0, 40) || 'file';
export const fail = t => Object.assign(new Error(t), { say: t });
const IOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const LOAD = { q_comp: 'video', q_conv: 'video', q_join: 'video', q_size: 'video', q_mute: 'video', q_turn: 'video', q_gif: 'video', q_gifmp4: 'video', q_shorts: 'shorts', q_mp3: 'sound', q_snd: 'sound', q_pitch: 'sound', q_sndvid: 'sound' };
const mods = { video: () => import('./quickvideo.js'), sound: () => import('./quicksound.js'), image: () => import('./quickimage.js'), shorts: () => import('./shorts.js') };

let el = null, st = null;
export const quickOpen = () => !!(el && el.classList.contains('on'));
export function closeQuick() {
  if (!quickOpen()) return; if (st) { st.stop = true; for (const u of st.urls) URL.revokeObjectURL(u); }
  st = null; el.classList.remove('on'); el.innerHTML = '';
}
function save(r) {
  const n = r.name.replace(/(\.\w+)$/, `-${new Date().toTimeString().slice(0, 8).replace(/:/g, '')}$1`), u = URL.createObjectURL(r.blob), a = document.createElement('a');
  a.href = u; a.download = n; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 120000);
}
async function give(r, toast) { // an iPhone only lets its own share list save into Photos
  if (IOS && navigator.canShare) { const f = new File([r.blob], r.name, { type: r.blob.type }); if (navigator.canShare({ files: [f] })) { try { await navigator.share({ files: [f] }); } catch { /* closed */ } return; } }
  save(r); toast('Saved in Downloads');
}

/** o: { toast, openInEditor(file) } */
export async function openQuick(k, o) {
  const T = (await mods[LOAD[k] || 'image']()).TOOLS[k];
  if (!el) { el = document.createElement('div'); el.id = 'qpage'; document.body.appendChild(el); }
  const me = st = { stop: false, busy: false, files: [], v: {}, urls: [], done: [], parts: null };
  for (const f of T.fields || []) me.v[f.k] = f.def;
  const url = b => { const u = URL.createObjectURL(b); me.urls.push(u); return u; };
  el.className = 'on'; el.innerHTML = `<div class="qk-hd"><button class="ib" data-x aria-label="Back">‹</button><b>${nameOf(k)}</b></div><div class="qk-in"><p class="qk-sub">${T.sub}</p>
    <input type="file" accept="${T.accept}" ${T.multi ? 'multiple' : ''} hidden><button class="qk-pick">${ico('media', 30)}<b>${T.pick || (T.multi ? 'Choose files' : 'Choose a file')}</b><small>Stays on your device</small></button>
    <div class="qk-f"></div><div class="qk-o"></div><p class="qk-i"></p><button class="btn-red qk-go">${T.go}</button><div class="qk-p"><i></i><span></span><button>Cancel</button></div><div class="qk-r"></div></div>`;
  el.scrollTop = 0; const q = s => el.querySelector(s), inp = q('input[type=file]'); q('[data-x]').onclick = () => history.back();
  q('.qk-pick').onclick = () => { if (!me.busy) { inp.value = ''; inp.click(); } };
  inp.onchange = () => { const f = [...inp.files]; if (!f.length) return; me.files = T.multi ? [...me.files, ...f].slice(0, T.max || 50) : [f[0]]; me.parts = null; me.done = []; q('.qk-r').innerHTML = ''; draw(); };
  const info = async () => { const p = q('.qk-i'); if (!T.info || !me.files.length) { p.textContent = ''; return; } try { const t = await T.info(me.files, me.v); if (st === me) p.textContent = t || ''; } catch { p.textContent = ''; } };
  const fields = () => {
    const b = q('.qk-o'); b.innerHTML = ''; if (!me.files.length) return;
    for (const f of T.fields || []) {
      if (f.when && !f.when(me.v, me.files)) continue; const d = document.createElement('div'); d.className = 'qk-c'; const lb = document.createElement('label'); lb.textContent = f.label; d.appendChild(lb);
      if (f.opts) { const c = document.createElement('div'); c.className = 'chips'; for (const [v, n] of f.opts) { const bt = document.createElement('button'); bt.textContent = n; bt.className = me.v[f.k] === v ? 'a' : ''; bt.onclick = () => { me.v[f.k] = v; if (T.find) { me.parts = null; parts(); } fields(); info(); }; c.appendChild(bt); } d.appendChild(c); }
      else if (f.range) { const r = document.createElement('input'), s = document.createElement('em'); r.type = 'range'; [r.min, r.max, r.step] = f.range; r.value = me.v[f.k]; r.setAttribute('aria-label', f.label); const say = () => { s.textContent = f.fmt(+r.value); }; say(); r.oninput = () => { me.v[f.k] = +r.value; say(); info(); }; lb.appendChild(s); d.appendChild(r); }
      else { const t = document.createElement('input'); t.type = f.num ? 'number' : 'text'; t.value = me.v[f.k]; t.maxLength = 120; if (f.num) t.min = 0; t.placeholder = f.ph || ''; t.setAttribute('aria-label', f.label); t.oninput = () => { me.v[f.k] = f.num ? Math.max(0, +t.value || 0) : t.value; info(); }; d.appendChild(t); }
      b.appendChild(d);
    }
  };
  const draw = () => {
    q('.qk-pick').classList.toggle('sm', me.files.length > 0); q('.qk-pick b').textContent = me.files.length ? (T.multi ? 'Add more' : 'Choose another') : (T.pick || (T.multi ? 'Choose files' : 'Choose a file'));
    const b = q('.qk-f'); b.innerHTML = ''; me.files.forEach((f, i) => {
      const r = document.createElement('div'); r.className = 'qk-row'; r.innerHTML = `<span class="im"></span><div><b>${esc(f.name)}</b><small>${mb(f.size)}</small></div>${T.multi && T.order !== false && i ? '<button data-u aria-label="Move up">↑</button>' : ''}<button data-d aria-label="Remove">✕</button>`;
      if (/^image/.test(f.type)) r.querySelector('.im').style.backgroundImage = `url("${url(f)}")`; else r.querySelector('.im').innerHTML = ico(/^audio/.test(f.type) ? 'audio' : 'media', 20);
      r.querySelector('[data-d]').onclick = () => { if (me.busy) return; me.files.splice(i, 1); me.parts = null; draw(); }; const u = r.querySelector('[data-u]'); if (u) u.onclick = () => { if (me.busy) return; me.files.splice(i - 1, 0, me.files.splice(i, 1)[0]); draw(); }; b.appendChild(r);
    });
    q('.qk-go').style.display = me.files.length ? '' : 'none'; fields(); info(); parts();
  };
  const parts = () => { // long video → shorts: the found pieces, each can be watched and left out
    if (!T.find) return; const b = q('.qk-r'); q('.qk-go').textContent = me.parts ? `MAKE ${me.parts.filter(p => p.on).length} SHORTS` : T.go; if (!me.parts) { if (!me.done.length) b.innerHTML = ''; return; } b.innerHTML = '';
    me.parts.forEach((p, i) => { const r = document.createElement('div'); r.className = 'qk-part'; r.innerHTML = `<video playsinline preload="metadata" src="${url(me.files[0])}#t=${p.a.toFixed(1)}"></video><div><b>Part ${i + 1}</b><small>${clock(p.a)} – ${clock(p.b)}</small><button data-w>▶ Watch</button></div><button class="ck ${p.on ? 'on' : ''}" role="checkbox" aria-checked="${p.on}" aria-label="Use this part">${p.on ? '✓' : ''}</button>`;
      const v = r.querySelector('video'); v.ontimeupdate = () => { if (v.currentTime >= p.b) v.pause(); }; r.querySelector('[data-w]').onclick = () => { if (!v.paused) return v.pause(); b.querySelectorAll('video').forEach(x => x.pause()); v.currentTime = p.a; v.play().catch(() => {}); }; r.querySelector('.ck').onclick = () => { if (me.busy) return; p.on = !p.on; parts(); }; b.appendChild(r); });
  };
  const result = r => {
    const b = q('.qk-r'), d = document.createElement('div'); d.className = 'qk-done';
    if (r.colors) { d.innerHTML = `<div class="qk-sw">${r.colors.map(c => `<button data-c="${c}" style="background:${c}"><span>${c}</span></button>`).join('')}</div><small>Tap a color to copy its code</small>`; d.querySelectorAll('[data-c]').forEach(x => { x.onclick = async () => { try { await navigator.clipboard.writeText(x.dataset.c); o.toast(x.dataset.c + ' copied'); } catch { o.toast(x.dataset.c); } }; }); b.appendChild(d); return; }
    const t = r.blob.type, u = url(r.blob); d.innerHTML = `${/^video/.test(t) ? `<video controls playsinline preload="metadata" src="${u}"></video>` : /^audio/.test(t) ? `<audio controls src="${u}"></audio>` : /^image/.test(t) ? `<img alt="" src="${u}">` : ''}<div class="qk-dn"><div><b>${esc(r.name)}</b><small>${r.from ? `${mb(r.from)} → ` : ''}${mb(r.blob.size)}${r.from && r.blob.size < r.from ? ` · ${Math.round(100 - r.blob.size / r.from * 100)}% smaller` : ''}${r.note ? ' · ' + esc(r.note) : ''}</small></div></div><div class="qk-b"><button class="btn-red" data-s>${IOS ? "SAVE" : "SAVE AGAIN"}</button>${/^(video|image)/.test(t) && t !== 'image/gif' ? '<button data-e>OPEN IN EDITOR</button>' : ''}</div>`;
    d.querySelector('[data-s]').onclick = () => give(r, o.toast); const e = d.querySelector('[data-e]'); if (e) e.onclick = () => o.openInEditor(new File([r.blob], r.name, { type: t })); b.appendChild(d);
  };
  q('.qk-go').onclick = async () => {
    if (me.busy || !me.files.length) return; const bar = q('.qk-p'); me.busy = true; me.stop = false; el.querySelectorAll('video,audio').forEach(v => v.pause()); el.classList.add('busy'); let lock = null; try { lock = await navigator.wakeLock.request('screen'); } catch { /* not there */ }
    const ctx = { on: (p, t) => { if (st !== me) return; q('.qk-p i').style.width = Math.round(Math.min(1, p) * 100) + '%'; q('.qk-p span').textContent = `${t || 'Working'} ${Math.round(Math.min(1, p) * 100)}%`; }, off: () => me.stop || st !== me };
    ctx.on(0); bar.querySelector('button').onclick = () => { me.stop = true; };
    try {
      if (T.find && !me.parts) { const l = await T.find(me.files[0], me.v, ctx); if (st !== me) return; if (!l.length) throw fail('No good part found in this video'); me.parts = l.map(p => ({ ...p, on: true })); parts(); }
      else {
        const chosen = me.parts && me.parts.filter(p => p.on); if (chosen && !chosen.length) throw fail('Choose at least one part'); const out = await T.run(me.files, me.v, ctx, chosen); if (st !== me || !out) return;
        me.done = out; me.parts = null; q('.qk-r').innerHTML = ''; out.forEach(result); if (T.find) q('.qk-go').textContent = T.go;
        const files = out.filter(r => r.blob); if (files.length && !IOS) { for (const r of files) { save(r); await new Promise(z => setTimeout(z, 350)); } o.toast(files.length > 1 ? `${files.length} files saved in Downloads` : 'Saved in Downloads'); }
        const f = q('.qk-r').firstElementChild; if (f) f.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      }
    } catch (e) { if (st === me) o.toast(e.message === 'cancel' ? 'Stopped' : e.say || (e.message === 'codec' ? 'This browser cannot make a video. Use the newest Chrome.' : 'This file could not be read here. Try another one.'), 4200); if (!e.say && e.message !== 'cancel') console.warn('quick', e); }
    finally { me.busy = false; try { lock && lock.release(); } catch { /* gone */ } if (st === me) el.classList.remove('busy'); }
  };
  draw();
}
