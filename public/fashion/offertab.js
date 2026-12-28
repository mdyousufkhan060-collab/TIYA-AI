/* 🔒 Dec 28 2026 23:50 (owner): the middle place of the bottom bar shows the products that are at least 10% off, one after another. A tap opens all offers.
   No such product = the usual tag icon. Stands still while the page is in the background. Own file; shop.js only asks for html(). */
(function () {
  var at = 0, U = function () { return window.MRF_UI; }, list = function () {
    var h = {}; try { h = window.MRF.home() || {}; } catch (e) {}
    return U() ? (h.offer || []).filter(function (p) { return U().off(p) >= 10 && (p.images || [])[0] && +p.stock !== 0; }).slice(0, 14) : [];
  };
  var one = function (p) { return U().img(p.images[0], 120, 1) + '<em>-' + U().bn(U().off(p)) + '%</em>'; };
  window.MRF_OT = { html: function (icon) { var l = list(); return l.length ? '<i class="oft">' + one(l[at % l.length]) + '</i>' : icon; } };
  setInterval(function () {
    if (document.hidden) return; var l = list(), a = document.querySelector('#bn a[href="#/offers"]'); if (!l.length || !a || !a.offsetParent) return;
    at = (at + 1) % l.length; var o = a.querySelector('.oft'), s = a.querySelector('svg');
    if (!o) { if (!s) return; o = document.createElement('i'); o.className = 'oft'; a.replaceChild(o, s); } else if (l.length < 2) return;
    var n = new Image(), t = document.createElement('div'); t.innerHTML = one(l[at]); var g = t.querySelector('img'); n.onload = function () { o.innerHTML = t.innerHTML; o.classList.remove('go'); void o.offsetWidth; o.classList.add('go'); }; if (g) n.src = g.currentSrc || g.src || g.getAttribute('data-src') || '';
  }, 2400);
})();
