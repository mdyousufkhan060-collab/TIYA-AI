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
  css.textContent += 'body a.oapp{display:flex;align-items:center;gap:14px;margin:12px;padding:14px;background:#fff;color:#14141a;text-decoration:none;border:1px solid #e6e6ec;border-radius:22px!important;box-shadow:0 8px 26px rgba(20,20,40,.14)}body .oapp .oi{width:68px;height:68px;flex:none;border-radius:17px!important;border:1px solid #e4e4ea;background:#fff;object-fit:cover;box-shadow:0 4px 12px rgba(0,0,0,.16)}.oapp span{flex:1;min-width:0}.oapp b{display:block;font-size:18.5px;line-height:1.3;color:inherit;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.oapp small{display:block;font-size:13.5px;color:#5f6270}body .oapp .ob{flex:none;display:flex;align-items:center;justify-content:center;height:46px;font-style:normal;font-size:16.5px;line-height:1;font-weight:700;background:#01875f;color:#fff;padding:0 20px;border-radius:999px!important}body.dark a.oapp{background:#1b1b20;color:#fff;border-color:#33333b}body.dark .oapp small{color:#b9bac4}@media(min-width:760px){body a.oapp{max-width:520px}}';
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
    // 🔒 Dec 31 2026 22:12 (owner: "মোবাইলের অ্যাপসের মতো লোগো দাও, খুব সহজে চাপ দিতে পারে"): the admin app looks like an app: its icon, the shop's name, one green Install. Not on a phone that has it.
    var esc = function (t) { return String(t || '').replace(/[&<>"]/g, function (x) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[x]; }); };
    var has = Date.now() - (+get('rose_adminapp_open_' + c.S.id) || 0) < 30 * 864e5;
    var app = has ? '' : '<a class="oapp" id="oapp" href="https://www.myrosebd.com/shop-admin.html?s=' + encodeURIComponent(c.S.slug) + '"><img class="oi" src="https://www.myrosebd.com/icons/shop-admin-192.png?v=1" alt=""><span><b>' + esc(c.S.name) + '</b><small>দোকান চালানোর অ্যাপ</small></span><em class="ob">Install</em></a>';
    return app + '<div class="odr" id="odr"><p class="ot">' + svg('<path d="M6 11h12v9H6zM8.500 11V8a3.500 3.500 0 0 1 7 0v3"/>') + 'শুধু আপনি দেখছেন, কাস্টমার দেখে না</p>' +
      '<button type="button" class="go" onclick="goAdmin()">' + svg('<path d="M12 3 5 6v5c0 5 3 8 7 10 4-2 7-5 7-10V6Z"/><path d="m9 12 2 2 4-4"/>') + '<span><b>এডমিন প্যানেলে প্রবেশ করুন</b><small>পণ্য, দাম, অর্ডার সব এখানে</small></span><i>›</i></button></div>';
  };

  // 🔒 Dec 31 2026 16:11 (owner): the hand is BIG now, one step after the other (bighand.js); who said "বুঝেছি" to the old small one is not asked again
  var close = function () { if (window.__bigHandOff) window.__bigHandOff(); };
  var hand = function (f) { if (window.__bigHand) return f(); var e = document.getElementById('bighand-js'); if (!e) { e = document.createElement('script'); e.id = 'bighand-js'; e.src = '/demos/bighand.js?v=2'; document.head.appendChild(e); } e.addEventListener('load', f, { once: true }); };
  /** after every page change */
  window.__ownerTip = function (c) {
    close();
    if (!window.__isOwnerHere(c)) return;
    var home = /^(#\/?)?$/.test(location.hash), acc = location.hash === '#/account';
    setTimeout(function () {
      var k = c.S.slug;
      if (home && !get('rose_tip_home2_' + k)) hand(function () { window.__bigHand({ key: 'rose_tip_home2_' + k, title: 'এখানে চাপ দিন',
        target: function () { return [].slice.call(document.querySelectorAll('#nav a[href="#/account"], #pcnav a[href="#/account"]')).filter(function (a) { return a.getBoundingClientRect().width; })[0]; } }); });
      if (acc && !get('rose_tip_acc2_' + k)) hand(function () {
        var inst = document.querySelector('#oapp .ob');
        window.__bigHand(inst && !get('rose_tip_app2_' + k) ? { key: 'rose_tip_app2_' + k, title: 'অ্যাপটা নামান', below: 1, target: function () { return inst; } } : { key: 'rose_tip_acc2_' + k, title: 'এডমিনে ঢুকুন', target: function () { return document.querySelector('#odr .go'); } });
      });
    }, 500);
  };
  addEventListener('hashchange', close);
})();
