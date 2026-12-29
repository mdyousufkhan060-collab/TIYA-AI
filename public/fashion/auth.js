/* 🔒 Dec 28 2026 17:47 (owner): sign in with Gmail or a new account, the same sign-in system as all our shops (Supabase auth, my_store_account).
   The pass is kept only on this phone; what a person may see is decided by the database. A password goes straight to the sign-in server, never kept here. */
(function () {
  var D = window.MRF, KEY = 'mrf_tok', T = null, lastErr = '', fresh = false;
  var info = function (t) { try { var b = String(t).split('.')[1].replace(/-/g, '+').replace(/_/g, '/'); b += '===='.slice(0, (4 - b.length % 4) % 4); return JSON.parse(decodeURIComponent(escape(atob(b)))); } catch (e) { return null; } };
  var keep = function (v) { T = v; try { if (v) localStorage.setItem(KEY, JSON.stringify(v)); else localStorage.removeItem(KEY); } catch (e) {} };
  var use = function (at, rt, sec) { var j = info(at); if (!j || !j.email) return false; keep({ at: at, rt: rt || '', exp: Date.now() + (+sec || 3600) * 1000 }); return true; };
  try { T = JSON.parse(localStorage.getItem(KEY)); } catch (e) {}
  // coming back from Google or from the link in the mail: the pass is in the # part; it is taken and wiped at once
  if (/(^#|&)(access_token|error)=/.test(location.hash)) { var q = new URLSearchParams(location.hash.slice(1)); if (q.get('access_token')) { fresh = use(q.get('access_token'), q.get('refresh_token'), q.get('expires_in')); if (!fresh) lastErr = 'লগইন হয়নি, আবার চেষ্টা করুন।'; } else lastErr = /expired/.test(q.get('error_code') || '') ? 'লিংকের সময় শেষ। আবার নিন।' : 'লগইন হয়নি, আবার চেষ্টা করুন।'; history.replaceState(null, '', location.pathname + (fresh ? '#/me' : '#/login')); }
  var ask = function (path, body) { return fetch(D.URL + '/auth/v1/' + path, { method: 'POST', headers: { apikey: D.KEY, 'Content-Type': 'application/json' }, body: JSON.stringify(body) }).then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { if (!r.ok) throw new Error(j.msg || j.error_description || j.message || ''); return j; }); }); };
  var home = function () { var h = location.hostname; return h === 'silkzo.com' ? 'https://www.myrosebd.com/shop-in.html?h=silkzo.com' : location.origin + (/^my-rose-fashion\./.test(h) ? '/' : '/fashion'); }, back = function () { return 'redirect_to=' + encodeURIComponent(home()); };
  var why = function (m) { return /invalid login/i.test(m) ? 'জিমেইল বা পাসওয়ার্ড ভুল।' : /already/i.test(m) ? 'এই জিমেইলে আগেই অ্যাকাউন্ট আছে, লগইন করুন।' : /seconds|rate/i.test(m) ? 'একটু পরে আবার চেষ্টা করুন।' : 'লগইন হয়নি, আবার চেষ্টা করুন।'; };
  var going = null;
  function pass() { // a pass that is still good, renewed when its hour is over
    if (!T) return Promise.resolve(''); if (T.exp - Date.now() > 60000) return Promise.resolve(T.at); if (!T.rt) { keep(null); return Promise.resolve(''); }
    if (going) return going; // several questions at once wait for one renewal
    return going = ask('token?grant_type=refresh_token', { refresh_token: T.rt }).then(function (j) { use(j.access_token, j.refresh_token, j.expires_in); return j.access_token; }).catch(function (e) { if (navigator.onLine !== false && e.message) keep(null); return ''; }).then(function (t) { going = null; return t; });
  }
  function done(j, ev) { var s = j.access_token ? j : j.session || {}; if (!s.access_token) return false; use(s.access_token, s.refresh_token, s.expires_in); D.seen(ev); return true; }
  window.MRF_AUTH = {
    pass: pass,
    user: function () { var j = T && info(T.at); if (!j || !j.email) return null; var m = j.user_metadata || {}; return { email: j.email, name: m.full_name || m.name || '', phone: m.phone || '', pic: /^https:\/\/[\w.-]+\.googleusercontent\.com\//.test(m.avatar_url || m.picture || '') ? m.avatar_url || m.picture : '' }; },
    came: function () { var r = { fresh: fresh, err: lastErr }; if (fresh) D.seen('login'); fresh = false; lastErr = ''; return r; },
    google: function () { location.href = D.URL + '/auth/v1/authorize?provider=google&prompt=select_account&' + back(); },
    create: function (v) { return ask('signup?' + back(), { email: v.mail, password: v.pw, data: { full_name: v.name, phone: v.phone } }).then(function (j) { return done(j, 'signup'); }, function (e) { throw new Error(why(e.message)); }); },
    enter: function (mail, pw) { return ask('token?grant_type=password', { email: mail, password: pw }).then(function (j) { return done(j, 'login'); }, function (e) { throw new Error(why(e.message)); }); },
    link: function (mail) { return ask('otp?' + back(), { email: mail, create_user: true }).catch(function (e) { throw new Error(why(e.message)); }); },
    out: function () { var t = T; keep(null); try { localStorage.removeItem('mrf_home2'); } catch (e) {} if (t) fetch(D.URL + '/auth/v1/logout?scope=local', { method: 'POST', headers: { apikey: D.KEY, Authorization: 'Bearer ' + t.at } }).catch(function () {}); },
    // the orders this person placed in our shop from any phone, and whether he runs the shop (the database answers from the pass)
    mine: function () { return pass().then(function (at) { if (!at) return null; return fetch(D.URL + '/rest/v1/rpc/my_store_account', { method: 'POST', headers: { apikey: D.KEY, Authorization: 'Bearer ' + at, 'Content-Type': 'application/json' }, body: JSON.stringify({ p_slug: D.SLUG }) }).then(function (r) { return r.ok ? r.json() : null; }); }).catch(function () { return null; }); }
  };
})();
