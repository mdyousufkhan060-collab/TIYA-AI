/* 🔒 Dec 13 2026 18:47 (owner): shop websites catch their own errors by themselves (same as src/lib/errorCatch.ts).
   A short note (which shop, page, error, where in the code) goes to Supabase RPC log_app_error — no customer words,
   numbers or e-mails (the database hides them), admin read only. At most 10 per visit, each error once. Own file. */
(function () {
  var URL_ = 'https://ukgwipazzjstjkdfaozg.supabase.co/rest/v1/rpc/log_app_error', KEY = 'sb_publishable_CRMgURG899vqIqUIsADWgw_p90ZliES';
  var NOISE = /ResizeObserver loop|Script error\.?$|chrome-extension:|moz-extension:|AbortError|Failed to fetch$|Load failed$/i;
  var sent = 0, seen = {};
  function slug() { try { return (window.__SHOP_DATA && window.__SHOP_DATA.slug) || new URLSearchParams(location.search).get('s') || location.hostname.split('.')[0]; } catch (e) { return ''; } }
  function send(msg, stack) {
    try {
      msg = String(msg || '').slice(0, 300);
      if (!msg || NOISE.test(msg) || sent >= 10 || seen[msg]) return;
      seen[msg] = 1; sent++;
      fetch(URL_, { method: 'POST', keepalive: true, headers: { 'Content-Type': 'application/json', apikey: KEY, Authorization: 'Bearer ' + KEY },
        body: JSON.stringify({ p_app: /admin/i.test(location.pathname) ? 'admin' : 'shop', p_page: location.pathname, p_msg: msg,
          p_stack: String(stack || '').split('\n').slice(0, 6).join('\n').slice(0, 800), p_slug: slug(), p_ua: navigator.userAgent.slice(0, 140) }) }).catch(function () {});
    } catch (e) { /* never disturbs the shop */ }
  }
  /* 🔒 Dec 13 2026 19:10: RAGE CLICK — the same button pressed 4 times within 1.2 s (it did not answer) */
  var lastEl = null, times = [];
  document.addEventListener('click', function (e) {
    var el = e.target && e.target.closest && e.target.closest('button,a,[role="button"],input[type="submit"],label');
    if (!el) return;
    var now = Date.now();
    if (el !== lastEl) { lastEl = el; times = []; }
    times = times.filter(function (t) { return now - t < 1200; }); times.push(now);
    if (times.length === 4) send('RAGE CLICK: ' + String(el.getAttribute('aria-label') || el.getAttribute('title') || el.innerText || el.tagName).replace(/\s+/g, ' ').trim().slice(0, 40));
  }, { capture: true, passive: true });
  window.addEventListener('error', function (e) { send(e.message || '', (e.error && e.error.stack) || ((e.filename || '') + ':' + (e.lineno || ''))); });
  window.addEventListener('unhandledrejection', function (e) { var r = e.reason; send(typeof r === 'string' ? r : (r && r.message) || '', r && r.stack); });
})();
