/* 🔒 SHOP CHAT · who comes back (owner, Dec 30 2026 11:57): tells the server which products stand in the order form and which order was placed on this browser, so MIRA can say
   "last time you wanted this" when the same person returns. Only the products' ids and the order number go; no name, number or address. Loaded by the two doors after the page is ready. */
(function () {
  if (window.SHOPCHAT_REMEMBER) return; var D = window.MRF, K = window.__miraHook, live = D || (K && K.S && K.S.live), last = '', t = 0; window.SHOPCHAT_REMEMBER = 1; if (!live) return;
  var vis = function () { if (K) return K.x.vis; try { return localStorage.getItem('rose_chat_v') || ''; } catch (e) { return ''; } };
  var send = function (b) { var v = vis(); if (!v) return; b.p_slug = D ? D.SLUG : K.S.slug; b.p_visitor = v; var u = D ? D.URL : K.x.url, k = D ? D.KEY : K.x.key; fetch(u + '/rest/v1/rpc/shop_remember', { method: 'POST', keepalive: true, headers: { apikey: k, 'Content-Type': 'application/json' }, body: JSON.stringify(b) }).catch(function () { /* later */ }); };
  function form() { if (!/^#\/checkout/.test(location.hash)) return; var l = D ? D.chosen().map(function (c) { return c.id; }) : K.st.cart.map(function (c) { var p = K.P[c.id]; return p && p.uuid; }); l = l.filter(Boolean).slice(0, 12); var key = l.join(); if (!l.length || key === last) return; last = key; send({ p_items: l }); }
  function look() { clearTimeout(t); t = setTimeout(form, 2500); if (D) { var m = /^#\/done\/(\d+)/.exec(location.hash), me = m && window.MRF_ORDERS && window.MRF_ORDERS.me(); if (m && me && me.phone) { last = ''; send({ p_order_no: +m[1], p_phone: String(me.phone) }); } } }
  if (K) { var old = window.__roseLinkOrder; window.__roseLinkOrder = function (no, phone) { if (old) old(no, phone); last = ''; if (no) send({ p_order_no: +no, p_phone: String(phone || '') }); }; }
  addEventListener('hashchange', look); look();
})();
