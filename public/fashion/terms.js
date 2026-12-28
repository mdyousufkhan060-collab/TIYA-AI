/* 🔒 MY ROSE FASHION · the conditions on every product page (owner, Dec 28 2026 23:04), the kind big shops show: courier and time, charge, how to pay, returns,
   warranty, colour, wholesale, order call. Only what this shop has really set in its admin (charges, return days, payment ways, warranty) is written as a promise. */
(function () {
  window.MRF_TERMS = function (p, S, w) {
    var U = window.MRF_UI, L = S.policies || {}, sp = p.specs || {}, d = p.return_days != null ? +p.return_days : L.return_days != null && L.return_days !== '' ? +L.return_days : null, kg = +S.delivery_kg_inside || +S.delivery_kg_outside;
    var pay = ' ভুল বা নষ্ট হলে ফেরতের কুরিয়ার খরচ আমাদের, সাইজ বা রং পছন্দ না হলে আপনার।';
    var c = function (i, t, x) { return x ? '<div class="tm">' + U.ico(i) + '<div><b>' + t + '</b><p>' + x + '</p></div></div>' : ''; }, ways = window.MRF_PAY.list().map(function (k) { return window.MRF_PAY.name(k); }).join(', ');
    return '<section class="sec tms"><h2>ডেলিভারি, ফেরত ও শর্ত</h2><div class="tmg">' +
      c('truck', 'কুরিয়ারে ডেলিভারি', 'ঢাকায় ১-২ দিন, ঢাকার বাইরে ২-৪ দিন। সারা দেশে পাঠানো হয়।') +
      c('pack', 'ডেলিভারি চার্জ', 'ঢাকায় ' + U.tk(S.delivery_inside) + ', ঢাকার বাইরে ' + U.tk(S.delivery_outside) + '।' + (kg ? ' ১ কেজির বেশি হলে প্রতি কেজিতে ' + U.tk(S.delivery_kg_inside) + ' / ' + U.tk(S.delivery_kg_outside) + ' যোগ হয়।' : '')) +
      c('cash', 'টাকা দেওয়ার উপায়', ways) +
      c('ret', 'ফেরত ও বদল', d > 0 ? 'হাতে পাওয়ার ' + U.bn(d) + ' দিনের মধ্যে জানান। পণ্য অব্যবহৃত, ট্যাগ ও প্যাকেটসহ থাকতে হবে।' + pay : d === 0 ? 'এই পণ্য ফেরত নেওয়া হয় না। ভুল বা নষ্ট পণ্য পেলে সাথে সাথে জানান।' : 'ডেলিভারির লোক থাকতেই পণ্য দেখে নিন, সমস্যা হলে তার হাতেই ফেরত দিন।' + pay) +
      c('lock', 'ওয়ারেন্টি', sp.warranty ? U.esc(sp.warranty) : '') +
      c('tag', 'পাইকারি', w ? U.bn(w.from) + ' পিস থেকে পাইকারি দাম ' + U.tk(w.price) + '। সাইজ আর রং মিলিয়ে নেওয়া যায়।' : '') +
      c('sun', 'রং ও মাপ', 'আলো আর স্ক্রিনের কারণে আসল রং একটু আলাদা লাগতে পারে। অর্ডারের আগে মাপের চার্ট মিলিয়ে নিন।') +
      c('phone', 'অর্ডার কনফার্ম', 'অর্ডারের পর দরকার হলে আপনার নম্বরে কল করা হবে। নম্বর আর ঠিকানা ঠিক করে লিখুন।') +
      '</div><a class="tma" href="#/info">সব নিয়ম পড়ুন ›</a></section>';
  };
})();
