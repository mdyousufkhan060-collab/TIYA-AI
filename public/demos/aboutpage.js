/* 🔒 Dec 16 2026 20:18 (owner OK, mockup about-showcase-mockup.png, item 6): every shop gets an "About · Contact" page by
   itself — who we are, phone / WhatsApp / e-mail / address, delivery charges, payment, return rule and the shop's social
   links — all read from the shop's own admin data (nothing for the shop owner to write). Address for Google:
   shop.com/about (or /shop/<slug>/about); api/shop.js gives that address its own title, description and schema
   (api/_about_seo.js). Opened at /about the page jumps to #/about. Links: footer "About · Contact", account page.
   Own file; store-app.js calls window.__aboutPage(ctx) for #/about. Demo shops show their demo data. */
(function () {
  try { if (/\/about\/?$/.test(location.pathname) && (!location.hash || location.hash === '#' || location.hash === '#/')) history.replaceState(null, '', location.pathname + location.search + '#/about'); } catch (e) { /* ignore */ }
  var BN = '০১২৩৪৫৬৭৮৯';
  function bnd(n) { return String(n).replace(/\d/g, function (d) { return BN[+d]; }); }
  function esc(t) { return String(t == null ? '' : t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  /** the real address of this shop's About page (a link Google can follow) */
  window.__aboutHref = function () {
    var m = location.pathname.match(/^\/shop\/[a-z0-9-]+/i);
    return (m ? m[0] : '') + '/about';
  };
  var CSS = '<style>.abx h1{font-size:22px;margin:4px 2px 2px}.abx .sub{color:var(--mute,#64748b);font-size:12.5px;margin:0 2px 10px}' +
    '.abx .c{background:var(--card,#fff);border:1px solid var(--line,#e5e7eb);border-radius:14px!important;padding:13px;margin:0 0 10px}.abx .c h3{font-size:15px;margin:0 0 7px}' +
    '.abx .c p,.abx .c li{font-size:13.5px;line-height:1.6;margin:0}.abx .c ul{margin:0;padding-left:18px}' +
    '.abx .r{display:flex;justify-content:space-between;gap:10px;font-size:13.5px;padding:6px 0;border-bottom:1px dashed var(--line,#e5e7eb)}.abx .r:last-of-type{border:0}.abx .r span{color:var(--mute,#64748b)}.abx .r b{font-weight:600;text-align:right}' +
    '.abx .bt{display:flex;gap:8px;margin-top:10px}.abx .bt a{flex:1;text-align:center;padding:10px;border-radius:10px!important;font-weight:700;font-size:13.5px;color:#fff;background:var(--c,#16a34a);text-decoration:none}.abx .bt a.w{background:#25d366}' +
    '.abx .so{display:flex;gap:8px;flex-wrap:wrap}.abx .so a{font-size:12.5px;border:1px solid var(--line,#e5e7eb);border-radius:99px!important;padding:5px 11px;color:inherit;text-decoration:none}</style>';
  window.__aboutPage = function (c) {
    var S = c.S, bn = c.lang === 'bn', L = function (b, e) { return bn ? b : e; };
    try { setTimeout(function () { if (location.hash === '#/about') document.title = 'About & Contact | ' + S.name; }, 0); } catch (e) { /* ignore */ }
    var live = !!S.live;
    var wa = live ? (S.whatsapp || S.phone || '') : '01XXXXXXXXX';
    var ph = live ? (S.phone || '') : '01XXXXXXXXX';
    var mail = live ? (S.email || '') : 'hello@' + c.id + '.myrosebd.com';
    var addr = live ? (S.address || S.city || '') : 'House 12, Road 5, ' + (S.city || 'Dhaka') + ' (demo address)';
    var po = S.policies || {};
    var story = String(po.about || '').trim() || ((S.tagline ? S.name + ' — ' + S.tagline + '. ' : S.name + '. ') + L('ঘরে বসে অর্ডার, সারা বাংলাদেশে ডেলিভারি।', 'Order from home, delivery all over Bangladesh.'));
    var num = function (n) { return '৳' + (bn ? bnd(Number(n || 0).toLocaleString('en-IN')) : Number(n || 0).toLocaleString('en-IN')); };
    var pay = [L('ক্যাশ অন ডেলিভারি', 'Cash on delivery')].concat(Object.keys(S.payNumbers || {}).filter(function (k) { return (S.payNumbers || {})[k]; }).map(function (k) { return k === 'bkash' ? 'bKash' : k === 'nagad' ? 'Nagad' : k === 'rocket' ? 'Rocket' : k; }));
    var rd = po.return_days;
    var ret = String(po.return || '').trim() || (rd != null && rd !== '' ? (+rd > 0 ? L('পণ্য হাতে পাওয়ার ' + bnd(+rd) + ' দিনের মধ্যে ফেরত বা বদল করা যায়।', 'Return or exchange within ' + rd + ' days of delivery.') : L('এই দোকানে ফেরত নেওয়া হয় না — নেওয়ার আগে রাইডারের সামনে দেখে নিন।', 'No returns — please check the product in front of the rider.')) : L('পণ্য হাতে পেয়ে রাইডারের সামনে দেখে নিন। সমস্যা হলে সাথে সাথে আমাদের জানান।', 'Check the product in front of the rider; tell us at once if anything is wrong.'));
    var soc = S.social || {}, sl = [['facebook', 'Facebook'], ['instagram', 'Instagram'], ['youtube', 'YouTube'], ['tiktok', 'TikTok']].filter(function (x) { return soc[x[0]]; });
    var row = function (k, v) { return v ? '<div class="r"><span>' + k + '</span><b>' + v + '</b></div>' : ''; };
    var waNum = String(wa).replace(/\D/g, '').replace(/^0/, '880');
    return CSS + '<div class="abx"><a class="crumb" href="#/" style="display:block">‹ ' + L('হোম', 'Home') + '</a>' +
      '<h1>' + L('আমাদের সম্পর্কে', 'About us') + '</h1><p class="sub">' + esc(S.name) + (S.nameBn ? ' · ' + esc(S.nameBn) : '') + '</p>' +
      '<div class="c"><h3>🏷 ' + L('আমরা কারা', 'Who we are') + '</h3><p style="white-space:pre-line">' + esc(story) + '</p></div>' +
      '<div class="c"><h3>📞 ' + L('যোগাযোগ', 'Contact') + '</h3>' + row(L('ফোন / WhatsApp', 'Phone / WhatsApp'), esc(wa)) + (ph && ph !== wa ? row(L('মোবাইল', 'Mobile'), esc(ph)) : '') + row(L('ইমেইল', 'E-mail'), esc(mail)) + row(L('ঠিকানা', 'Address'), esc(addr)) + (S.licence ? row(L('ট্রেড লাইসেন্স', 'Trade licence'), esc(S.licence)) : '') +
        (wa ? '<div class="bt"><a class="w" href="https://wa.me/' + esc(waNum) + '" target="_blank" rel="noopener">WhatsApp</a><a href="tel:' + esc(String(wa).replace(/[^\d+]/g, '')) + '">' + L('কল করুন', 'Call') + '</a></div>' : '') + '</div>' +
      '<div class="c"><h3>🚚 ' + L('ডেলিভারি ও পেমেন্ট', 'Delivery & payment') + '</h3>' + (c.din != null ? row(L('ঢাকার ভেতরে', 'Inside Dhaka'), num(c.din) + ' · ' + L('১–২ দিন', '1–2 days')) : '') + (c.dout != null ? row(L('ঢাকার বাইরে', 'Outside Dhaka'), num(c.dout) + ' · ' + L('২–৪ দিন', '2–4 days')) : '') + row(L('পেমেন্ট', 'Payment'), esc(pay.join(' · '))) + '</div>' +
      '<div class="c"><h3>↩ ' + L('ফেরত ও বদল', 'Returns & exchange') + '</h3><p style="white-space:pre-line">' + esc(ret) + '</p></div>' +
      (sl.length ? '<div class="c"><h3>🌐 ' + L('আমাদের পেজ', 'Find us') + '</h3><div class="so">' + sl.map(function (x) { return '<a href="' + esc(soc[x[0]]) + '" target="_blank" rel="noopener">' + x[1] + '</a>'; }).join('') + '</div></div>' : '') +
      '<p class="sub" style="text-align:center"><a href="#/page/privacy" style="color:inherit">' + L('প্রাইভেসি', 'Privacy') + '</a> · <a href="#/page/terms" style="color:inherit">' + L('শর্তাবলি', 'Terms') + '</a></p></div>';
  };
})();
