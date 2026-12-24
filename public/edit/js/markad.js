// MY ROSE BD Editing — the ✕ on the small "Made with MY ROSE BD Editing" mark (Dec 24 2026, owner).
// ✕ → the ad set in the main admin (Site settings › Editor ad: video link, seconds, button text, website link) → Skip →
// the mark is gone. No ad set (or OFF, or no internet) = ✕ removes the mark at once.
// Reads only the public site_settings row 'editor_ad'; only admins can write it (RLS).
import { S, on, change, totalDur } from './store.js';
import * as player from './player.js';

const URL_ = 'https://ukgwipazzjstjkdfaozg.supabase.co/rest/v1/site_settings?key=eq.editor_ad&select=value';
const KEY = 'sb_publishable_CRMgURG899vqIqUIsADWgw_p90ZliES';
let ad = null, btn, cv;
const https = u => { try { const x = new URL(String(u || '').trim()); return x.protocol === 'https:' ? x : null; } catch (e) { return null; } };

async function loadAd() {
  try {
    const r = await fetch(URL_, { headers: { apikey: KEY } }); const v = r.ok ? ((await r.json())[0] || {}).value : null;
    ad = v && v.on && https(v.video) ? v : null;
  } catch (e) { ad = null; }
}
function youtube(u) {
  const h = u.hostname.replace(/^(www|m)\./, ''); let id = '';
  if (h === 'youtu.be') id = u.pathname.slice(1); else if (h === 'youtube.com') id = u.searchParams.get('v') || (u.pathname.match(/^\/(shorts|embed|live)\/([^/?]+)/) || [])[2] || '';
  return /^[\w-]{6,20}$/.test(id) ? id : '';
}
export function initMarkAd() {
  cv = document.getElementById('cv'); btn = document.createElement('button'); btn.id = 'markX'; btn.setAttribute('aria-label', 'Remove mark'); btn.innerHTML = '<span>✕</span>';
  cv.parentElement.appendChild(btn); btn.onclick = tap; loadAd();
  on(place); new ResizeObserver(() => place('fit')).observe(cv); window.addEventListener('resize', () => place('fit'));
}
let shown = null;
function place(what) {
  const P = S.P, show = !!P && P.mark && P.clips.length + P.texts.length > 0 && S.t < totalDur(P);
  if (show !== shown) { shown = show; btn.classList.toggle('on', show); } else if (what === 'time') return;
  if (!show) return;
  // right above the end of the mark (drawMark in render.js: bottom right corner)
  const h = cv.offsetHeight, px = Math.max(10 * h / cv.height, h * 0.016);
  btn.style.left = cv.offsetLeft + cv.offsetWidth - px * 1.2 - 32 + 'px'; btn.style.top = cv.offsetTop + h - px * 2.4 - 34 + 'px';
}
function removeMark() { if (S.P && S.P.mark) change(P => { P.mark = false; }); }
function tap() { player.pause(); if (!ad) return removeMark(); show(); }

function show() {
  const u = https(ad.video), yt = youtube(u), link = https(ad.link), secs = Math.max(0, Math.min(120, Math.round(+ad.skip || 0)));
  const w = document.createElement('div'); w.id = 'markAd';
  w.innerHTML = '<div class="ma-top"><span class="ma-l">Ad</span><button class="ma-skip" disabled></button></div><div class="ma-v"></div><div class="ma-bot"></div>';
  const box = w.querySelector('.ma-v'), sk = w.querySelector('.ma-skip'); let left = secs, tm = 0, over = false;
  const end = done => { if (over) return; over = true; clearInterval(tm); window.removeEventListener('popstate', back); w.remove(); if (done) removeMark(); };
  const close = () => { end(true); if (history.state && history.state.ma) history.back(); };
  const back = () => end(false); // the phone's back button: the ad closes, the mark stays
  const tick = () => { sk.disabled = left > 0; sk.textContent = left > 0 ? 'Skip in ' + left : 'Skip ✕'; };
  sk.onclick = close;
  if (yt) { const f = document.createElement('iframe'); f.src = `https://www.youtube-nocookie.com/embed/${yt}?autoplay=1&playsinline=1&rel=0`; f.allow = 'autoplay; encrypted-media; picture-in-picture'; f.referrerPolicy = 'strict-origin-when-cross-origin'; box.appendChild(f); }
  else { const v = document.createElement('video'); v.src = u.href; v.autoplay = true; v.playsInline = true; v.controls = false; v.onerror = close; v.onended = () => { left = 0; tick(); }; v.onclick = () => { v.paused ? v.play() : v.pause(); }; box.appendChild(v); const p = v.play(); if (p && p.catch) p.catch(() => { if (over) return; v.muted = true; v.play().catch(() => {}); }); }
  if (link) { const a = document.createElement('a'); a.href = link.href; a.target = '_blank'; a.rel = 'noopener noreferrer'; a.textContent = String(ad.btn || 'Learn more').slice(0, 30); w.querySelector('.ma-bot').appendChild(a); }
  document.body.appendChild(w); tick(); history.pushState({ ...(history.state || {}), ma: true }, ''); window.addEventListener('popstate', back);
  tm = setInterval(() => { if (document.hidden) return; if (left > 0) { left--; tick(); } }, 1000);
}
