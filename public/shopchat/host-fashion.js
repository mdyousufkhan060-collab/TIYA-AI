/* 🔒 SHOP CHAT · the bridge to SILKZO's own pages (owner, Dec 29 2026 16:34). The chat never sends an order by itself: it fills the shop's REAL order form (#/checkout)
   and presses its button, so the fake-order check, the price and the stock stay exactly the shop's own. Another shop front gets its own bridge file. */
(function () {
  var D = window.MRF, U = window.MRF_UI, C = window.MRF_COL, F = window.MRF_CO, H = null, known = {}, mine = [], moved = 0;
  var $ = function (i) { return document.getElementById(i); }, EN = window.MRF_LANG.en, S = function () { return U.S() || {}; };
  var wait = function (test, ms) { return new Promise(function (ok) { var t0 = Date.now(), t = setInterval(function () { var v = test(); if (v || Date.now() - t0 > ms) { clearInterval(t); ok(v || null); } }, 80); }); };
  var go = function (h) { moved = Date.now(); if (location.hash === h) return; location.hash = h; };
  var vis = ''; try { vis = localStorage.getItem('rose_chat_v') || ''; if (!vis) { vis = 'v' + Date.now().toString(36) + Math.random().toString(36).slice(2, 10); localStorage.setItem('rose_chat_v', vis); } } catch (e) { vis = 'v' + Math.random().toString(36).slice(2) + 'xxxxxxx'; }
  try { if (!sessionStorage.getItem('rose_vlink')) { sessionStorage.setItem('rose_vlink', '1'); D.rpc('link_shop_visitor', { p_slug: D.SLUG, p_chat: vis, p_vid: D.vid }).catch(function () {}); } } catch (e) {}

  // what the product really has; the words MIRA reads and the card shows
  function xt(p) { var o = {}, n = 0; (p.options || []).forEach(function (v) { var e = D.extra(p, v); if (e) { o[v] = e; n = 1; } }); return n ? o : null; }
  function pack(p) {
    known[p.id] = p; var w = D.whole(p), s = p.specs || {}, d = [];
    Object.keys(s).forEach(function (k) { if (k.charAt(0) !== '_' && typeof s[k] === 'string') d.push(k + ': ' + s[k]); });
    return { id: p.id, name: p.name, price: +p.price, old: +p.old_price > +p.price ? +p.old_price : 0, stock: p.stock == null ? null : +p.stock, sizes: (p.options || []).slice(0, 14), colours: C.of(p).map(function (c) { return c.n; }), extra: xt(p), img: U.pic(C.pic(p, ''), 260, 300), whole: w ? w.price + ' Tk each from ' + w.from + ' pieces' : '', more: d.join('; ').slice(0, 400) };
  }
  // every word is asked by itself; the product that has most of the words comes first
  var OUT = /^(আছে|আছেন|কি|কী|দেখান|দেখাও|দাম|কত|একটা|একটু|আমার|আমি|চাই|লাগবে|নিব|নেব|জন্য|ভালো|the|a|for|show|me|price|have|do|you|any)$/i;
  function find(q) {
    var max = +q.max_price || 0, fit = function (l) { return max ? l.filter(function (p) { return +p.price <= max; }) : l; }, few = function (r) { return fit(r).slice(0, 4).map(pack); }; // Dec 30 2026: "২০০০ টাকার মধ্যে"
    if (q.offers && !(q.bangla || '').trim()) return D.list({ offer: 1, limit: max ? 40 : 4 }).then(few);
    var ws = ((q.bangla || '') + ' ' + (q.english || '')).replace(/[^\p{L}\p{M}\p{N}\s-]/gu, ' ').split(/\s+/).filter(function (w) { return w.length > 1 && !OUT.test(w); });
    ws = ws.filter(function (w, i) { return ws.indexOf(w) === i; }).slice(0, 8); if (!ws.length) return D.list({ limit: max ? 60 : 4 }).then(few);
    return Promise.all(ws.map(function (w) { return D.list({ q: w.replace(/s$/i, '') || w, limit: 30, offer: q.offers ? 1 : 0 }).catch(function () { return []; }); })).then(function (ls) {
      var by = {}; ls.map(fit).forEach(function (l) { var f = 1 / Math.sqrt(l.length || 1); l.forEach(function (p) { (by[p.id] = by[p.id] || { p: p, n: 0 }).n += 1 + f; }); }); // a rare word says more than a common one
      var a = Object.keys(by).map(function (k) { return by[k]; }).sort(function (x, y) { return y.n - x.n; }); var best = a[0] ? a[0].n : 0;
      return a.filter(function (x) { return x.n >= best * 0.55; }).slice(0, 4).map(function (x) { return pack(x.p); });
    });
  }
  var one = function (id) { return known[id] ? Promise.resolve(known[id]) : D.some([id]).then(function (r) { return r[0] || null; }); };

  var formOpen = function () { return location.hash === '#/checkout' && !!$('co') && !!$('bill') && !!$('bill').firstChild; };
  function put(id, v) { var e = $(id); if (!e) return; e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); }
  function state() {
    if (!formOpen()) return { open: false };
    var o = F.read(), bad = F.bad(o), t = U.sums(known), dl = D.delivery(F.dhaka(), t.kg);
    var items = D.chosen().map(function (c) { var p = known[c.id] || {}; return { name: p.name, opt: C.say(c.opt), q: c.q, sum: D.each(p, c.opt, D.pickQ(c.id)) * c.q }; });
    var on = document.querySelector('[data-pay].on'), pay = on ? on.dataset.pay : 'cod', nt = $('note');
    var need = []; if (bad.Name) need.push(o.name ? 'full name (first and last part)' : 'full name'); if (bad.Phone) need.push('mobile number (11 digits, 01…)'); if (bad.Addr) need.push(o.address ? 'fuller address (house, road or village, area)' : 'house, road or village, area'); if (bad.Mail) need.push('a correct Gmail, or empty');
    var ask = []; if (!o.district) ask.push('district (জেলা)'); if (!o.upazila) ask.push('upazila or thana (উপজেলা / থানা)');
    return { open: true, name: o.name, mobile: o.phone, address: o.address, district: o.district, upazila: o.upazila, items: items, delivery: dl, total: t.sub + dl, inDhaka: F.dhaka(), pay: pay, need: need, ask: ask, ok: { name: !bad.Name, mobile: !bad.Phone, address: !bad.Addr, district: !!o.district, upazila: !!o.upazila }, note: nt ? nt.textContent.trim() : '' };
  }
  function fill(a) {
    if (!formOpen()) return Promise.resolve({ open: false });
    if (a.name) put('fName', String(a.name).slice(0, 80)); if (a.mobile) put('fPhone', String(a.mobile)); if (a.address) put('fAddr', String(a.address).slice(0, 300));
    if (a.district) { var hit = window.SHOPCHAT_PLACE.district(window.MRF_BD, a.district); if (hit) { var dv = window.MRF_BD[hit[0]], ds = dv[2][hit[1]][0]; if ($('fDist').value !== ds) { $('fDiv').value = dv[0]; $('fDiv').onchange(); $('fDist').value = ds; $('fDist').onchange(); } } }
    return (a.upazila ? window.SHOPCHAT_PLACE.upazila($('fUpz'), $('fUpzT'), '__', a.upazila) : new Promise(function (ok) { setTimeout(ok, 60); })).then(state);
  }
  function open(id, size, colour, q, also) {
    return one(id).then(function (p) {
      if (!p) return { error: 'this product is not here any more' }; if (p.stock != null && +p.stock <= 0) return { error: 'out of stock' };
      var same = function (l, v) { v = String(v || '').trim().toLowerCase(); return l.filter(function (x) { return String(x).toLowerCase() === v || String(C.word(x)).toLowerCase() === v; })[0]; };
      var sz = p.options || [], cl = C.of(p).map(function (c) { return c.n; }), s = same(sz, size), c = same(cl, colour);
      if (!s && sz.length === 1) s = sz[0]; if (!c && cl.length === 1) c = cl[0];
      if (sz.length && !s) return { need: 'size', choose: sz }; if (cl.length && !c) return { need: 'colour', choose: cl };
      var opt = C.join(s, c), was = formOpen() ? F.read() : null, at = -1; q = Math.max(1, Math.min(99, Math.round(+q) || 1));
      D.cart.forEach(function (x, i) { if (x.id === id && x.opt === opt) at = i; }); if (at >= 0) D.setQ(at, q, p); else D.add(p, opt, q);
      if (!D.cart.some(function (x) { return x.id === id && x.opt === opt; })) return { error: 'not enough in stock' };
      if (!also) mine = []; mine = mine.filter(function (m) { return m.id !== id || m.opt !== opt; }).concat({ id: id, opt: opt }); // only what was talked about is ordered; the rest of the cart waits
      D.cart.forEach(function (x, i) { D.tick(i, mine.some(function (m) { return m.id === x.id && m.opt === x.opt; })); }); U.frame(); D.seen('cart', { id: p.id, name: p.name, amount: +p.price * q });
      var again = location.hash === '#/checkout'; moved = Date.now(); if (again) { $('app').innerHTML = ''; window.dispatchEvent(new Event('hashchange')); } else go('#/checkout');
      return wait(formOpen, 9000).then(function (ok) {
        if (!ok) return { error: 'the order form did not open, try again' };
        return D.some(D.cart.map(function (x) { return x.id; }).filter(function (x) { return !known[x]; })).then(function (r) { r.forEach(function (x) { known[x.id] = x; }); return was ? fill({ name: was.name, mobile: was.phone, address: was.address, district: was.district, upazila: was.upazila }) : state(); });
      });
    });
  }
  // presses the shop's own button and tells what came of it
  function send() {
    if (!formOpen()) return Promise.resolve({ ok: false, why: 'the order form is not open' }); var st = state(); if (st.need.length) return Promise.resolve({ ok: false, why: 'still missing: ' + st.need.join(', ') });
    if (st.pay !== 'cod') return Promise.resolve({ ok: false, why: 'they chose to pay first; they finish this in the form themselves' });
    moved = Infinity; if ($('note')) $('note').textContent = ''; $('go').click(); var total = st.total;
    return wait(function () {
      var m = /^#\/done\/(\d+)/.exec(location.hash); if (m) return { ok: true, no: m[1], total: total }; if ($('cf')) return { ok: false, code: true, why: 'a 6 digit code went to their phone by SMS; they must type it on the screen themselves' };
      var n = $('note'), b = $('go'); if (n && n.textContent.trim() && b && !b.disabled) return { ok: false, why: n.textContent.trim() }; if (document.querySelector('#co .fd.bad')) return { ok: false, why: 'something in the form is not right: ' + document.querySelector('#co .fd.bad em').textContent }; return null;
    }, 30000).then(function (r) { moved = Date.now(); if (r && r.ok) mine = []; return r || { ok: false, why: 'no answer from the shop yet; look in My orders before trying again' }; });
  }
  H = window.SHOPCHAT_HOST = {
    pass: window.MRF_AUTH.pass, google: window.MRF_AUTH.google, byId: function (id) { return one(id).then(function (p) { return p ? pack(p) : null; }); }, // Dec 30 2026: who comes back, reviews
    slug: D.SLUG, url: D.URL, key: D.KEY, visitor: vis, en: EN, name: function () { return S().name || 'SILKZO'; }, logo: function () { return S().logo_url || ''; }, whatsapp: function () { return S().whatsapp || S().phone || ''; }, round: true, BD: window.MRF_BD, upzId: 'fUpz',
    find: find, open: open, fill: fill, state: state, send: send, tk: U.tk, bn: U.bn, sizeSay: C.say, page: function (id) { go('#/p/' + id); }, orders: function () { go('#/orders'); }, done: function () { var m = /^#\/done\/(\d+)/.exec(location.hash); return m ? m[1] : ''; },
    now: function () { var m = /^#\/p\/([0-9a-f-]{36})/.exec(location.hash); return m ? one(m[1]).then(function (p) { return p ? pack(p) : null; }) : Promise.resolve(null); },
    moved: function () { return Date.now() - moved < 1800; }, dark: function () { return document.documentElement.classList.contains('dark'); }
  };
})();
