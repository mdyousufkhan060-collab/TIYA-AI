/* 🔒 SILKZO · the round chat button that opens the shop chat (owner, Dec 29 2026 16:34; 17:53: MIRA's picture with a microphone, the same in every shop, so people see that they can order by voice). Only the button is in the shop's own file; the chat itself
   (public/shopchat/: host-fashion.js, chat.js, chat.css) comes with the first press, so the shop stays as fast as before. */
(function () {
  var EN = window.MRF_LANG.en, d = null, root = null, b = null, tx = null, busy = 0, moving = null, V = '15', FILES = ['place.js', 'money.js', 'noise.js', 'echo.js', 'voicelimit.js', 'moretools.js', 'host-fashion.js', 'chat.js'], face = function () { return b.lastChild; };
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
  function open() {
    if (window.SHOPCHAT) return shown(); if (busy && Date.now() - busy < 9000) return; var me = busy = Date.now(); wake(true);
    files().catch(files).then(function () { if (me !== busy) return; busy = 0; wake(false); shown(); }, function () { if (me !== busy) return; busy = 0; wake(false); window.MRF_UI.toast(EN ? 'No internet, please try again.' : 'আসেনি, আবার চাপুন'); });
  }
  window.SHOPCHAT_DOOR = function (on, live) { if (!d) return; d.hidden = !on; b.className = 'door' + (live ? ' hi' : ''); if (live) tx.textContent = EN ? 'Talking · back to chat' : 'কথা চলছে · ফিরে যান'; look(); };
  function look() { if (d) d.className = 'rd' + (document.documentElement.classList.contains('dark') ? ' dk' : ''); }
  window.MRF_CHATDOOR = function () {
    if (d) return; d = document.createElement('div'); d.id = 'chatdoor'; root = d.attachShadow({ mode: 'open' }); var c = document.createElement('link'); c.rel = 'stylesheet'; c.href = '/shopchat/chat.css?v=' + V; root.appendChild(c);
    b = document.createElement('button'); b.type = 'button'; b.className = 'door'; b.style.visibility = 'hidden'; b.setAttribute('aria-label', EN ? 'Chat' : 'চ্যাট'); tx = document.createElement('b'); tx.textContent = EN ? 'Speak or write to order' : 'কথা বলে বা লিখে অর্ডার দিন';
    var i = document.createElement('i'); i.innerHTML = '<img src="/agents/sm/mira.webp" alt=""><u><svg viewBox="0 0 24 24"><path d="M12 15a3 3 0 0 0 3-3V6a3 3 0 0 0-6 0v6a3 3 0 0 0 3 3zm5-3a5 5 0 0 1-10 0H5a7 7 0 0 0 6 6.920V22h2v-3.080A7 7 0 0 0 19 12z"/></svg></u>'; b.append(tx, i); press(b, open); root.appendChild(b); look(); document.body.appendChild(d);
    c.onload = c.onerror = function () { b.style.visibility = ''; setTimeout(ready, 1200); try { if (sessionStorage.getItem('sc_rev') && window.MRF_AUTH.user()) open(); } catch (e) { /* storage off */ } var k = 'sc_hi'; try { if (localStorage.getItem(k)) return; localStorage.setItem(k, '1'); } catch (e) { return; } setTimeout(function () { b.classList.add('hi'); setTimeout(function () { b.classList.remove('hi'); }, 6000); }, 1500); }; // the words beside it: only the first visit
    new MutationObserver(look).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
  };
  addEventListener('load', function () { setTimeout(function () { if (!document.body.classList.contains('shut') && window.MRF_UI && window.MRF_UI.S()) window.MRF_CHATDOOR(); else setTimeout(window.MRF_CHATDOOR, 4000); }, 900); });
})();
