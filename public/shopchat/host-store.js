/* 🔒 SHOP CHAT · the bridge to every customer's shop and the demo shops (public/demos/store.html + store-app.js), owner Dec 29 2026 17:16, 17:23, 17:26. Same work as host-fashion.js:
   the chat fills the shop's REAL checkout and presses its Confirm, so fake-order check, stock, price, coupon and pixels stay the shop's own.
   store-app.js hands over window.__miraHook.x (its own functions), nothing is copied here. */
(function () {
  var K = window.__miraHook, X = K.x, S = K.S, P = K.P, st = K.st, moved = 0, SEP = ' · ', ASIDE = 'rose_aside_' + (S.slug || S.name);
  var $ = function (i) { return document.getElementById(i); }, bnOn = X.lang() === 'bn', key = function (p) { return String(p.uuid || 'd' + p.id); };
  var wait = function (test, ms) { return new Promise(function (ok) { var t0 = Date.now(), t = setInterval(function () { var v = test(); if (v || Date.now() - t0 > ms) { clearInterval(t); ok(v || null); } }, 80); }); };
  var by = {}; P.forEach(function (p) { by[key(p)] = p; });
  function cols(p) { var l = []; try { l = JSON.parse((p.specs || {})._col || '[]'); } catch (e) { l = []; } var im = p.imgs || []; return (Array.isArray(l) ? l : []).filter(function (c) { return Array.isArray(c) && c[0] && im.indexOf(c[1]) >= 0; }).map(function (c) { return String(c[0]).trim().slice(0, 20); }); }
  var opts = function (p) { return (p.opts && p.opts.length ? p.opts : (S.options && S.options.values) || []).slice(0, 14); };
  function pack(p) {
    var s = p.specs || {}, d = [p.short, p.desc !== p.short ? p.desc : ''], ex = {}, n = 0; X.specs().forEach(function (f) { if (s[f[0]]) d.push(f[1] + ': ' + s[f[0]]); });
    opts(p).forEach(function (o) { var e = X.optX(p, o); if (e) { ex[o] = e; n = 1; } });
    return { id: key(p), name: p.name, price: +p.price, old: +p.old > +p.price ? +p.old : 0, stock: S.live && typeof p.stock === 'number' ? p.stock : null, sizes: opts(p), word: p.optLabel || (S.options && S.options.label) || '', extra: n ? ex : null, colours: cols(p), img: p.img || '', whole: '', more: d.filter(Boolean).join('; ').replace(/\s+/g, ' ').slice(0, 500) };
  }
  // the whole list is already on the page: the product that has most of the asked words comes first, a rare word counts more
  var OUT = /^(আছে|আছেন|কি|কী|দেখান|দেখাও|দাম|কত|একটা|একটু|আমার|আমি|চাই|লাগবে|নিব|নেব|জন্য|ভালো|আপনাদের|তোমাদের|কাছে|the|a|for|show|me|price|have|do|you|any)$/i;
  var norm = function (t) { return String(t || '').toLowerCase().normalize('NFC').replace(/[^\p{L}\p{M}\p{N}\s-]/gu, ' '); };
  function find(q) {
    var max = +q.max_price || 0, l = P.filter(function (p) { return +p.price > 0 && (!max || +p.price <= max); }); if (q.offers) { var o = l.filter(function (p) { return +p.old > +p.price || p.of; }); if (o.length) l = o; }
    var ws = norm((q.bangla || '') + ' ' + (q.english || '')).split(/\s+/).filter(function (w) { return w.length > 1 && !OUT.test(w); }); ws = ws.filter(function (w, i) { return ws.indexOf(w) === i; }).slice(0, 10);
    var inS = l.filter(function (p) { return !(S.live && typeof p.stock === 'number' && p.stock <= 0); });
    if (!ws.length) return Promise.resolve((inS.length ? inS : l).slice(0, 4).map(pack));
    var body = l.map(function (p) { return norm([p.name, p.cat, p.sub, p.sku, (p.specs || {})._en].join(' ')); }), sc = l.map(function () { return 0; });
    ws.forEach(function (w) { var w2 = w.replace(/(টার|গুলো|টা|টি|ের|এর|es|s)$/i, ''), hit = []; if (w2.length < 3) w2 = w; body.forEach(function (b, i) { if (b.indexOf(w) >= 0 || b.indexOf(w2) >= 0) hit.push(i); }); hit.forEach(function (i) { sc[i] += 1 + 1 / Math.sqrt(hit.length); }); });
    var a = l.map(function (p, i) { return { p: p, n: sc[i] - (S.live && p.stock === 0 ? 0.4 : 0) }; }).filter(function (x) { return x.n > 0.5; }).sort(function (x, y) { return y.n - x.n; }), best = a[0] ? a[0].n : 0;
    return Promise.resolve(a.filter(function (x) { return x.n >= best * 0.55; }).slice(0, 4).map(function (x) { return pack(x.p); }));
  }

  var formOpen = function () { return location.hash === '#/checkout' && !!$('fName') && !!$('placeBtn'); };
  function put(id, v) { var e = $(id); if (!e) return; e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); }
  function state() {
    if (!formOpen()) return { open: false };
    var v = function (x) { return $(x) ? $(x).value.trim() : ''; }, bad = { name: X.valid('name'), mobile: X.valid('phone'), address: X.valid('addr'), mail: X.valid('email') }, di = v('fDiv') !== '' ? X.BD[+v('fDiv')] : null, d = di && v('fDist') !== '' ? di[2][+v('fDist')] : null, up = v('fUpz') === '__other' ? v('fUpzT') : v('fUpz');
    var sub = 0, items = st.cart.map(function (c) { var p = P[c.id] || {}, u = X.upr(c); sub += u * c.q; return { name: p.name, opt: c.opt || '', q: c.q, sum: u * c.q }; }), dl = X.del(X.cs.zone || 'outside', X.kg()), off = +X.cs.disc || 0, need = [], ask = [];
    if (bad.name) need.push(v('fName') ? 'full name (first and last part)' : 'full name'); if (bad.mobile) need.push('mobile number (11 digits, 01…)'); if (bad.address) need.push(v('fAddr') ? 'fuller address (house, road or village, area)' : 'house, road or village, area'); if (bad.mail) need.push('a correct e-mail, or empty');
    if (!d) ask.push('district (জেলা)'); if (!up) ask.push('upazila or thana (উপজেলা / থানা)');
    return { open: true, name: v('fName'), mobile: v('fPhone'), address: v('fAddr'), district: d ? d[0] : '', upazila: up, items: items, delivery: dl, discount: off, total: sub + dl - off, inDhaka: X.cs.zone === 'inside', pay: X.cs.pay, need: need, ask: ask, ok: { name: !bad.name, mobile: !bad.mobile, address: !bad.address, district: !!d, upazila: !!up }, note: $('shieldMsg') ? $('shieldMsg').textContent.trim() : '' };
  }
  function fill(a) {
    if (!formOpen()) return Promise.resolve({ open: false });
    if (a.name) put('fName', String(a.name).slice(0, 80)); if (a.mobile) put('fPhone', String(a.mobile)); if (a.address) put('fAddr', String(a.address).slice(0, 300));
    if (a.district) { var hit = window.SHOPCHAT_PLACE.district(X.BD, a.district); if (hit && ($('fDiv').value !== String(hit[0]) || $('fDist').value !== String(hit[1]))) { $('fDiv').value = hit[0]; $('fDiv').onchange(); $('fDist').value = hit[1]; $('fDist').onchange(); } }
    return (a.upazila ? window.SHOPCHAT_PLACE.upazila($('fUpz'), $('fUpzT'), '__other', a.upazila) : new Promise(function (ok) { setTimeout(ok, 60); })).then(state);
  }
  // what was in the cart before waits aside and comes back after the order (or with the next page: door-store.js)
  function aside() { try { if (!localStorage.getItem(ASIDE) && st.cart.length) localStorage.setItem(ASIDE, JSON.stringify(st.cart)); } catch (e) { /* storage off */ } st.cart = []; }
  function open(id, size, colour, q, also) {
    var p = by[id]; if (!p) return Promise.resolve({ error: 'this product is not here any more' }); if (S.live && typeof p.stock === 'number' && p.stock <= 0) return Promise.resolve({ error: 'out of stock' });
    var same = function (l, v) { v = String(v || '').trim().toLowerCase(); return l.filter(function (x) { return String(x).trim().toLowerCase() === v; })[0]; }, sz = opts(p), cl = cols(p), s = same(sz, size), c = same(cl, colour);
    if (!s && sz.length === 1) s = sz[0]; if (!c && cl.length === 1) c = cl[0];
    if (sz.length && !s) return Promise.resolve({ need: p.optLabel || (S.options && S.options.label) || 'size', choose: sz }); if (cl.length && !c) return Promise.resolve({ need: 'colour', choose: cl });
    var opt = [s, c].filter(Boolean).join(SEP), was = formOpen() ? state() : null; q = Math.max(1, Math.min(99, Math.round(+q) || 1)); if (S.live && typeof p.stock === 'number') q = Math.min(q, p.stock);
    if (!also) { if (host.mine) st.cart = []; else aside(); } host.mine = true; st.cart = st.cart.filter(function (x) { return !(x.id === p.id && x.opt === opt); }); K.add(p.id, opt, q);
    if (!st.cart.some(function (x) { return x.id === p.id && x.opt === opt; })) return Promise.resolve({ error: 'not enough in stock' });
    moved = Date.now(); if (location.hash === '#/checkout') X.route(); else location.hash = '#/checkout';
    return wait(formOpen, 6000).then(function (ok) { return !ok ? { error: 'the order form did not open, try again' } : was ? fill({ name: was.name, mobile: was.mobile, address: was.address, district: was.district, upazila: was.upazila }) : state(); });
  }
  function back() { host.mine = false; if (window.__asideBack) window.__asideBack(); }
  function send() {
    if (!formOpen()) return Promise.resolve({ ok: false, why: 'the order form is not open' }); var s = state(); if (s.need.length) return Promise.resolve({ ok: false, why: 'still missing: ' + s.need.join(', ') });
    if (s.pay !== 'cod') return Promise.resolve({ ok: false, why: 'they chose to pay first; they finish this in the form themselves' });
    moved = Infinity; if ($('shieldMsg')) $('shieldMsg').textContent = ''; var t0 = Date.now(), ts = $('toast'); if (ts) ts.textContent = ''; window.placeOrder();
    return wait(function () {
      var m = /^#\/invoice\/(\d+)/.exec(location.hash); if (m) return { ok: true, no: m[1], total: s.total }; var o = $('otpM'); if (o && !o.hidden) return { ok: false, code: true, why: 'a 6 digit code went to their phone by SMS; they must type it on the screen themselves' };
      if (Date.now() - t0 > 500 && !window.__placing) { var n = $('shieldMsg') ? $('shieldMsg').textContent.trim() : '', tt = ts ? ts.textContent.trim() : ''; return { ok: false, why: n || tt || 'it did not go through, try again' }; } return null;
    }, 35000).then(function (r) { moved = Date.now(); if (r && r.ok) back(); return r || { ok: false, why: 'no answer from the shop yet; look in My orders before trying again' }; });
  }
  // the shop's own colour, when white words on it can be read
  function color() { var c = getComputedStyle(document.documentElement).getPropertyValue('--c').trim(), m = /^#([0-9a-f]{6})$/i.exec(c.length === 4 ? '#' + c[1] + c[1] + c[2] + c[2] + c[3] + c[3] : c); if (!m) return '#d61f3a'; var f = [0, 2, 4].map(function (i) { var x = parseInt(m[1].substr(i, 2), 16) / 255; return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4); }), L = 0.2126 * f[0] + 0.7152 * f[1] + 0.0722 * f[2], dk = document.body.classList.contains('dark'); return 1.05 / (L + 0.05) < 3.4 || (dk && L < 0.06) ? '#d61f3a' : '#' + m[1]; }
  var host = window.SHOPCHAT_HOST = {
    pass: function () { return S.live ? X.pass() : Promise.resolve(''); }, google: X.google, byId: function (id) { for (var i = 0; i < P.length; i++) if (P[i] && P[i].uuid === id) return Promise.resolve(pack(P[i])); return Promise.resolve(null); }, // Dec 30 2026: who comes back, reviews
    demo: !S.live, slug: S.slug, url: X.url, key: X.key, visitor: X.vis, en: !bnOn, name: function () { return S.name; }, logo: function () { return S.logoUrl || ''; }, whatsapp: function () { return S.whatsapp || S.phone || ''; }, round: true, color: color, BD: X.BD, upzId: 'fUpz',
    find: find, open: open, fill: fill, state: state, send: send, tk: K.tk, bn: function (n) { return bnOn ? String(n).replace(/\d/g, function (d) { return '০১২৩৪৫৬৭৮৯'[d]; }) : String(n); }, sizeSay: String, reply: X.keepCode,
    page: function (id) { moved = Date.now(); if (by[id]) location.hash = '#/p/' + by[id].id; }, done: function () { var m = /^#\/invoice\/(\d+)/.exec(location.hash); if (m) back(); return m ? m[1] : ''; },
    now: function () { var m = /^#\/p\/(\d+)/.exec(location.hash); return Promise.resolve(m && P[+m[1]] ? pack(P[+m[1]]) : null); }, pack: function (i) { return P[i] ? pack(P[i]) : null; },
    moved: function () { return Date.now() - moved < 1800; }, dark: function () { return document.body.classList.contains('dark'); }
  };
})();
