/* 🔒 Dec 31 2026 22:12 (owner): the install page: the ring on Install, then on Open (bighand.js). Own file. */
(function () {
  if (window.matchMedia('(display-mode: standalone)').matches || navigator.standalone || !window.__bigHand) return;
  var k = String(window.__shop || '').slice(0, 60), el = function (id) { return document.getElementById(id); };
  setTimeout(function () { window.__bigHand({ key: 'rose_tip_inst2_' + k, title: 'এখানে চাপ দিন', below: 1, target: function () { return el('install'); } }); }, 700);
  new MutationObserver(function () { if (document.body.className !== 'done') return; window.__bigHandOff(); setTimeout(function () { window.__bigHand({ key: 'rose_tip_open2_' + k, title: 'এবার খুলুন', below: 1, target: function () { return el('open'); } }); }, 500); }).observe(document.body, { attributes: true, attributeFilter: ['class'] });
})();
