/* LOCKED (owner MD YOUSUF KHAN OK, Dec 3 2026 2:14 PM, mockup v3 approved): THE SHOP FOOTER for every demo and customer shop.
   Top: the shop (logo, name, line) · Contact · Shop · Help (on phones Contact / Shop / Help fold).
   Then the OFFICIAL Facebook · Instagram · YouTube · TikTok logos (+ WhatsApp): a link the owner added works; no link =
   pale and does nothing. Under them the payment logos (pictures only, no names) — ONLY the methods the owner turned ON in
   11 PAYMENTS; they are just pictures and never links (people pay only at checkout — nobody can fake a payment link here).
   Last line: © shop · SSL Secure · "Made with ROSE · MY ROSE BD" (class made-rose: the admin's switch hides only this).
   Own file; store.html foot2() calls window.__shopFoot. */
(function () {
  var css = document.createElement('style');
  css.textContent =
    '.sfz{background:#14112b;color:#c4b5fd;font-size:13px;line-height:1.6;padding:22px 16px 18px;margin:0 -12px}' +
    '.sfz a{color:inherit;text-decoration:none}.sfz b,.sfz h4{color:#fff}' +
    '.sfz .top{display:grid;grid-template-columns:1.4fr 1fr 1fr 1fr;gap:22px}' +
    '.sfz h4{margin:0 0 8px;font-size:14px;letter-spacing:.02em}' +
    '.sfz .bn{display:flex;align-items:center;gap:10px;margin-bottom:6px}.sfz .bn img{width:44px;height:44px;border-radius:12px;background:#fff;object-fit:contain}' +
    '.sfz .bn b{font-size:17px;color:#f9a8d4}.sfz .col .lk a{display:block;padding:2px 0}.sfz .col a:hover{color:#fff}' +
    '.sfz .col{border:0!important;background:none!important;padding:0!important;margin:0!important}.sfz .col p{margin:0 0 4px;display:block}.sfz .col .lk p a{display:inline!important}' +
    '.sfz .col h4{cursor:default;border:0;background:none;padding:0}' +
    '.sfz .ln{border-top:1px solid #2e2752;margin-top:16px;padding-top:14px}' +
    '.sfz .so{display:flex;gap:12px;justify-content:center}' +
    '.sfz .so a,.sfz .so span{display:block!important;width:38px;height:38px;padding:0!important;border:0!important;background:none!important}' +
    '.sfz .so img{width:100%;height:100%;display:block}.sfz .so .nolink{opacity:.45;cursor:default;filter:grayscale(.3)}' +
    '.sfz .pay{display:flex;flex-wrap:wrap;gap:8px;justify-content:center}' +
    '.sfz .pay span{background:#fff;border-radius:8px;height:36px;padding:4px 10px;display:flex;align-items:center;justify-content:center;min-width:64px}' +
    '.sfz .pay img{max-height:28px;max-width:86px;object-fit:contain}.sfz .pay em{font-style:normal;font-weight:800;font-size:11px;color:#0f766e}' +
    '.sfz .cp{display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;font-size:12px;color:#a5a0c8;padding-right:70px}.sfz .cp .made-rose{color:#f9a8d4}' +
    '.look2 footer:has(.sfz){background:#14112b;padding-top:0}' +
    '@media(min-width:760px){.sfz{margin:0;padding:30px 28px 22px;border-radius:0}.sfz .pay{flex-wrap:nowrap}.sfz .pay span{flex:1;max-width:140px}}' +
    '@media(max-width:759px){.sfz .top{grid-template-columns:1fr;gap:0}.sfz .col{border-top:1px solid #2e2752!important;padding:9px 0!important}.sfz .col h4{cursor:pointer;margin:0}.sfz .col h4:after{content:" ⌄"}.sfz .col .lk{display:none;padding-top:6px}.sfz .col.open .lk{display:block}.sfz .cp{padding-right:0}.sfz .pay span{flex:0 0 calc(33.3% - 6px)}.sfz .cp{justify-content:center;text-align:center}}';
  // the store's square look (.look2 * radius 0) must not square the round logos and tiles
  css.textContent += '.look2 .sfz .so a,.look2 .sfz .so span,.look2 .sfz .so img{border-radius:50%!important}.look2 .sfz .pay span{border-radius:8px!important}.look2 .sfz .bn img{border-radius:12px!important}';
  document.head.appendChild(css);

  /** which payment logos to show: only the methods the owner turned ON (a demo shop shows all) */
  function payOn(S) {
    var pn = S.payNumbers || {}, live = !!S.live, on = function (k) { return pn['off_' + k] !== '1'; };
    var L = [];
    if (!live || (pn.bkash && on('bkash'))) L.push(['/brand/bkash.png', 'bKash']);
    if (!live || (pn.nagad && on('nagad'))) L.push(['/brand/nagad.png', 'Nagad']);
    if (!live || (pn.rocket && on('rocket'))) L.push(['/brand/rocket.png', 'Rocket']);
    if (!live || (pn.card_gateway && on('card'))) { L.push(['/brand/visa.png', 'VISA']); L.push(['/brand/mastercard.png', 'Mastercard']); }
    if (live && pn.bank_acc_no && on('bank')) L.push(['', '🏦 BANK']);
    if (on('cod')) L.push(['/brand/cod.png', 'Cash on Delivery']);
    return L;
  }

  /** c = { S, esc, SOC, id } from store.html */
  window.__shopFoot = function (c) {
    var S = c.S, esc = c.esc, SOC = c.SOC || {}, so = S.social || {};
    var wa = S.live ? (S.whatsapp || S.phone || '') : '01XXXXXXXXX';
    var mail = S.live ? (S.email || '') : 'hello@' + c.id + '.myrosebd.com';
    var addr = S.live ? (S.address || '') : 'House 12, Road 5, ' + S.city + ' (demo address)';
    var waLink = wa ? 'https://wa.me/88' + String(wa).replace(/\D/g, '').replace(/^88/, '') : '';
    var safe = function (u) { u = String(u || '').trim(); if (!u) return ''; if (!/^https?:\/\//i.test(u)) u = 'https://' + u.replace(/^\/+/, ''); return /^https:\/\/[^\s"'<>]+$/i.test(u) ? u : ''; };
    var ic = function (k, href, svg) {
      return href ? '<a href="' + esc(href) + '" target="_blank" rel="noopener" aria-label="' + k + '">' + svg + '</a>' : '<span class="nolink" aria-label="' + k + ' (no link yet)">' + svg + '</span>';
    };
    var waSvg = '<svg viewBox="0 0 24 24" style="background:#25D366"><path fill="#fff" transform="translate(4.2 4.2) scale(.65)" d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>';
    // Dec 3 2:23 PM (owner): the official app logos he sent (public/brand/social/*.png)
    var pic = function (k) { return '<img src="/brand/social/' + k + '.png" alt="' + k + '" loading="lazy">'; };
    var social = '<div class="so">' + ['facebook', 'instagram', 'youtube', 'tiktok'].map(function (k) {
      return ic(k, safe(so[k] || so[k.charAt(0).toUpperCase() + k.slice(1)]), pic(k));
    }).join('') + ic('whatsapp', waLink, pic('whatsapp')) + '</div>';
    void SOC; void waSvg;
    var pay = payOn(S).map(function (p) { return '<span title="' + esc(p[1]) + '">' + (p[0] ? '<img src="' + p[0] + '" alt="' + esc(p[1]) + '" loading="lazy">' : '<em>' + esc(p[1]) + '</em>') + '</span>'; }).join('');
    var contact = (addr ? '<p>📍 ' + esc(addr) + '</p>' : '') + (wa ? '<p>📞 <a href="tel:' + esc(String(wa).replace(/[^\d+]/g, '')) + '">' + esc(wa) + '</a></p>' : '') +
      (waLink ? '<p>💬 <a href="' + waLink + '" target="_blank" rel="noopener">WhatsApp</a></p>' : '') + (mail ? '<p>✉ <a href="mailto:' + esc(mail) + '">' + esc(mail) + '</a></p>' : '') +
      (S.licence ? '<p>Licence: ' + esc(S.licence) + '</p>' : '');
    var fold = function (t, body) { return '<div class="col"><h4 onclick="this.parentNode.classList.toggle(\'open\')">' + t + '</h4><div class="lk">' + body + '</div></div>'; };
    return '<div class="sfz"><div class="top">' +
      '<div><div class="bn">' + (S.logoUrl ? '<img src="' + esc(S.logoUrl) + '" alt="">' : '<span style="font-size:32px">' + S.logo + '</span>') + '<b>' + esc(S.name) + '</b></div>' +
      (S.nameBn ? '<p style="color:#e9d5ff;margin:0">' + esc(S.nameBn) + '</p>' : '') + (S.tagline ? '<p style="margin:4px 0 0">' + esc(S.tagline) + '</p>' : '') + '</div>' +
      fold('Contact', contact || '<p>—</p>') +
      fold('Shop', '<a href="#/all">All products</a><a href="#/offers">Offers</a><a href="#/categories">Categories</a><a href="#/account">Track order</a><a href="#/cart">Cart</a>') +
      fold('Help', '<a href="#/page/delivery">Delivery policy</a><a href="#/page/return">Return &amp; refund</a><a href="#/page/privacy">Privacy</a><a href="#/page/terms">Terms</a><a href="#/page/contact">Contact us</a>') +
      '</div>' +
      '<div class="ln">' + social + '</div>' +
      (pay ? '<div class="ln"><div class="pay">' + pay + '</div></div>' : '') +
      '<div class="ln cp"><span>© ' + new Date().getFullYear() + ' ' + esc(S.name) + ' · All rights reserved</span><span>🔒 SSL Secure · <a href="#" class="made-rose" onclick="roseInfo();return false">Made with ROSE · MY ROSE BD</a></span></div></div>';
  };
})();
