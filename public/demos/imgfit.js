/* 🔒 Dec 17 2026 (owner MD YOUSUF KHAN: "ইমেজ যত বড় অটোমেটিকভাবে ছোট হয় … যেন দোকান স্লো না হয়"). Own file.
   Every shop picture that comes BY LINK (not uploaded) is fetched at the size the page needs, never full size:
   - our uploads (supabase.co store-media) are already small (shrunk on upload) → unchanged;
   - Unsplash / Pexels links → their own resize (w, quality, WebP/AVIF);
   - any other site → the free image resizer wsrv.nl (WebP, width w); if it fails the original loads by itself.
   window.__fit(url, w) is used by store-app.js (fullImg, bimg); api/_imgfit.js does the same on the server. */
(function () {
  var OWN = /(^|\.)(supabase\.co|myrosebd\.com|vercel\.app)$/i;
  function fit(u, w) {
    if (!u || !/^https?:\/\//i.test(u)) return u;
    w = Math.max(80, Math.min(1600, Math.round(w || 600)));
    var x;
    try { x = new URL(u); } catch (e) { return u; }
    var h = x.hostname;
    if (OWN.test(h) || h === location.hostname || /^data:|\.svg(\?|$)/i.test(u)) return u;
    if (/(^|\.)unsplash\.com$/i.test(h)) {
      var cur = +x.searchParams.get('w') || 0;
      x.searchParams.set('w', String(cur && cur < w ? cur : w));
      x.searchParams.set('q', '70'); x.searchParams.set('auto', 'format');
      if (!x.searchParams.get('fit')) x.searchParams.set('fit', 'crop');
      return x.toString();
    }
    if (/(^|\.)pexels\.com$/i.test(h)) {
      x.searchParams.set('auto', 'compress'); x.searchParams.set('cs', 'tinysrgb'); x.searchParams.set('w', String(w));
      return x.toString();
    }
    return 'https://wsrv.nl/?url=' + encodeURIComponent(u) + '&w=' + w + '&output=webp&q=75&we&n=-1';
  }
  // a resized copy that fails → the original picture instead (only for wsrv.nl links)
  window.addEventListener('error', function (e) {
    var t = e.target;
    if (!t || t.tagName !== 'IMG' || t.dataset.fitBack) return;
    var s = t.getAttribute('src') || '';
    if (s.indexOf('https://wsrv.nl/?url=') !== 0) return;
    var m = /[?&]url=([^&]+)/.exec(s);
    if (!m) return;
    t.dataset.fitBack = '1';
    t.src = decodeURIComponent(m[1]);
  }, true);
  window.__fit = fit;
})();
