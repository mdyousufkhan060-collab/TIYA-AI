/* 🔒 Dec 31 2026 22:11 (owner: "এডমিন থেকে ডিলিট করার পর এখানে দেখাচ্ছে"): a Gmail deleted in the main admin still showed as signed in inside a shop, because its pass lives up to
   an hour on the phone. When a shop opens, or the person comes back to it, the sign-in server is asked once a minute at most whether this account still exists. Only the clear answer
   "user_not_found" signs him out; no internet or any other answer changes nothing. If he was the owner, his shop went with him → the page where a new shop is made. Own file. */
(function () {
  var last = 0, K = 'rose_shop_tok', SB = 'https://ukgwipazzjstjkdfaozg.supabase.co', KEY = 'sb_publishable_CRMgURG899vqIqUIsADWgw_p90ZliES';
  function check() {
    if (document.hidden || Date.now() - last < 60000) return;
    var t = null; try { t = JSON.parse(localStorage.getItem(K)); } catch (e) {}
    if (!t || !t.at) return;
    last = Date.now();
    fetch(SB + '/auth/v1/user', { headers: { apikey: KEY, Authorization: 'Bearer ' + t.at } }).then(function (r) { return r.status === 403 ? r.text() : ''; }).then(function (b) {
      if (b.indexOf('user_not_found') < 0) return;
      var own = false;
      try {
        own = Object.keys(localStorage).some(function (k) { return k.indexOf('rose_owner_') === 0; });
        var s = JSON.parse(localStorage.getItem('sb-ukgwipazzjstjkdfaozg-auth-token') || 'null');
        if (s && s.access_token === t.at) localStorage.removeItem('sb-ukgwipazzjstjkdfaozg-auth-token');
      } catch (e) {}
      if (window.logoutCust) window.logoutCust(); else localStorage.removeItem(K);
      if (own) location.replace('https://www.myrosebd.com/start');
    }).catch(function () {});
  }
  setTimeout(check, 1500);
  document.addEventListener('visibilitychange', check); addEventListener('hashchange', check);
})();
