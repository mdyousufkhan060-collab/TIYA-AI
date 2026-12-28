/* 🔒 Dec 29 2026 00:18 (owner): a REAL verified shop has the BLUE tick; the demo example stays rose red.
   🔒 Dec 13 2026 (owner): blue VERIFIED tick right after the shop name in the shop header (like Facebook's blue tick).
   Real verified shops: the tick shows, tapping it does nothing. Demo shops: the tick shows as an example and tapping it
   explains how a real shop gets it. Own file; store-app.js only calls window.__vtick(S). */
(function () {
  var css = document.createElement('style');
  css.textContent = '.vtick{display:inline-block!important;width:18px;height:18px;margin-left:3px;vertical-align:-0.07em;line-height:0;cursor:default;border-radius:0!important;background:none!important}' +
    '.vtip{position:fixed;left:50%;top:70px;transform:translateX(-50%);z-index:9999;max-width:340px;background:#0f172a;color:#fff;padding:12px 14px;font-size:13.5px;line-height:1.5;box-shadow:0 10px 30px rgba(0,0,0,.35)}' +
    '.vtip b{color:#7cc6ff}';
  document.head.appendChild(css);
  window.__vtick = function (S) {
    var nm = document.getElementById('logoName');
    if (!nm || !(S.verified || !S.live) || document.getElementById('vtick')) return;
    var t = document.createElement('span');
    t.id = 'vtick'; t.className = 'vtick'; t.innerHTML = '<svg viewBox="0 0 24 24" width="100%" height="100%" aria-hidden="true"><path fill="' + (S.live ? '#1877f2' : '#e11d48') + '" d="M12 1.5l2.4 1.8 3-.2 1 2.8 2.6 1.6-.7 2.9 1.3 2.7-2.2 2 .1 3-2.9.8-1.5 2.6-2.9-.8L12 22.5l-2.2-1.8-2.9.8-1.5-2.6-2.9-.8.1-3-2.2-2 1.3-2.7-.7-2.9 2.6-1.6 1-2.8 3 .2z"/><path fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" d="M7.5 12.3l3 3 6-6.3"/></svg>';
    t.setAttribute('aria-label', 'Verified');
    t.addEventListener('click', function (e) {
      e.preventDefault(); e.stopPropagation();
      if (S.live) return; // real shops: nothing opens
      var old = document.querySelector('.vtip'); if (old) old.remove();
      var tip = document.createElement('div');
      tip.className = 'vtip';
      tip.innerHTML = '<b>✓ Verified shop (demo example)</b><br>MY ROSE BD থেকে দোকান নিলে, ৬ মাস পর ট্রেড লাইসেন্স বা NID দিয়ে নিবন্ধন (যাচাই) করালে আপনার দোকানের নামের পাশেও এই নীল টিক পাবেন।';
      document.body.appendChild(tip);
      setTimeout(function () { tip.remove(); }, 6000);
      tip.addEventListener('click', function () { tip.remove(); });
    });
    nm.appendChild(t); // inside the name, so it sits right after it on the same line
  };
})();
