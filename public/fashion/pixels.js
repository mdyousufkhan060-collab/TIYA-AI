/* 🔒 Dec 30 2026 09:16 (owner: every shop's visits, products, carts and orders reach Google, Facebook and TikTok by themselves). SILKZO: listens to the shop's own visit
   notes (MRF.seen) and tells the same to the pixels the owner put in at TRACKING & PIXELS. No ids there = nothing is loaded. Same rules as store-app.js: visitors
   outside Bangladesh are not tracked here without a yes; the order carries the id "order_<no>" so the server's copy (store-track) is not counted twice. */
(function () {
  var D = window.MRF, old = D.seen, on = {}, wait = [], ready = false, dead = false;
  var EV = { product: 'ViewContent', cart: 'AddToCart', checkout: 'InitiateCheckout', order: 'Purchase' }, GA = { ViewContent: 'view_item', AddToCart: 'add_to_cart', InitiateCheckout: 'begin_checkout', Purchase: 'purchase' };
  D.seen = function (ev, d) { old(ev, d); if (dead || !(EV[ev] || ev === 'view')) return; if (ready) tell(ev, d || {}); else if (wait.length < 20) wait.push([ev, d || {}]); };
  function add(src) { var e = document.createElement('script'); e.async = true; e.src = src; document.head.appendChild(e); }
  function ck(n) { var m = document.cookie.match(new RegExp('(?:^|; )' + n + '=([^;]*)')); return m ? decodeURIComponent(m[1]) : ''; }
  var first = true;
  function tell(ev, d) {
    var n = EV[ev], items = d.items || (d.id ? [{ id: d.id, name: d.name, price: d.amount, q: 1 }] : []), v = Number(d.amount) || 0, eid = n === 'Purchase' && d.no ? 'order_' + d.no : '';
    try {
      if (ev === 'view') { if (first) { first = false; return; } if (on.fb) window.fbq('track', 'PageView'); if (on.tt) window.ttq.page(); return; } // the first page was told when the pixel came in
      var c = items.map(function (x) { return { id: String(x.id), quantity: x.q || 1, price: Number(x.price) || 0 }; });
      if (on.fb) window.fbq('track', n, { currency: 'BDT', value: v, content_type: 'product', content_ids: c.map(function (x) { return x.id; }), contents: c }, eid ? { eventID: eid } : undefined);
      if (on.ga) window.gtag('event', GA[n], { currency: 'BDT', value: v, transaction_id: d.no || undefined, items: items.map(function (x) { return { item_id: String(x.id), item_name: x.name, price: Number(x.price) || 0, quantity: x.q || 1 }; }) });
      if (on.tt) window.ttq.track(n === 'Purchase' ? 'CompletePayment' : n, { currency: 'BDT', value: v, contents: c.map(function (x) { return { content_id: x.id, quantity: x.quantity, price: x.price }; }) }, eid ? { event_id: eid } : undefined);
    } catch (e) { /* a pixel never stops the shop */ }
    if (eid) {
      var q = new URLSearchParams(location.search), tc = q.get('ttclid') || ''; try { tc = tc || localStorage.getItem('rose_ttclid') || ''; } catch (e) { /* off */ }
      fetch(D.URL + '/functions/v1/store-track?forceFunctionRegion=ap-southeast-1', { method: 'POST', keepalive: true, headers: { apikey: D.KEY, 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'purchase', slug: D.SLUG, order_no: d.no, fbp: ck('_fbp'), fbc: ck('_fbc') || (q.get('fbclid') ? 'fb.1.' + Date.now() + '.' + q.get('fbclid') : ''), ttp: ck('_ttp'), ttclid: tc, cid: (ck('_ga') || '').split('.').slice(2).join('.'), url: location.href, ua: navigator.userAgent }) }).catch(function () {});
    }
  }
  function start(p) {
    var fb = /^\d{10,20}$/.test(p.fb || '') ? p.fb : '', ga = /^G-[A-Z0-9]{4,15}$/.test(p.ga4 || '') ? p.ga4 : '', tt = /^[A-Z0-9]{10,30}$/.test(p.tiktok || '') ? p.tiktok : '';
    if (!fb && !ga && !tt) { dead = true; wait = []; return; }
    if (fb) { var f = window.fbq = function () { f.callMethod ? f.callMethod.apply(f, arguments) : f.queue.push(arguments); }; if (!window._fbq) window._fbq = f; f.push = f; f.loaded = true; f.version = '2.0'; f.queue = []; add('https://connect.facebook.net/en_US/fbevents.js'); window.fbq('init', fb); window.fbq('track', 'PageView'); on.fb = true; }
    if (ga) { window.dataLayer = window.dataLayer || []; window.gtag = function () { window.dataLayer.push(arguments); }; add('https://www.googletagmanager.com/gtag/js?id=' + ga); window.gtag('js', new Date()); window.gtag('config', ga, { currency: 'BDT' }); on.ga = true; }
    if (tt) { window.TiktokAnalyticsObject = 'ttq'; var q = window.ttq = window.ttq || []; q.methods = ['page', 'track', 'identify', 'instances', 'debug', 'on', 'off', 'once', 'ready', 'alias', 'group', 'enableCookie', 'disableCookie']; q.setAndDefer = function (t, e) { t[e] = function () { t.push([e].concat([].slice.call(arguments))); }; }; q.methods.forEach(function (m) { q.setAndDefer(q, m); }); add('https://analytics.tiktok.com/i18n/pixel/events.js?sdkid=' + tt + '&lib=ttq'); q._i = q._i || {}; q._i[tt] = []; q._i[tt]._u = 'https://analytics.tiktok.com/i18n/pixel/events.js'; /* Jan 1 2027: without TiktokAnalyticsObject and _u TikTok's own script sends nothing */ q._t = q._t || {}; q._t[tt] = +new Date(); q._o = q._o || {}; q._o[tt] = {}; q.page(); on.tt = true; }
    ready = true; wait.forEach(function (w) { tell(w[0], w[1]); }); wait = [];
  }
  try { var t = new URLSearchParams(location.search).get('ttclid'); if (t) localStorage.setItem('rose_ttclid', t); } catch (e) { /* off */ }
  var tz = ''; try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) { /* old phone */ }
  var yes = false; try { yes = localStorage.getItem('rose_cookie_ok') === '1'; } catch (e) { /* off */ }
  if (tz !== 'Asia/Dhaka' && !yes) { dead = true; return; }
  addEventListener('load', function () { setTimeout(function () { // after the shop stands, so it opens as fast as before
    fetch(D.URL + '/rest/v1/stores?select=pixels&slug=eq.' + D.SLUG, { headers: { apikey: D.KEY } }).then(function (r) { return r.json(); }).then(function (r) { start((r && r[0] && r[0].pixels) || {}); }).catch(function () { dead = true; });
  }, 1200); });
})();
