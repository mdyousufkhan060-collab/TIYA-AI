/* 🔒 Dec 25 2026 — see go.html */
(function () {
  var id = new URLSearchParams(location.search).get('s') || '', m = document.getElementById('m');
  var no = function () { m.innerHTML = 'দোকানটা পাওয়া গেল না। <a href="https://www.myrosebd.com/app?open=store">এডমিন খুলুন</a>'; };
  if (!/^[0-9a-f-]{36}$/i.test(id)) return no();
  fetch('https://ukgwipazzjstjkdfaozg.supabase.co/rest/v1/stores?select=slug,custom_domain,domain_ready&id=eq.' + id, { headers: { apikey: 'sb_publishable_CRMgURG899vqIqUIsADWgw_p90ZliES' } })
    .then(function (r) { return r.json(); }).then(function (a) {
      var s = a && a[0]; if (!s || !/^[a-z0-9-]+$/.test(s.slug)) return no();
      location.replace(s.domain_ready && /^[a-z0-9.-]+$/i.test(s.custom_domain || '') ? 'https://' + s.custom_domain : 'https://www.myrosebd.com/shop/' + s.slug);
    }).catch(no);
})();
