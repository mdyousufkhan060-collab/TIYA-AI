/* 🔒 SHOP CHAT · district and upazila / thana as people say them → the one in the shop's own list (owner, Dec 29 2026 17:26: "থানা, জেলা, উপজেলা চাইয়া নিয়ে").
   Used by host-fashion.js and host-store.js. Not in the list → the shop's own "other" box gets the words as they were said. */
window.SHOPCHAT_PLACE = (function () {
  var en = function (t) { return String(t || '').toLowerCase().replace(/\b(district|zila|jela|thana|upazila|upazilla|sadar upazila|model|city|metro)\b/g, ' ').replace(/[^a-z]/g, ''); };
  var bn = function (t) { return String(t || '').normalize('NFC').replace(/(জেলা|থানা|উপজেলা|মডেল)/g, ' ').replace(/[^\u0980-\u09ff]/g, ''); };
  var OLD = { comilla: 'cumilla', chittagong: 'chattogram', jessore: 'jashore', bogra: 'bogura', barisal: 'barishal', coxsbazar: 'coxsbazar', brahmanbaria: 'brahmanbaria', chapainawabganj: 'chapainawabganj', netrokona: 'netrakona', jhalakathi: 'jhalokati', moulvibazar: 'moulvibazar', maulvibazar: 'moulvibazar' };
  function far(a, b) { // how many letters are different (at most 3 are counted)
    if (Math.abs(a.length - b.length) > 2) return 9; var p = [], i, j; for (j = 0; j <= b.length; j++) p[j] = j;
    for (i = 1; i <= a.length; i++) { var d = p[0]; p[0] = i; for (j = 1; j <= b.length; j++) { var t = p[j]; p[j] = Math.min(p[j] + 1, p[j - 1] + 1, d + (a[i - 1] === b[j - 1] ? 0 : 1)); d = t; } } return p[b.length];
  }
  // list = [[english, bangla], …] → the best one's place in it, or -1
  function best(list, said) {
    var e = en(said), b = bn(said), at = -1, n = 99; e = OLD[e] || e; if (!e && !b) return -1;
    list.forEach(function (x, i) { var xe = en(x[0]), xb = bn(x[1]), f = 99; xe = OLD[xe] || xe; if (e && xe) f = far(e, xe); if (b && xb) f = Math.min(f, far(b, xb)); if (f < n) { n = f; at = i; } });
    var len = Math.max(e.length, b.length); return n === 0 || (n === 1 && len >= 4) || (n === 2 && len >= 7) ? at : -1;
  }
  function district(BD, said) { var flat = []; BD.forEach(function (d, i) { d[2].forEach(function (x, k) { flat.push([x[0], x[1], i, k]); }); }); var h = best(flat, said); return h < 0 ? null : [flat[h][2], flat[h][3]]; }
  var list = function (sel, other) { return [].filter.call(sel.options, function (o) { return o.value && o.value !== other; }).map(function (o) { var t = o.textContent.split('·'); return [o.value, t[1] || t[0], o.value]; }); };
  // the upazila list comes a moment after the district is chosen
  function upazila(sel, txt, other, said) {
    return new Promise(function (ok) {
      var t0 = Date.now(), t = setInterval(function () {
        if (!sel || !sel.isConnected || Date.now() - t0 > 6000) { clearInterval(t); return ok(); } if (sel.disabled || (sel.options.length < 2 && sel.value !== other)) return; clearInterval(t);
        var l = list(sel, other), h = best(l, said); sel.value = h >= 0 ? l[h][2] : other; if (sel.onchange) sel.onchange(); if (h < 0 && txt) { txt.value = String(said).slice(0, 60); if (document.activeElement === txt) txt.blur(); txt.dispatchEvent(new Event('input', { bubbles: true })); } setTimeout(ok, 40);
      }, 90);
    });
  }
  return { district: district, upazila: upazila, list: list };
})();
