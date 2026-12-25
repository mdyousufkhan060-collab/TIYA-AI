/* 🔒 Dec 26 2026 (owner) — TikTok Pixel for the PUBLIC myrosebd.com website only (never the ROSE app, admin or customers' shops).
   The ID comes from admin › Tracking & Pixels (site_settings › site_pixel_tiktok); empty = nothing loads. PageView only.
   Used by the home page (home-new/index.html) and the React pages (src/lib/sitePixel.ts adds this file).
   The queue below is TikTok's own base code: without TiktokAnalyticsObject / _i / _t / _o their events.js sends nothing. */
(function () {
  var host = location.hostname.toLowerCase();
  if (host !== 'myrosebd.com' && host !== 'www.myrosebd.com') return;
  if (/ROSEAndroid/.test(navigator.userAgent) || window.TiktokAnalyticsObject) return;
  function start(w, d, t, id) {
    w.TiktokAnalyticsObject = t;
    var q = w[t] = w[t] || [];
    q.methods = ['page', 'track', 'identify', 'instances', 'debug', 'on', 'off', 'once', 'ready', 'alias', 'group', 'enableCookie', 'disableCookie', 'holdConsent', 'revokeConsent', 'grantConsent'];
    q.setAndDefer = function (o, m) { o[m] = function () { o.push([m].concat(Array.prototype.slice.call(arguments, 0))); }; };
    q.methods.forEach(function (m) { q.setAndDefer(q, m); });
    q.instance = function (i) { var e = (q._i || {})[i] || []; q.methods.forEach(function (m) { q.setAndDefer(e, m); }); return e; };
    var u = 'https://analytics.tiktok.com/i18n/pixel/events.js';
    q._i = q._i || {}; q._i[id] = []; q._i[id]._u = u;
    q._t = q._t || {}; q._t[id] = +new Date();
    q._o = q._o || {}; q._o[id] = {};
    var s = d.createElement('script'); s.async = true; s.src = u + '?sdkid=' + id + '&lib=' + t; d.head.appendChild(s);
    q.page();
  }
  function run() {
    fetch('https://ukgwipazzjstjkdfaozg.supabase.co/rest/v1/site_settings?key=eq.site_pixel_tiktok&select=value', { headers: { apikey: 'sb_publishable_CRMgURG899vqIqUIsADWgw_p90ZliES' } })
      .then(function (r) { return r.ok ? r.json() : []; })
      .then(function (a) { var id = a && a[0] && a[0].value; if (typeof id === 'string' && /^[A-Z0-9]{10,30}$/.test(id)) start(window, document, 'ttq', id); })
      .catch(function () { /* never break the site */ });
  }
  /* after the page has shown, like the Meta Pixel */
  if (document.readyState === 'complete') setTimeout(run, 2000); else addEventListener('load', function () { setTimeout(run, 2000); });
})();
