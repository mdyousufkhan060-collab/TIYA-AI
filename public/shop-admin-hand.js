/* 🔒 Dec 31 2026 16:11 (owner): the install page: the big hand on INSTALL, then on the way into the admin. Own file; shop-admin.html stays as it was. */
(function () {
  if (window.matchMedia('(display-mode: standalone)').matches || navigator.standalone || !window.__bigHand) return;
  var k = String(window.__shop || '').slice(0, 60), el = function (id) { return document.getElementById(id); };
  var into = function () { window.__bigHand({ key: 'rose_tip_open_' + k, step: 3, title: 'এবার এডমিনে ঢুকুন', words: 'এখানে চাপ দিলে আপনার দোকানের এডমিন খুলবে। ওখানেই পণ্য তুলবেন।', target: function () { return el('open'); } }); };
  setTimeout(function () { window.__bigHand({ key: 'rose_tip_inst_' + k, step: 2, title: 'INSTALL চাপুন', words: 'তারপর ফোন জিজ্ঞেস করলে আবার Install চাপুন। অ্যাপটা ফোনের প্রথম পাতায় চলে আসবে।', skip: 'না নামিয়ে ঢুকব', onSkip: into, target: function () { return el('install'); } }); }, 700);
  window.addEventListener('appinstalled', function () { window.__bigHandOff(); setTimeout(into, 1200); });
})();
