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
    '.sfz .ct{display:grid;grid-template-columns:repeat(2,auto);gap:9px 26px;align-items:center}.sfz .ct a{display:flex;align-items:center;gap:7px;min-width:0;white-space:nowrap}.sfz .ct img,.sfz .ct svg{width:15px;height:15px;object-fit:contain;flex:none}.sfz .ct a.one{grid-column:1/-1}' +
    '.sfz .so{display:flex;gap:9px;flex-shrink:0}' +
    '.sfz .so a,.sfz .so span{display:block!important;width:32px;height:32px;padding:0!important;border:0!important;background:none!important;position:static!important}' +
    '.sfz .so img{width:100%;height:100%;display:block}.sfz .so .nolink{opacity:.45;cursor:default}' +
    '.sfz .cp{border-top:1px solid #2e2752;margin-top:14px;padding-top:12px;display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;font-size:12px;color:#a5a0c8;padding-right:70px}' +
    '.sfz .cp .made-rose{color:#f9a8d4}' +
    '.look2 footer:has(.sfz){background:#14112b;padding-top:0}' +
    // Dec 3 2026 2:43 PM (owner OK): no empty space above the footer — the footer itself already keeps room for the bottom bar
    'body:has(.sfz) main{padding-bottom:14px!important}' +
    // 🔒 Dec 26 2026 17:59 (owner: "নিচে যেতে দেয় না"): only the home page has the footer; every other page needs its own room, or its end stays under the bottom bar
    'body.nofoot:has(.sfz) main{padding-bottom:calc(112px + env(safe-area-inset-bottom))!important}@media(min-width:761px){body.nofoot:has(.sfz) main{padding-bottom:136px!important}}' +
    '.look2 .sfz .so a,.look2 .sfz .so span,.look2 .sfz .so img{border-radius:50%!important}' +
    '@media(min-width:760px){.sfz{margin:0;padding:20px 28px 16px}}' +
    '@media(max-width:759px){.sfz .row1{flex-direction:column;gap:12px;text-align:center}.sfz .ct{width:100%;grid-template-columns:repeat(2,minmax(0,1fr));gap:9px 14px}.sfz .ct a{gap:6px;font-size:12.5px;text-align:left}.sfz .ct a.m{font-size:min(11.5px,2.85vw);letter-spacing:-.01em}.sfz .ct a.m{gap:5px}.sfz .ct a span{min-width:0;overflow:hidden;text-overflow:ellipsis;line-height:1.3}.sfz .ct a.one{justify-content:center}.sfz .cp{justify-content:center;text-align:center;padding-right:0}.sfz .row1 .bn{align-self:flex-start;margin-left:2px}}'; /* 🔒 Dec 17 2026 (owner OK on mockup): phone = logo + name in the left corner */
  document.head.appendChild(css);

  // 🔒 Dec 26 2026 17:50 (owner: "লেখা যেন নিচে না আসে"): a Gmail always stays on ONE line; a long one gets smaller letters by itself, both the same size
  var fit = function (ct) {
    var l = [].slice.call(ct.querySelectorAll('a.m span')); if (!l.length) return;
    l.forEach(function (x) { x.parentNode.style.fontSize = ''; }); var f = parseFloat(getComputedStyle(l[0]).fontSize), k = 1;
    l.forEach(function (x) { if (x.scrollWidth > x.clientWidth) k = Math.min(k, x.clientWidth / x.scrollWidth); });
    for (var z = Math.max(7, Math.floor(f * k * 10) / 10); k < 1; z -= 0.2) { l.forEach(function (x) { x.parentNode.style.fontSize = z + 'px'; }); if (z <= 7 || !l.some(function (x) { return x.scrollWidth > x.clientWidth; })) break; }
  };
  var watch = function () { var ct = document.querySelector('.sfz .ct'); if (!ct || ct.__fit) return; ct.__fit = 1; fit(ct); if (window.ResizeObserver) { var w = 0; new ResizeObserver(function () { if (ct.clientWidth !== w) { w = ct.clientWidth; fit(ct); } }).observe(ct); } if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { fit(ct); }); };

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
    // 🔒 Dec 26 2026 17:32 (owner): two numbers side by side, two Gmails side by side, no boxes, official Gmail logo; one alone stands in the middle
    var LI = function (d) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg>'; };
    var tel = LI('<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/>'), env = LI('<path d="M3 6h18v12H3zM3 7l9 6 9-6"/>');
    var row = function (l) { return l.map(function (x) { return l.length < 2 ? x.replace('class="', 'class="one ') : x; }).join(''); };
    var nums = [wa ? '<a class="" href="' + waLink + '" target="_blank" rel="noopener"><img src="/brand/social/whatsapp.png" alt="WhatsApp"><span>' + esc(wa) + '</span></a>' : '',
      ph ? '<a class="" href="tel:' + esc(digits(ph) ? '0' + digits(ph).replace(/^0/, '') : ph) + '">' + tel + '<span>' + esc(ph) + '</span></a>' : ''].filter(Boolean);
    var ct = row(nums) + row(mails.map(function (m) { return '<a class="m" href="mailto:' + esc(m) + '">' + (/@gmail\.com$/i.test(m) ? '<img src="/brand/social/gmail.svg" alt="Gmail">' : env) + '<span>' + esc(m) + '</span></a>'; }));
    setTimeout(watch, 0);
    return '<div class="sfz"><div class="row1">' +
      '<div class="bn">' + (logo ? '<img src="' + esc(logo) + '" alt="">' : '<span style="font-size:30px">' + S.logo + '</span>') + '<b>' + esc(S.name) + '</b></div>' +
      '<div class="ct">' + ct + '</div>' + social + '</div>' +
      '<div class="cp"><span>© ' + new Date().getFullYear() + ' ' + esc(S.name) + ' · All rights reserved · <a href="' + (S.live && window.__aboutHref ? window.__aboutHref() : '#/about') + '" onclick="location.hash=\'#/about\';return false">About · Contact</a></span><a href="https://www.myrosebd.com/" class="made-rose" target="_blank" rel="noopener">Made with ROSE · MY ROSE BD</a></div></div>';
  };
})();
