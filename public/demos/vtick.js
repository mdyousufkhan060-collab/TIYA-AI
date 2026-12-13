/* 🔒 Dec 13 2026 (owner): blue VERIFIED tick right after the shop name in the shop header (like Facebook's blue tick).
   Real verified shops: the tick shows, tapping it does nothing. Demo shops: the tick shows as an example and tapping it
   explains how a real shop gets it. Own file; store-app.js only calls window.__vtick(S). */
(function () {
  var css = document.createElement('style');
  css.textContent = '.vtick{display:inline-grid;place-items:center;width:17px;height:17px;border-radius:50%;background:#1d9bf0;color:#fff;font-size:11px;font-weight:900;margin-left:3px;vertical-align:-0.12em;line-height:1;cursor:default}' +
    '.vtip{position:fixed;left:50%;top:70px;transform:translateX(-50%);z-index:9999;max-width:340px;background:#0f172a;color:#fff;padding:12px 14px;font-size:13.5px;line-height:1.5;box-shadow:0 10px 30px rgba(0,0,0,.35)}' +
    '.vtip b{color:#7cc6ff}';
  document.head.appendChild(css);
  window.__vtick = function (S) {
    var nm = document.getElementById('logoName');
    if (!nm || !(S.verified || !S.live) || document.getElementById('vtick')) return;
    var t = document.createElement('span');
    t.id = 'vtick'; t.className = 'vtick'; t.textContent = '✓';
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
