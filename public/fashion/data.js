/* MY ROSE FASHION · the shop's data: only what every visitor may read (the database rules decide, never this page) */
window.MRF = (function () {
  var URL_ = 'https://ukgwipazzjstjkdfaozg.supabase.co', KEY = 'sb_publishable_CRMgURG899vqIqUIsADWgw_p90ZliES', SLUG = 'my-rose-fashion', PER = 24;
  var CARD = 'id,name,price,old_price,stock,images,options,option_prices,category_id,on_offer,specs,weight_kg';
  var H = { apikey: KEY, 'Content-Type': 'application/json' };
  // while the shop is hidden (store_hidden) only we may read it: the reading goes with the signed-in person's own pass
  function hd(x) { var A = window.MRF_AUTH; return (A ? A.pass() : Promise.resolve('')).then(function (at) { return Object.assign({}, H, at ? { Authorization: 'Bearer ' + at } : {}, x || {}); }); }
  function get(q, count) {
    return hd(count ? { Prefer: 'count=exact' } : null).then(function (h) { return fetch(URL_ + '/rest/v1/' + q, { headers: h }); }).then(function (r) {
      if (!r.ok) throw new Error('read ' + r.status);
      return r.json().then(function (j) { if (!count) return j; var t = (r.headers.get('content-range') || '').split('/')[1]; return { rows: j, total: t && t !== '*' ? +t : null }; });
    });
  }
  function rpc(name, body, keep) {
    return fetch(URL_ + '/rest/v1/rpc/' + name, { method: 'POST', headers: H, keepalive: !!keep, body: JSON.stringify(body) }).then(function (r) {
      return r.text().then(function (t) { var j = null; try { j = t ? JSON.parse(t) : null; } catch (e) {} if (!r.ok) throw new Error((j && j.message) || 'আবার চেষ্টা করুন'); return j; });
    });
  }
  var store = null, cats = [], EN = window.MRF_LANG && window.MRF_LANG.en;
  // English on: the product's own English name and details (written in the product form) take the place of the Bangla ones
  function say(p) { if (!p) return p; var s = p.specs || {}; p.nameB = p.name; if (EN) { if (s._en) p.name = s._en; if (s._den) { p.description = s._den; p.short_description = ''; } } return p; }
  // the whole first screen in one question; the last answer is kept on this phone, so the shop is on the screen at once and is refreshed behind it
  var HOME = 'mrf_home2', home = null;
  function take(j) {
    store = j.store; cats = j.cats; cats.forEach(function (x) { var n = String(x.name).split('|'); x.nameB = n[0].trim(); x.nameE = (n[1] || '').trim(); x.name = EN ? x.nameE || window.MRF_LANG.T(x.nameB) : x.nameB; x.n = +x.n || 0; });
    cats.forEach(function (x) { x.all = x.n + cats.reduce(function (a, c) { return a + (c.parent_id === x.id ? +c.n : 0); }, 0); if (!x.pic) { var k = cats.filter(function (c) { return c.parent_id === x.id && c.pic; })[0]; if (k) x.pic = k.pic; } });
    ['offer', 'whole', 'all'].forEach(function (k) { j[k].forEach(say); }); home = j; return { store: store, cats: cats };
  }
  function kept() { try { var t = localStorage.getItem(HOME); return t ? take(JSON.parse(t)) : null; } catch (e) { return null; } }
  function open() {
    return hd().then(function (h) { return fetch(URL_ + '/rest/v1/rpc/fashion_start', { method: 'POST', headers: h, body: JSON.stringify({ p_slug: SLUG }) }); }).then(function (r) { if (!r.ok) throw new Error('read ' + r.status); return r.text(); }).then(function (t) {
      var j = JSON.parse(t), old = ''; try { old = localStorage.getItem(HOME) || ''; } catch (e) {}
      if (!j.store) { try { localStorage.removeItem(HOME); } catch (e) {} var no = new Error('closed'); no.closed = 1; throw no; }
      try { localStorage.setItem(HOME, t); } catch (e) {} var r = take(j); r.same = t === old; return r;
    });
  }
  function family(id) { var out = [id], i = 0; while (i < out.length) { cats.forEach(function (c) { if (c.parent_id === out[i] && out.indexOf(c.id) < 0) out.push(c.id); }); i++; } return out; }
  /* one page of products at a time, asked from the database: 100 or 100,000 products, the page stays as light */
  function list(o) {
    var q = 'store_products?select=' + CARD + '&store_id=eq.' + store.id + '&active=eq.true';
    if (o.cat) q += '&category_id=in.(' + family(o.cat).join(',') + ')';
    if (o.offer) q += '&or=(on_offer.eq.true,old_price.gt.0)';
    if (o.whole) q += '&specs->>_wp=not.is.null';
    if (o.size) q += '&options=cs.' + encodeURIComponent('{"' + o.size.replace(/["\\]/g, '') + '"}');
    (o.q || '').replace(/[(),"\\*%:]/g, ' ').trim().split(/\s+/).filter(Boolean).slice(0, 5).forEach(function (w) { q += '&or=' + encodeURIComponent('(name.ilike.*' + w + '*,sku.ilike.*' + w + '*,specs->>_en.ilike.*' + w + '*)'); });
    q += '&order=' + (o.sort === 'low' ? 'price.asc,id' : o.sort === 'high' ? 'price.desc,id' : 'created_at.desc,sort.asc,id') + '&limit=' + (o.limit || PER) + '&offset=' + (o.from || 0);
    return get(q, !o.from && !o.limit).then(function (r) { (r.rows || r).forEach(say); return r; });
  }
  function some(ids) { return ids.length ? get('store_products?select=' + CARD + '&active=eq.true&store_id=eq.' + store.id + '&id=in.(' + ids.join(',') + ')').then(function (r) { r.forEach(say); return r; }) : Promise.resolve([]); }
  function one(id) { return get('store_products?select=' + CARD + ',description,short_description,sku,options_label,return_days,created_at&store_id=eq.' + store.id + '&id=eq.' + encodeURIComponent(id)).then(function (r) { return say(r[0]) || null; }); }
  /* only real reviews: written by buyers, shown after the shop's OK */
  function reviews(id) { return get('store_reviews?select=id,name,stars,body,reply,created_at&store_id=eq.' + store.id + '&product_id=eq.' + id + '&approved=eq.true&order=created_at.desc&limit=100'); }
  function reviewPics(ids) { return ids.length ? get('store_reviews?select=id,photos&store_id=eq.' + store.id + '&id=in.(' + ids.join(',') + ')') : Promise.resolve([]); }
  // ---- prices: the wholesale price counts from _wm pieces of one product (all sizes together); the server works it out again by itself
  function whole(p) { var s = p.specs || {}, w = +s._wp, m = +s._wm; return w > 0 && w < +p.price && m >= 2 ? { price: w, from: m } : null; }
  function extra(p, opt) { var o = p.option_prices || {}; opt = o[opt] ? opt : window.MRF_COL.size(opt); return opt && +o[opt] > 0 ? +o[opt] : 0; }
  function each(p, opt, allq) { var w = whole(p); return (w && allq >= w.from ? w.price : +p.price) + extra(p, opt); }
  function delivery(dhaka, kg) { var b = +(dhaka ? store.delivery_inside : store.delivery_outside) || 0, k = +(dhaka ? store.delivery_kg_inside : store.delivery_kg_outside) || 0; return b + (kg > 1 ? Math.ceil(kg - 1 - 1e-9) * k : 0); }
  // ---- cart (kept on this phone)
  var cart = []; try { cart = JSON.parse(localStorage.getItem('mrf_cart')) || []; } catch (e) {}
  function keep() { try { localStorage.setItem('mrf_cart', JSON.stringify(cart)); } catch (e) {} }
  function qtyOf(id) { return cart.reduce(function (a, c) { return a + (c.id === id ? c.q : 0); }, 0); }
  function add(p, opt, q) {
    var room = (p.stock == null ? 9999 : +p.stock) - qtyOf(p.id), line = cart.filter(function (c) { return c.id === p.id && c.opt === opt; })[0];
    q = Math.min(q, room, 99 - (line ? line.q : 0)); if (q < 1) return 0;
    if (line) { line.q += q; delete line.off; } else cart.push({ id: p.id, opt: opt, q: q });
    keep(); return q;
  }
  function setQ(i, q, p) { var c = cart[i]; if (!c) return; var room = (p && p.stock != null ? +p.stock : 9999) - (qtyOf(c.id) - c.q); q = Math.min(Math.max(0, q), 99, room); if (q) c.q = q; else cart.splice(i, 1); keep(); }
  var chosen = function () { return cart.filter(function (c) { return !c.off; }); };
  function pickQ(id) { return cart.reduce(function (a, c) { return a + (c.id === id && !c.off ? c.q : 0); }, 0); }
  function tick(i, on) { cart.forEach(function (c, k) { if (i < 0 || k === i) { if (on) delete c.off; else c.off = 1; } }); keep(); }
  function only(id, opt) { cart.forEach(function (c) { if (c.id === id && c.opt === opt) delete c.off; else c.off = 1; }); keep(); }
  function bought() { for (var i = cart.length - 1; i >= 0; i--) if (!cart[i].off) cart.splice(i, 1); cart.forEach(function (c) { delete c.off; }); keep(); }
  // ---- small lists kept on this phone: liked and looked at (newest first)
  function bag(key, max) { var a = []; try { a = JSON.parse(localStorage.getItem(key)) || []; } catch (e) {} var save = function () { try { localStorage.setItem(key, JSON.stringify(a)); } catch (e) {} }; return { all: function () { return a.slice(); }, has: function (id) { return a.indexOf(id) >= 0; }, put: function (id) { a = [id].concat(a.filter(function (x) { return x !== id; })).slice(0, max); save(); }, cut: function (id) { a = a.filter(function (x) { return x !== id; }); save(); }, clear: function () { a = []; save(); } }; }
  function empty() { cart.length = 0; keep(); }
  // ---- visits (the dashboard's VISITORS)
  var vid = ''; try { vid = localStorage.getItem('rose_vid') || ''; if (!vid) { vid = 'v' + Date.now().toString(36) + Math.random().toString(36).slice(2, 10); localStorage.setItem('rose_vid', vid); } } catch (e) { vid = 'v' + Math.random().toString(36).slice(2, 12); }
  function seen(ev, d) {
    d = d || {}; var ua = navigator.userAgent || '', r = (document.referrer || '').toLowerCase();
    var src = /FBAN|FBAV|Messenger/.test(ua) || /facebook|fb\.|messenger/.test(r) || /fbclid/.test(location.search) ? 'facebook' : /whatsapp|wa\.me/.test(r) ? 'whatsapp' : /google/.test(r) ? 'google' : /tiktok/.test(r) ? 'tiktok' : !r || r.indexOf(location.host) >= 0 ? 'direct' : 'other';
    rpc('log_store_visit', { p_slug: SLUG, p_visitor: vid, p_ev: ev, p_path: '/fashion' + (location.hash || '#/').slice(0, 150), p_product: d.id || null, p_name: d.name || null, p_amount: d.amount || null, p_source: src, p_ad: false, p_device: /Mobi|Android|iPhone/i.test(ua) ? 'phone' : 'computer', p_city: null }, true).catch(function () {});
  }
  return { URL: URL_, KEY: KEY, SLUG: SLUG, PER: PER, open: open, list: list, some: some, one: one, reviews: reviews, reviewPics: reviewPics, home: function () { return home; }, kept: kept, rpc: rpc, whole: whole, extra: extra, each: each, delivery: delivery, cart: cart, qtyOf: qtyOf, add: add, setQ: setQ, empty: empty, chosen: chosen, pickQ: pickQ, tick: tick, only: only, bought: bought, love: bag('mrf_love', 60), saw: bag('mrf_seen', 40), seen: seen, vid: vid };
})();
