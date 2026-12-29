// 🔒 Dec 29 2026 12:35 (owner): no black part above the banner. The strip behind the phone's clock and battery takes the colour of the banner that is showing
// (in the installed app always; in a browser as far as that browser allows it). On silkzo.com the shop can be put on the phone as an app of its own.
(function () {
  var L = ['#d6f4e6', '#ffebb0', '#ffdee5', '#d6e8ff', '#fff4bb', '#f3b02c'], N = ['#082a20', '#3a1a00', '#390b1d', '#091e43', '#372c00', '#f3b02c'], m = document.querySelector('meta[name="theme-color"]'), at = 0;
  function paint() { var dark = document.documentElement.className.indexOf('dark') >= 0, home = document.body.classList.contains('hm') && window.scrollY < 120, c = home ? (dark ? N : L)[at % 6] : dark ? '#111111' : '#ffffff'; if (m && m.content !== c) m.content = c; }
  window.MRF_TOP = function (k) { at = Math.max(0, (k || 1) - 1); var h = document.getElementById('hd'); if (h) h.classList.toggle('dkb', at === 5); paint(); }; // Dec 29 2026: on our own dark banners the search is clear with white letters
  addEventListener('scroll', paint, { passive: true }); addEventListener('hashchange', function () { setTimeout(paint, 60); });
  if (location.hostname === 'silkzo.com') { var l = document.createElement('link'); l.rel = 'manifest'; l.href = '/fashion/app.webmanifest'; document.head.appendChild(l); }
})();
