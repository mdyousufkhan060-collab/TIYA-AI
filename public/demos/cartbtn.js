/* 🔒 Jan 2 2027 10:09 (owner MD YOUSUF KHAN, his picture of 09:59: "আমার সিস্টেম আগের মতই থাকবে, শুধু কার্ট আর বাই নাও … এরকম ভাবে ডিজাইন কর"). Own file. LOCKED.
   Only the LOOK and the MOVEMENT of Add to cart (pink, rounded) and Buy now / Order now (white, black line, orange bolt), where they always were: the product cards, the product page
   and its bar at the bottom. What a press does is the shop's own work (store-app.js); this file never adds, orders or opens anything.
   A press is felt: the button goes in, small lines jump out, the product flies into the cart, "Added" on the button and a green note.
   10:26 (owner: "সব দোকানে যেন এক রকম, কোন দোকান যেন আবার অন্যরকম না হয়"): every shop the same, SILKZO (public/fashion) too; a shop's own button colour does not change these two.
   A customer's shop is built a moment later than a demo (its rows come first), so this file waits for the shop. */
(function start(n) {
  var A = window.__rose && window.__rose.have, F = window.MRF_UI && window.MRF && window.MRF.cart && document.getElementById('bn') ? window.MRF : null;
  if (!A && !F) { if (n < 1500) setTimeout(function () { start(n + 1); }, n < 200 ? 40 : 100); return; }
  if (window.__cartbtn) return; window.__cartbtn = 1;
  var have = A || function () { return F.cart.reduce(function (a, c) { return a + c.q; }, 0); };
  var still = false; try { still = matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { /* old browser */ }
  var ADD = A ? '.card .btn2, #addBtn2, #bbAdd' : '.act [data-add], #ba [data-add]', BUY = A ? '#buyBtn2, #bbBuy' : '.act [data-buy], #ba [data-buy]', INK = '#14141f';
  var CART = '<svg class="cbi" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2.5 4H5l2.4 11h10.8l2-7.5H6"/><circle cx="9" cy="19.5" r="1.6"/><circle cx="17" cy="19.5" r="1.6"/></svg>';
  var OK = '<svg class="cbi" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
  var BOLT = '<svg class="cbi" viewBox="0 0 24 24" width="19" height="19" fill="#ff6b1a" aria-hidden="true"><path d="M13.5 2L4 13.5h6L8.5 22 20 9.5h-7z"/></svg>';
  var M = 'position:relative;transition:transform .14s cubic-bezier(.3,1.6,.5,1),box-shadow .14s!important;-webkit-tap-highlight-color:transparent;touch-action:manipulation', L = ';font-weight:800!important;border-radius:14px!important;display:flex!important;align-items:center!important;justify-content:center!important;gap:7px!important;white-space:nowrap;line-height:1.1!important';
  var s = document.createElement('style'); s.textContent =
    '.cbx{' + M + '}.cbx:active{transform:scale(.94)}.cbx .cbi{flex:none}' +
    'body .cba.cba.cba{background:linear-gradient(100deg,#f0127a,#f4344c)!important;color:#fff!important;border:0!important;box-shadow:0 5px 14px rgba(240,18,122,.3)' + L + '}body .cba.cba.cba:active{box-shadow:0 1px 4px rgba(240,18,122,.5)}body .cba.cba.cba svg{color:#fff!important}' +
    'body .cbb.cbb.cbb{background:#fff!important;color:' + INK + '!important;border:2px solid ' + INK + '!important;box-shadow:none' + L + '}body .cbb.cbb.cbb:active{background:' + INK + '!important;color:#fff!important}' +
    '.dark .cbb.cbb.cbb{background:#15171f!important;color:#fff!important;border-color:#e8e9f1!important}.dark .cbb.cbb.cbb:active{background:#fff!important;color:' + INK + '!important}' +
    'body .card .cba.cba.cba{height:45px!important;font-size:14.5px!important;padding:0 6px!important}' +
    'body #addBtn2.cba.cba.cba,body #buyBtn2.cbb.cbb.cbb{min-height:52px;font-size:16px!important}body .buybar.pbar .cbx.cbx.cbx{height:48px!important;font-size:14.5px!important;padding:0 6px!important;border-radius:16px!important}' +
    '@media(max-width:385px){body .buybar.pbar .cbx.cbx.cbx{font-size:13px!important;gap:5px!important;padding:0 4px!important}}' +
    'body .act .cbx.cbx.cbx.cbx{min-height:52px;font-size:16px!important}body #ba .cbx.cbx.cbx.cbx{font-size:14px!important;gap:5px!important;padding:0 4px!important}' +
    '.cbx .cbl{display:inline-block}.cba.ok .cbl,.cba.ok .cbi{animation:cbin .26s cubic-bezier(.3,1.6,.5,1)}@keyframes cbin{from{transform:translateY(10px) scale(.7);opacity:0}}' +
    '#cbt{position:fixed;left:50%;bottom:104px;z-index:9985;width:min(330px,calc(100vw - 32px));box-sizing:border-box;margin-left:max(-165px,calc(-50vw + 16px));display:flex;align-items:center;gap:12px;background:#f1fdf3;border:1.5px solid #c5efcd;border-radius:16px!important;padding:11px 14px;box-shadow:0 10px 28px rgba(20,120,50,.18);color:#4b5563;font-size:13px;line-height:1.35}#cbt b{display:block;color:#0b7a2b;font-size:16px}#cbt i{width:36px;height:36px;border-radius:50%!important;background:#128a35;color:#fff;display:grid;place-items:center;flex:none}#cbt a{margin-left:auto;color:#0b7a2b;font-weight:800;text-decoration:none;font-size:14px;padding:8px 2px}.dark #cbt{background:#10261a;border-color:#1f5a35;color:#c9d6cd}.dark #cbt b,.dark #cbt a{color:#5fdc8a}' +
    '.cbr{position:fixed;z-index:9991;pointer-events:none;width:0;height:0}.cbr u{position:absolute;left:-1.75px;top:-7px;width:3.5px;height:14px;border-radius:3px!important}' +
    '.cbf{position:fixed;z-index:9990;pointer-events:none;left:0;top:0}.cbf img{display:block;width:100%;height:100%;object-fit:cover;border-radius:14px!important;box-shadow:0 10px 26px rgba(0,0,0,.28)}@media print{#cbt{display:none}}';
  document.head.appendChild(s);

  function bn() { if (F) return !(window.MRF_LANG && window.MRF_LANG.en); return /[ঀ-৿]/.test((document.querySelector('nav.bottom a[href="#/cart"]') || {}).textContent || ''); }
  function seen(l) { for (var i = 0; i < l.length; i++) { var r = l[i].getBoundingClientRect(); if (r.width && r.height && r.bottom > 0 && r.top < innerHeight) return l[i]; } return null; }
  function cart() { return seen(document.querySelectorAll('.buybar.pbar .bbi[href="#/cart"], nav.bottom a[href="#/cart"], #pcnav a[href="#/cart"], #hCart, .bar a[href="#/cart"], #bn a[href="#/cart"], #hd a[href="#/cart"]')); }
  function dress() {
    [].forEach.call(document.querySelectorAll(ADD + ',' + BUY), function (b) {
      if (b.classList.contains('cbx')) return; var buy = b.matches(BUY); b.classList.add('cbx');
      b.classList.add(buy ? 'cbb' : 'cba'); b.setAttribute('data-w', b.textContent.trim()); b.innerHTML = (buy ? BOLT : CART) + '<span class="cbl"></span>'; b.lastChild.textContent = b.getAttribute('data-w');
    });
  }
  function burst(x, y) {
    if (still || !document.body.animate) return; var o = document.createElement('div'); o.className = 'cbr'; o.style.left = x + 'px'; o.style.top = y + 'px';
    for (var i = 0; i < 8; i++) { var u = document.createElement('u'), a = i * 45 + 12; u.style.background = '#f0127a'; o.appendChild(u); u.animate([{ transform: 'rotate(' + a + 'deg) translateY(-16px) scaleY(.3)', opacity: 1 }, { transform: 'rotate(' + a + 'deg) translateY(-37px) scaleY(1)', opacity: 1, offset: .55 }, { transform: 'rotate(' + a + 'deg) translateY(-48px) scaleY(.1)', opacity: 0 }], { duration: 460, easing: 'ease-out', fill: 'forwards' }); }
    document.body.appendChild(o); setTimeout(function () { o.remove(); }, 500);
  }
  function fly(b) {
    var im = b.closest('.card') ? b.closest('.card').querySelector('.img img') : document.querySelector('#gMain img, #gs img'), to = cart(); if (still || !im || !to || !im.animate) return;
    var a = im.getBoundingClientRect(), t = to.getBoundingClientRect(), z = Math.min(a.width, a.height, 150); if (!z) return;
    var x0 = a.left + a.width / 2 - z / 2, y0 = Math.max(70, Math.min(innerHeight - z - 120, a.top + a.height / 2 - z / 2)), x1 = t.left + t.width / 2 - z / 2, y1 = t.top + Math.min(t.height / 2, 20) - z / 2, up = Math.min(70, Math.max(15, y0 - 55));
    var o = document.createElement('div'), n = document.createElement('div'), c = document.createElement('img'); o.className = 'cbf'; n.style.cssText = 'width:' + z + 'px;height:' + z + 'px'; c.src = im.currentSrc || im.src; c.alt = ''; n.appendChild(c); o.appendChild(n); document.body.appendChild(o);
    o.animate([{ transform: 'translateX(' + x0 + 'px)' }, { transform: 'translateX(' + x1 + 'px)' }], { duration: 760, easing: 'cubic-bezier(.4,0,.6,1)', fill: 'forwards' });
    n.animate([{ transform: 'translateY(' + y0 + 'px) scale(1) rotate(0)', opacity: 1, easing: 'cubic-bezier(.2,.7,.4,1)' }, { transform: 'translateY(' + (y0 - up) + 'px) scale(.72) rotate(-8deg)', opacity: 1, offset: .32, easing: 'cubic-bezier(.55,0,.9,.6)' }, { transform: 'translateY(' + y1 + 'px) scale(.13) rotate(26deg)', opacity: .9 }], { duration: 760, fill: 'forwards' })
      .onfinish = function () { o.remove(); var q = cart(); if (!q) return; (q.querySelector('svg') || q).animate([{ transform: 'none' }, { transform: 'translateY(4px) scale(1.25,.8)' }, { transform: 'translateY(-5px) rotate(-10deg)' }, { transform: 'none' }], { duration: 420, easing: 'ease-out' }); var i = q.querySelector('i'); if (i) i.animate([{ transform: 'scale(.4)' }, { transform: 'scale(1.5)' }, { transform: 'scale(1)' }], { duration: 380 }); };
  }
  function note() {
    var n = have(), b = bn(), t0 = document.getElementById('toast'), o = document.getElementById('cbt'); if (t0) { if (A) t0.style.display = 'none'; else t0.className = 'toast'; } if (o) o.remove();
    o = document.createElement('div'); o.id = 'cbt'; o.setAttribute('role', 'status'); var k = b ? String(n).replace(/\d/g, function (d) { return '০১২৩৪৫৬৭৮৯'[+d]; }) : n;
    o.innerHTML = '<i>' + OK + '</i><span><b>' + (b ? 'কার্টে যোগ হয়েছে' : 'Added to cart!') + '</b>' + (b ? 'কার্টে এখন ' + k + 'টি পণ্য' : k + (n > 1 ? ' items are' : ' item is') + ' in your cart') + '</span><a href="#/cart">' + (b ? 'দেখুন' : 'View') + '</a>';
    o.querySelector('a').onclick = function () { o.remove(); }; document.body.appendChild(o);
    if (!still && o.animate) o.animate([{ transform: 'translateY(40px) scale(.9)', opacity: 0 }, { transform: 'translateY(-5px) scale(1.02)', opacity: 1, offset: .65 }, { transform: 'none' }], { duration: 380, easing: 'ease-out' });
    clearTimeout(note.t); note.t = setTimeout(function () { o.remove(); }, 2400);
  }
  document.addEventListener('click', function (e) { // before the shop's own work, to see afterwards whether it went in
    var b = e.target.closest && e.target.closest('.cbx'); if (!b) return;
    var r = b.getBoundingClientRect(), had = have(); burst(e.clientX || r.left + r.width / 2, e.clientY || r.top + r.height / 2);
    if (b.matches(BUY)) return;
    setTimeout(function () {
      if (have() <= had) return; // out of stock: the shop has said so itself
      fly(b); note(); if (!b.isConnected) { dress(); b = seen(document.querySelectorAll(ADD)); if (!b) return; } // SILKZO draws its buttons again
      var say = function (h, w, c) { b.innerHTML = h + '<span class="cbl"></span>'; b.lastChild.textContent = w; b.classList.toggle('ok', c); };
      say(OK, bn() ? 'যোগ হয়েছে' : 'Added', true); clearTimeout(b.__t); b.__t = setTimeout(function () { say(CART, b.getAttribute('data-w'), false); }, 1500);
    }, 0);
  }, true);
  var wait = 0; new MutationObserver(function () { if (!wait) wait = requestAnimationFrame(function () { wait = 0; dress(); }); }).observe(document.body, { childList: true, subtree: true });
  dress();
})(0);
