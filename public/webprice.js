/* 🔒 Dec 25 2026 09:28 (owner MD YOUSUF KHAN OK, mockup website-price-only): THE WEBSITE'S PRICES for the plain-HTML pages
   (/pricing, /demos). Only the website, never ROSE's plan. Price per month + money saved; the total is shown when buying.
   Put <div class="webprice"></div> where it goes (class "dark" on a dark page). The same table inside the app:
   src/components/site/WebPriceTable.tsx — change both together. Live prices from store_plan_totals_now / store_plan_prices.
   🔒 Dec 27 2026 (owner OK, mockup 1-YEAR-OFFER): while the 1-year offer runs (year_offer_now) the red card stands on top; the same card in the
   app: src/components/site/YearOfferCard.tsx. It goes away by itself when the time is over. */
(function () {
  var T = { starter: { 1: 1500, 3: 4200, 6: 7800, 9: 11250, 12: 14400 }, business: { 1: 3000, 3: 8400, 6: 15600, 9: 22500, 12: 28800 } }, life = 26000, tab = 'starter', offer = null;
  var bn = function (n) { return Math.round(n).toLocaleString('en-US').replace(/\d/g, function (d) { return '০১২৩৪৫৬৭৮৯'[+d]; }); };
  var U = 'https://ukgwipazzjstjkdfaozg.supabase.co/rest/v1/', K = 'sb_publishable_CRMgURG899vqIqUIsADWgw_p90ZliES';
  var st = document.createElement('style');
  st.textContent = '.webprice{--i:#14141a;--m:#5b5b66;--l:#dcdce2;--b:#fff;--g:#0f7a43;color:var(--i);font-family:"Hind Siliguri","Noto Sans Bengali",system-ui,sans-serif;text-align:left;margin:10px 0 18px;font-size:15px;line-height:1.45}.webprice.dark{--i:#fff;--m:#b4b4be;--l:#34343b;--b:#121214;--g:#4ade80}.webprice *{border-radius:0;box-sizing:border-box}' +
    '.webprice .fr{color:var(--g);font-weight:700;margin:0 0 8px;font-size:17px}.webprice .tb{display:grid;grid-template-columns:1fr 1fr;border:1.5px solid var(--i);margin-bottom:10px}.webprice .tb button{border:0;background:none;color:var(--i);font:700 16px/1.3 inherit;font-family:inherit;padding:11px;cursor:pointer}.webprice .tb .on{background:var(--i);color:var(--b)}' +
    '.webprice .rw{display:flex;justify-content:space-between;align-items:center;gap:12px;background:var(--b);border:1.5px solid var(--l);border-top-width:0;padding:10px 13px}.webprice .rw:first-of-type{border-top-width:1.5px}.webprice b{color:var(--i)!important}.webprice .rw span b,.webprice .lf span b{display:block;font-size:16px}.webprice small{display:block;color:var(--m);font-size:13.5px}.webprice small.wsv{color:var(--g);font-weight:700}.webprice .wpm{flex:none;color:var(--m);font-size:14px}.webprice .wpm b{color:var(--i);font-size:20px}' +
    '.webprice .ti{display:none;margin:0 0 7px;font-size:17px;font-weight:700}.webprice .nt{color:var(--m);font-size:14px;margin:9px 0}.webprice .lf{display:flex;justify-content:space-between;align-items:center;gap:12px;background:var(--b);border:1.5px solid var(--l);padding:11px 13px}.webprice .lf>b{flex:none;font-size:20px}.webprice .cl{display:none}.webprice .cl.on{display:block}' +
    '@media(min-width:760px){.webprice .tb{display:none}.webprice .cs{display:grid;grid-template-columns:1fr 1fr;gap:26px}.webprice .cl,.webprice .ti{display:block}}';
  st.textContent += '.webprice{--r:#c8102e;--s:#fff5f6}.webprice.dark{--r:#ff6b81;--s:#170c0f}.webprice .od{display:flex;justify-content:space-between;align-items:center;gap:12px;border:1.5px solid var(--r);color:var(--r);font-weight:600;padding:8px 13px;margin-bottom:10px}.webprice .od b{color:var(--r)!important;font-size:18px;flex:none}' +
    '.webprice .of{border:2px solid #c8102e;background:var(--s);margin-bottom:10px}.webprice .oh{display:flex;justify-content:space-between;align-items:center;gap:12px;background:#c8102e;color:#fff;padding:8px 13px}.webprice .oh b{color:#fff!important;font-size:17px}.webprice .oh b+b{font-size:21px;flex:none}.webprice .ob{padding:10px 13px}.webprice .ln{display:flex;justify-content:space-between;gap:12px;padding:2px 0;color:var(--i)}.webprice .ln s{color:var(--m)}.webprice .ln>:last-child{flex:none}.webprice .ln.g,.webprice .ln.g b{color:var(--g)!important}.webprice .ln.r,.webprice .ln.r b{color:var(--r)!important}' +
    '.webprice .tt{display:flex;justify-content:space-between;align-items:center;gap:10px;border-top:1.5px solid var(--l);margin-top:8px;padding-top:8px}.webprice .tt span b{display:block;font-size:16px}.webprice .tt>b{font-size:30px;line-height:1.1;flex:none}.webprice .tt i{font-style:normal;font-size:15px}.webprice .hh{display:block;font-size:16px;padding-bottom:2px}.webprice .dx{border-top:1.5px solid var(--l);margin-top:8px;padding-top:8px}.webprice .fg{color:var(--g)!important}.webprice a.go{display:block;background:#c8102e;color:#fff!important;text-align:center;font-weight:700;font-size:16.5px;padding:10px;margin-top:10px;text-decoration:none}.webprice .nx{text-align:center;margin-top:8px}.webprice .of+.rw,.webprice .t3+.rw{border-top-width:1.5px}.webprice .t3{border:2px solid #0f7a43;margin-bottom:10px;background:#f1faf4}.webprice.dark .t3{background:#0d1711}.webprice .t3h{display:flex;justify-content:space-between;gap:12px;background:#0f7a43;padding:8px 13px}.webprice .t3h b{color:#fff!important;font-size:16.5px}.webprice .t3p{padding:10px 13px 0;line-height:1.1}.webprice .t3p s{color:var(--m);font-size:19px;margin-right:8px}.webprice .t3p b{color:var(--g)!important;font-size:31px}.webprice .t3p i{font-style:normal;font-size:16px}.webprice .t3 p{margin:0;padding:6px 13px 10px;font-size:14.5px;color:var(--i)}';
  document.head.appendChild(st);
  function card(p) {
    var o = offer && offer.plans && offer.plans[p]; if (!o) return '';
    var y = Math.round((1 - o.was / o.full) * 100), t = ' টাকা';
    return '<div class="of"><div class="oh"><b>১ বছরের অফার</b><b>' + bn(offer.pct) + '% ছাড়</b></div><div class="ob">' +
      '<b class="hh">ওয়েবসাইট, ১ বছর</b>' + /* Dec 27 2026 15:27 (owner): the website and the domain are counted apart */
      '<div class="ln"><span>মাসে মাসে নিলে ১২ মাসে</span><s>' + bn(o.full) + t + '</s></div><div class="ln g"><span>১ বছরের ছাড় (' + bn(y) + '%)</span><b>− ' + bn(o.full - o.was) + t + '</b></div>' +
      '<div class="ln r"><span>অফারের বাড়তি ছাড় (' + bn(offer.pct - y) + '%)</span><b>− ' + bn(o.was - o.now) + t + '</b></div>' +
      '<div class="ln"><span>ওয়েবসাইটের দাম</span><b>' + bn(o.now) + t + '</b></div>' +
      '<div class="dx"><b class="hh">আরও একটা সুবিধা: নিজের নামে ডোমেইন</b><div class="ln"><span>নিজের নামে .com, ১ বছর</span><span><s>' + bn(1500) + t + '</s> <b class="fg">ফ্রি</b></span></div><small>আপনার পছন্দের নাম, খালি থাকলে সেটাই পাবেন।</small></div>' +
      '<div class="tt"><span><b>মোট দেবেন</b><small>মাসে পড়ে ' + bn(o.now / 12) + t + '</small></span><b>' + bn(o.now) + ' <i>টাকা</i></b></div>' +
      '<a class="go" href="/start" data-go="' + p + '">এই অফারে শুরু করুন</a>' +
      '<small class="nx">আগে ৭ দিন ফ্রি চালান, পরে টাকা। পরের বছর থেকে ১ বছরের দাম ' + bn(o.was) + t + '।</small></div></div>';
  }
  /* 🔒 Jan 2 2027 (owner): 3 months first and big, 1 month last; the same card in the app: src/components/site/ThreeFirst.tsx */
  function first(p) {
    var was = T[p][1] * 3, now = T[p][3], c = was > now;
    return '<div class="t3"><div class="t3h"><b>৩ মাস একসাথে</b>' + (c ? '<b>' + bn((1 - now / was) * 100) + '% ছাড়</b>' : '') + '</div><div class="t3p">' + (c ? '<s>' + bn(was) + '</s> ' : '') + '<b>' + bn(now) + ' <i>টাকা</i></b></div><p>মাসে পড়ে <b>' + bn(now / 3) + ' টাকা</b>। তিন মাস নিশ্চিন্তে দোকান দাঁড় করানোর সময় পাবেন।</p></div>';
  }
  function col(p, t) {
    return '<div class="cl' + (tab === p ? ' on' : '') + '"><p class="ti">' + t + '</p>' + first(p) + card(p) + [6, 9, 12, 1].filter(function (m) { return !(offer && (m === 12 || T[p][m] >= T[p][12])); }).map(function (m) {
      var s = T[p][1] * m - T[p][m];
      return '<div class="rw"><span><b>' + bn(m) + ' মাস' + (m > 1 ? ' একসাথে' : '') + '</b>' + (s > 0 ? '<small class="wsv">' + bn(s) + ' টাকা ছাড়, মাসে পড়ে ' + bn(T[p][m] / m) + ' টাকা</small>' : '<small>প্রতি মাসে মাসে দেবেন, কোনো ছাড় নেই</small>') + (m === 12 ? '<small>নিজের ডোমেইন ১ বছর ফ্রি</small>' : '') + '</span><span class="wpm"><b style="display:inline">' + bn(T[p][m]) + '</b> টাকা</span></div>';
    }).join('') + '</div>';
  }
  function draw() {
    document.querySelectorAll('.webprice').forEach(function (el) {
      el.innerHTML = '<p class="fr">প্রথম ৭ দিন ফ্রি</p><div class="tb"><button type="button" data-t="starter" class="' + (tab === 'starter' ? 'on' : '') + '">একটা ওয়েবসাইট</button><button type="button" data-t="business" class="' + (tab === 'business' ? 'on' : '') + '">আলাদা ৩টা ওয়েবসাইট</button></div>' + (offer ? '<div class="od"><span>অফার শেষ হতে বাকি</span><b>' + bn(offer.days) + ' দিন</b></div>' : '') + '<div class="cs">' +
        col('starter', 'একটা ওয়েবসাইট') + col('business', 'আলাদা ৩টা ওয়েবসাইট') + '</div><p class="nt">ডান পাশে লেখা টাকাটাই মোট দেবেন। যত মাস একসাথে নেবেন, মাসে তত কম পড়ে। ৩টা ওয়েবসাইট মানে একজন আলাদা আলাদা ৩টা দোকান চালাবেন; এই প্ল্যানে নিজে ডিজাইন বদলানো যায়।</p>' +
        '<div class="lf"><span><b>সারা জীবনের জন্য</b><small>একবারই দেবেন। দ্বিতীয় বছর থেকে ডোমেইন-হোস্টিং বছরে ৮,০০০ টাকা</small></span><b>' + bn(life) + ' টাকা</b></div>';
      el.querySelectorAll('[data-go]').forEach(function (a) { a.onclick = function () { try { sessionStorage.setItem('rose_start_plan', JSON.stringify({ choice: 'trial', tier: a.getAttribute('data-go'), months: 12 })); } catch (e) {} }; });
      el.querySelectorAll('[data-t]').forEach(function (b) { b.onclick = function () { tab = b.getAttribute('data-t'); draw(); }; });
    });
  }
  draw();
  var get = function (q) { return fetch(U + q, { headers: { apikey: K } }).then(function (r) { return r.ok ? r.json() : []; }).catch(function () { return []; }); };
  Promise.all([get('store_plan_totals_now?select=plan,months,price'), get('store_plan_prices?select=plan,monthly&plan=eq.lifetime'), get('rpc/year_offer_now')]).then(function (a) {
    offer = a[2] && a[2].on && a[2].plans ? a[2] : null;
    if (offer) setTimeout(function () { offer = null; location.reload(); }, Math.min(2e9, Math.max(1e3, new Date(offer.ends_at) - Date.now() + 2e3)));
    (a[0] || []).forEach(function (r) { if (T[r.plan] && T[r.plan][r.months] && Number(r.price) > 0) T[r.plan][r.months] = Number(r.price); });
    if (a[1] && a[1][0] && Number(a[1][0].monthly) > 0) life = Number(a[1][0].monthly);
    draw();
  });
})();
