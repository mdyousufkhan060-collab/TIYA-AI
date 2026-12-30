/* 🔒 SHOP CHAT (owner MD YOUSUF KHAN, Dec 29 2026 15:53, 16:34): one chat box where a buyer talks with MIRA or writes to her. She finds the product and shows it, opens the
   order form, writes what the buyer says, and the order goes only after the buyer's clear yes (this page checks that too, not only MIRA).
   The shop's pages are reached only through window.SHOPCHAT_HOST (host-*.js). Server: functions/shop-talk; no key ever comes here, only a short pass for one talk.
   No voice is recorded; the words go to the shop's INBOX. Falls back to the normal written chat (rose-chat) when there is no AI. */
(function () {
  'use strict';
  var H = window.SHOPCHAT_HOST; if (!H || window.SHOPCHAT) return;
  var API = H.url + '/functions/v1/shop-talk', OLD = H.url + '/functions/v1/rose-chat', WS = 'wss://generativelanguage.googleapis.com/ws/google.ai.generativelanguage.v1beta.GenerativeService.BidiGenerateContentConstrained?access_token=';
  var T = function (bn, en) { return H.en ? en : bn; }, box = null, root = null, el = {}, ai = null, noMic = false, call = null, codes = {}, codeN = 0, form = null, turnNo = 0, changed = -1, heard = '', busy = false, seen = {}, lastAt = '', pollT = 0, tickT = 0, talked = [], redoT = 0, redos = 0, closing = 0, greeted = false, R = { list: [], signed: false }, rev = null, off = null, more = null;
  var MIC = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15a3 3 0 0 0 3-3V6a3 3 0 0 0-6 0v6a3 3 0 0 0 3 3zm5-3a5 5 0 0 1-10 0H5a7 7 0 0 0 6 6.920V22h2v-3.080A7 7 0 0 0 19 12z"/></svg>', STOP = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6h12v12H6z"/></svg>';
  function mk(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
  function post(u, b, keep) { return fetch(u, { method: 'POST', keepalive: !!keep, headers: { 'Content-Type': 'application/json', apikey: H.key }, body: JSON.stringify(b) }).then(function (r) { return r.json(); }); }
  var DEMO = T('এটা ডেমো দোকান, শুধু দেখার জন্য। এখানে চ্যাট আর মুখে কথা কাজ করে না। আপনার নিজের দোকানে কাস্টমার এখানে লিখে বা 🎤 চেপে কথা বলে পণ্য খুঁজতে আর অর্ডার দিতে পারবে।', 'This is a demo shop, only to look at. Chat and voice do not work here. In your own shop your customers write or press 🎤 here to find products and order.');
  var ask = function (b, keep) { b.slug = H.slug; b.visitor = H.visitor; return (H.pass ? H.pass().catch(function () { return ''; }) : Promise.resolve('')).then(function (p) { if (p) b.pass = p; if (greeted) b.greeted = true; return post(API, b, keep); }); }; // the pass says who is signed in; the server asks Google's own record
  var down = function () { el.ms.scrollTop = el.ms.scrollHeight; };
  function add(e) { el.ms.appendChild(e); down(); return e; }
  // addresses in her answer become links; nothing in a text is ever read as page code
  function text(e, t) { e.textContent = ''; String(t).split(/(https?:\/\/[^\s<>"']+)/).forEach(function (x, i) { if (i % 2) { var a = mk('a', '', x.replace(/^https?:\/\//, '')); a.href = x; a.target = '_blank'; a.rel = 'noopener'; e.appendChild(a); } else e.append(x); }); }
  function say(me, t) { var e = mk('div', me ? 'u' : 'b'); text(e, t); return add(e); }
  function note(t, links) { var e = mk('div', 'sn', t + ' '); (links || []).forEach(function (l) { var a = mk('a', '', l[0]); a.href = l[1]; e.append(' ', a); }); return add(e); }

  // ---- products on the screen
  function code(p) { for (var k in codes) if (codes[k].id === p.id) { codes[k] = p; return k; } k = 'p' + (++codeN % 90 + 1); codes[k] = p; return k; }
  function cards(l) {
    var w = mk('div', 'ps'); l.forEach(function (p) {
      var c = mk('div', 'p' + (l.length === 1 ? ' s' : '')), a = mk('button', 'im'), t = mk('div', 't'), pr = mk('div', 'pr', H.tk(p.price)), pick = '', col = ''; a.type = 'button'; a.setAttribute('aria-label', p.name);
      if (p.img) { var im = mk('img'); im.src = p.img; im.alt = ''; im.loading = 'lazy'; im.onload = down; a.appendChild(im); } a.onclick = function () { H.page(p.id); if (innerWidth <= 1000) hide(true); };
      if (p.old) pr.appendChild(mk('s', '', H.tk(p.old))); t.append(mk('b', '', p.name), pr); c.append(a, t);
      var row = function (vals, set) { if (!vals.length) return; var z = mk('div', 'sz'); vals.slice(0, 8).forEach(function (v) { var b = mk('button', '', H.sizeSay(v) + (p.extra && p.extra[v] ? ' +' + H.tk(p.extra[v]) : '')); b.type = 'button'; b.onclick = function () { [].forEach.call(z.children, function (x) { x.className = ''; }); b.className = 'on'; set(v); }; z.appendChild(b); }); t.appendChild(z); };
      if (p.stock != null && p.stock <= 0) t.appendChild(mk('span', 'out', T('স্টক শেষ', 'Out of stock')));
      else { if (l.length === 1) { row(p.sizes, function (v) { pick = v; }); row(p.colours, function (v) { col = v; }); } var g = mk('button', 'go', T('অর্ডার করুন', 'Order now')); g.type = 'button';
        g.onclick = function () { g.disabled = true; H.open(p.id, pick, col, 1, false).then(function (r) { g.disabled = false; opened(r); if (!r.open && r.need && l.length > 1) return cards([p]); if (!r.open && r.need) return note(r.need === 'colour' ? T('আগে রং বাছুন।', 'Choose a colour first.') : /size/i.test(r.need) ? T('আগে সাইজ বাছুন।', 'Choose a size first.') : T('আগে একটা বাছুন: ', 'Choose first: ') + r.need); if (r.error) return note(T('এখন নেওয়া যাচ্ছে না। আবার চেষ্টা করুন।', 'Not possible right now. Please try again.')); tell('The buyer pressed the order button of ' + p.name + (pick ? ', size ' + pick : '') + '. The order form is open. Go on: ask what is still missing: ' + r.need.concat(r.ask).join(', ') + '.'); }); }; t.appendChild(g); }
      w.appendChild(c);
    }); add(w);
  }
  var brief = function (p) { return { code: code(p), name: p.name, price: p.price, was: p.old || undefined, stock: p.stock == null ? 'in stock' : p.stock > 0 ? (p.stock < 10 ? 'only ' + p.stock + ' left' : 'in stock') : 'OUT OF STOCK', sizes: p.sizes, size_word: p.word || undefined, more_for_size: p.extra || undefined, colours: p.colours, wholesale: p.whole || undefined, details: p.more || 'nothing more is written' }; };

  // ---- the order form in the chat: a window on the shop's REAL form behind it, both always say the same
  function formCard() {
    var f = mk('div', 'f'), h = mk('h4', '', T('অর্ডার ফর্ম', 'Order form')), who = mk('em'); h.appendChild(who); f.appendChild(h); f.who = who; f.i = {};
    [['name', T('পুরো নাম', 'Full name'), 'input'], ['mobile', T('মোবাইল নম্বর', 'Mobile number'), 'input'], ['address', T('বাসা / রোড / গ্রাম, এলাকা', 'House / road / village, area'), 'textarea'], ['district', T('জেলা', 'District'), 'input'], ['upazila', T('উপজেলা / থানা', 'Upazila / thana'), 'input']].forEach(function (x) {
      var l = mk('label'), i = mk(x[2]); l.append(mk('span', '', x[1]), i); if (x[0] === 'mobile') { i.type = 'tel'; i.inputMode = 'numeric'; } if (x[2] === 'textarea') i.rows = 2; i.autocomplete = x[0] === 'name' ? 'name' : x[0] === 'mobile' ? 'tel' : x[0] === 'address' ? 'street-address' : 'off';
      if (x[0] === 'district' || x[0] === 'upazila') { l.classList.add('hf'); var dl = mk('datalist'); dl.id = 'sc_' + x[0]; i.setAttribute('list', dl.id); l.appendChild(dl); i.onfocus = function () { dl.textContent = ''; var L = []; if (x[0] === 'district') H.BD.forEach(function (d) { L = L.concat(d[2]); }); else { var z = document.getElementById(H.upzId); L = z ? window.SHOPCHAT_PLACE.list(z, H.upzId === 'fUpz' ? (z.querySelector('option[value="__other"]') ? '__other' : '__') : '') : []; } L.forEach(function (d) { var o = mk('option'); o.value = H.en ? d[0].trim() : (d[1] || d[0]).trim(); dl.appendChild(o); }); }; i.onchange = function () { if (!i.value.trim()) return; var o = {}; o[x[0]] = i.value; changed = turnNo; heard = ''; H.fill(o).then(function (r) { i.typed = 0; draw(r); }); }; i.oninput = function () { i.typed = 1; }; form2(x[0], i); f.appendChild(l); return; }
      i.oninput = function () { var o = {}; o[x[0]] = i.value || ' '; changed = turnNo; heard = ''; H.fill(o).then(draw); }; f.i[x[0]] = i; f.appendChild(l);
    });
    f.sum = mk('div'); f.sum.style.cssText = 'display:grid;gap:7px'; f.er = mk('div', 'er'); f.go = mk('button', 'go', T('অর্ডার কনফার্ম করুন', 'Confirm order')); f.go.type = 'button'; f.go.onclick = function () { place(true); }; f.append(f.sum, f.er, f.go); return f;
  }
  function form2(k, i) { formX[k] = i; } var formX = {};
  function opened(r) { if (!r || !r.open) return; if (!form || !form.isConnected) form = formCard(); add(form); changed = turnNo; heard = ''; draw(r); }
  function draw(s) {
    s = s && s.open !== undefined ? s : H.state(); if (!form) return s; form.hidden = !s.open; if (!s.open) return s;
    var next = !s.ok.name ? 'name' : !s.ok.mobile ? 'mobile' : !s.ok.address ? 'address' : '';
    ['name', 'mobile', 'address'].forEach(function (k) { var i = form.i[k]; if (root.activeElement !== i && i.value !== s[k]) i.value = s[k]; i.parentNode.className = s.ok[k] ? 'ok' : k === next ? 'now' : ''; });
    ['district', 'upazila'].forEach(function (k) { var i = formX[k], v = s[k] || ''; if (!H.en && v) { var L = k === 'district' ? [].concat.apply([], H.BD.map(function (d) { return d[2]; })) : (function () { var z = document.getElementById(H.upzId); return z ? window.SHOPCHAT_PLACE.list(z, '') : []; })(), m = L.filter(function (d) { return d[0] === v; })[0]; if (m && m[1]) v = m[1].trim(); } if (root.activeElement !== i && !i.typed && i.value !== v) i.value = v; i.parentNode.className = 'hf ' + (s.ok[k] ? 'ok' : !next && call ? 'now' : ''); });
    var key = JSON.stringify([s.items, s.delivery, s.total, s.pay, s.discount]); if (form.key !== key) { form.key = key; form.sum.textContent = ''; var li = function (a, b, c) { var d = mk('div', 'li' + (c || '')); d.append(mk('span', '', a), mk('b', '', b)); form.sum.appendChild(d); };
      s.items.forEach(function (x) { li(x.name + (x.opt ? ' · ' + x.opt : '') + ' × ' + H.bn(x.q), H.tk(x.sum)); }); li(T('ডেলিভারি', 'Delivery') + ' · ' + (s.inDhaka ? T('ঢাকার ভিতরে', 'inside Dhaka') : T('ঢাকার বাইরে', 'outside Dhaka')), H.tk(s.delivery)); if (s.discount) li(T('ছাড়', 'Discount'), '-' + H.tk(s.discount)); li(T('মোট', 'Total'), H.tk(s.total), ' tt'); }
    form.who.textContent = call ? T('MIRA লিখছে', 'MIRA is writing') : ''; return s;
  }
  var working = null;
  function place(tap) {
    if (working) return working; if (!form) return Promise.resolve({ ok: false, why: 'the order form is not open' });
    var s = draw(); if (s.need && s.need.length) { form.er.textContent = !s.ok.name ? T('পুরো নাম লিখুন (প্রথম ও শেষ অংশ)।', 'Write the full name (first and last).') : !s.ok.mobile ? T('১১ সংখ্যার মোবাইল নম্বর দিন।', 'Write the 11 digit mobile number.') : T('ঠিকানাটা আরেকটু পুরো করে দিন।', 'Write the address a little fuller.'); return Promise.resolve({ ok: false, why: 'still missing: ' + s.need.join(', ') }); }
    if (s.pay && s.pay !== 'cod') { if (innerWidth <= 1000) hide(true); return Promise.resolve({ ok: false, why: 'they pay first: they finish it in the shop\'s form themselves' }); }
    form.er.textContent = ''; form.go.disabled = true; form.go.textContent = T('অর্ডার হচ্ছে…', 'Placing…');
    return working = H.send().then(function (r) {
      working = null; if (!form) return r; form.go.disabled = false; form.go.textContent = T('অর্ডার কনফার্ম করুন', 'Confirm order');
      if (r.ok) finished(r); else if (r.code) { form.er.textContent = T('মোবাইলে যাওয়া কোডটা স্ক্রিনে লিখুন।', 'Type the code sent to your phone.'); awaitCode(); } else form.er.textContent = /^[\x00-\x7f]*$/.test(r.why) ? T('হয়নি, আবার চাপুন।', 'Not done, press again.') : r.why;
      if (tap) tell(r.ok ? 'The buyer pressed the order button. The order is done, number ' + r.no + '. Thank them.' : 'The buyer pressed the order button. It did not go through: ' + r.why); return r;
    });
  }
  function finished(r) { if (form) { form.remove(); form = null; } var d = mk('div', 'dn'); d.appendChild(mk('h4', '', T('✓ অর্ডার হয়ে গেছে', '✓ Order placed'))); var li = function (a, b) { var x = mk('div', 'li'); x.append(mk('span', '', a), mk('b', '', b)); d.appendChild(x); }; li(T('অর্ডার নম্বর', 'Order number'), '#' + r.no); if (r.total) li(T('মোট', 'Total'), H.tk(r.total)); add(d); }
  function awaitCode() { var t = setInterval(function () { var n = H.done(); if (n) { clearInterval(t); finished({ no: n }); tell('The code was right. The order is done, number ' + n + '. Thank them.'); } else if (!form) clearInterval(t); }, 700); }

  // ---- 🔒 Dec 30 2026 11:57-11:58 (owner): he comes back: what he left or bought last time; a real buyer signed in with Gmail gives his review here
  function back(r, hi) {
    R.list = r.reviews || []; R.signed = !!r.signed; var saved = null; try { saved = JSON.parse(sessionStorage.getItem('sc_rev') || 'null'); if (R.signed) sessionStorage.removeItem('sc_rev'); } catch (e) { /* storage off */ }
    if (r.hello) { greeted = true; hi.textContent = H.en ? r.helloEn : r.hello; var f = mk('button', 'fg', T('আমাকে মনে রাখবেন না', 'Do not remember me')); f.type = 'button'; f.onclick = function () { f.disabled = true; ask({ action: 'forget' }).then(function (x) { if (!x.ok) throw 0; f.remove(); greeted = false; R.list = []; hi.textContent = T('ঠিক আছে, আগের কথা মুছে দিয়েছি। কী খুঁজছেন, বলুন।', 'Done, it is forgotten. What are you looking for?'); }).catch(function () { f.disabled = false; }); }; hi.insertAdjacentElement('afterend', f); }
    var w = saved && R.signed && R.list.filter(function (x) { return x.no === saved.no && x.id === saved.id; })[0];
    if (w) { reviewCard(w, saved.n, saved.t); return; } if (saved && R.signed) note(T('এই Gmail-এ বা এই ফোনে ওই পণ্যের কোনো অর্ডার পাইনি।', 'No order of that product was found for this Gmail or phone.'));
    if ((r.items || []).length && H.byId) Promise.all(r.items.slice(0, 3).map(function (i) { return H.byId(i).catch(function () { return null; }); })).then(function (l) { l = l.filter(Boolean); if (l.length) cards(l); });
    else if (r.hello && R.list.length) { var b = mk('button', 'go', T('রিভিউ দিন', 'Write a review')); b.type = 'button'; b.style.alignSelf = 'flex-start'; b.className = 'go rb'; b.onclick = function () { reviewCard(R.list[0], 0, ''); }; add(b); }
  }
  function reviewCard(w, n, t) {
    var rb = el.ms.querySelector('.rb'); if (rb) rb.remove();
    if (!rev || rev.w !== w || !rev.e.isConnected) {
      if (rev) rev.e.remove(); var e = mk('div', 'f'), h = mk('h4', '', T('রিভিউ', 'Review')), s = mk('div', 'str'), i = mk('textarea'), g = mk('button', 'go'), er = mk('div', 'er'), v = { w: w, n: 0, e: e, i: i, er: er, go: g, s: s }; rev = v; e.appendChild(h); e.appendChild(mk('div', 'rn', w.name)); s.setAttribute('role', 'group'); s.setAttribute('aria-label', T('কত তারা', 'How many stars'));
      [1, 2, 3, 4, 5].forEach(function (k) { var b = mk('button', '', '★'); b.type = 'button'; b.setAttribute('aria-label', H.bn(k) + T(' তারা', ' stars')); b.onclick = function () { v.n = k; changed = turnNo; heard = ''; stars(); }; s.appendChild(b); }); i.rows = 3; i.maxLength = 600; i.placeholder = T('পণ্যটা কেমন লেগেছে, নিজের মতো লিখুন বা বলুন', 'How is it? In your own words'); i.setAttribute('aria-label', T('আপনার মতামত', 'Your opinion')); i.oninput = function () { changed = turnNo; heard = ''; };
      g.type = 'button'; if (R.signed) g.textContent = T('রিভিউ দিন', 'Send review'); else { g.className = 'go gg'; g.innerHTML = '<img src="/brand/social/gmail.svg" alt="">'; g.append(T('Gmail দিয়ে লগইন করে দিন', 'Sign in with Gmail to send')); } g.onclick = function () { if (R.signed) sendReview(true); else signIn(); }; e.append(s, i, er, g); add(e);
    }
    if (n >= 1 && n <= 5) rev.n = n; if (t && t.trim()) rev.i.value = t.trim().slice(0, 600); changed = turnNo; heard = ''; stars(); down(); return rev;
  }
  function stars() { [].forEach.call(rev.s.children, function (b, k) { b.className = k < rev.n ? 'on' : ''; }); }
  function signIn() {
    if (/FBAN|FBAV|FB_IAB|Instagram|Messenger|TikTok|musical_ly/i.test(navigator.userAgent)) return micBad({ google: true }); // Google does not open inside those apps
    try { sessionStorage.setItem('sc_rev', JSON.stringify({ no: rev.w.no, id: rev.w.id, n: rev.n, t: rev.i.value.slice(0, 600) })); } catch (e) { /* storage off */ } if (call) hang(); H.google();
  }
  function sendReview(tap) {
    var v = rev, t = v.i.value.trim(), no = function (w, x) { v.er.textContent = x; return Promise.resolve({ ok: false, why: w }); }; if (!v.n) return no('how many stars of five is not said', T('কত তারা দেবেন, চাপুন।', 'Choose the stars.')); if (t.length < 5) return no('their words are missing', T('দুই একটা কথা লিখুন বা বলুন।', 'Write a few words.'));
    v.er.textContent = ''; v.go.disabled = true; return H.pass().then(function (p) { return fetch(H.url + '/rest/v1/rpc/add_gmail_review', { method: 'POST', headers: { apikey: H.key, Authorization: 'Bearer ' + (p || H.key), 'Content-Type': 'application/json' }, body: JSON.stringify({ p_slug: H.slug, p_visitor: H.visitor, p_order_no: v.w.no, p_product: v.w.id, p_stars: v.n, p_text: t }) }); }).then(function (r) { return r.json(); }).then(function (r) {
      v.go.disabled = false; if (!r || !r.ok) { var y = { gmail: T('আগে Gmail দিয়ে লগইন করুন।', 'Sign in with Gmail first.'), already: T('এই পণ্যের রিভিউ আগেই দিয়েছেন।', 'You already reviewed this.'), waiting: T('পণ্যটা হাতে পাওয়ার পরে রিভিউ দিতে পারবেন।', 'You can review it after you have received it.') }; return no((r && r.why) || 'it did not go through', y[r && r.why] || T('হয়নি, আবার চাপুন।', 'It did not go through, try again.')); }
      v.e.remove(); if (rev === v) rev = null; R.list = R.list.filter(function (x) { return x !== v.w; }); var d = mk('div', 'dn'); d.appendChild(mk('h4', '', r.shown ? T('✓ রিভিউটা পণ্যের নিচে দেখা যাচ্ছে', '✓ Your review is under the product') : T('✓ রিভিউ জমা হয়েছে, দোকান দেখে নিলে সবার সামনে আসবে', '✓ Saved. It shows after the shop has looked at it'))); if (r.coupon) d.appendChild(mk('div', '', T('আপনার কুপন: ', 'Your coupon: ') + r.coupon)); add(d);
      if (tap) tell('The buyer sent the review by hand. It is done.'); return { ok: true, shown: r.shown };
    }).catch(function () { v.go.disabled = false; return no('no internet', T('ইন্টারনেট পাওয়া যাচ্ছে না। আবার চেষ্টা করুন।', 'No internet. Please try again.')); });
  }

  // ---- did the buyer really say yes, after everything was read back?
  var YES = /^(হ্যাঁ|হ্যা|হাঁ|হা|হ|হুম|জি|জ্বি|জ্বী|জী|ঠিক|ওকে|আচ্ছা|করেন|করুন|করো|দিন|দেন|দাও|দেও|কনফার্ম|yes|yeah|yep|ok|okay|sure|confirm|confirmed|haa|ha|hae|hmm|ji|jee|den|dao)$/i, NO = /^(না|নাহ|নো|থাক|পরে|বাতিল|ভুল|no|not|dont|cancel|later|wait|wrong|na)$/i;
  function yes(t) { var w = String(t).normalize('NFC').split(/[^\p{L}\p{M}]+/u).filter(Boolean); return w.some(function (x) { return YES.test(x); }) && !w.some(function (x) { return NO.test(x); }); }

  // ---- what MIRA may do on this page
  function tool(name, a, live) {
    a = a || {};
    if (name === 'find_products') return H.find(a).then(function (l) { l = l.filter(function (p) { return p.price > 0; }); if (l.length) cards(l); return { found: l.length, products: l.map(brief), note: l.length ? 'They are on the buyer\'s screen now. If none is really what they asked for, say so.' : 'Nothing like this is in the shop.' }; }, function () { return { found: 0, note: 'The shop could not be read just now. Ask them to try again.' }; });
    if (window.SHOPCHAT_MORE) { more = more || window.SHOPCHAT_MORE(H, ask, function (c) { return codes[c] && codes[c].id; }); var mt = more(name, a); if (mt) return mt; } // 🔒 Dec 30 2026 12:49 (moretools.js)
    if (name === 'open_order') { var p = codes[a.code]; if (!p) return Promise.resolve({ ok: false, why: 'unknown code: use find_products first' }); return H.open(p.id, a.size, a.colour, a.quantity, a.also).then(function (r) { opened(r); return r.open ? view(r) : r.choose ? { ok: false, ask: r.need, choose: r.choose } : { ok: false, why: r.error }; }); }
    if (name === 'fill_order') return H.fill(a).then(function (r) { if (!r.open) return { ok: false, why: 'the order form is closed: open_order first' }; if (a.name || a.mobile || a.address || a.district || a.upazila) { changed = turnNo; heard = ''; } if (!form || !form.isConnected) opened(r); draw(r); return view(r); });
    if (name === 'place_order' && !H.state().open) return Promise.resolve({ ok: false, why: 'the order form is closed: open_order first' });
    if (name === 'place_order') return new Promise(function (ok) { setTimeout(ok, live && !heard.trim() ? 1200 : 0); }).then(function () { if (!(live ? yes(heard) : changed < turnNo && yes(heard))) return { ok: false, why: 'No clear yes was heard after the last change. Read name, mobile, address and total back and ask "অর্ডারটা করে দেব?", or they press the green button.' }; return place(false); });
    if (name === 'write_review') { var w = R.list.filter(function (x) { return x.code === a.code; })[0]; if (!w) return Promise.resolve({ ok: false, why: 'unknown review code' }); reviewCard(w, +a.stars || 0, String(a.words || '')); return Promise.resolve({ ok: true, card: { product: w.name, stars: rev.n || 'not said yet', words: rev.i.value.trim() || 'not said yet' }, signed_in_with_gmail: R.signed, next: R.signed ? 'Read it back and ask for a yes.' : 'Ask them kindly to press the Gmail button on the card. Leaving for Google ends this talk; what they said stays on the card and the chat opens again afterwards.' }); }
    if (name === 'send_review') { if (!rev) return Promise.resolve({ ok: false, why: 'write_review first' }); if (!R.signed) return Promise.resolve({ ok: false, why: 'not signed in: they press the Gmail button on the card first' }); return new Promise(function (ok) { setTimeout(ok, live && !heard.trim() ? 1200 : 0); }).then(function () { return (live ? yes(heard) : changed < turnNo && yes(heard)) ? sendReview() : { ok: false, why: 'No clear yes was heard after the last change. Read stars and words back and ask "রিভিউটা দিয়ে দেব?"' }; }); }
    if (name === 'end_talk') { var c = call; if (c && !mayEnd(c)) return Promise.resolve({ ok: false, why: 'The buyer is still on the line and did not say they are done. Do not say goodbye. Ask in one short sentence what they need, or go on with the order.' }); if (c) setTimeout(function () { if (call === c) hang(); }, Math.max(0, c.next - c.ac.currentTime) * 1000 + 1400); return Promise.resolve({ ok: true }); }
    return Promise.resolve({ ok: false });
  }
  // every price also in words, for the voice (money.js)
  function loud(r) { var S = window.SHOPCHAT_WORDS; if (!S) return r; (function go(o) { if (!o || typeof o !== 'object') return; Object.keys(o).forEach(function (k) { if (/^(price|was|total|delivery|sum|products_cost|discount)$/.test(k) && Number(o[k]) >= 0 && o[k] !== null && o[k] !== '') o[k + '_say'] = S(o[k]); else go(o[k]); }); })(r); return r; }
  function view(r) { return { ok: true, form: { name: r.name, mobile: r.mobile, address: r.address, district: r.district || '', upazila: r.upazila || '' }, products: r.items, delivery: r.delivery, total: r.total, payment: r.pay === 'cod' ? 'Cash on Delivery' : r.pay, products_cost: r.total - r.delivery + (r.discount || 0), missing: r.need.concat(r.ask).length ? r.need.concat(r.ask) : 'nothing: read it all back and ask for the yes' }; }

  // ---- writing
  // 🔒 Dec 30 2026 16:15: written while she is still answering → shown at once and answered next, never lost or glued to the next line
  var later = '';
  function send(t, shown) {
    t = t.trim(); if (!t) return; if (busy) { later += (later ? '\n' : '') + t; say(true, t); return; } if (H.demo) { say(true, t); say(false, DEMO); return; } if (call && call.t0) { heard += ' ' + t; word(call, false, t, true); call.ws.send(JSON.stringify({ realtimeInput: { text: t } })); return; }
    busy = true; turnNo++; heard = t; if (!shown) say(true, t); var dots = add(mk('div', 'b ty')); dots.innerHTML = '<i></i><i></i><i></i>';
    var end = function () { busy = false; dots.remove(); if (later) setTimeout(function () { if (busy) return; var q = later; later = ''; if (q) send(q, true); }, 60); }, steps = [];
    var step = function () {
      return ask({ action: 'say', text: steps.length ? '' : t, asked: t, steps: steps, form: !!(form && H.state().open), seen: Object.keys(codes).slice(-8).map(function (k) { return { code: k, id: codes[k].id }; }) }).then(function (r) {
        if (r.ok && r.calls) { return r.calls.reduce(function (q, c) { return q.then(function (l) { return tool(c.functionCall.name, c.functionCall.args, false).then(function (x) { l.push({ functionResponse: { name: c.functionCall.name, response: x } }); add(dots); return l; }); }); }, Promise.resolve([])).then(function (l) { steps.push({ parts: r.calls }, { parts: l }); return step(); }); }
        if (r.ok && r.reply) { end(); seen[r.reply.id] = 1; say(false, r.reply.body); return; }
        if (steps.length) { end(); return; } return plain(t).then(end, function (e) { end(); throw e; });
      });
    };
    step().catch(function () { end(); note(T('ইন্টারনেট পাওয়া যাচ্ছে না। আবার চেষ্টা করুন।', 'No internet. Please try again.')); });
  }
  // no AI here: the shop's normal written chat, and the products that fit the words
  function plain(t) {
    return post(OLD, { action: 'send', slug: H.slug, visitor: H.visitor, text: t }).then(function (r) { if (r && r.reply) { seen[r.reply.id] = 1; if (H.reply) H.reply(r.reply.body); say(false, r.reply.body); } else say(false, (r && r.error) || T('মেসেজটা দোকানে পৌঁছেছে, শিগগির উত্তর পাবেন।', 'The shop has your message and will answer soon.')); return H.find({ bangla: t, english: '' }).then(function (l) { if (l.length && !/(কম হবে|কম রাখ|কমান|ছাড়|ছাড়|লাস্ট কত|discount|ঠিকানা|ডেলিভারি|ফেরত|নম্বর|address|delivery|return|number)/i.test(t)) cards(l); }, function () {}); });
  }

  // 🔒 Dec 29 2026 19:07 (owner: "একটু পরে বন্ধ হয়ে যায়"): the last talk's goodbye was read out to her as "you already talked", so she said goodbye again and closed the line after 2 s.
  // Only what came AFTER the last goodbye goes along; and she may close the line only when the buyer has said in THIS talk that he is done.
  var BYE = /আল্লাহ হাফেজ|আল্লাহ হাফিজ|খোদা হাফেজ|ভালো থাকবেন|concluded|goodbye|good bye|\bbye\b/i, DONE = /হাফেজ|হাফিজ|ধন্যবাদ|আর (কিছু )?(লাগবে|দরকার|না)|লাগবে না|দরকার নাই|দরকার নেই|রাখি|রাখছি|রাখলাম|শেষ|এটুকুই|পরে (কথা|নিব|নেব|জানাব|আস)|থাক|বাই|\bbye\b|thank|that'?s all|dhonnobad|allah hafez|rakhi|lagbe na/i;
  function fresh(l) { for (var i = l.length - 1; i >= 0; i--) if (BYE.test(l[i].t)) return l.slice(i + 1); return l; }
  function mayEnd(c) { var his = c.talk.filter(function (x) { return !x.m; }).map(function (x) { return x.t; }), s = (Date.now() - c.t0) / 1000; return c.warned || (his.length ? DONE.test(his.slice(-2).join(' ')) : s > 60); }

  // ---- talking (the same way as CALL MIRA: 16 kHz up, 24 kHz down)
  function b64(buf) { var u = new Uint8Array(buf), s = ''; for (var k = 0; k < u.length; k += 0x8000) s += String.fromCharCode.apply(null, u.subarray(k, k + 0x8000)); return btoa(s); }
  function wave(p) { [].forEach.call(el.wv.children, function (b, j) { b.style.height = Math.max(5, Math.min(42, 5 + p * 230 * (0.35 + Math.random() * 0.65) * (1 - Math.abs(j - 12) / 17))) + 'px'; }); }
  function play(c, data) {
    var s = atob(data), n = s.length >> 1; if (!n) return; var a = c.ac.createBuffer(1, n, 24000), f = a.getChannelData(0), sum = 0;
    for (var k = 0; k < n; k++) { var v = s.charCodeAt(2 * k) | (s.charCodeAt(2 * k + 1) << 8); if (v > 32767) v -= 65536; f[k] = v / 32768; sum += Math.abs(f[k]); }
    if (c.held) c.held.push({ a: a, off: 0 }); else put(c, a, 0);
  }
  function put(c, a, off) {
    var q = c.ac.createBufferSource(), now = c.ac.currentTime, len = a.duration - off, f = a.getChannelData(0), sum = 0; if (len <= 0) return; q.buffer = a; q.connect(c.loop ? c.loop.out : c.ac.destination); if (c.next < now + 0.02) c.next = now + 0.22; q.at = c.next; q.off = off; q.start(c.next, off);
    for (var k = Math.round(off * 24000), t = c.next; k < f.length; k += 1200, t += 0.05) { var s = 0, e = Math.min(f.length, k + 1200); for (var i = k; i < e; i += 4) s += Math.abs(f[i]); s = s * 4 / (e - k); sum += s * (e - k); c.env.push([t, s]); } if (c.env.length > 2400) c.env = c.env.filter(function (x) { return x[0] > now - 2; });
    c.next += len; c.src.push(q); q.onended = function () { c.src = c.src.filter(function (x) { return x !== q; }); if (!c.src.length) state(); }; state(); var p = sum / f.length; setTimeout(function () { if (call === c && !c.held) wave(p); }, Math.max(0, (c.next - len - now) * 1000));
  }
  function hush(c) { c.held = null; c.env = []; c.src.forEach(function (q) { try { q.stop(); } catch (e) { /* over */ } }); c.src = []; c.next = 0; }
  // 🔒 Dec 30 2026 12:08 (owner: "মাঝখানে কাস্টমার কথা বললে চুপ হয়ে যাবে, অতটুকু থেকে আবার শুরু করবে"): the buyer speaks while she speaks → she is quiet at that very moment, here on the phone, without
  // waiting for Google. Google heard words → what she had left is dropped, she answers him. It was only a noise → she goes on from the same place.
  function hold(c) {
    var now = c.ac.currentTime, l = c.src, rest = []; l.forEach(function (q) { var gone = Math.max(0, now - q.at); q.onended = null; if (gone < q.buffer.duration - q.off) rest.push({ a: q.buffer, off: q.off + (gone ? Math.max(0, gone - 0.25) : 0) }); try { q.stop(); } catch (e) { /* over */ } });
    c.src = []; c.env = []; c.next = 0; c.held = rest; c.heldAt = Date.now(); c.quiet = 0; state();
  }
  function goOn(c) { var l = c.held; c.held = null; if (l) l.forEach(function (x) { put(c, x.a, x.off); }); }
  function loudNow(c) { var n = c.ac.currentTime; return c.env.reduce(function (m, x) { return x[0] > n - 0.6 && x[0] < n + 0.06 && x[1] > m ? x[1] : m; }, 0); }
  function listen(c, buf, p) { // one piece of 0.1 s from the mic → the pieces that go to her
    var o = c.guard ? c.guard(buf, p, !!c.src.length, loudNow(c)) : [buf];
    if (c.held) { c.quiet = p > 0.012 ? 0 : c.quiet + 1; if (c.quiet > 12 || Date.now() - c.heldAt > 4500) goOn(c); } else if (c.guard && c.guard.open && c.src.length) hold(c);
    return o;
  }
  function word(c, me, t, whole) { // me = MIRA. A bubble grows while she (or the buyer) speaks
    var l = c.talk[c.talk.length - 1]; if (!l || l.m !== me || l.end || whole) { if (l) l.end = true; l = { m: me, t: '', e: say(!me, '') }; c.talk.push(l); if (whole) l.end = true; } l.t += t; l.e.textContent = (me || whole ? '' : '🎤 ') + l.t.trim(); down();
  }
  function save(c, end) {
    if (c.saved || !c.id) return Promise.resolve(); if (end) c.saved = true; var n = end ? c.talk.length : c.talk.length - 1, l = c.talk.slice(c.sent, Math.max(c.sent, n)).slice(0, 40); if (!l.length && !end && !c.beat) return Promise.resolve(); c.beat = false;
    return post(API, { action: 'save', id: c.id, secret: c.secret, from: c.sent, lines: l.map(function (x) { return { m: x.m, t: x.t }; }), seconds: c.t0 ? (Date.now() - c.t0) / 1000 : 0, end: !!end, redo: !!c.redo }, end).then(function (r) { if (r && r.ok) { c.sent = r.saved; if (r.voice && r.voice.off && !call) limit(r.voice); if (r.stop && call === c) hang(); } }).catch(function () { /* the line is gone */ });
  }
  function tell(t) { if (call && call.t0 && call.ws.readyState === 1) call.ws.send(JSON.stringify({ realtimeInput: { text: '[App note] ' + t } })); }
  function state() { if (!el.sub) return; el.sub.textContent = (ai === false ? '' : 'MIRA · ') + (!call ? ai === false ? T('লিখুন, উত্তর পাবেন', 'Write, you will get an answer') : T('AI সহকারী · লিখুন বা বলুন', 'AI assistant · write or speak') : !call.t0 ? T('যুক্ত হচ্ছে…', 'connecting…') : call.src.length ? T('কথা বলছে', 'speaking') : T('শুনছে', 'listening')); }
  // 🔒 Dec 30 2026 12:47 (owner OK): 3 voice talks in a day without an order → voice off (voicelimit.js, the server decides); writing and ordering stay
  function limit(v) { off = v; bar(); if (!window.SHOPCHAT_LIMIT) return note(WHY.you); var o = el.ms.querySelector('.lim'); if (o) o.remove(); add(window.SHOPCHAT_LIMIT(H, T, mk, function () { var k = Object.keys(codes).pop(); if (k && !/^#\/checkout/.test(location.hash)) H.page(codes[k].id); hide(true); })(v)); }
  function bar() { var on = !!(call && call.t0); el.st.hidden = on; el.wv.hidden = el.mu.hidden = el.ck.hidden = !on; el.mc.innerHTML = call ? STOP : MIC; el.mc.setAttribute('aria-label', call ? T('কথা বন্ধ করুন', 'Stop talking') : T('কথা বলুন', 'Talk')); el.sb.textContent = call ? T('যুক্ত হচ্ছে…', 'Connecting…') : off ? T('ভয়েস এখন বন্ধ', 'Voice is off') : T('কথা বলুন', 'Speak'); el.st.lastChild.textContent = off ? T('লিখে জানাতে পারেন', 'You can write') : T('চাপুন, তারপর বাংলায় বলুন', 'Press, then speak in Bangla or English'); el.mc.disabled = !!off && !call; el.mc.classList.toggle('no', el.mc.disabled); state(); }
  function hang(why) {
    var c = call; if (!c) return; call = null; clearInterval(c.tick); hush(c); try { c.ws && c.ws.close(); } catch (e) { /* closed */ } if (c.mic) c.mic.getTracks().forEach(function (t) { t.stop(); }); if (c.loop) c.loop.close(); c.ac.close().catch(function () { /* closed */ }); if (c.wake) c.wake.release().catch(function () { /* gone */ });
    talked = talked.concat(c.talk).slice(-8); save(c, true); if (window.SHOPCHAT_DOOR && box.style.display === 'none') window.SHOPCHAT_DOOR(true, false); bar(); draw(); if (why) note(why);
  }
  var WHY = { you: T('আজ অনেকবার কথা বলেছেন। এখন লিখে বলুন।', 'You have talked many times today. Please write now.'), full: T('আজ আর মুখে কথা বলা যাচ্ছে না। লিখে বলুন, উত্তর পাবেন।', 'No more voice talks today. Please write, you will get an answer.'), busy: T('এখন লাইনটা ব্যস্ত। একটু পরে চাপুন, অথবা লিখে বলুন।', 'The line is busy. Try again soon, or write.') };
  function micBad(e) {
    var app = /FBAN|FBAV|FB_IAB|Instagram|Messenger|TikTok|musical_ly/i.test(navigator.userAgent), and = /Android/i.test(navigator.userAgent);
    if (app || !navigator.mediaDevices) return note((e && e.google ? T('এই অ্যাপের ভেতরে Gmail লগইন খোলে না। ', 'Gmail sign-in does not open inside this app. ') : T('এই অ্যাপের ভেতরে মাইক চলে না। লিখে বলুন, অথবা ', 'The mic does not work inside this app. Write, or ')) + (and ? '' : T('উপরের ⋯ চেপে Safari-তে খুলুন।', 'press ⋯ and open in Safari.')), and ? [[T('Chrome-এ খুলুন ›', 'open in Chrome ›'), 'intent://' + location.host + location.pathname + '#Intent;scheme=https;package=com.android.chrome;end']] : []);
    note(e && e.name === 'NotFoundError' ? T('কোনো মাইক্রোফোন পাওয়া যায়নি। লিখে বলুন।', 'No microphone was found. Please write.') : T('মাইক্রোফোনের অনুমতি দেওয়া নেই। ঠিকানার পাশে 🔒 চেপে Microphone › Allow দিন।', 'The microphone is not allowed. Press 🔒 beside the address, then Microphone › Allow.'));
  }
  // the net dropped for a moment (street, bus, lift): she comes back by herself, three times at most; what was said and the order form stay
  function lost(c, used, more) {
    var s = (Date.now() - c.t0) / 1000; c.redo = true; hang(); if (s > 45) redos = 0; if (++redos > 3) { redos = 0; return note(T('ইন্টারনেট বারবার কেটে যাচ্ছে। একটু পরে 🎤 চাপুন, অথবা লিখে বলুন।', 'The internet keeps breaking. Press 🎤 again in a moment, or write.')); }
    note(T('লাইনটা কেটে গিয়েছিল, আবার যুক্ত হচ্ছে…', 'The line dropped, connecting again…')); var n = 0; clearTimeout(redoT);
    redoT = setTimeout(function go() { if (call) return; if (navigator.onLine === false && ++n < 20) { redoT = setTimeout(go, 1000); return; } talk(null, s < 8 && more ? used + 1 : 0); }, 700);
  }
  async function talk(e, skip) {
    clearTimeout(redoT); if (e) redos = 0;
    if (H.demo) return void (el.ms.lastElementChild && el.ms.lastElementChild.textContent === DEMO || say(false, DEMO)); if (call) return hang(); if (busy) return; if (ai === false || noMic) return dictate(); if (off) return limit(off);
    var AC = window.AudioContext || window.webkitAudioContext, c = call = { talk: [], sent: 0, src: [], env: [], held: null, next: 0, mute: false, ac: new AC() }; c.ac.resume(); bar();
    var drop = function (f) { if (call === c) call = null; if (c.mic) c.mic.getTracks().forEach(function (x) { x.stop(); }); c.ac.close().catch(function () { /* closed */ }); bar(); f(); };
    try { c.mic = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true, voiceIsolation: true, channelCount: 1 } }); } catch (e) { return drop(function () { micBad(e); }); }
    var r; try { r = await ask({ action: 'start', skip: skip || 0 }); } catch (e) { return drop(function () { note(T('ইন্টারনেট পাওয়া যাচ্ছে না। আবার চেষ্টা করুন।', 'No internet. Please try again.')); }); }
    if (!r.ok) return drop(function () { if (r.reason === 'nokey' || r.reason === 'closed') { ai = false; dictate(); } else if (r.reason === 'limit') limit(r.voice); else note(WHY[r.reason] || WHY.busy); });
    c.id = r.id; c.secret = r.secret; var again = function () { hang(); return r.more ? talk(null, r.used + 1) : note(WHY.busy); }; /* no line on this owner's key: the other owner's */
    if (call !== c) { save(c, true); return drop(function () {}); }
    try { await c.ac.audioWorklet.addModule('/call/mic.js?v=1'); c.node = new AudioWorkletNode(c.ac, 'mira-mic'); var hp = c.ac.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 130; c.ac.createMediaStreamSource(c.mic).connect(hp).connect(c.node); if (window.SHOPCHAT_LOOP) { c.loop = window.SHOPCHAT_LOOP(c.ac); c.guard = window.SHOPCHAT_BARGE(); } /* 🔒 Dec 30 2026: she does not hear herself (echo.js) */ c.gate = window.SHOPCHAT_NOISE ? window.SHOPCHAT_NOISE() : function (b) { return b; }; var q0 = c.ac.createGain(); q0.gain.value = 0; c.node.connect(q0).connect(c.ac.destination); } catch (e) { return hang(T('এই ব্রাউজারে মুখে কথা চলছে না। Chrome-এ খুলুন, অথবা লিখে বলুন।', 'Voice does not work in this browser. Open Chrome, or write.')); }
    var here = await H.now().catch(function () { return null; }); if (call !== c) return;
    var ws = c.ws = new WebSocket(WS + encodeURIComponent(r.token)), late = setTimeout(function () { if (call === c && !c.t0) again(); }, 12000);
    c.node.port.onmessage = function (e) { if (call !== c || !c.t0 || ws.readyState !== 1) return; if (!c.src.length) wave(c.mute ? 0 : e.data.p); var out = c.gate(c.mute ? new ArrayBuffer(e.data.b.byteLength) : e.data.b, !!c.src.length); if (out) listen(c, out, c.mute ? 0 : e.data.p).forEach(function (o) { ws.send(JSON.stringify({ realtimeInput: { audio: { data: b64(o), mimeType: 'audio/pcm;rate=16000' } } })); }); };
    ws.onopen = function () { ws.send(JSON.stringify({ setup: { model: 'models/gemini-3.8-live', generationConfig: { responseModalities: ['AUDIO'] } } })); }; // the pass's own locked setup counts, not this one
    ws.onclose = function () { clearTimeout(late); if (call === c) { if (c.t0 && (c.talk.length || Date.now() - c.t0 > 8000)) lost(c, r.used || 0, r.more); else again(); } };
    ws.onmessage = async function (e) {
      var m = JSON.parse(typeof e.data === 'string' ? e.data : await e.data.text()); if (call !== c) return;
      if (m.setupComplete) {
        clearTimeout(late); c.t0 = Date.now(); bar(); draw(); if (window.SHOPCHAT_DOOR && box.style.display === 'none') window.SHOPCHAT_DOOR(true, true); heard = ''; changed = turnNo;
        var on = Object.keys(codes).slice(-6).map(function (k) { return k + ' = ' + codes[k].name + ', ' + codes[k].price + ' Tk'; }), s = H.state(), before = fresh(talked).slice(-6).map(function (x) { return (x.m ? 'MIRA: ' : 'Buyer: ') + x.t.trim().slice(0, 160); });
        tell('The buyer is on the line.' + (here ? ' They are looking at ' + code(here) + ' = ' + JSON.stringify(brief(here)) + '.' : '') + (on.length ? ' On their screen: ' + on.join('; ') + '.' : '') + (form && s.open ? ' The order form is open: ' + JSON.stringify(view(s)) + '.' : '') + (before.length ? ' You already talked: ' + before.join(' / ') + '. Go on from there, no goodbye.' : ' This is a new talk. Say your first sentence now.'));
        if (navigator.wakeLock) navigator.wakeLock.request('screen').then(function (w) { c.wake = w; }).catch(function () { /* not allowed */ });
        c.tick = setInterval(function () { var s = Math.floor((Date.now() - c.t0) / 1000); el.ck.textContent = ('0' + Math.floor(s / 60)).slice(-2) + ':' + ('0' + s % 60).slice(-2); if (s >= r.seconds - 40 && !c.warned) { c.warned = true; tell('Time is nearly over. Finish kindly within 30 seconds.'); } if (s && s % 15 === 0 && c.last !== s) { c.last = s; c.beat = s % 30 === 0; save(c); } if (ws.bufferedAmount > 330000) return lost(c, r.used || 0, r.more); if (s >= r.seconds) hang(); }, 250);
      }
      var k = m.serverContent || {}; if (k.interrupted) { hush(c); state(); }
      if (k.inputTranscription && k.inputTranscription.text) { if (c.held && k.inputTranscription.text.trim()) hush(c); heard += k.inputTranscription.text; word(c, false, k.inputTranscription.text); }
      if (k.outputTranscription && k.outputTranscription.text) word(c, true, k.outputTranscription.text);
      ((k.modelTurn && k.modelTurn.parts) || []).forEach(function (p) { if (p.inlineData && p.inlineData.data) play(c, p.inlineData.data); });
      if (k.turnComplete || k.interrupted) { var l = c.talk[c.talk.length - 1]; if (l && l.m) l.end = true; }
      ((m.toolCall && m.toolCall.functionCalls) || []).reduce(function (q, f) { return q.then(function () { return Promise.resolve().then(function () { return tool(f.name, f.args, true); }).then(loud).catch(function () { return { ok: false, why: 'it did not work, try again' }; }).then(function (x) { if (call === c && ws.readyState === 1) ws.send(JSON.stringify({ toolResponse: { functionResponses: [{ id: f.id, name: f.name, response: x }] } })); }); }); }, Promise.resolve());
    };
  }
  // no AI for this shop: the phone itself turns speech into writing
  function dictate() {
    var SR = window.SpeechRecognition || window.webkitSpeechRecognition; if (!SR) return note(T('এখন মুখে কথা বলা যাচ্ছে না। লিখে বলুন।', 'Voice is not available now. Please write.'));
    var s = new SR(), out = ''; s.lang = 'bn-BD'; s.interimResults = true; el.sb.textContent = T('শুনছি… বলুন', 'Listening…'); s.onresult = function (e) { out = ''; for (var i = 0; i < e.results.length; i++) out += e.results[i][0].transcript; el.i.value = out; }; s.onerror = function (e) { if (e.error === 'not-allowed') micBad(e); }; s.onend = function () { bar(); if (out.trim()) { el.i.value = ''; send(out); } }; try { s.start(); } catch (e) { bar(); }
  }

  // ---- the box
  function build() {
    box = mk('div'); box.id = 'shopchat'; root = box.attachShadow({ mode: 'open' }); var css = mk('link'); css.rel = 'stylesheet'; css.href = '/shopchat/chat.css?v=12'; root.appendChild(css);
    var b = el.box = mk('section', 'box'); b.setAttribute('role', 'dialog'); b.setAttribute('aria-label', T('চ্যাট', 'Chat')); b.hidden = true; css.onload = css.onerror = function () { b.hidden = false; down(); };
    var h = mk('div', 'hd'), im = mk('img'), d = mk('div'), x = el.x = mk('button', 'x'); im.src = '/agents/sm/mira.webp'; im.alt = 'MIRA'; el.sub = mk('small'); d.append(mk('b', '', H.name()), el.sub); x.type = 'button'; x.setAttribute('aria-label', T('বন্ধ করুন', 'Close')); x.innerHTML = '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg>'; x.onclick = function () { hide(); if (history.state && history.state.sc) { closing = Date.now(); history.back(); } }; h.append(im, d, x);
    el.ms = mk('div', 'ms'); el.ms.setAttribute('aria-live', 'polite');
    var t = mk('div', 'tk'); el.st = mk('div', 'st'); el.sb = mk('b'); el.st.append(el.sb, mk('small', '', T('চাপুন, তারপর বাংলায় বলুন', 'Press, then speak in Bangla or English'))); el.wv = mk('div', 'wv'); for (var i = 0; i < 25; i++) el.wv.appendChild(mk('i')); el.ck = mk('span', 'ck', '00:00');
    el.mu = mk('button', 'mu'); el.mu.type = 'button'; el.mu.innerHTML = MIC; el.mu.setAttribute('aria-label', T('আমার মাইক বন্ধ', 'Mute my mic')); el.mu.onclick = function () { if (!call) return; call.mute = !call.mute; el.mu.className = 'mu' + (call.mute ? ' on' : ''); el.mu.setAttribute('aria-pressed', String(call.mute)); };
    el.mc = mk('button', 'mc'); el.mc.type = 'button'; el.mc.onclick = talk; t.append(el.st, el.wv, el.ck, el.mu, el.mc);
    var f = mk('form', 'in'); el.i = mk('input'); el.i.maxLength = 900; el.i.autocomplete = 'off'; el.i.placeholder = T('এখানে লিখুন…', 'Write here…'); el.i.setAttribute('aria-label', T('মেসেজ লিখুন', 'Write a message')); el.i.enterKeyHint = 'send'; var g = mk('button'); g.setAttribute('aria-label', T('পাঠান', 'Send')); g.innerHTML = '<svg viewBox="0 0 24 24"><path d="M3.400 20.400 21 12 3.400 3.600 3.400 10.200 15 12 3.400 13.800z"/></svg>'; f.append(el.i, g); f.onsubmit = function (e) { e.preventDefault(); var v = el.i.value; el.i.value = ''; send(v); };
    b.append(h, el.ms, t, f); root.appendChild(b); document.body.appendChild(box); bar();
    var hi1 = say(false, T('আসসালামু আলাইকুম! ' + H.name() + ' থেকে বলছি। কী খুঁজছেন, লিখুন অথবা 🎤 চেপে বলুন।', 'Hi! This is ' + H.name() + '. Tell me what you are looking for: write, or press 🎤 and speak.'));
    if (H.demo) { ai = false; hi1.textContent = DEMO; el.sub.textContent = T('ডেমো দোকান', 'Demo shop'); return; }
    ask({ action: 'info' }).then(function (r) { ai = r && r.ok ? !!r.ai : false; noMic = !!(ai && r.mic === false); if (r && r.ok) back(r, hi1); if (ai && r.voice && r.voice.off) limit(r.voice); if (ai) return; state(); // no key of the shop's owner: no word about an AI, the shop itself answers
      if (!greeted) hi1.textContent = T('আসসালামু আলাইকুম! ' + H.name() + '-এ স্বাগতম। কী খুঁজছেন, লিখুন।', 'Hi! Welcome to ' + H.name() + '. Tell us what you are looking for.');
      return post(OLD, { action: 'info', slug: H.slug, visitor: H.visitor }).then(function (o) { if (o && o.welcome && !greeted) hi1.textContent = o.welcome; }); }).catch(function () { ai = null; });
    post(OLD, { action: 'poll', slug: H.slug, visitor: H.visitor, after: '' }).then(function (r) { var l = (r && r.messages) || [], hi = hi1; l.slice(-24).forEach(function (m) { seen[m.id] = 1; lastAt = m.created_at; var e = mk('div', m.sender === 'customer' ? 'u' : 'b'); text(e, m.body); el.ms.insertBefore(e, hi); talked.push({ m: m.sender !== 'customer', t: String(m.body).replace(/^🎤 /, '') }); }); talked = talked.slice(-8); down(); }).catch(function () { /* first time */ });
  }
  function look() { box.className = (H.round ? 'rd' : '') + (H.dark() ? ' dk' : ''); if (H.color) box.style.setProperty('--ac', H.color()); }
  function show() {
    if (!box) build(); look(); box.style.display = ''; if (window.SHOPCHAT_DOOR) window.SHOPCHAT_DOOR(false); if (innerWidth <= 1000) { document.documentElement.style.overflow = 'hidden'; history.pushState({ sc: 1 }, ''); }
    clearInterval(pollT); if (!H.demo) pollT = setInterval(function () { if (call || document.hidden) return; post(OLD, { action: 'poll', slug: H.slug, visitor: H.visitor, after: lastAt }).then(function (r) { ((r && r.messages) || []).forEach(function (m) { lastAt = m.created_at; if (seen[m.id]) return; seen[m.id] = 1; if (m.sender === 'owner') say(false, m.body); }); }).catch(function () { /* later */ }); }, 8000);
    clearInterval(tickT); tickT = setInterval(function () { look(); if (form) draw(); }, 800); if (el.ms) setTimeout(down, 60);
  }
  function hide(keep) { if (!box || box.style.display === 'none') return; if (keep !== true) { clearTimeout(redoT); hang(); } box.style.display = 'none'; document.documentElement.style.overflow = ''; clearInterval(pollT); clearInterval(tickT); if (window.SHOPCHAT_DOOR) window.SHOPCHAT_DOOR(true, !!call); }
  // closing = our own step back after ✕: it must not shut a chat opened again right after
  addEventListener('popstate', function () { if (Date.now() - closing < 900) { closing = 0; return; } if (!H.moved() && innerWidth <= 1000) hide(); }); addEventListener('pagehide', function () { if (call) save(call, true); });
  window.SHOPCHAT = { show: show, hide: hide, cards: function (l, t) { show(); if (t) say(false, t); if (l && l.length) cards(l); } };
})();
