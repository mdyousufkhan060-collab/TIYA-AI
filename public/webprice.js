/* 🔒 Dec 25 2026 09:28 (owner MD YOUSUF KHAN OK, mockup website-price-only): THE WEBSITE'S PRICES for the plain-HTML pages
   (/pricing, /demos). Only the website, never ROSE's plan. Price per month + money saved; the total is shown when buying.
   Put <div class="webprice"></div> where it goes (class "dark" on a dark page). The same table inside the app:
   src/components/site/WebPriceTable.tsx — change both together. Live prices from store_plan_totals / store_plan_prices. */
(function () {
  var T = { starter: { 1: 1500, 3: 4200, 6: 7800, 9: 11250, 12: 14400 }, business: { 1: 3000, 3: 8400, 6: 15600, 9: 22500, 12: 28800 } }, life = 26000, tab = 'starter';
  var bn = function (n) { return Math.round(n).toLocaleString('en-US').replace(/\d/g, function (d) { return '০১২৩৪৫৬৭৮৯'[+d]; }); };
  var U = 'https://ukgwipazzjstjkdfaozg.supabase.co/rest/v1/', K = 'sb_publishable_CRMgURG899vqIqUIsADWgw_p90ZliES';
  var st = document.createElement('style');
  st.textContent = '.webprice{--i:#14141a;--m:#5b5b66;--l:#dcdce2;--b:#fff;--g:#0f7a43;color:var(--i);font-family:"Hind Siliguri","Noto Sans Bengali",system-ui,sans-serif;text-align:left;margin:10px 0 18px;font-size:15px;line-height:1.45}.webprice.dark{--i:#fff;--m:#b4b4be;--l:#34343b;--b:#121214;--g:#4ade80}.webprice *{border-radius:0;box-sizing:border-box}' +
    '.webprice .fr{color:var(--g);font-weight:700;margin:0 0 8px;font-size:17px}.webprice .tb{display:grid;grid-template-columns:1fr 1fr;border:1.5px solid var(--i);margin-bottom:10px}.webprice .tb button{border:0;background:none;color:var(--i);font:700 16px/1.3 inherit;font-family:inherit;padding:11px;cursor:pointer}.webprice .tb .on{background:var(--i);color:var(--b)}' +
    '.webprice .rw{display:flex;justify-content:space-between;align-items:center;gap:12px;background:var(--b);border:1.5px solid var(--l);border-top-width:0;padding:10px 13px}.webprice .rw:first-of-type{border-top-width:1.5px}.webprice b{color:var(--i)!important}.webprice .rw span b,.webprice .lf span b{display:block;font-size:16px}.webprice small{display:block;color:var(--m);font-size:13.5px}.webprice small.wsv{color:var(--g);font-weight:700}.webprice .wpm{flex:none;color:var(--m);font-size:14px}.webprice .wpm b{color:var(--i);font-size:20px}' +
    '.webprice .ti{display:none;margin:0 0 7px;font-size:17px;font-weight:700}.webprice .nt{color:var(--m);font-size:14px;margin:9px 0}.webprice .lf{display:flex;justify-content:space-between;align-items:center;gap:12px;background:var(--b);border:1.5px solid var(--l);padding:11px 13px}.webprice .lf>b{flex:none;font-size:20px}.webprice .cl{display:none}.webprice .cl.on{display:block}' +
    '@media(min-width:760px){.webprice .tb{display:none}.webprice .cs{display:grid;grid-template-columns:1fr 1fr;gap:26px}.webprice .cl,.webprice .ti{display:block}}';
  document.head.appendChild(st);
  function col(p, t) {
    return '<div class="cl' + (tab === p ? ' on' : '') + '"><p class="ti">' + t + '</p>' + [1, 3, 6, 9, 12].map(function (m) {
      var s = T[p][1] * m - T[p][m];
      return '<div class="rw"><span><b>' + bn(m) + ' মাস</b>' + (s > 0 ? '<small class="wsv">' + bn(s) + ' টাকা ছাড়</small>' : '') + (m === 12 ? '<small>নিজের ডোমেইন ১ বছর ফ্রি</small>' : '') + '</span><span class="wpm"><b style="display:inline">' + bn(T[p][m] / m) + '</b> টাকা / মাস</span></div>';
    }).join('') + '</div>';
  }
  function draw() {
    document.querySelectorAll('.webprice').forEach(function (el) {
      el.innerHTML = '<p class="fr">প্রথম ১৫ দিন ফ্রি</p><div class="tb"><button type="button" data-t="starter" class="' + (tab === 'starter' ? 'on' : '') + '">১টা দোকান</button><button type="button" data-t="business" class="' + (tab === 'business' ? 'on' : '') + '">৩টা দোকান</button></div><div class="cs">' +
        col('starter', '১টা দোকান') + col('business', '৩টা দোকান') + '</div><p class="nt">যত মাস একসাথে নেবেন, মাসে তত কম। কেনার আগে মোট টাকা দেখাবে। ৩টা দোকানের প্ল্যানে নিজে ডিজাইন বদলানো যায়।</p>' +
        '<div class="lf"><span><b>লাইফটাইম</b><small>একবারই দেবেন। দ্বিতীয় বছর থেকে ডোমেইন-হোস্টিং বছরে ৮,০০০ টাকা</small></span><b>' + bn(life) + ' টাকা</b></div>';
      el.querySelectorAll('[data-t]').forEach(function (b) { b.onclick = function () { tab = b.getAttribute('data-t'); draw(); }; });
    });
  }
  draw();
  var get = function (q) { return fetch(U + q, { headers: { apikey: K } }).then(function (r) { return r.ok ? r.json() : []; }).catch(function () { return []; }); };
  Promise.all([get('store_plan_totals?select=plan,months,price'), get('store_plan_prices?select=plan,monthly&plan=eq.lifetime')]).then(function (a) {
    (a[0] || []).forEach(function (r) { if (T[r.plan] && T[r.plan][r.months] && Number(r.price) > 0) T[r.plan][r.months] = Number(r.price); });
    if (a[1] && a[1][0] && Number(a[1][0].monthly) > 0) life = Number(a[1][0].monthly);
    draw();
  });
})();
