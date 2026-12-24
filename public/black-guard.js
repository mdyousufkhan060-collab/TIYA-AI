/*
 * 🔒 Dec 21 2026 (owner MD YOUSUF KHAN: "অ্যাপের ভিতরে ঢুকতে চাই তখন … একবারে কালো হয়ে থাকে"):
 * ROSE loads in pieces. After a new version goes live, an open or half-loaded ROSE can ask for an old piece that is
 * no longer there (logged: "Failed to fetch dynamically imported module"), or a piece never arrives on a weak
 * network — the screen then stays black. This guard loads ROSE again by itself (at most twice a minute, so never a loop):
 *  1. a piece failed to load → reload at once;
 *  2. 20 s after opening the page is still empty (nothing to see) → reload.
 * Plain script, no ROSE code needed (it works even when ROSE's main file itself failed). Own file; index.html loads it.
 * 🔒 Dec 24 2026: (a) it never reloads while ROSE is talking (that cut a talk in the middle, 21:19) — it waits and reloads right after;
 *    (b) a missing piece is now a normal error for the part that asked for it, not an empty answer ("isOrderAsk of undefined").
 */
(function () {
  var waiting = 0;
  var KEY = 'rose_black_guard';
  function again() {
    if (window.__roseVoiceOn) { if (!waiting) waiting = setInterval(function () { if (!window.__roseVoiceOn) { clearInterval(waiting); waiting = 0; again(); } }, 1500); return; }
    try {
      var now = Date.now();
      var past = JSON.parse(sessionStorage.getItem(KEY) || '[]').filter(function (t) { return now - t < 60000; });
      if (past.length >= 2) return; // already tried twice this minute: stop, no loop
      past.push(now);
      sessionStorage.setItem(KEY, JSON.stringify(past));
    } catch (e) { /* storage off: still try once */ }
    location.reload();
  }
  function isPieceError(x) {
    var m = String((x && (x.message || x.reason && x.reason.message || x.reason)) || x || '');
    return /dynamically imported module|Importing a module script failed|error loading dynamically imported|Failed to load module script|ChunkLoadError/i.test(m);
  }
  window.addEventListener('vite:preloadError', function () { again(); });
  window.addEventListener('unhandledrejection', function (e) { if (isPieceError(e.reason)) again(); });
  window.addEventListener('error', function (e) {
    var t = e && e.target;
    if (t && t.tagName === 'SCRIPT' && /\/assets\//.test(t.src || '')) { again(); return; } // main file missing
    if (isPieceError(e && e.error ? e.error : e)) again();
  }, true);
  setTimeout(function () {
    try {
      if (document.hidden) return; // only when he is looking at it
      var r = document.getElementById('root');
      var seen = r && (String(r.innerText || '').trim().length > 0 || r.querySelector('img,video,canvas,svg,input,button,iframe'));
      if (!seen) again();
    } catch (e) { /* ignore */ }
  }, 20000);
})();
