/* 🔒 Dec 25 2026 (owner MD YOUSUF KHAN OK, mockup easy-start-phone 3–4): THE SHOP OWNER'S DOOR — own file.
   1. ACCOUNT page: "এডমিন প্যানেলে প্রবেশ করুন" + "এডমিন অ্যাপ নামান", only for the owner / staff (the server says who: my_store_account).
      This phone remembers "owner here" only to show the door after the 1-hour pass ends; the admin itself always checks the login.
   2. First time only: the BIG hand (bighand.js, Dec 31 2026), step by step, shows where to tap. "বুঝেছি" = never again. Customers never get it.
   store-app.js calls window.__ownerDoor(c) and window.__ownerTip(c). */
(function () {
  var get = function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set = function (k, v) { try { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch (e) {} };
  var svg = function (d) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg>'; };
  var css = document.createElement('style');
  css.textContent =
    '.odr{border:2px solid #c21f66;background:#fff;margin:10px 12px;color:#14141a}.odr *{border-radius:0!important;box-sizing:border-box}.odr .ot{display:flex;gap:7px;align-items:center;background:#fdeaf1;color:#8a1450;font-size:13.5px;font-weight:700;padding:7px 12px;margin:0}.odr svg{width:22px;height:22px;flex:none}.odr .ot svg{width:17px;height:17px}' +
    '.odr button,.odr a{display:flex;width:100%;align-items:center;gap:12px;padding:11px 13px;border:0;border-top:1px solid #e4e4e9;background:none;color:inherit;text-align:left;text-decoration:none;font:inherit;cursor:pointer}.odr span{flex:1;min-width:0}.odr b{display:block;font-size:16px;line-height:1.35;color:inherit}.odr small{display:block;font-size:13px;color:#5b5b66}.odr i{font-style:normal;font-size:22px;opacity:.7}.odr .go{background:#c21f66;color:#fff;border-top:0}.odr .go small{color:#fff}' +
    'body.dark .odr{background:#121214;color:#f3f3f5}body.dark .odr .ot{background:#2a0f1c;color:#ffb3d0}body.dark .odr b{color:#fff}body.dark .odr small{color:#b4b4be}body.dark .odr .go small{color:#fff}body.dark .odr button,body.dark .odr a{border-color:#2a2a30}' +
    '@media(min-width:760px){.odr .g{display:grid;grid-template-columns:1fr 1fr}.odr .g a{border-top:0}}';
  document.head.appendChild(css);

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

  // 🔒 Dec 31 2026 16:11 (owner): the hand is BIG now, one step after the other (bighand.js); who said "বুঝেছি" to the old small one is not asked again
  var close = function () { if (window.__bigHandOff) window.__bigHandOff(); };
  var hand = function (f) { if (window.__bigHand) return f(); var e = document.getElementById('bighand-js'); if (!e) { e = document.createElement('script'); e.id = 'bighand-js'; e.src = '/demos/bighand.js?v=1'; document.head.appendChild(e); } e.addEventListener('load', f, { once: true }); };
  /** after every page change */
  window.__ownerTip = function (c) {
    close();
    if (!window.__isOwnerHere(c)) return;
    var home = /^(#\/?)?$/.test(location.hash), acc = location.hash === '#/account';
    setTimeout(function () {
      var k = c.S.slug;
      if (home && !get('rose_tip_home_' + k)) hand(function () { window.__bigHand({ key: 'rose_tip_home_' + k, step: 1, title: 'এখানে চাপ দিন', words: 'অভিনন্দন, এটা আপনার দোকান! দোকান সাজাতে Account-এ চাপ দিন।', voice: 0,
        target: function () { return [].slice.call(document.querySelectorAll('#nav a[href="#/account"], #pcnav a[href="#/account"]')).filter(function (a) { return a.getBoundingClientRect().width; })[0]; } }); });
      if (acc && !get('rose_tip_acc_' + k)) hand(function () {
        var admin = function () { window.__bigHand({ key: 'rose_tip_acc_' + k, step: 3, title: 'এডমিনে ঢুকুন', words: 'পণ্য তোলা, দাম বদলানো, অর্ডার দেখা, সব এর ভেতরে।', voice: 1, target: function () { return document.querySelector('#odr .go'); } }); };
        if (!window.__bigHand({ key: 'rose_tip_app_' + k, step: 2, title: 'অ্যাপটা নামান', words: 'এই অ্যাপ থেকেই পণ্য তুলবেন আর অর্ডার দেখবেন। ফোনে থাকলে এক চাপেই ঢোকা যায়।', skip: 'পরে নামাব', onSkip: admin, target: function () { return document.querySelector('#odr a'); } })) admin();
      });
    }, 500);
  };
  addEventListener('hashchange', close);
})();
