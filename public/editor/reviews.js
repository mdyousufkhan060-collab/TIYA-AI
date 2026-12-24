/* myrosebd.com/editor reviews (Dec 24 2026, owner: only after Gmail sign-in, no fake ones). Table site_reviews: the database itself
   takes the name and photo from Google, one review per Gmail, shown only after APPROVE in main admin › SITE REVIEWS.
   Same sign-in as the whole website (the same saved session). Everything people wrote goes in as plain text, never as HTML. */
(function () {
  var URL0 = 'https://ukgwipazzjstjkdfaozg.supabase.co', KEY = 'sb_publishable_CRMgURG899vqIqUIsADWgw_p90ZliES', SK = 'sb-ukgwipazzjstjkdfaozg-auth-token';
  var $ = function (i) { return document.getElementById(i); }, F = $('rvForm'), me = null, mine = null, about = 'editor', stars = 0;
  var AB = { editor: 'Editor', website: 'Website', rose: 'ROSE' };
  function el(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
  function get() { try { return JSON.parse(localStorage.getItem(SK) || 'null'); } catch (e) { return null; } }
  function put(s) { try { localStorage.setItem(SK, JSON.stringify(s)); localStorage.setItem('tiya_supabase_project_ref', 'ukgwipazzjstjkdfaozg'); } catch (e) {} }
  function api(path, o, tok) { o = o || {}; o.headers = Object.assign({ apikey: KEY, 'Content-Type': 'application/json' }, tok ? { Authorization: 'Bearer ' + tok } : {}, o.headers || {}); return fetch(URL0 + path, o); }
  async function session() {
    var s = get(); if (!s || !s.access_token) return null;
    if ((s.expires_at || 0) * 1000 > Date.now() + 60000) return s;
    var r = await api('/auth/v1/token?grant_type=refresh_token', { method: 'POST', body: JSON.stringify({ refresh_token: s.refresh_token }) }).catch(function () { return null; });
    if (!r) return null; if (!r.ok) return null;
    var j = await r.json(); j.expires_at = j.expires_at || Math.floor(Date.now() / 1000) + (j.expires_in || 3600); put(j); return j;
  }
  async function back() { // came back from Google
    if (!/(^#|&)access_token=/.test(location.hash)) return;
    var h = new URLSearchParams(location.hash.slice(1)), at = h.get('access_token'); history.replaceState(null, '', location.pathname);
    var want = ''; try { want = sessionStorage.getItem('rose_ed_login') || ''; sessionStorage.removeItem('rose_ed_login'); } catch (e) {}
    if (!want) return; // a sign-in we did not start here is not accepted
    var r = await api('/auth/v1/user', {}, at); if (!r.ok) return; var u = await r.json();
    put({ access_token: at, refresh_token: h.get('refresh_token'), token_type: 'bearer', expires_in: +h.get('expires_in') || 3600, expires_at: +h.get('expires_at') || Math.floor(Date.now() / 1000) + 3600, user: u });
    setTimeout(function () { $('reviews').scrollIntoView(); }, 300);
  }
  function signIn() {
    if (window.ROSE_ED && ROSE_ED.inApp) return ROSE_ED.toChrome('/editor#reviews');
    try { sessionStorage.setItem('rose_ed_login', '1'); } catch (e) {}
    location.href = URL0 + '/auth/v1/authorize?provider=google&prompt=select_account&redirect_to=' + encodeURIComponent(location.origin + '/editor');
  }
  function face(name, photo) {
    if (photo && /^https:\/\/[a-z0-9.-]+\.googleusercontent\.com\//.test(photo)) { var i = el('img'); i.src = photo; i.alt = ''; i.referrerPolicy = 'no-referrer'; i.loading = 'lazy'; return i; }
    return el('span', 'av', (name || '?').trim().charAt(0).toUpperCase());
  }
  function form(msg) {
    F.textContent = '';
    if (!me) {
      var b = el('button', 'gb'), g = el('img'); g.src = '/brand/google.svg'; g.alt = ''; b.append(g, document.createTextNode(window.ROSE_ED && ROSE_ED.inApp ? 'Chrome-এ খুলে রিভিউ দিন' : 'Continue with Google')); b.onclick = signIn;
      F.append(b, el('p', 'sm', 'এক Gmail থেকে একটা রিভিউ। আপনার Gmail ঠিকানা কেউ দেখবে না, শুধু নাম দেখাবে।')); return;
    }
    var h = el('div', 'me'), t = el('div'); t.append(el('b', '', me.name), el('span', 'ok', '✓ Signed in with Google')); var o = el('button', 'out', 'Change'); o.onclick = signIn; h.append(face(me.name, me.photo), t, o);
    var c = el('div', 'ch'); Object.keys(AB).forEach(function (k) { var x = el('button', k === about ? 'on' : '', AB[k]); x.onclick = function () { about = k; [].forEach.call(c.children, function (y) { y.className = y === x ? 'on' : ''; }); }; c.append(x); });
    var s = el('div', 'st'); function paint() { [].forEach.call(s.children, function (y, i) { y.className = i < stars ? 'on' : ''; }); } [1, 2, 3, 4, 5].forEach(function (n) { var x = el('button', '', '★'); x.setAttribute('aria-label', n + ' star'); x.onclick = function () { stars = n; paint(); }; s.append(x); }); paint();
    var a = el('textarea'); a.maxLength = 600; a.placeholder = 'আপনার অনুভূতি লিখুন…'; a.value = mine ? mine.body : '';
    var b2 = el('button', 'btn red w', mine ? 'UPDATE REVIEW' : 'SEND REVIEW'), m = el('p', 'msg', msg || (mine && !mine.approved ? 'আপনার রিভিউ অনুমতির অপেক্ষায় আছে।' : '')); m.setAttribute('role', 'status');
    b2.onclick = async function () {
      if (!stars) { m.textContent = 'আগে তারা বাছুন।'; return; } if (a.value.trim().length < 5) { m.textContent = 'দুই-একটা কথা লিখুন।'; return; }
      b2.disabled = true; m.textContent = 'পাঠানো হচ্ছে…';
      var ss = await session(); if (!ss) { me = null; form(); return; }
      var row = { stars: stars, body: a.value.trim(), about: about, name: me.name.slice(0, 60).padEnd(2, '.') };
      var r = mine ? await api('/rest/v1/site_reviews?id=eq.' + mine.id, { method: 'PATCH', body: JSON.stringify(row), headers: { Prefer: 'return=representation' } }, ss.access_token).catch(function () { return null; })
        : await api('/rest/v1/site_reviews', { method: 'POST', body: JSON.stringify(Object.assign({ user_id: ss.user.id }, row)), headers: { Prefer: 'return=representation' } }, ss.access_token).catch(function () { return null; });
      if (!r || !r.ok) { b2.disabled = false; m.textContent = 'পাঠানো গেল না। একটু পরে আবার চাপুন।'; return; }
      mine = (await r.json())[0]; form('ধন্যবাদ! আমরা দেখে নেওয়ার পর আপনার রিভিউ এখানে দেখাবে।'); list();
    };
    F.append(h, c, s, a, b2, m);
  }
  async function list() {
    var r = await api('/rest/v1/site_reviews?select=id,name,photo,stars,body,about,reply,created_at&approved=eq.true&order=created_at.desc&limit=60').catch(function () { return null; });
    var L = r && r.ok ? await r.json() : [], box = $('rvList'), av = $('rvAvg'); box.textContent = ''; av.textContent = '';
    if (!L.length) { box.append(el('div', 'card', 'এখনো কোনো রিভিউ নেই। প্রথমটা আপনিই লিখুন।')); return; }
    var sum = L.reduce(function (a, x) { return a + x.stars; }, 0) / L.length, w = el('div', 'avg'), d = el('div'); d.append(el('div', 'stars', '★★★★★'.slice(0, Math.round(sum))), el('span', 'sm', L.length + (L.length > 1 ? ' reviews' : ' review'))); w.append(el('b', '', sum.toFixed(1)), d); av.append(w);
    L.forEach(function (x) { var c = el('div', 'card one'), h = el('div', 'me'), t = el('div'), s = el('div', 'stars', '★★★★★'.slice(0, x.stars) + '☆☆☆☆☆'.slice(0, 5 - x.stars)); s.append(el('span', 'ab', AB[x.about] || '')); t.append(el('b', '', x.name), el('span', 'ok', '✓ Gmail দিয়ে যাচাই করা')); h.append(face(x.name, x.photo), t); c.append(h, s, el('p', '', x.body)); if (x.reply) c.append(el('div', 'rep', 'MY ROSE BD: ' + x.reply)); box.append(c); });
    var E = L.filter(function (x) { return x.about === 'editor'; }); // real reviews only, for Google
    if (E.length) { var j = el('script'); j.type = 'application/ld+json'; j.textContent = JSON.stringify({ '@context': 'https://schema.org', '@type': 'SoftwareApplication', name: 'MY ROSE BD Editing', applicationCategory: 'MultimediaApplication', operatingSystem: 'Android, iOS, Windows', offers: { '@type': 'Offer', price: '0', priceCurrency: 'BDT' }, aggregateRating: { '@type': 'AggregateRating', ratingValue: (E.reduce(function (a, x) { return a + x.stars; }, 0) / E.length).toFixed(1), ratingCount: E.length } }); document.head.append(j); }
  }
  (async function () {
    form(); list(); await back().catch(function () {});
    var s = await session().catch(function () { return null; }); if (!s || !s.user) return;
    var u = s.user, m = u.user_metadata || {}, goog = ((u.app_metadata || {}).providers || []).indexOf('google') >= 0; if (!goog) return;
    me = { name: m.full_name || m.name || 'Google user', photo: m.avatar_url || m.picture || '' };
    var r = await api('/rest/v1/site_reviews?select=id,stars,body,about,approved&user_id=eq.' + u.id, {}, s.access_token).catch(function () { return null; }); mine = r && r.ok ? (await r.json())[0] || null : null;
    if (mine) { stars = mine.stars; about = mine.about; } form();
  })();
})();
