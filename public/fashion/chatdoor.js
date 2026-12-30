/* 🔒 SILKZO · the round chat button that opens the shop chat (owner, Dec 29 2026 16:34; 17:53: MIRA's picture with a microphone, the same in every shop, so people see that they can order by voice). Only the button is in the shop's own file; the chat itself
   (public/shopchat/: host-fashion.js, chat.js, chat.css) comes with the first press, so the shop stays as fast as before. */
(function () {
  var EN = window.MRF_LANG.en, d = null, root = null, b = null, tx = null, busy = false, V = '9';
  var js = function (u) { return new Promise(function (ok, no) { var s = document.createElement('script'); s.src = u; s.onload = ok; s.onerror = no; document.head.appendChild(s); }); };
  function open() {
    if (window.SHOPCHAT) return window.SHOPCHAT.show(); if (busy) return; busy = true; b.style.opacity = '.6';
    js('/shopchat/place.js?v=' + V).then(function () { return js('/shopchat/money.js?v=' + V); }).then(function () { return js('/shopchat/noise.js?v=' + V); }).then(function () { return js('/shopchat/echo.js?v=' + V); }).then(function () { return js('/shopchat/host-fashion.js?v=' + V); }).then(function () { return js('/shopchat/chat.js?v=' + V); }).then(function () { busy = false; b.style.opacity = ''; window.SHOPCHAT.show(); }, function () { busy = false; b.style.opacity = ''; window.MRF_UI.toast(EN ? 'No internet, please try again.' : 'আসেনি, আবার চাপুন'); });
  }
  window.SHOPCHAT_DOOR = function (on, live) { if (!d) return; d.hidden = !on; b.className = 'door' + (live ? ' hi' : ''); if (live) tx.textContent = EN ? 'Talking · back to chat' : 'কথা চলছে · ফিরে যান'; look(); };
  function look() { if (d) d.className = 'rd' + (document.documentElement.classList.contains('dark') ? ' dk' : ''); }
  window.MRF_CHATDOOR = function () {
    if (d) return; d = document.createElement('div'); d.id = 'chatdoor'; root = d.attachShadow({ mode: 'open' }); var c = document.createElement('link'); c.rel = 'stylesheet'; c.href = '/shopchat/chat.css?v=' + V; root.appendChild(c);
    b = document.createElement('button'); b.type = 'button'; b.className = 'door'; b.style.visibility = 'hidden'; b.setAttribute('aria-label', EN ? 'Chat' : 'চ্যাট'); tx = document.createElement('b'); tx.textContent = EN ? 'Speak or write to order' : 'কথা বলে বা লিখে অর্ডার দিন';
    var i = document.createElement('i'); i.innerHTML = '<img src="/agents/sm/mira.webp" alt=""><u><svg viewBox="0 0 24 24"><path d="M12 15a3 3 0 0 0 3-3V6a3 3 0 0 0-6 0v6a3 3 0 0 0 3 3zm5-3a5 5 0 0 1-10 0H5a7 7 0 0 0 6 6.920V22h2v-3.080A7 7 0 0 0 19 12z"/></svg></u>'; b.append(tx, i); b.onclick = open; root.appendChild(b); look(); document.body.appendChild(d);
    c.onload = function () { b.style.visibility = ''; var k = 'sc_hi'; try { if (localStorage.getItem(k)) return; localStorage.setItem(k, '1'); } catch (e) { return; } setTimeout(function () { b.classList.add('hi'); setTimeout(function () { b.classList.remove('hi'); }, 6000); }, 1500); }; // the words beside it: only the first visit
    new MutationObserver(look).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
  };
  addEventListener('load', function () { setTimeout(function () { if (!document.body.classList.contains('shut') && window.MRF_UI && window.MRF_UI.S()) window.MRF_CHATDOOR(); else setTimeout(window.MRF_CHATDOOR, 4000); }, 900); });
})();
