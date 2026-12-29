/* 🔒 SILKZO · the round chat button that opens the shop chat (owner, Dec 29 2026 16:34; 17:23: a chat sign as in every shop, no picture). Only the button is in the shop's own file; the chat itself
   (public/shopchat/: host-fashion.js, chat.js, chat.css) comes with the first press, so the shop stays as fast as before. */
(function () {
  var EN = window.MRF_LANG.en, d = null, root = null, b = null, tx = null, busy = false, V = '5';
  var js = function (u) { return new Promise(function (ok, no) { var s = document.createElement('script'); s.src = u; s.onload = ok; s.onerror = no; document.head.appendChild(s); }); };
  function open() {
    if (window.SHOPCHAT) return window.SHOPCHAT.show(); if (busy) return; busy = true; b.style.opacity = '.6';
    js('/shopchat/place.js?v=' + V).then(function () { return js('/shopchat/money.js?v=' + V); }).then(function () { return js('/shopchat/host-fashion.js?v=' + V); }).then(function () { return js('/shopchat/chat.js?v=' + V); }).then(function () { busy = false; b.style.opacity = ''; window.SHOPCHAT.show(); }, function () { busy = false; b.style.opacity = ''; window.MRF_UI.toast(EN ? 'No internet, please try again.' : 'আসেনি, আবার চাপুন'); });
  }
  window.SHOPCHAT_DOOR = function (on, live) { if (!d) return; d.hidden = !on; b.className = 'door' + (live ? ' hi' : ''); if (live) tx.textContent = EN ? 'Talking · back to chat' : 'কথা চলছে · ফিরে যান'; look(); };
  function look() { if (d) d.className = 'rd' + (document.documentElement.classList.contains('dark') ? ' dk' : ''); }
  window.MRF_CHATDOOR = function () {
    if (d) return; d = document.createElement('div'); d.id = 'chatdoor'; root = d.attachShadow({ mode: 'open' }); var c = document.createElement('link'); c.rel = 'stylesheet'; c.href = '/shopchat/chat.css?v=' + V; root.appendChild(c);
    b = document.createElement('button'); b.type = 'button'; b.className = 'door'; b.style.visibility = 'hidden'; b.setAttribute('aria-label', EN ? 'Chat' : 'চ্যাট'); tx = document.createElement('b'); tx.textContent = EN ? 'Chat with us' : 'আমাদের সাথে কথা বলুন';
    var i = document.createElement('i'); i.innerHTML = '<svg viewBox="0 0 24 24" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a8 8 0 0 1-11.600 7.100L4 20.500l1.400-4.600A8 8 0 1 1 21 12z"/><path d="M8.500 12h.010M12 12h.010M15.500 12h.010" stroke-width="2.600"/></svg>'; b.append(tx, i); b.onclick = open; root.appendChild(b); look(); document.body.appendChild(d);
    c.onload = function () { b.style.visibility = ''; var k = 'sc_hi'; try { if (localStorage.getItem(k)) return; localStorage.setItem(k, '1'); } catch (e) { return; } setTimeout(function () { b.classList.add('hi'); setTimeout(function () { b.classList.remove('hi'); }, 6000); }, 1500); }; // the words beside it: only the first visit
    new MutationObserver(look).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
  };
  addEventListener('load', function () { setTimeout(function () { if (!document.body.classList.contains('shut') && window.MRF_UI && window.MRF_UI.S()) window.MRF_CHATDOOR(); else setTimeout(window.MRF_CHATDOOR, 4000); }, 900); });
})();
