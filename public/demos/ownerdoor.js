/* 🔒 Dec 25 2026 (owner MD YOUSUF KHAN OK, mockup easy-start-phone 3–4): THE SHOP OWNER'S DOOR — own file.
   1. ACCOUNT page: "এডমিন প্যানেলে প্রবেশ করুন" + "এডমিন অ্যাপ নামান", only for the owner / staff (the server says who: my_store_account).
      This phone remembers "owner here" only to show the door after the 1-hour pass ends; the admin itself always checks the login.
   2. First time only: a hand + short words + "শুনুন" (voice) that show where to tap. "বুঝেছি" = never again. Customers never get it.
   store-app.js calls window.__ownerDoor(c) and window.__ownerTip(c). */
(function () {
  var V = 'https://ukgwipazzjstjkdfaozg.supabase.co/storage/v1/object/public/guide/start1/';
  var get = function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set = function (k, v) { try { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch (e) {} };
  var svg = function (d) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg>'; };
  var css = document.createElement('style');
  css.textContent =
    '.odr{border:2px solid #c21f66;background:#fff;margin:10px 12px;color:#14141a}.odr *,.otp,.otp *{border-radius:0!important;box-sizing:border-box}.odr .ot{display:flex;gap:7px;align-items:center;background:#fdeaf1;color:#8a1450;font-size:13.5px;font-weight:700;padding:7px 12px;margin:0}.odr svg,.otp svg{width:22px;height:22px;flex:none}.odr .ot svg{width:17px;height:17px}' +
    '.odr button,.odr a{display:flex;width:100%;align-items:center;gap:12px;padding:11px 13px;border:0;border-top:1px solid #e4e4e9;background:none;color:inherit;text-align:left;text-decoration:none;font:inherit;cursor:pointer}.odr span{flex:1;min-width:0}.odr b{display:block;font-size:16px;line-height:1.35;color:inherit}.odr small{display:block;font-size:13px;color:#5b5b66}.odr i{font-style:normal;font-size:22px;opacity:.7}.odr .go{background:#c21f66;color:#fff;border-top:0}.odr .go small{color:#fff}' +
    'body.dark .odr{background:#121214;color:#f3f3f5}body.dark .odr .ot{background:#2a0f1c;color:#ffb3d0}body.dark .odr b{color:#fff}body.dark .odr small{color:#b4b4be}body.dark .odr .go small{color:#fff}body.dark .odr button,body.dark .odr a{border-color:#2a2a30}' +
    '.otp{position:fixed;z-index:9990;left:16px;right:16px;max-width:420px;margin:0 auto;background:#111118;color:#fff;padding:14px 16px;box-shadow:0 12px 30px rgba(0,0,0,.4);font-size:16px;line-height:1.5}.otp p{margin:0;color:#fff}.otp b{color:#fff}.otp .r{display:flex;justify-content:space-between;align-items:center;margin-top:11px}.otp button{font:inherit;font-weight:700;min-height:42px;padding:6px 16px;cursor:pointer;display:flex;gap:7px;align-items:center}.otp .ls{background:none;border:1px solid #8a8a95;color:#fff}.otp .ok{background:#fff;border:0;color:#111}' +
    '.ohd{position:fixed;z-index:9991;width:54px;height:54px;pointer-events:none;filter:drop-shadow(0 4px 5px rgba(0,0,0,.45));animation:ohd 1.1s ease-in-out infinite}@keyframes ohd{50%{transform:translateY(-9px)}}@media(prefers-reduced-motion:reduce){.ohd{animation:none}}' +
    '@media(min-width:760px){.odr .g{display:grid;grid-template-columns:1fr 1fr}.odr .g a{border-top:0}}';
  document.head.appendChild(css);
  var HAND = '<svg class="ohd" viewBox="0 0 48 48" aria-hidden="true"><path d="M19 6a4 4 0 0 1 4 4v11l2-.4a4 4 0 0 1 4 2 4 4 0 0 1 4.500 1.200A4 4 0 0 1 40 27v7c0 6-4.500 10-10.500 10H26c-4 0-6.800-1.700-9-5l-6.300-9.400c-1.700-2.700 1.300-5.700 4-4l.3.200V10a4 4 0 0 1 4-4Z" fill="#fff" stroke="#111" stroke-width="2.600" stroke-linejoin="round"/></svg>';

  window.__isOwnerHere = function (c) {
    if (!c.S.live || !c.logged) return false;
    var k = 'rose_owner_' + c.S.slug;
    if (c.owner) { set(k, c.mail || '1'); return true; }
    return !!c.mail && get(k) === c.mail;
  };
  window.__ownerOut = function (slug) { set('rose_owner_' + slug, null); };
  window.__ownerDoor = function (c) {
    if (!window.__isOwnerHere(c)) return '';
    return '<div class="odr" id="odr"><p class="ot">' + svg('<path d="M6 11h12v9H6zM8.500 11V8a3.500 3.500 0 0 1 7 0v3"/>') + 'শুধু আপনি দেখছেন, কাস্টমার দেখে না</p><div class="g">' +
      '<button type="button" class="go" onclick="goAdmin()">' + svg('<path d="M12 3 5 6v5c0 5 3 8 7 10 4-2 7-5 7-10V6Z"/><path d="m9 12 2 2 4-4"/>') + '<span><b>এডমিন প্যানেলে প্রবেশ করুন</b><small>পণ্য, দাম, অর্ডার সব এখানে</small></span><i>›</i></button>' +
      '<a href="https://www.myrosebd.com/shop-admin.html?s=' + encodeURIComponent(c.S.slug) + '">' + svg('<path d="M7 3h10v18H7Z"/><path d="M12 7v6m-2.500-2.500L12 13l2.500-2.500M11 18h2"/>') + '<span><b>এডমিন অ্যাপ নামান</b><small>ফোনে রাখুন, এক চাপে ঢুকবেন</small></span><i>›</i></a></div></div>';
  };

  var box = null, aud = null, close = function () { if (aud) { aud.pause(); aud = null; } if (box) { box.forEach(function (x) { x.remove(); }); box = null; } };
  function show(key, words, n, target, below) {
    if (get(key)) return;
    var t = target(); if (!t || box) return;
    var r = t.getBoundingClientRect(); if (!r.width) return;
    var d = document.createElement('div'); d.className = 'otp'; d.setAttribute('role', 'status');
    d.innerHTML = '<p>' + words + '</p><div class="r"><button type="button" class="ls">' + svg('<path d="M4 9v6h4l5 4V5L8 9Z"/><path d="M16 9a4 4 0 0 1 0 6M18.500 6.500a8 8 0 0 1 0 11"/>') + ' শুনুন</button><button type="button" class="ok">বুঝেছি</button></div>';
    document.body.appendChild(d);
    var h = document.createElement('div'); h.innerHTML = HAND; h = h.firstChild; document.body.appendChild(h);
    box = [d, h];
    if (below) d.style.top = Math.min(innerHeight - d.offsetHeight - 12, r.bottom + 14) + 'px';
    else if (r.top > innerHeight / 2) d.style.bottom = (innerHeight - r.top + 34) + 'px'; else d.style.top = (r.bottom + 50) + 'px';
    h.style.left = Math.min(innerWidth - 60, r.left + r.width * (below ? .82 : .5) - 14) + 'px'; h.style.top = (r.top + r.height * .42) + 'px';
    d.querySelector('.ls').onclick = function () {
      if (aud) { aud.pause(); aud = null; return; }
      fetch(V + 'files.json').then(function (x) { return x.json(); }).then(function (f) { aud = new Audio(V + f[n]); aud.onended = function () { aud = null; }; return aud.play(); }).catch(function () {});
    };
    d.querySelector('.ok').onclick = function () { set(key, '1'); close(); };
    t.addEventListener('click', function () { set(key, '1'); close(); }, { once: true });
  }
  /** after every page change */
  window.__ownerTip = function (c) {
    close();
    if (!window.__isOwnerHere(c)) return;
    var home = /^(#\/?)?$/.test(location.hash), acc = location.hash === '#/account';
    setTimeout(function () {
      if (home) show('rose_tip_home_' + c.S.slug, '<b>অভিনন্দন! এটা আপনার দোকান।</b> দোকান সাজাতে Account-এ চাপ দিন।', 0, function () { return [].slice.call(document.querySelectorAll('#nav a[href="#/account"], #pcnav a[href="#/account"]')).filter(function (a) { return a.getBoundingClientRect().width; })[0]; });
      if (acc) show('rose_tip_acc_' + c.S.slug, 'এখানে চাপ দিয়ে এডমিনে ঢুকুন। চাইলে আগে অ্যাপটা নামিয়ে নিন।', 1, function () { var o = document.getElementById('odr'); if (o) o.scrollIntoView({ block: 'center' }); return o; }, true);
    }, 500);
  };
  addEventListener('hashchange', close);
})();
