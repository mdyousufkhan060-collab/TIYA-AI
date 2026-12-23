// MY ROSE BD Editing — full-screen "Exporting…" page like CapCut: ‹ back (= cancel), title, the video's picture
// with a progress line on top and a big percentage in the middle.
const $ = id => document.getElementById(id);
export function showExportScreen(label, thumb, onCancel) {
  let el = $('xscreen');
  if (!el) { el = document.createElement('div'); el.id = 'xscreen'; document.body.appendChild(el); }
  el.innerHTML = `<button class="xe-back" aria-label="Cancel">‹</button>
    <h2>Exporting in ${label}…</h2><p class="xe-sub">MY ROSE BD Editing বন্ধ করবেন না, স্ক্রিন লক করবেন না।</p>
    <div class="xe-card"><i class="xe-bar"></i>${thumb ? `<img src="${thumb}" alt="">` : ''}<b class="xe-pct">0%</b></div>
    <p class="xe-step">শুরু হচ্ছে…</p>`;
  el.classList.add('on');
  el.querySelector('.xe-back').onclick = () => { if (confirmCancel()) onCancel(); };
  return {
    set(p, step) {
      const pct = Math.max(0, Math.min(100, p * 100));
      const bar = el.querySelector('.xe-bar'), t = el.querySelector('.xe-pct'), s = el.querySelector('.xe-step');
      if (bar) bar.style.width = pct + '%';
      if (t) t.textContent = (pct >= 100 ? '100' : pct.toFixed(1)) + '%';
      if (s) s.textContent = step === 'sound' ? 'সাউন্ড মেশানো হচ্ছে…' : step === 'video' ? 'ভিডিও বানানো হচ্ছে…' : 'শেষ হচ্ছে…';
    },
    close() { el.classList.remove('on'); el.innerHTML = ''; },
  };
}
// a small in-page question (no browser pop-up)
let asked = 0;
function confirmCancel() {
  const now = Date.now();
  if (now - asked < 2500) return true;
  asked = now;
  const s = document.querySelector('#xscreen .xe-step'); if (s) s.textContent = 'বন্ধ করতে আবার ‹ চাপুন';
  return false;
}
