/* Dec 8 2026 (owner MD YOUSUF KHAN): ONE TAP WORKS — every shop button reacts the moment a finger touches it.
 * - instant press look (shrinks + darkens) on touch, so customers see their tap landed
 * - no double-tap zoom wait on buttons and links (touch-action: manipulation)
 * Own file: changes nothing else in the shop. LOCKED. */
(function () {
  var css = document.createElement('style');
  css.textContent =
    'button,a,.btn,.bbi,[onclick],[role=button],label,select{touch-action:manipulation;-webkit-tap-highlight-color:transparent}' +
    'button,.btn,.bbi{transition:transform .08s ease,filter .08s ease,opacity .08s ease}' +
    '.tap-on{transform:scale(.95)!important;filter:brightness(.88)!important}' +
    'button:disabled,.btn:disabled{opacity:.75}' +
    '.tap-spin{display:inline-block;width:15px;height:15px;margin-right:8px;vertical-align:-2px;border:2px solid currentColor;border-right-color:transparent;border-radius:50%;animation:tapspin .6s linear infinite}' +
    '@keyframes tapspin{to{transform:rotate(360deg)}}';
  document.head.appendChild(css);
  var on = null, tm = null;
  var off = function () { if (on) { on.classList.remove('tap-on'); on = null; } };
  document.addEventListener('pointerdown', function (e) {
    var b = e.target.closest && e.target.closest('button,a,.btn,.bbi,[onclick],[role=button]');
    if (!b || b.disabled) return;
    off(); on = b; b.classList.add('tap-on');
    clearTimeout(tm); tm = setTimeout(off, 220);
  }, { capture: true, passive: true });
  ['pointerup', 'pointercancel', 'scroll'].forEach(function (ev) { document.addEventListener(ev, function () { setTimeout(off, 90); }, { capture: true, passive: true }); });
  // iOS needs a touch listener for :active styles to show at all
  document.addEventListener('touchstart', function () {}, { passive: true });
})();
