/* 🔒 Jan 1 2027 20:37 (owner: "বক্সের নিয়ম তৈরি করো"): MINIMUM ORDER. The shop owner says in the product form how many pieces / boxes must be taken (MinOrder.tsx).
   specs._min = "5" · _minUnit = "বক্স" · _minFor = "১০০ গ্রাম|৫০ গ্রাম" (only these sizes; empty = all) · _minMix = "no" (each product alone; otherwise products with the same minimum count together).
   The same rule is checked again on the server (_min_order_guard on store_orders). A shop without the rule is exactly as before. Own file. */
(function () {
  var D = '০১২৩৪৫৬৭৮৯', num = function (n, bn) { return bn ? String(n).replace(/\d/g, function (x) { return D[+x]; }) : String(n); };
  var esc = function (t) { return String(t == null ? '' : t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  function rule(p) {
    var s = (p && p.specs) || {}, n = parseInt(s._min, 10); if (!(n > 1)) return null;
    return { n: Math.min(n, 99), unit: String(s._minUnit || '').slice(0, 12), only: String(s._minFor || '').split('|').filter(Boolean), mix: s._minMix !== 'no' };
  }
  function unit(r, bn) { return r.unit || (bn ? 'টি' : 'pcs'); }
  function short(cart, P) { // groups that are still too small
    var g = {};
    cart.forEach(function (c) {
      var p = P[c.id], r = rule(p); if (!r || (r.only.length && r.only.indexOf(c.opt || '') < 0)) return;
      var k = r.mix ? 'm' + r.n + r.unit : 'p' + c.id; g[k] = g[k] || { r: r, q: 0, name: p.name }; g[k].q += c.q;
    });
    return Object.keys(g).map(function (k) { return g[k]; }).filter(function (x) { return x.q < x.r.n; });
  }
  function words(x, bn) {
    bn = bn || /[\u0980-\u09FF]/.test(x.r.unit); // a Bangla unit = the whole line in Bangla
    var u = unit(x.r, bn), n = num(x.r.n, bn), more = num(x.r.n - x.q, bn), sp = bn && !x.r.unit ? '' : ' ';
    return bn ? 'কমপক্ষে ' + n + sp + u + ' নিতে হবে' + (x.r.mix ? '' : ' (' + x.name + ')') + '। আর ' + more + sp + u + ' নিন।' : 'Minimum ' + n + ' ' + u + (x.r.mix ? '' : ' (' + x.name + ')') + '. Add ' + more + ' more.';
  }
  window.__minOrder = {
    left: function (cart, P, lang) { var l = short(cart, P); return l.length ? words(l[0], lang === 'bn') : ''; },
    box: function (cart, P, lang) { return short(cart, P).map(function (x) { return '<div class="mino" role="status" style="margin:10px 0 0;padding:10px 12px;border-left:4px solid #d97706;background:#fff7ed;color:#7c2d12;font-weight:700;font-size:14px;line-height:1.45">📦 ' + esc(words(x, lang === 'bn')) + '</div>'; }).join(''); },
    line: function (p, lang) {
      var r = rule(p); if (!r) return ''; var bn = lang === 'bn' || /[\u0980-\u09FF]/.test(r.unit), u = unit(r, bn), sp = bn && !r.unit ? '' : ' ';
      var t = bn ? 'কমপক্ষে ' + num(r.n, bn) + sp + u + ' নিতে হবে' + (r.mix ? ', কয়েক রকম মিলিয়েও নেওয়া যাবে' : '') : 'Minimum order ' + r.n + ' ' + u + (r.mix ? ', you can mix' : '');
      return '<div class="retl minl">📦 ' + esc(t + (r.only.length ? ' (' + r.only.join(', ') + ')' : '')) + '</div>';
    }
  };
})();
