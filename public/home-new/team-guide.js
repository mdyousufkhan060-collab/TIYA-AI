/* 🔒 Dec 31 2026 (owner 15:06): homepage "Team": a press on one of the five opens his / her own guide under the cards (phone: right under that row).
   Own file. Only what is true today: messages and ads always wait for the owner's yes; the shop's own website chat answers by itself. */
(function () {
  var G = {
    ROSE: { bn: 'রোজ', say: 'টিমের লিডার। আপনি শুধু মুখে বলবেন, কাজটা কার সেটা রোজ বুঝে তাকে দিয়ে দেয়।',
      does: ['বাংলায় আপনার সাথে কথা বলে, লিখেও উত্তর দেয়', 'আজকের বিক্রি, অর্ডার আর বাকি কাজ এক কথায় জানায়', 'মুখে বললেই দোকানে পণ্য যোগ করে, দাম বদলায়', 'বড় কাজ ভাগ করে মিরা, আরিন, জায়ান আর নাইরাকে দেয়', 'কম্পিউটারে আপনার কথায় অ্যাপ আর ওয়েবসাইট খোলে'],
      ask: ['রোজ, আজকে কয়টা অর্ডার এসেছে?', 'এই শার্টটার দাম ৮৫০ টাকা করে দাও', 'মিরাকে ডেকে দাও'], safe: 'মেসেজ পাঠানো বা টাকা খরচের আগে সব সময় আপনাকে জিজ্ঞেস করে।' },
    MIRA: { bn: 'মিরা', say: 'লেখা আর কাস্টমারের উত্তর। কাস্টমার কী চায় বুঝে ছোট, ভদ্র আর ঠিক উত্তর দেয়।',
      does: ['দোকানের ওয়েবসাইটের চ্যাটে কাস্টমারকে নিজেই উত্তর দেয়', 'দাম, সাইজ আর স্টক বলে শুধু আপনার দোকানের আসল তথ্য দেখে', 'Facebook পেজের মেসেজের উত্তর লিখে দেয়, আপনি হ্যাঁ বললে যায়', 'পণ্যের বর্ণনা, অফার আর পোস্ট লেখে', 'শুদ্ধ বাংলা, আঞ্চলিক ভাষা আর ইংরেজি বোঝে'],
      ask: ['মিরা, কোন কাস্টমার উত্তরের অপেক্ষায় আছে?', 'এই পণ্যটার সুন্দর একটা বর্ণনা লেখো', 'রাগ করা কাস্টমারকে কী বলব?'], safe: 'দাম বা অফার কখনো বানিয়ে বলে না। না জানলে জেনে জানাবে বলে।' },
    ARIN: { bn: 'আরিন', say: 'অর্ডার, কুরিয়ার আর বিজ্ঞাপন। অর্ডার আসা থেকে টাকা হাতে পাওয়া পর্যন্ত খেয়াল রাখে।',
      does: ['নতুন, বাকি আর ফেরত আসা অর্ডার আলাদা করে দেখায়', 'ভুয়া বা ঝুঁকির অর্ডার পাঠানোর আগেই ধরিয়ে দেয়', 'Steadfast, Pathao আর RedX-এ একসাথে বুকিং দেয়', 'অর্ডার শুরু করে যারা শেষ করেনি তাদের তালিকা দেয়', 'Facebook বিজ্ঞাপন কেমন চলছে দেখে কী বদলাতে হবে বলে'],
      ask: ['আরিন, কুরিয়ারে কয়টা দেওয়া বাকি?', 'এই অর্ডারটা কি ঠিক আছে?', 'আমার অ্যাডে অর্ডার আসে না কেন?'], safe: 'আপনার হ্যাঁ ছাড়া কুরিয়ার বুক, অ্যাড চালু বা বাজেট বদল করে না।' },
    ZAYAN: { bn: 'জায়ান', say: 'ভিডিও আর সোশ্যাল মিডিয়া। কী ভিডিও বানাবেন, কী লিখবেন, কখন দেবেন, সব সাজিয়ে দেয়।',
      does: ['আপনার পণ্যের জন্য ৩টা করে ভিডিওর আইডিয়া দেয়', 'প্রথম ৩ সেকেন্ডে কী দেখালে মানুষ থামবে বলে দেয়', 'ক্যাপশন, টাইটেল আর হ্যাশট্যাগ লেখে', 'পেজের কোন পোস্ট ভালো চলছে দেখে পরেরটা ঠিক করে', 'দিনের কোন সময়ে পোস্ট দিলে ভালো হয় জানায়'],
      ask: ['জায়ান, হুডির জন্য একটা ভিডিওর আইডিয়া দাও', 'এই ভিডিওর ক্যাপশন লেখো', 'কোন পোস্টটা সবচেয়ে ভালো চলেছে?'], safe: 'নিজে থেকে কিছু পোস্ট করে না। তৈরি করে দেয়, পোস্ট করেন আপনি।' },
    NAIRA: { bn: 'নাইরা', say: 'যাচাই আর রিপোর্ট। হিসাব মিলিয়ে দেখে, ভুল ধরে, দিনের শেষে আসল ছবিটা দেখায়।',
      does: ['বিক্রি, খরচ আর লাভের হিসাব মিলিয়ে দেখে', 'কোন টাকা এখনো আসেনি আর কোন অর্ডার আটকে আছে জানায়', 'দিনের রিপোর্ট বানায়, দরকারি ৩টা সংখ্যা সবার আগে', 'টিমের বাকিদের কাজ দেখে নম্বর দেয়', 'সমস্যা কোথায় আর কী করলে ঠিক হবে সোজা বলে'],
      ask: ['নাইরা, আজকে লাভ কত হলো?', 'কোন টাকা এখনো পাইনি?', 'এই সপ্তাহে কী ভুল হয়েছে?'], safe: 'খারাপ খবর লুকায় না, আর প্রমাণ না থাকলে বলে দেয় যাচাই হয়নি।' }
  };
  var grid = document.getElementById('teamGrid'); if (!grid) return;
  var cards = [].slice.call(grid.querySelectorAll('.ag')), box = document.createElement('div'), open = '';
  box.className = 'tg'; box.id = 'teamGuide'; box.setAttribute('role', 'region'); box.setAttribute('lang', 'bn');
  var name = function (c) { return c.querySelector('h4').textContent.trim(); };
  function place(c) { // after the last card of the same row
    var last = c; cards.forEach(function (x) { if (Math.abs(x.offsetTop - c.offsetTop) < 12) last = x; });
    if (last.nextSibling !== box) grid.insertBefore(box, last.nextSibling);
  }
  function show(c, byHand) {
    var n = name(c), g = G[n]; if (!g) return;
    if (byHand && open === n) { box.remove(); open = ''; c.setAttribute('aria-expanded', 'false'); return; }
    open = n; box.remove(); place(c);
    var li = function (a) { return a.map(function (t) { return '<li>' + t + '</li>'; }).join(''); };
    box.style.setProperty('--c', c.style.getPropertyValue('--c')); box.setAttribute('aria-label', n);
    box.innerHTML = '<div class="tg-h"><img src="/agents/' + n.toLowerCase() + '.png' + (n === 'ROSE' ? '?v=4' : '') + '" alt="" width="84" height="84"><div><h3>' + n + ' <span>' + g.bn + '</span></h3><p>' + g.say + '</p></div></div>' +
      '<div class="tg-b"><div><b class="tg-k">WHAT ' + n + ' DOES</b><ul class="tg-do">' + li(g.does) + '</ul></div><div><b class="tg-k">JUST SAY</b><ul class="tg-ask">' + li(g.ask) + '</ul><b class="tg-k">SAFE</b><p class="tg-safe">' + g.safe + '</p></div></div>';
    cards.forEach(function (x) { x.setAttribute('aria-expanded', String(x === c)); });
  }
  cards.forEach(function (c) { c.setAttribute('aria-controls', 'teamGuide'); c.addEventListener('click', function () { show(c, true); }); });
  show(cards[0], false);
  var w = window.innerWidth;
  window.addEventListener('resize', function () { if (window.innerWidth === w || !open) return; w = window.innerWidth; var c = cards.filter(function (x) { return name(x) === open; })[0]; box.remove(); place(c); });
})();
