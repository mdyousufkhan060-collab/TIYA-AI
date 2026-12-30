/* 🔒 SHOP CHAT · the door in every customer's shop and in the demos (owner, Dec 29 2026 17:23): the chat button that was always there now opens the new chat box
   (place.js, host-store.js, chat.js come with the first press). store-app.js loads only this small file. It also gives back what waited aside from the cart
   (host-store.js) and keeps the cart reminder of Dec 23 (mira-sell.js): back after 12 hours with things in the cart, a few words beside the button, once in 20 hours. */
(function () {
  var K = window.__miraHook, V = '9', b = document.getElementById('chatBtn'); if (!K || !K.x || !b) return;
  var S = K.S, st = K.st, bn = function () { return K.x.lang() === 'bn'; }, ASIDE = 'rose_aside_' + (S.slug || S.name), busy = false, wait = null;
  var js = function (u) { return new Promise(function (ok, no) { var s = document.createElement('script'); s.src = '/shopchat/' + u + '.js?v=' + V; s.onload = ok; s.onerror = no; document.head.appendChild(s); }); };
  function open(then) {
    if (window.SHOPCHAT) { window.SHOPCHAT.show(); return then && then(); } if (busy) return; busy = true; b.style.opacity = '.6';
    var end = function () { busy = false; b.style.opacity = ''; };
    js('place').then(function () { return js('money'); }).then(function () { return js('noise'); }).then(function () { return js('echo'); }).then(function () { return js('host-store'); }).then(function () { return js('chat'); }).then(function () { end(); window.SHOPCHAT.show(); if (then) then(); }, function () { end(); window.__rose.toast(bn() ? 'আসেনি, আবার চাপুন' : 'No internet, please try again.'); });
  }
  window.__asideBack = function () {
    try { var l = JSON.parse(localStorage.getItem(ASIDE) || 'null'); localStorage.removeItem(ASIDE); if (!Array.isArray(l)) return; l.forEach(function (c) { if (K.P[c.id] && !st.cart.some(function (x) { return x.id === c.id && x.opt === c.opt; })) st.cart.push({ id: c.id, opt: c.opt || '', q: Math.max(1, Math.min(99, +c.q || 1)) }); }); K.x.save(); } catch (e) { /* storage off */ }
  };
  window.__asideBack();
  var tip = document.createElement('div'); tip.style.cssText = 'position:fixed;z-index:31;display:none;background:#fff;color:#111;border:1px solid #d9dce1;border-radius:99px;padding:7px 14px;font-weight:700;font-size:13.5px;box-shadow:0 4px 16px rgba(0,0,0,.18);cursor:pointer;max-width:240px'; document.body.appendChild(tip);
  function say(t, ms) { var r = b.getBoundingClientRect(); if (!r.width) return; tip.textContent = t; tip.style.right = (innerWidth - r.left + 8) + 'px'; tip.style.bottom = (innerHeight - r.bottom + r.height / 2 - 17) + 'px'; tip.style.display = 'block'; if (ms) setTimeout(function () { tip.style.display = 'none'; }, ms); }
  b.onclick = tip.onclick = function () { tip.style.display = 'none'; var w = wait; wait = null; open(w); };
  window.SHOPCHAT_DOOR = function (on, talking) { b.style.visibility = on ? '' : 'hidden'; if (on && talking) say(bn() ? 'কথা চলছে · ফিরে যান' : 'Talking · back to chat', 0); else tip.style.display = 'none'; };
  try {
    var k = 'rose_cartseen_' + (S.slug || S.name), now = Date.now(), last = +localStorage.getItem(k) || 0, told = +localStorage.getItem(k + '_t') || 0, items = st.cart.filter(function (c) { var p = K.P[c.id]; return p && !(S.live && typeof p.stock === 'number' && p.stock <= 0); }); localStorage.setItem(k, String(now));
    if (S.live && items.length && last && now - last > 12 * 3600e3 && now - told > 20 * 3600e3) {
      localStorage.setItem(k + '_t', String(now)); setTimeout(function () { say(bn() ? 'আপনার কার্টে পণ্য রাখা আছে' : 'Your cart is waiting', 9000); wait = function () { var H = window.SHOPCHAT_HOST; window.SHOPCHAT.cards(items.slice(0, 3).map(function (c) { return H.pack(c.id); }).filter(Boolean), bn() ? 'আবার স্বাগতম! আপনার কার্টে এগুলো রাখা আছে।' : 'Welcome back! These are still in your cart.'); }; }, 4000);
    } else if (!localStorage.getItem('sc_hi')) { localStorage.setItem('sc_hi', '1'); setTimeout(function () { say(bn() ? 'কথা বলে বা লিখে অর্ডার দিন' : 'Speak or write to order', 6000); }, 2500); }
  } catch (e) { /* storage off */ }
})();
