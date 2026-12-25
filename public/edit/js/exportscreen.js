// MY ROSE BD Editing — full-screen "Exporting…" page like CapCut: ‹ back (= cancel), title, the video's picture with a big
// percentage; the red line runs around the picture's own frame, from the top left corner all the way back to it (Dec 25 2026).
const $ = id => document.getElementById(id);
export function showExportScreen(label, thumb, ratio, onCancel) {
  let el = $('xscreen');
  if (!el) { el = document.createElement('div'); el.id = 'xscreen'; document.body.appendChild(el); }
  // the frame keeps the video's shape inside a box that fits the screen
  const maxW = Math.min(innerWidth * 0.72, 340), maxH = Math.min(innerHeight * 0.5, 460), w = Math.round(Math.min(maxW, maxH * ratio)), h = Math.round(w / ratio);
  el.className = ''; el.innerHTML = `<button class="xe-back" aria-label="Cancel">‹</button>
    <h2>Exporting in ${label}…</h2><p class="xe-sub">Keep MY ROSE BD Editing open and the screen on.</p>
    <div class="xe-card" style="width:${w + 16}px;height:${h + 16}px"><svg width="${w + 16}" height="${h + 16}" aria-hidden="true"><rect class="tr" x="3" y="3" width="${w + 10}" height="${h + 10}"/><path class="ln" pathLength="100" d="M3 3H${w + 13}V${h + 13}H3Z"/></svg>${thumb ? `<img src="${thumb}" alt="">` : ''}<b class="xe-pct">0%</b></div>
    <p class="xe-step">Starting…</p>`;
  el.classList.add('on'); const ln = el.querySelector('.ln');
  el.querySelector('.xe-back').onclick = () => { if (confirmCancel()) onCancel(); };
  return {
    set(p, step) {
      const pct = Math.max(0, Math.min(100, p * 100)), t = el.querySelector('.xe-pct'), s = el.querySelector('.xe-step');
      ln.style.strokeDashoffset = 100 - pct;
      if (t) t.textContent = (pct >= 100 ? '100' : pct.toFixed(1)) + '%';
      if (s) s.textContent = step === 'sound' ? 'Mixing sound…' : step === 'video' ? 'Making the video…' : 'Finishing…';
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
  const s = document.querySelector('#xscreen .xe-step'); if (s) s.textContent = 'Tap ‹ again to stop';
  return false;
}
