/* 🔒 Dec 25 2026 20:15 (owner OK) — counts downloads of the ROSE app (links with data-app) and shows "120+ downloads" in that card.
   The server shows nothing below 100, counts one phone once and never an update inside ROSE. Same thing for the React pages: src/components/site/AppCount.tsx */
(function () {
  var U = 'https://ukgwipazzjstjkdfaozg.supabase.co/rest/v1/rpc/', H = { apikey: 'sb_publishable_CRMgURG899vqIqUIsADWgw_p90ZliES', 'content-type': 'application/json' }, K = 'mrbd-device';
  function id() { try { var d = localStorage.getItem(K); if (!d) { d = crypto.randomUUID(); localStorage.setItem(K, d); } return d; } catch (e) { return crypto.randomUUID ? crypto.randomUUID() : ''; } }
  document.querySelectorAll('a[data-app]').forEach(function (a) {
    a.addEventListener('click', function () { if (/ROSEAndroid/.test(navigator.userAgent)) return; try { fetch(U + 'count_app_download', { method: 'POST', headers: H, keepalive: true, body: JSON.stringify({ p_device: id(), p_src: a.dataset.app }) }).catch(function () {}); } catch (e) { /* the download goes on */ } });
  });
  addEventListener('load', function () {
    fetch(U + 'app_download_label', { method: 'POST', headers: H, body: '{}' }).then(function (r) { return r.ok ? r.json() : null; }).then(function (n) {
      if (typeof n !== 'number' || n < 100) return;
      document.querySelectorAll('a[data-app]').forEach(function (a) { var t = document.createElement('span'); t.className = 'dlc'; t.innerHTML = '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v11M7 11l5 5 5-5M5 20h14"/></svg>'; t.append(n.toLocaleString('en-US') + '+ downloads'); a.insertBefore(t, a.querySelector('em')); });
    }).catch(function () {});
  });
})();
