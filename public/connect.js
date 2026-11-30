/*!
 * ROSE · CONNECT (owner MD YOUSUF KHAN, Nov 30 2026). One line on any website:
 *   <script src="https://www.myrosebd.com/connect.js" data-site="RC-123456" async></script>
 * Then ROSE (VISITORS) sees: page views, where people came from (Facebook, Google, ads…), device and city.
 * If the owner saved a Facebook Pixel ID or Google Analytics ID in ROSE, they are added to the page by this script.
 * No names, phone numbers or passwords are read. Extra events: window.ROSE.track('order').
 */
(function () {
  if (window.__roseConnect) return;
  window.__roseConnect = 1;
  var me = document.currentScript || document.querySelector('script[data-site][src*="connect.js"]');
  var code = me && me.getAttribute('data-site');
  if (!code) return;
  var SB = 'https://ukgwipazzjstjkdfaozg.supabase.co/rest/v1/rpc/', KEY = 'sb_publishable_CRMgURG899vqIqUIsADWgw_p90ZliES';
  function rpc(fn, body) {
    try {
      return fetch(SB + fn, { method: 'POST', headers: { 'Content-Type': 'application/json', apikey: KEY, Authorization: 'Bearer ' + KEY }, body: JSON.stringify(body), keepalive: true })
        .then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; });
    } catch (e) { return Promise.resolve(null); }
  }
  function store(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } }
  var vid = store('rose_vid');
  if (!vid) { vid = Math.random().toString(36).slice(2) + Date.now().toString(36); store('rose_vid', vid); }
  var q = new URLSearchParams(location.search), ref = (document.referrer || '').toLowerCase();
  var ad = !!(q.get('fbclid') && q.get('utm_medium') || q.get('gclid') || /cpc|paid|ads?$/i.test(q.get('utm_medium') || ''));
  var src = (q.get('utm_source') || '').toLowerCase() ||
    (q.get('fbclid') || /facebook|fb\.|messenger/.test(ref) ? 'facebook' : q.get('gclid') || /google\./.test(ref) ? 'google' :
     /youtube/.test(ref) ? 'youtube' : /tiktok/.test(ref) ? 'tiktok' : /instagram/.test(ref) ? 'instagram' :
     ref && ref.indexOf(location.hostname) < 0 ? ref.replace(/^https?:\/\//, '').split('/')[0] : 'direct');
  var dev = /tablet|ipad/i.test(navigator.userAgent) ? 'tablet' : /mobi|android|iphone/i.test(navigator.userAgent) ? 'mobile' : 'pc';
  var city = '';
  try { city = sessionStorage.getItem('rose_city') || ''; } catch (e) {}
  var cityReady = city ? Promise.resolve() :
    fetch('https://www.myrosebd.com/api/geox').then(function (r) { return r.json(); }).then(function (j) { city = (j && j.city) || ''; try { sessionStorage.setItem('rose_city', city); } catch (e) {} }).catch(function () {});
  function log(ev) {
    cityReady.then(function () {
      rpc('log_ext_visit', { p_code: code, p_visitor: vid, p_ev: ev || 'view', p_path: location.pathname + location.search.slice(0, 80), p_source: src, p_ad: ad, p_device: dev, p_city: city });
    });
  }
  window.ROSE = window.ROSE || {};
  window.ROSE.track = function (ev) { log(String(ev || 'event').slice(0, 20)); };
  log('view');
  // pages that change without reloading (single-page sites)
  var last = location.pathname;
  setInterval(function () { if (location.pathname !== last) { last = location.pathname; log('view'); } }, 1500);
  // Facebook Pixel and Google Analytics saved in ROSE (added only if the page does not have them already)
  rpc('ext_site_config', { p_code: code }).then(function (c) {
    if (!c || !c.ok) return;
    if (c.pixel && !window.fbq) {
      !function (f, b, e, v, n, t, s) { if (f.fbq) return; n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); }; if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = '2.0'; n.queue = []; t = b.createElement(e); t.async = !0; t.src = v; s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s); }(window, document, 'script', 'https://connect.facebook.net/en_US/fbevents.js');
      window.fbq('init', c.pixel); window.fbq('track', 'PageView');
    }
    if (c.ga && !window.gtag) {
      var g = document.createElement('script'); g.async = true; g.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(c.ga); document.head.appendChild(g);
      window.dataLayer = window.dataLayer || []; window.gtag = function () { window.dataLayer.push(arguments); };
      window.gtag('js', new Date()); window.gtag('config', c.ga);
    }
  });
})();
