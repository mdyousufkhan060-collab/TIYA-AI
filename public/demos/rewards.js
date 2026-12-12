/* 🔒 LOCKED (owner MD YOUSUF KHAN OK, Dec 12 2026, rewards-mockup): REVIEW COUPON + REFER A FRIEND on every live shop.
   Own file; store-app.js calls window.__roseRw. The shop's switches are in ADMIN › OFFERS & COUPONS › REWARDS
   (stores.rewards); the server gives and checks every coupon (migration store_rewards).
   - ?ref=CODE in the link → the code is kept and put in the checkout coupon box by itself (first order only, server checks).
   - after a review of a delivered order → the coupon is shown at once.
   - MY ACCOUNT › Coupons: my reward coupons + my own refer link with WhatsApp / Messenger / Copy.
   - order track page (delivered): "How was it? Review and get X off" + "Tell a friend". */
(function () {
  var css = document.createElement('style');
  css.textContent =
    '.rwb{background:#fff;border-radius:12px;padding:14px;margin:10px 0;border:1px solid #eef2f7}' +
    '.rwb h4{margin:0 0 6px;font-size:15px}.rwb p{margin:4px 0;font-size:13px;color:#475569}' +
    '.rwcode{display:inline-block;border:2px dashed #16a34a;color:#15803d;font-weight:800;padding:5px 12px;border-radius:8px;margin:6px 0;letter-spacing:.04em}' +
    '.rwlink{background:#f1f5f9;border-radius:8px;padding:8px 10px;font-size:13px;word-break:break-all;margin:8px 0}' +
    '.rwbt{display:flex;flex-wrap:wrap;gap:6px}.rwbt a,.rwbt button{border:0;border-radius:8px;padding:9px 14px;font-weight:700;font-size:13px;color:#fff;text-decoration:none;cursor:pointer;background:var(--c)}' +
    '.rwbt .fb{background:#1877f2}.rwbt .cp{background:#334155}.rwbt .wa{background:#16a34a}' +
    '.rwc{display:flex;justify-content:space-between;align-items:center;gap:8px;border-top:1px solid #f1f5f9;padding:8px 0}.rwc:first-of-type{border-top:0}.rwc small{color:#64748b}';
  document.head.appendChild(css);

  var bn = function (L) { return L === 'bn'; };
  var digits = function (s, L) { return bn(L) ? String(s).replace(/\d/g, function (d) { return '০১২৩৪৫৬৭৮৯'[+d]; }) : String(s); };
  function off(v, L) { if (!v || !(+v.value > 0)) return ''; return v.kind === 'tk' ? (bn(L) ? '৳' + digits(v.value, L) : v.value + ' Tk') : digits(v.value, L) + '%'; }
  function on(S, k) { var r = S && S.rewards && S.rewards[k]; return !!(r && r.on); }
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };

  window.__roseRw = {
    /* keep ?ref=CODE so the checkout fills it in */
    catchRef: function (S, key) {
      try {
        var m = /[?&]ref=([A-Za-z0-9]{3,12})/.exec(location.search || ''); if (!m || !on(S, 'refer')) return;
        var code = m[1].toUpperCase(), k = 'rose_cp_pick_' + key;
        if (!localStorage.getItem(k)) localStorage.setItem(k, code);
        localStorage.setItem('rose_ref_' + key, code);
      } catch (e) {}
    },
    /* small line over "my reviews" */
    reviewHint: function (S, L) {
      if (!on(S, 'review')) return '';
      var v = S.rewards.review;
      return '<p style="background:#ecfdf5;color:#166534;border-radius:8px;padding:8px 10px;font-size:13px;margin:0 0 10px">🎁 ' + (bn(L) ? 'ডেলিভারি পাওয়া পণ্যে রিভিউ দিলে পরের অর্ডারে ' + off(v, L) + ' ছাড়' : 'Review a delivered product and get ' + off(v, L) + ' off your next order') + '</p>';
    },
    /* after a review: show the coupon the server gave */
    afterReview: function (r, L, toast) {
      if (!r || !r.coupon) return false;
      var v = r.reward || {};
      toast((bn(L) ? 'ধন্যবাদ! আপনার কুপন: ' : 'Thanks! Your coupon: ') + r.coupon + ' · ' + off(v, L) + (bn(L) ? ' ছাড়' : ' off'));
      try { navigator.clipboard.writeText(r.coupon); } catch (e) {}
      return true;
    },
    /* order track page cards */
    trackCards: function (S, L, delivered) {
      var h = '';
      if (delivered && on(S, 'review')) h += '<div class="rwb"><h4>' + (bn(L) ? 'পণ্যটা কেমন লাগলো?' : 'How was it?') + '</h4><p>' + (bn(L) ? 'রিভিউ দিলে পরের অর্ডারে ' + off(S.rewards.review, L) + ' ছাড়' : 'Review it and get ' + off(S.rewards.review, L) + ' off your next order') + '</p><div class="rwbt"><a href="#/account/reviews">★ ' + (bn(L) ? 'রিভিউ দিন' : 'Write a review') + '</a></div></div>';
      if (on(S, 'refer')) h += '<div class="rwb"><h4>🤝 ' + (bn(L) ? 'বন্ধুকে বলুন' : 'Tell a friend') + '</h4><p>' + (bn(L) ? 'বন্ধু পাবে ' + off(S.rewards.refer.friend, L) + ' ছাড়, আপনিও পাবেন ' + off(S.rewards.refer.giver, L) : 'Your friend gets ' + off(S.rewards.refer.friend, L) + ' off, you get ' + off(S.rewards.refer.giver, L)) + '</p><div class="rwbt"><a href="#/account/coupons">' + (bn(L) ? 'আমার লিংক' : 'My link') + ' ›</a></div></div>';
      return h;
    },
    /* MY ACCOUNT › Coupons: an empty box that fills itself */
    accountBox: function (S, L, orders, sb) {
      if (!S.live || !(on(S, 'review') || on(S, 'refer'))) return '';
      var ords = (orders || []).filter(function (o) { return o.no && o.phone; }).slice(0, 30).map(function (o) { return { no: o.no, phone: o.phone }; });
      if (!ords.length) return on(S, 'refer') ? '<div class="rwb"><h4>🤝 ' + (bn(L) ? 'বন্ধুকে বলুন' : 'Tell a friend') + '</h4><p>' + (bn(L) ? 'প্রথম অর্ডারের পর আপনার নিজের লিংক এখানে আসবে।' : 'After your first order, your own link shows here.') + '</p></div>' : '';
      setTimeout(function () {
        sb('rpc/store_my_rewards', { p_slug: S.slug, p_orders: ords }).then(function (r) {
          var el = document.getElementById('rwAcc'); if (!el || !r || !r.ok) { if (el) el.innerHTML = ''; return; }
          var h = '';
          var cps = (r.coupons || []).filter(function (c) { return !c.used && (!c.ends_at || new Date(c.ends_at) > new Date()); });
          if (cps.length) h += '<div class="rwb"><h4>🎁 ' + (bn(L) ? 'আপনার পুরস্কার কুপন' : 'Your reward coupons') + '</h4>' + cps.map(function (c) {
            return '<div class="rwc"><div><span class="rwcode">' + esc(c.code) + '</span><br><small>' + off(c, L) + (bn(L) ? ' ছাড়' : ' off') + (c.ends_at ? ' · ' + (bn(L) ? 'শেষ ' : 'until ') + new Date(c.ends_at).toLocaleDateString('en-GB') : '') + '</small></div><div class="rwbt"><button class="cp" onclick="__roseCp.cpCopy(\'' + esc(c.code) + '\',this)">' + (bn(L) ? 'ব্যবহার করুন' : 'Use') + '</button></div></div>';
          }).join('') + '</div>';
          if (r.code && on(S, 'refer')) {
            var u = location.origin + '/?ref=' + r.code, msg = (bn(L) ? S.name + ' থেকে কিনুন, প্রথম অর্ডারে ' + off(S.rewards.refer.friend, L) + ' ছাড়: ' : 'Shop at ' + S.name + ' and get ' + off(S.rewards.refer.friend, L) + ' off your first order: ') + u;
            h += '<div class="rwb"><h4>🤝 ' + (bn(L) ? 'বন্ধুকে বলুন' : 'Tell a friend') + '</h4><p>' + (bn(L) ? 'বন্ধু প্রথম অর্ডারে পাবে ' + off(S.rewards.refer.friend, L) + ' ছাড়। তার অর্ডার ডেলিভারি হলে আপনি পাবেন ' + off(S.rewards.refer.giver, L) + '।' : 'Your friend gets ' + off(S.rewards.refer.friend, L) + ' off the first order. When it is delivered, you get ' + off(S.rewards.refer.giver, L) + '.') + '</p>' +
              '<div class="rwlink">' + esc(u) + '</div><div class="rwbt"><a class="wa" href="https://wa.me/?text=' + encodeURIComponent(msg) + '" target="_blank" rel="noopener">WhatsApp</a><a class="fb" href="https://www.facebook.com/dialog/send?link=' + encodeURIComponent(u) + '&app_id=966242223397117&redirect_uri=' + encodeURIComponent(u) + '" target="_blank" rel="noopener">Messenger</a><button class="cp" onclick="try{navigator.clipboard.writeText(\'' + esc(u) + '\');this.textContent=\'✓\'}catch(e){}">' + (bn(L) ? 'কপি' : 'Copy') + '</button></div></div>';
          }
          el.innerHTML = h;
        }, function () { var el = document.getElementById('rwAcc'); if (el) el.innerHTML = ''; });
      }, 0);
      return '<div id="rwAcc"><p class="small">…</p></div>';
    },
  };
})();
