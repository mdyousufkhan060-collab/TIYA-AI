/* LOCKED (owner MD YOUSUF KHAN OK, Dec 3 2026 2:36 PM): extra ACCOUNT bars like Daraz — added at the END of the
   customer's account page; nothing that was already there changes or repeats. HELP CENTER (track · return · my reviews ·
   delivery · contact · privacy · terms), TOP QUESTIONS (from the shop's own policy pages), STILL NEED HELP? (chat with the
   shop — opens the shop's chat box, ROSE answers 24/7 — and call / WhatsApp the shop). Everything comes from the shop's
   admin. Own file; store.html account() calls window.__accHelp. */
(function () {
  var css = document.createElement('style');
  css.textContent =
    '.ahx{background:#fff;border-radius:12px;padding:12px;margin:10px 0}.ahx h5{margin:0 0 10px;font-size:14px}' +
    '.ahx .g{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px 6px;text-align:center}' +
    '.ahx .g a{color:#374151;text-decoration:none;font-size:12px;line-height:1.25}' +
    '.ahx .g em{font-style:normal;display:flex;width:40px;height:40px;margin:0 auto 4px;border-radius:50%;background:color-mix(in srgb,var(--c) 12%,#fff);align-items:center;justify-content:center;font-size:18px}' +
    '.ahx .q{display:flex;justify-content:space-between;padding:11px 0;border-top:1px solid #f1f5f9;color:#111827;text-decoration:none;font-size:13.5px}.ahx .q:first-of-type{border-top:0}' +
    '.ahx .bx{display:flex;gap:10px;align-items:center;border:1px solid #e5e7eb;border-radius:12px;padding:12px;margin-top:8px;color:#111827;text-decoration:none;cursor:pointer;background:#fafafa}' +
    '.ahx .bx i{font-style:normal;width:36px;height:36px;border-radius:50%;background:var(--c);color:#fff;display:flex;align-items:center;justify-content:center;font-size:17px;flex-shrink:0}' +
    '.ahx .bx small{display:block;color:#6b7280}.ahx .bx:after{content:"→";margin-left:auto;color:#6b7280}' +
    '.look2 .ahx .g em,.look2 .ahx .bx i{border-radius:50%!important}.look2 .ahx,.look2 .ahx .bx{border-radius:12px!important}' +
    '@media(min-width:760px){.ahx .g{grid-template-columns:repeat(7,minmax(0,1fr))}}';
  document.head.appendChild(css);

  // Dec 3 2026 2:48 PM (owner OK): numbers are not shown open on the account page. The 8th box NEED HELP opens its own
  // page (#/account/support) with chat, WhatsApp and call. Guests see 6 boxes; signed-in customers also see
  // Return order and My reviews. Every page opened from here has a ‹ back link.
  window.__accHelp = function (c) {
    var S = c.S, bn = c.LANG === 'bn';
    var help = [['#/account/track', '🚚', bn ? 'অর্ডার ট্র্যাক' : 'Track order']]
      .concat(c.logged ? [['#/account/returns', '↩️', bn ? 'ফেরত' : 'Return order'], ['#/account/reviews', '⭐', bn ? 'আমার রিভিউ' : 'My reviews']] : [])
      .concat([['#/page/delivery', '📦', bn ? 'ডেলিভারি' : 'Delivery'], ['#/page/contact', '📞', bn ? 'যোগাযোগ' : 'Contact'], ['#/page/privacy', '🔒', 'Privacy'], ['#/page/terms', '📄', 'Terms'], ['#/account/support', '🎧', bn ? 'সাহায্য লাগবে?' : 'Need help?']]);
    var qs = [['#/page/delivery', bn ? 'ডেলিভারি কতদিনে আসে, চার্জ কত?' : 'How long is delivery and what does it cost?'], ['#/page/return', bn ? 'কীভাবে ফেরত বা রিফান্ড পাব?' : 'How do I return an item or get a refund?'],
      ['#/account/track', bn ? 'আমার অর্ডার কোথায় আছে?' : 'Where is my order?'], ['#/page/privacy', bn ? 'আমার তথ্য কীভাবে রাখা হয়?' : 'How is my information kept?']];
    return '<div class="ahx"><h5>' + (bn ? 'হেল্প সেন্টার' : 'Help center') + '</h5><div class="g">' + help.map(function (x) { return '<a href="' + x[0] + '"><em>' + x[1] + '</em>' + x[2] + '</a>'; }).join('') + '</div></div>' +
      '<div class="ahx"><h5>' + (bn ? 'বেশি জিজ্ঞেস করা প্রশ্ন' : 'Top questions') + '</h5>' + qs.map(function (x) { return '<a class="q" href="' + x[0] + '"><span>' + x[1] + '</span><span>›</span></a>'; }).join('') + '</div>';
  };

  /** NEED HELP page: chat with the shop, WhatsApp, call (numbers only here) */
  window.__accSupport = function (c) {
    var S = c.S, esc = c.esc, bn = c.LANG === 'bn';
    var ph = S.live ? (S.whatsapp || S.phone || '') : '01XXXXXXXXX';
    var d = String(ph).replace(/\D/g, '').replace(/^88/, '');
    return '<div class="ahx"><h5>🎧 ' + (bn ? 'আরও সাহায্য লাগবে?' : 'Still need help?') + '</h5>' +
      '<a class="bx" onclick="document.getElementById(\'chatBtn\').click();return false" href="#"><i>💬</i><span><b>' + (bn ? 'দোকানের সাথে চ্যাট' : 'Chat with ' + esc(S.name)) + '</b><small>' + (bn ? 'ROSE ২৪ ঘণ্টা উত্তর দেয়' : 'ROSE answers 24/7') + '</small></span></a>' +
      (d ? '<a class="bx" href="https://wa.me/88' + esc(d) + '" target="_blank" rel="noopener"><i style="background:#25d366">✆</i><span><b>WhatsApp ' + esc(ph) + '</b><small>' + (bn ? 'মেসেজ দিন' : 'Message the shop') + '</small></span></a>' +
        '<a class="bx" href="tel:' + esc('0' + d.replace(/^0/, '')) + '"><i>📞</i><span><b>' + (bn ? 'কল করুন ' : 'Call ') + esc(ph) + '</b><small>' + esc(S.name) + '</small></span></a>' : '') +
      '</div>';
  };
})();
