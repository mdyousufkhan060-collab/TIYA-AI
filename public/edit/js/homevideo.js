// MY ROSE BD Editing — the video at the top of the home page (Dec 24 2026 23:49, owner: his video in place of the picture banners).
// The file is part of the website (edit/video/home-1.mp4), so it takes no Supabase storage; the browser keeps it on the device.
// It plays only while it can be seen. Another tab, a tool, the editor, another app or scrolling away = pause; coming back = it goes on
// from the same moment. Browsers allow a video to start by itself only without sound, so the 🔇 button turns the sound on.
// To change the video: put home-2.mp4 + home-2.jpg beside it and change FILE.
const FILE = '/edit/video/home-1', LINK = 'https://www.myrosebd.com/start';
const I = d => `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
const OFF = I('<path d="M4 9v6h4l5 4V5L8 9z"/><path d="M17 9l5 6M22 9l-5 6"/>'), ON = I('<path d="M4 9v6h4l5 4V5L8 9z"/><path d="M17 8.5a5 5 0 0 1 0 7M19.5 6a8.5 8.5 0 0 1 0 12"/>');

export function homeVideo(box) {
  document.body.classList.add('has-hv');
  box.innerHTML = `<a class="hv" href="${LINK}" target="_blank" rel="noopener" aria-label="MY ROSE BD"><video playsinline muted loop preload="metadata" poster="${FILE}.jpg" disablepictureinpicture></video></a><button class="hv-s" type="button" aria-label="Sound">${OFF}</button>`;
  const v = box.querySelector('video'), s = box.querySelector('.hv-s'), all = document.getElementById('alltools');
  v.muted = true; v.src = FILE + '.mp4';
  const saver = !!(navigator.connection && navigator.connection.saveData);
  let seen = false, asked = !saver;
  const may = () => asked && seen && !document.hidden && !(all && all.classList.contains('on')) && !document.getElementById('pr') && !document.querySelector('#modal.on');
  const go = () => { if (may()) { if (v.paused) { const p = v.play(); if (p) p.catch(() => { if (!v.muted) { v.muted = true; s.innerHTML = OFF; v.play().catch(() => {}); } }); } } else if (!v.paused) v.pause(); };
  new IntersectionObserver(e => { seen = e[e.length - 1].intersectionRatio >= 0.35; go(); }, { threshold: [0, 0.35, 0.7] }).observe(box);
  document.addEventListener('visibilitychange', go); addEventListener('pageshow', go); addEventListener('pagehide', () => v.pause());
  const mo = new MutationObserver(go); mo.observe(document.body, { childList: true }); for (const n of [all, document.getElementById('modal')]) if (n) mo.observe(n, { attributes: true, attributeFilter: ['class'] });
  s.onclick = () => { asked = true; v.muted = !v.muted; s.innerHTML = v.muted ? OFF : ON; go(); };
}
