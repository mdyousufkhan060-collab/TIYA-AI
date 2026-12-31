/* 🔒 Dec 31 2026 15:10 (owner: "প্রত্যেকটা জিনিসের হিসাব"). Counts for the main admin (DASHBOARD › Apps and downloads): <script src="/use-count.js" data-page="home" data-app="…_install" defer>.
   data-page = this page was opened · data-app = this page's app was installed (or is opened as an installed app: iPhone tells nothing else). One random device number, no name, no address. Table use_counts, function count_use. */
(function () {
  var me = document.currentScript, B = 'https://ukgwipazzjstjkdfaozg.supabase.co/rest/v1/rpc/', KEY = 'sb_publishable_CRMgURG899vqIqUIsADWgw_p90ZliES', K = 'mrbd-device';
  function id() { try { var d = localStorage.getItem(K); if (!d) { d = crypto.randomUUID(); localStorage.setItem(K, d); } return d; } catch (e) { return ''; } }
  function call(fn, body) { try { fetch(B + fn, { method: 'POST', headers: { apikey: KEY, 'content-type': 'application/json' }, keepalive: true, body: JSON.stringify(body) }).catch(function () {}); } catch (e) { /* the page goes on */ } }
  function src() { var q = location.search + ' ' + document.referrer; return /fbclid|facebook|instagram|messenger/i.test(q) ? 'facebook' : /ttclid|tiktok/i.test(q) ? 'tiktok' : /youtu/i.test(q) ? 'youtube' : /whatsapp|wa\.me/i.test(q) ? 'whatsapp' : /google|gclid/i.test(q) ? 'google' : 'direct'; }
  function count(k) { var d = id(); if (d) call('count_use', { p_kind: k, p_device: d, p_src: src() }); }
  window.mrbdCount = count; if (!me) return; var page = me.dataset.page, app = me.dataset.app;
  if (page) count(page);
  if (app) { addEventListener('appinstalled', function () { count(app); }); if ((window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone) count(app); }
  if (page === 'home') { // the new home page never told the visitor list (7.3 Analysis, DASHBOARD › Visitors) that somebody came
    var v = ''; try { v = localStorage.getItem('rose_site_vid') || ''; if (!v) { v = Math.random().toString(36).slice(2) + Date.now().toString(36); localStorage.setItem('rose_site_vid', v); } } catch (e) { return; }
    var p = new URLSearchParams(location.search); call('site_visit_log', { p_visitor: v, p_ev: 'view', p_path: '/', p_source: src(), p_ad: (p.get('utm_campaign') || p.get('ad') || '').slice(0, 120), p_device: /Mobi|Android|iPhone/i.test(navigator.userAgent) ? 'phone' : 'pc' });
  }
})();
