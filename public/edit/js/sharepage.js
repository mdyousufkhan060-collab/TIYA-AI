// MY ROSE BD Editing — the page after an export, like CapCut (owner, Dec 25 2026): the file saves itself, "Saved to device",
// TikTok / Create template, the social apps with their own logos, Quick actions and our banner.
// A website cannot push a file straight into another app: on a phone the system's own share list opens with the video inside
// and the chosen app opens at its posting page; on a computer the app's upload page opens.
import { S, uid, saveNow, select, layout } from './store.js';
import { runTool, toast } from './tools.js';
import { openCover } from './coverpage.js';

const LOGO = k => `/brand/social/${k}.png`;
const APPS = [['instagram', 'Instagram', 'https://www.instagram.com/'], ['instagram', 'Stories', 'https://www.instagram.com/'], ['youtube', 'YouTube', 'https://www.youtube.com/upload'], ['whatsapp', 'WhatsApp', 'https://web.whatsapp.com/'], ['facebook', 'Facebook', 'https://www.facebook.com/reels/create'], ['messenger', 'Messenger', 'https://www.messenger.com/']];
const I = d => `<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
const IC = { hd: I('<rect x="3" y="5" width="18" height="14"/><path d="M7 9v6M11 9v6M7 12h4M14 9v6h1.5a3 3 0 0 0 0-6z"/>'), sp: I('<path d="M4 17a9 9 0 1 1 16 0M12 15l4-5"/>'), ra: I('<rect x="7" y="3" width="10" height="18"/><path d="M3 8v8M21 8v8"/>'), co: I('<rect x="4" y="4" width="16" height="16"/><path d="M4 16l5-5 4 4 3-3 4 4"/>'), ca: I('<rect x="3" y="6" width="18" height="12"/><path d="M7 14h6M15 14h2M7 11h3M12 11h5"/>'), im: I('<path d="M12 4v11M8 11l4 4 4-4M5 20h14"/>'), ot: I('<circle cx="6" cy="12" r="1.2"/><circle cx="12" cy="12" r="1.2"/><circle cx="18" cy="12" r="1.2"/>'), tp: I('<rect x="4" y="4" width="16" height="16"/><path d="M4 10h16M10 10v10"/>') };

// 🔒 Dec 25 2026 18:52 (owner: straight into the gallery, no second tap): every export has its own name. With the same name again the
// phone's browser stops and asks "download again?". A video in the phone's Download folder shows in its gallery by itself.
const stamp = () => { const d = new Date(), z = n => String(n).padStart(2, '0'); return `${z(d.getDate())}${z(d.getMonth() + 1)}-${z(d.getHours())}${z(d.getMinutes())}${z(d.getSeconds())}`; };
const IOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
function download(blob, name) { const u = URL.createObjectURL(blob), a = document.createElement('a'); a.href = u; a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 120000); }

// o: { blob, name, isPhoto, thumb, cover, onHome }
export function showSharePage(o) {
  o = { ...o, name: o.name.replace(/(\.\w+)$/, `-${stamp()}$1`) }; dispatchEvent(new Event('mrbd-saved'));
  let el = document.getElementById('xscreen'); if (!el) { el = document.createElement('div'); el.id = 'xscreen'; document.body.appendChild(el); }
  const url = URL.createObjectURL(o.blob), file = new File([o.blob], o.name, { type: o.blob.type }), can = !!(navigator.canShare && navigator.canShare({ files: [file] })), touch = matchMedia('(pointer:coarse)').matches;
  const video = !o.isPhoto;
  el.className = 'on done'; el.innerHTML = `<div class="sp-hd"><button class="xe-back" aria-label="Back">‹</button><button class="sp-sv"><svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="#16a34a" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12l6 6L20 6"/></svg>${touch ? (IOS && can ? 'Save to Photos' : 'Saved to Gallery') : 'Saved to Downloads'}</button><button class="sp-dn">Done</button></div><div class="sp-in">
    <div class="sp-pv">${video ? `<video playsinline preload="metadata"></video><button class="sp-pl" aria-label="Play">${'<svg viewBox="0 0 24 24" width="30" height="30" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>'}</button>` : '<img alt="">'}</div>
    <button class="sp-ag">Not in your ${touch ? 'gallery' : 'Downloads'}? Save again</button>
    <div class="sp-two"><button class="sp-tt"><img src="${LOGO('tiktok')}" alt="">Share to TikTok</button>${video ? `<button class="sp-tm">${IC.tp}Create template</button>` : ''}</div>
    <div class="sp-row">${APPS.map(([k, n], i) => `<button data-i="${i}"><img src="${LOGO(k)}" alt=""><span>${n}</span></button>`).join('')}<button data-i="x"><b>${IC.ot}</b><span>Other</span></button></div>
    ${video ? `<h4>Quick actions</h4><div class="sp-qa">${[['hd', 'Video quality'], ['sp', 'Adjust speed'], ['ra', 'Aspect ratio'], ['co', 'Edit cover'], ['ca', 'Auto captions'], ['im', 'Save cover']].map(([k, n]) => `<button data-q="${k}">${IC[k]}<span>${n}</span></button>`).join('')}</div>` : ''}
    <a class="sp-bn" href="https://www.myrosebd.com/start" target="_blank" rel="noopener noreferrer"><img src="/edit/img/logo-c-white.png" alt=""><span><b>Open your own online shop</b><small>15 days free · a website in your name</small></span><i>›</i></a></div>`;
  const q = s => el.querySelector(s), md = q('.sp-pv video') || q('.sp-pv img'); md.src = url; if (video && o.thumb) md.poster = o.thumb;
  if (video) { const pl = q('.sp-pl'), tg = () => { if (md.paused) md.play().catch(() => {}); else md.pause(); }; pl.onclick = tg; md.onclick = tg; md.onplay = () => { pl.style.display = 'none'; }; md.onpause = () => { pl.style.display = ''; }; }
  const close = () => { if (video) md.pause(); el.className = ''; el.innerHTML = ''; URL.revokeObjectURL(url); };
  q('.xe-back').onclick = close; q('.sp-dn').onclick = () => { close(); o.onHome(); };
  q('.sp-sv').onclick = async () => { if (IOS && can) { try { await navigator.share({ files: [file] }); } catch { /* closed */ } return; } toast(touch ? 'It is in your gallery, album Download' : 'It is in your Downloads folder', 3000); };
  q('.sp-ag').onclick = () => { download(o.blob, o.name.replace(/(\.\w+)$/, '-2$1')); toast('Saved again'); };
  const share = async (name, page) => {
    if (can && (touch || !page)) { if (name) toast(`Choose ${name} from the list`, 2600); try { await navigator.share({ files: [file] }); } catch (e) { if (e && e.name !== 'AbortError') toast('Could not open share. The video is in Downloads'); } return; }
    if (page) { window.open(page, '_blank', 'noopener,noreferrer'); toast('The file is in Downloads, upload it from there', 3600); } else toast('The file is saved in Downloads');
  };
  q('.sp-tt').onclick = () => share('TikTok', 'https://www.tiktok.com/upload');
  el.querySelectorAll('[data-i]').forEach(b => { b.onclick = () => { const a = APPS[+b.dataset.i]; if (a) share(a[1] === 'Stories' ? 'Instagram' : a[1], a[2]); else share('', ''); }; });
  if (q('.sp-tm')) q('.sp-tm').onclick = async e => {
    const bt = e.currentTarget; bt.disabled = true; const cur = S.P, T = JSON.parse(JSON.stringify(cur)); T.id = uid(); T.name = ('Template · ' + cur.name).slice(0, 60); T.updated = Date.now();
    S.P = T; const w = saveNow(); S.P = cur; await w; toast('Saved as a template in My projects', 3000);
  };
  const tool = id => { close(); const c = layout(S.P)[0]; if (c && id !== 'ratio' && id !== 'captions') select('clip', c.clip.id); else select(null); runTool(id, 'ok'); };
  const QA = { hd: () => tool('aiquality'), sp: () => tool('speed'), ra: () => tool('ratio'), ca: () => tool('captions'), co: () => { close(); openCover(); }, im: () => { if (!o.cover) return toast('Make a cover in Edit cover first'); o.cover.toBlob(b => { download(b, o.name.replace(/\.\w+$/, '') + '-cover.jpg'); toast('Cover saved ✓'); }, 'image/jpeg', 0.94); } };
  el.querySelectorAll('[data-q]').forEach(b => { b.onclick = () => QA[b.dataset.q](); });
  if (!(IOS && can)) { download(o.blob, o.name); if (touch) toast('Saved to your gallery (album Download)', 3200); } // at once, without a button; an iPhone only lets a tap save into Photos
}
