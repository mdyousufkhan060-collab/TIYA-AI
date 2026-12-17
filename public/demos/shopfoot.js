/* LOCKED (owner MD YOUSUF KHAN OK, Dec 3 2026 2:36 PM): THE SHOP FOOTER — simple, for every demo and customer shop.
   Only: the shop's FOOTER logo (white one for the dark footer; none = the main logo) and name, WhatsApp number, mobile
   number, the shop's two Gmails, and the OFFICIAL round Facebook · Instagram · YouTube · TikTok · WhatsApp logos (a link
   the owner added works; none = pale, does nothing). No payment logos here. PC: everything in ONE long row; phone: stacked.
   Last line: © shop · "Made with ROSE · MY ROSE BD" (.made-rose: the admin's switch hides only this).
   🔒 Dec 9 2026 (owner, SEO): its href is the real https://www.myrosebd.com/ so every shop links to us for Google; a tap
   still opens the same ROSE info box as before (onclick). Nothing else changed.
   Shop / help / policy links live in the customer's ACCOUNT page (shopacct.js). 🔒 Dec 16 2026 (owner OK): + "About · Contact" (aboutpage.js). 🔒 Dec 17 2026 (owner OK): on phones the logo + name sit in the left corner. Own file; store.html foot2() calls it. */
(function () {
  var css = document.createElement('style');
  css.textContent =
    '.sfz{background:#14112b;color:#c4b5fd;font-size:13px;line-height:1.5;padding:18px 16px 16px;margin:0 -12px}' +
    '.sfz a{color:inherit;text-decoration:none}.sfz a:hover{color:#fff}' +
    '.sfz .row1{display:flex;align-items:center;gap:18px;flex-wrap:nowrap;justify-content:space-between}' +
    '.sfz .bn{display:flex;align-items:center;gap:10px;flex-shrink:0}.sfz .bn img{width:42px;height:42px;object-fit:contain}' +
    '.sfz .bn b{font-size:16px;color:#fff;white-space:nowrap}' +
    '.sfz .ct{display:flex;gap:16px;flex-wrap:nowrap;align-items:center;white-space:nowrap}' +
    '.sfz .so{display:flex;gap:9px;flex-shrink:0}' +
    '.sfz .so a,.sfz .so span{display:block!important;width:32px;height:32px;padding:0!important;border:0!important;background:none!important;position:static!important}' +
    '.sfz .so img{width:100%;height:100%;display:block}.sfz .so .nolink{opacity:.45;cursor:default}' +
    '.sfz .cp{border-top:1px solid #2e2752;margin-top:14px;padding-top:12px;display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;font-size:12px;color:#a5a0c8;padding-right:70px}' +
    '.sfz .cp .made-rose{color:#f9a8d4}' +
    '.look2 footer:has(.sfz){background:#14112b;padding-top:0}' +
    // Dec 3 2026 2:43 PM (owner OK): no empty space above the footer — the footer itself already keeps room for the bottom bar
    'body:has(.sfz) main{padding-bottom:14px!important}' +
    '.look2 .sfz .so a,.look2 .sfz .so span,.look2 .sfz .so img{border-radius:50%!important}' +
    '@media(min-width:760px){.sfz{margin:0;padding:20px 28px 16px}}' +
    '@media(max-width:1100px) and (min-width:760px){.sfz .ct{flex-wrap:wrap;gap:4px 14px}}' +
    '@media(max-width:759px){.sfz .row1{flex-direction:column;gap:12px;text-align:center}.sfz .ct{flex-direction:column;gap:4px;white-space:normal}.sfz .cp{justify-content:center;text-align:center;padding-right:0}.sfz .row1 .bn{align-self:flex-start;margin-left:2px}}'; /* 🔒 Dec 17 2026 (owner OK on mockup): phone = logo + name in the left corner */
  document.head.appendChild(css);

  /** c = { S, esc, id } from store.html */
  window.__shopFoot = function (c) {
    var S = c.S, esc = c.esc, so = S.social || {};
    var wa = S.live ? (S.whatsapp || '') : ''; /* Dec 16 2026: demo shops show no 01XXXXXXXXX placeholder */
    var ph = S.live ? (S.phone2 || (S.phone !== S.whatsapp ? S.phone : '') || '') : '';
    var mails = (S.live ? [S.email, S.email2] : ['hello@' + c.id + '.myrosebd.com']).filter(Boolean);
    var digits = function (n) { return String(n || '').replace(/\D/g, '').replace(/^88/, ''); };
    var waLink = wa ? 'https://wa.me/88' + digits(wa) : '';
    var safe = function (u) { u = String(u || '').trim(); if (!u) return ''; if (!/^https?:\/\//i.test(u)) u = 'https://' + u.replace(/^\/+/, ''); return /^https:\/\/[^\s"'<>]+$/i.test(u) ? u : ''; };
    var pic = function (k) { return '<img src="/brand/social/' + k + '.png" alt="' + k + '" loading="lazy">'; };
    var ic = function (k, href) { return href ? '<a href="' + esc(href) + '" target="_blank" rel="noopener" aria-label="' + k + '">' + pic(k) + '</a>' : '<span class="nolink" aria-label="' + k + ' (no link yet)">' + pic(k) + '</span>'; };
    var social = '<div class="so">' + ['facebook', 'instagram', 'youtube', 'tiktok'].map(function (k) { return ic(k, safe(so[k] || so[k.charAt(0).toUpperCase() + k.slice(1)])); }).join('') + ic('whatsapp', waLink) + '</div>';
    var logo = S.logoFoot || S.logoUrl;
    var ct = (wa ? '<a href="' + waLink + '" target="_blank" rel="noopener">💬 ' + esc(wa) + '</a>' : '') +
      (ph ? '<a href="tel:' + esc(digits(ph) ? '0' + digits(ph).replace(/^0/, '') : ph) + '">📞 ' + esc(ph) + '</a>' : '') +
      mails.map(function (m) { return '<a href="mailto:' + esc(m) + '">✉ ' + esc(m) + '</a>'; }).join('');
    return '<div class="sfz"><div class="row1">' +
      '<div class="bn">' + (logo ? '<img src="' + esc(logo) + '" alt="">' : '<span style="font-size:30px">' + S.logo + '</span>') + '<b>' + esc(S.name) + '</b></div>' +
      '<div class="ct">' + ct + '</div>' + social + '</div>' +
      '<div class="cp"><span>© ' + new Date().getFullYear() + ' ' + esc(S.name) + ' · All rights reserved · <a href="' + (S.live && window.__aboutHref ? window.__aboutHref() : '#/about') + '" onclick="location.hash=\'#/about\';return false">About · Contact</a></span><a href="https://www.myrosebd.com/" class="made-rose" target="_blank" rel="noopener">Made with ROSE · MY ROSE BD</a></div></div>';
  };
})();
