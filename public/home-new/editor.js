/* Homepage VIDEO EDITOR part: the phone shows the Editor's own first banner (main admin › myrosebd.com site › Editor banners), so it
   changes by itself when the owner changes it there. Only our own pictures are taken. Dec 24 2026. Own file. */
(function () {
  var img = document.getElementById('edBn'), API = 'https://ukgwipazzjstjkdfaozg.supabase.co';
  if (!img || !window.fetch) return;
  function safe(u) { try { var x = new URL(u, location.origin); return u && /^https?:$/.test(x.protocol) && (x.origin === location.origin || /(^|\.)myrosebd\.com$/.test(x.hostname) || x.origin === API) ? x.href : ''; } catch (e) { return ''; } }
  function load() {
    fetch(API + '/rest/v1/site_settings?select=value&key=eq.editor_banners', { headers: { apikey: 'sb_publishable_CRMgURG899vqIqUIsADWgw_p90ZliES' } })
      .then(function (r) { return r.ok ? r.json() : []; }).then(function (d) {
        var l = d[0] && Array.isArray(d[0].value) ? d[0].value : [], u = '';
        for (var i = 0; i < l.length && !u; i++) if (l[i] && l[i].on !== false) u = safe(l[i].phone) || safe(l[i].pc);
        if (u) { var first = img.src; img.onerror = function () { img.onerror = null; img.src = first; }; img.src = u; }
      }).catch(function () { /* the built-in banner stays */ });
  }
  if ('IntersectionObserver' in window) { var o = new IntersectionObserver(function (e) { if (e[0].isIntersecting) { o.disconnect(); load(); } }, { rootMargin: '600px' }); o.observe(img); } else load();
})();
