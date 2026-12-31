/* 🔒 Dec 31 2026 22:12 (owner MD YOUSUF KHAN, his drawing: "গোল একটা মার্ক দেখাবে, ডায়নামিকভাবে ভাসবে"; before, at 16:11, a dark page with a big hand and a big card of words: he found it
   unclear). Own file, no login, no data. ONE beating ring round the button to press, one floating arrow, three or four words. Nothing goes dark, nothing covers the page, nothing catches a press.
   Used by ownerdoor.js (shop), shop-admin.html (install page) and src/lib/bigHand.ts (admin).
   __bigHand({ key, title, target(), below? }) → true when shown. Gone for good once the button was pressed, or after 8 visits. */
(function () {
  if (window.__bigHand) return;
  var now = null, get = function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set = function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} };
  var css = document.createElement('style');
  css.textContent = '.bh{position:fixed;pointer-events:none;box-sizing:border-box;z-index:99990}.bh-r{border:4px solid #e11d62;border-radius:999px!important;box-shadow:0 0 0 2px #fff,inset 0 0 0 2px #fff}' +
    '.bh-r:before,.bh-r:after{content:"";position:absolute;inset:-4px;border:4px solid #e11d62;border-radius:999px!important;animation:bhr 1.6s ease-out infinite}.bh-r:after{animation-delay:.8s}@keyframes bhr{0%{transform:scale(1);opacity:.9}100%{transform:scale(1.4);opacity:0}}.bh-r.w:before,.bh-r.w:after{animation-name:bhw}@keyframes bhw{0%{transform:scale(1);opacity:.9}100%{transform:scale(1.07,1.4);opacity:0}}' +
    '.bh-a{z-index:99992;width:52px;height:52px;filter:drop-shadow(0 3px 5px rgba(0,0,0,.35))}.bh-a svg{display:block;width:100%;height:100%;animation:bhd 1s ease-in-out infinite}.bh-a.up svg{animation-name:bhu}@keyframes bhd{50%{transform:translateY(-14px)}}@keyframes bhu{0%,100%{transform:rotate(180deg)}50%{transform:translateY(14px) rotate(180deg)}}' +
    '.bh-t{z-index:99991;background:#14141a;color:#fff;border:1.5px solid #fff;border-radius:999px!important;padding:7px 17px;font:700 17.5px/1.45 "Noto Sans Bengali","Hind Siliguri",system-ui,sans-serif;white-space:nowrap}@media(prefers-reduced-motion:reduce){.bh-r:before,.bh-r:after,.bh-a svg{animation:none}.bh-a.up svg{transform:rotate(180deg)}}';
  document.head.appendChild(css);
  function close() { if (!now) return; cancelAnimationFrame(now.raf); now.els.forEach(function (x) { x.remove(); }); now.t.removeEventListener('click', now.hit, true); now = null; }
  window.__bigHandOff = close;
  window.__bigHand = function (o) {
    var n = +get(o.key + '_n') || 0;
    if (now || get(o.key) || n >= 8) return false;
    var t = o.target(); if (!t || !t.getBoundingClientRect().width) return false;
    set(o.key + '_n', String(n + 1));
    var b = t.getBoundingClientRect(); if (b.top < 70 || b.bottom > innerHeight - 4) t.scrollIntoView({ block: 'center' });
    var ring = document.createElement('div'), arr = document.createElement('div'), tip = document.createElement('div'), els = [ring, arr, tip];
    ring.className = 'bh bh-r'; arr.className = 'bh bh-a'; tip.className = 'bh bh-t'; tip.setAttribute('role', 'status'); tip.textContent = o.title;
    arr.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 22 3 11.500h5V2h8v9.500h5z" fill="#e11d62" stroke="#fff" stroke-width="1.500" stroke-linejoin="round"/></svg>';
    var hit = function () { set(o.key, '1'); setTimeout(close, 0); };
    t.addEventListener('click', hit, true); t.addEventListener('focus', hit, { once: true, capture: true });
    els.forEach(function (x) { document.body.appendChild(x); });
    now = { els: els, t: t, hit: hit, raf: 0 };
    var last = '';
    (function place() { // follows the button; gone with it
      if (!now) return; now.raf = requestAnimationFrame(place);
      if (!t.isConnected) return close();
      var r = t.getBoundingClientRect(), k = [r.left, r.top, r.width, r.height, innerWidth, innerHeight].map(Math.round).join(); if (k === last) return; last = k;
      var W = innerWidth, wide = r.width > r.height * 1.6, d = Math.max(r.width, r.height, 58) + 14, w = wide ? r.width + 14 : d, h = wide ? r.height + 14 : d, cx = r.left + r.width / 2, cy = r.top + r.height / 2;
      ring.className = 'bh bh-r' + (wide ? ' w' : ''); ring.style.cssText = 'left:' + (cx - w / 2) + 'px;top:' + (cy - h / 2) + 'px;width:' + w + 'px;height:' + h + 'px';
      var above = cy - h / 2 > 132 && !(o.below && cy + h / 2 < innerHeight - 130), T = tip.offsetWidth;
      arr.className = 'bh bh-a' + (above ? '' : ' up');
      arr.style.left = Math.max(2, Math.min(W - 54, cx - 26)) + 'px'; arr.style.top = (above ? cy - h / 2 - 56 : cy + h / 2 + 4) + 'px';
      tip.style.left = Math.max(8, Math.min(W - T - 8, cx - T / 2)) + 'px'; tip.style.top = (above ? cy - h / 2 - 116 : cy + h / 2 + 74) + 'px';
    })();
    return true;
  };
})();
