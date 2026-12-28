/* MY ROSE FASHION · colours of a product, each with its own picture (owner, Dec 28 2026 19:56). The shop writes the colour's name under the picture in the
   product form (specs._col = [["নীল","picture"], …]); a colour whose picture is gone is not shown. In the order it stands after the size: "L · নীল". */
(function () {
  var EN = { 'কালো': 'Black', 'সাদা': 'White', 'লাল': 'Red', 'নীল': 'Blue', 'আকাশি': 'Sky blue', 'নেভি': 'Navy', 'নেভি ব্লু': 'Navy blue', 'সবুজ': 'Green', 'হলুদ': 'Yellow', 'কমলা': 'Orange', 'গোলাপি': 'Pink', 'বেগুনি': 'Purple', 'মেরুন': 'Maroon', 'বাদামি': 'Brown', 'খয়েরি': 'Dark brown', 'ধূসর': 'Grey', 'ছাই': 'Ash', 'ক্রিম': 'Cream', 'সোনালি': 'Golden', 'রুপালি': 'Silver', 'অলিভ': 'Olive', 'বিস্কুট': 'Beige', 'ফিরোজা': 'Turquoise' }, S = ' · ';
  var word = function (x) { return window.MRF_LANG.en && EN[x] || x; };
  function of(p) {
    var l = []; try { l = JSON.parse((p.specs || {})._col || '[]'); } catch (e) {} var im = (p.images || []);
    return (Array.isArray(l) ? l : []).filter(function (c) { return Array.isArray(c) && c[0] && im.indexOf(c[1]) >= 0; }).map(function (c) { return { n: String(c[0]).trim().slice(0, 20), u: c[1] }; });
  }
  var last = function (o) { var i = String(o || '').lastIndexOf(S); return i < 0 ? String(o || '') : o.slice(i + S.length); };
  window.MRF_COL = {
    of: of, word: word, join: function (size, col) { return [size, col].filter(Boolean).join(S); },
    size: function (o) { return String(o || '').split(S)[0]; }, // for the price of a size
    pic: function (p, o) { var c = of(p).filter(function (x) { return x.n === last(o); })[0]; return c ? c.u : (p.images || [])[0]; },
    say: function (o) { return String(o || '').split(S).map(word).join(S); }
  };
})();
