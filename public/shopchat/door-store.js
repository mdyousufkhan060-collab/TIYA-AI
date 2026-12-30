/* 🔒 SHOP CHAT · the door in every customer's shop and in the demos (owner, Dec 29 2026 17:23): the chat button that was always there now opens the new chat box
   (place.js, host-store.js, chat.js come with the first press). store-app.js loads only this small file. It also gives back what waited aside from the cart
   (host-store.js) and keeps the cart reminder of Dec 23 (mira-sell.js): back after 12 hours with things in the cart, a few words beside the button, once in 20 hours. */
(function () {
  var K = window.__miraHook, V = '16', FILES = ['place.js', 'money.js', 'noise.js', 'echo.js', 'voicelimit.js', 'moretools.js', 'host-store.js', 'chat.js'], moving = null, b = document.getElementById('chatBtn'); if (!K || !K.x || !b) return;
  var S = K.S, st = K.st, bn = function () { return K.x.lang() === 'bn'; }, ASIDE = 'rose_aside_' + (S.slug || S.name), busy = 0, wait = null, face = function () { return b; };
  var js = function (u) { return new Promise(function (ok, no) { var s = document.createElement('script'); s.async = false; s.src = '/shopchat/' + u + '?v=' + V; s.onload = ok; s.onerror = no; document.head.appendChild(s); }); }; // async = false: all come together, run in this order
  // 🔒 Dec 30 2026 11:52 (owner: "২-৩ বার চাপ দিলে এখনো হয় না"): one press is always enough. The browser swallows a press while the page still glides or the finger slips a little, so the
  // button listens to the finger itself; the chat's files come quietly beforehand and all at once; and it moves at once, so people see that it was heard.
  function press(e, fn) {
    var x = 0, y = 0, at = 0; e.style.touchAction = 'none'; e.style.userSelect = e.style.webkitUserSelect = 'none'; e.style.webkitTouchCallout = 'none'; e.oncontextmenu = function () { return false; }; [].forEach.call(e.querySelectorAll('img'), function (m) { m.draggable = false; m.style.pointerEvents = 'none'; });
    e.addEventListener('touchstart', function (v) { x = v.changedTouches[0].clientX; y = v.changedTouches[0].clientY; }, { passive: true });
    e.addEventListener('touchend', function (v) { var p = v.changedTouches[0]; if (Math.abs(p.clientX - x) > 40 || Math.abs(p.clientY - y) > 40) return; if (v.cancelable) v.preventDefault(); at = Date.now(); fn(); });
    e.onclick = function () { if (Date.now() - at > 700) fn(); };
  }
  function ready() { js('remember.js').catch(function () { /* later */ }); FILES.concat('chat.css').forEach(function (f) { var l = document.createElement('link'); l.rel = 'prefetch'; l.as = /css$/.test(f) ? 'style' : 'script'; l.href = '/shopchat/' + f + '?v=' + V; document.head.appendChild(l); }); }
  function shown() { window.SHOPCHAT.show(); var c = document.getElementById('shopchat'); if (c) { c.style.pointerEvents = 'none'; setTimeout(function () { c.style.pointerEvents = ''; }, 350); } } // the same press never lands on something inside the box
  function wake(on) { if (moving) { moving.cancel(); moving = null; } if (on && face().animate) moving = face().animate([{ transform: 'scale(1)' }, { transform: 'scale(.86)' }, { transform: 'scale(1)' }], { duration: 620, iterations: Infinity }); }
  function files() { return Promise.all(FILES.map(js)); }
  function open(then) {
    if (window.SHOPCHAT) { shown(); return then && then(); } if (busy && Date.now() - busy < 9000) return; var me = busy = Date.now(); wake(true);
    files().catch(files).then(function () { if (me !== busy) return; busy = 0; wake(false); shown(); if (then) then(); }, function () { if (me !== busy) return; busy = 0; wake(false); window.__rose.toast(bn() ? 'আসেনি, আবার চাপুন' : 'No internet, please try again.'); });
  }
  if (document.readyState === 'complete') setTimeout(ready, 1500); else addEventListener('load', function () { setTimeout(ready, 1500); });
  try { if (S.live && sessionStorage.getItem('sc_rev')) K.x.pass().then(function (t) { if (t) open(); }); } catch (e) { /* storage off */ } // back from Google with a review in hand
  window.__asideBack = function () {
    try { var l = JSON.parse(localStorage.getItem(ASIDE) || 'null'); localStorage.removeItem(ASIDE); if (!Array.isArray(l)) return; l.forEach(function (c) { if (K.P[c.id] && !st.cart.some(function (x) { return x.id === c.id && x.opt === c.opt; })) st.cart.push({ id: c.id, opt: c.opt || '', q: Math.max(1, Math.min(99, +c.q || 1)) }); }); K.x.save(); } catch (e) { /* storage off */ }
  };
  window.__asideBack();
  var tip = document.createElement('div'); tip.style.cssText = 'position:fixed;z-index:31;display:none;background:#fff;color:#111;border:1px solid #d9dce1;border-radius:99px;padding:7px 14px;font-weight:700;font-size:13.5px;box-shadow:0 4px 16px rgba(0,0,0,.18);cursor:pointer;max-width:240px'; document.body.appendChild(tip);
  function say(t, ms) { var r = b.getBoundingClientRect(); if (!r.width) return; tip.textContent = t; tip.style.right = (innerWidth - r.left + 8) + 'px'; tip.style.bottom = (innerHeight - r.bottom + r.height / 2 - 17) + 'px'; tip.style.display = 'block'; if (ms) setTimeout(function () { tip.style.display = 'none'; }, ms); }
  var go = function () { tip.style.display = 'none'; var w = wait; wait = null; open(w); }; press(b, go); press(tip, go);
  window.SHOPCHAT_DOOR = function (on, talking) { b.style.visibility = on ? '' : 'hidden'; if (on && talking) say(bn() ? 'কথা চলছে · ফিরে যান' : 'Talking · back to chat', 0); else tip.style.display = 'none'; };
  try {
    var k = 'rose_cartseen_' + (S.slug || S.name), now = Date.now(), last = +localStorage.getItem(k) || 0, told = +localStorage.getItem(k + '_t') || 0, items = st.cart.filter(function (c) { var p = K.P[c.id]; return p && !(S.live && typeof p.stock === 'number' && p.stock <= 0); }); localStorage.setItem(k, String(now));
    if (S.live && items.length && last && now - last > 12 * 3600e3 && now - told > 20 * 3600e3) {
      localStorage.setItem(k + '_t', String(now)); setTimeout(function () { say(bn() ? 'আপনার কার্টে পণ্য রাখা আছে' : 'Your cart is waiting', 9000); wait = function () { var H = window.SHOPCHAT_HOST; window.SHOPCHAT.cards(items.slice(0, 3).map(function (c) { return H.pack(c.id); }).filter(Boolean), bn() ? 'আবার স্বাগতম! আপনার কার্টে এগুলো রাখা আছে।' : 'Welcome back! These are still in your cart.'); }; }, 4000);
    } else if (!localStorage.getItem('sc_hi')) { localStorage.setItem('sc_hi', '1'); setTimeout(function () { say(bn() ? 'কথা বলে বা লিখে অর্ডার দিন' : 'Speak or write to order', 6000); }, 2500); }
  } catch (e) { /* storage off */ }
})();
