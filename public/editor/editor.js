/* myrosebd.com/editor (Dec 24 2026): banners, light / dark, menu, install, "open in Chrome" inside Facebook / Messenger. */
(function () {
  var $ = function (i) { return document.getElementById(i); }, ua = navigator.userAgent;
  var inApp = /FBAN|FBAV|FB_IAB|Instagram|Messenger|musical_ly|TikTok|Line\//i.test(ua), ios = /iPhone|iPad|iPod/i.test(ua), android = /Android/i.test(ua);
  var pop = $('pop');
  function show(html) { $('popIn').innerHTML = html; pop.hidden = false; }
  $('popX').onclick = function () { pop.hidden = true; }; pop.onclick = function (e) { if (e.target === pop) pop.hidden = true; };
  // Facebook's own browser can not install, save a video or sign in with Google → the real browser
  function toChrome(path) {
    if (android) { location.href = 'intent://' + location.host + path + '#Intent;scheme=https;package=com.android.chrome;S.browser_fallback_url=' + encodeURIComponent('https://' + location.host + path) + ';end'; return; }
    show('<h3>Safari-তে খুলুন</h3><ol><li>উপরে বা নিচে ⋯ চাপুন</li><li>"Open in browser" চাপুন</li></ol>');
  }
  window.ROSE_ED = { inApp: inApp, toChrome: toChrome, show: show };
  document.querySelectorAll('[data-open]').forEach(function (a) { a.addEventListener('click', function (e) { if (inApp) { e.preventDefault(); toChrome('/edit/'); } }); });

  var ask = null;
  window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); ask = e; });
  window.addEventListener('appinstalled', function () { show('<h3>অ্যাপ বসে গেছে</h3><p style="margin-bottom:16px">ফোনের স্ক্রিনে ROSE Edit আইকনে চাপুন।</p><a class="btn red" href="/edit/">OPEN EDITOR</a>'); });
  $('install').onclick = function () {
    if (inApp) return toChrome('/editor');
    if (ask) { ask.prompt(); ask = null; return; }
    show(ios ? '<h3>iPhone-এ বসান</h3><ol><li>Safari-র নিচে Share বাটন চাপুন</li><li>"Add to Home Screen" চাপুন</li></ol><a class="btn line" href="/edit/">OPEN EDITOR</a>'
      : '<h3>অ্যাপ বসান</h3><ol><li>ব্রাউজারের ⋮ মেনু চাপুন</li><li>"Install app" বা "Add to Home screen" চাপুন</li></ol><p class="sm" style="margin-bottom:14px">আগে বসানো থাকলে ফোনের স্ক্রিনেই আইকন আছে।</p><a class="btn line" href="/edit/">OPEN EDITOR</a>');
  };
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js').catch(function () {});

  $('menuBtn').onclick = function () { $('menu').hidden = !$('menu').hidden; };
  document.addEventListener('click', function (e) { if (!e.target.closest('#menuBtn')) $('menu').hidden = true; });
  function icon() { $('themeBtn').textContent = document.documentElement.classList.contains('dk') ? '🌙' : '☀'; } icon();
  $('themeBtn').onclick = function () { var d = document.documentElement.classList.toggle('dk'); try { localStorage.setItem('mrbd-edit-theme', d ? 'dark' : 'light'); } catch (e) {} icon(); };

  // banners: move by themselves, stop while a finger or the mouse is on them
  var t = $('track'), n = t.children.length, k = 0, hold = false, dots = $('dots');
  for (var i = 0; i < n; i++) (function (i) { var b = document.createElement('button'); b.setAttribute('aria-label', 'Banner ' + (i + 1)); b.onclick = function () { go(i); }; dots.appendChild(b); })(i);
  function mark() { [].forEach.call(dots.children, function (b, i) { b.className = i === k ? 'on' : ''; }); }
  function go(i) { t.scrollTo({ left: i * t.clientWidth, behavior: 'smooth' }); }
  t.addEventListener('scroll', function () { var x = Math.round(t.scrollLeft / t.clientWidth); if (x !== k) { k = x; mark(); } }, { passive: true });
  ['pointerdown', 'mouseenter', 'touchstart'].forEach(function (e) { t.addEventListener(e, function () { hold = true; }, { passive: true }); });
  ['mouseleave', 'touchend'].forEach(function (e) { t.addEventListener(e, function () { setTimeout(function () { hold = false; }, 2500); }, { passive: true }); });
  setInterval(function () { if (!hold && !document.hidden && scrollY < 400) go((k + 1) % n); }, 4200); mark();
})();
