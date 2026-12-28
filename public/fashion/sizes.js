/* MY ROSE FASHION · the size chart fills by itself (owner, Dec 28 2026 19:47): the shop only ticks the sizes (S M L, 30 32, 39 40, 52 54, 2-3Y).
   A chart written by hand in the product form ("M 38 27" a line) always wins. These are the usual measures and the page says so. */
(function () {
  var up = { XS: -1, S: 0, M: 1, L: 2, XL: 3, XXL: 4, '2XL': 4, XXXL: 5, '3XL': 5, '4XL': 6, '5XL': 7 }, IN = ' (ইঞ্চি)';
  // what · chest of S · length by size · shoulder of S · sleeve of S (0 = not said)
  var TOP = [[/হুডি|সোয়েট|জ্যাকেট|hoodie|sweat|jacket/i, 40, [26, 27, 28, 29, 30, 31, 32, 32], 18, 23.5], [/পাঞ্জাবি|কাবলি|panjabi|punjabi/i, 38, [38, 40, 42, 44, 45, 46, 46, 46], 17, 23.5], [/কুর্তি|থ্রি|ড্রেস|টপস|গাউন|kurti|three|dress|tops|gown/i, 36, [42, 42, 44, 44, 44, 45, 45, 45], 14, 0], [/টি-শার্ট|টি শার্ট|পোলো|t-shirt|tee|polo/i, 36, [26, 27, 28, 29, 30, 31, 32, 32], 16.5, 8], [/শার্ট|shirt/i, 38, [27, 28, 29, 30, 31, 32, 32, 32], 17, 23.5]];
  var KID = { 2: [21.5, '92-98'], 4: [23, '104-110'], 6: [24.5, '116-122'], 8: [26.5, '128-134'], 10: [28.5, '140-146'], 12: [31, '152-158'] }, HT = { 50: '4\'10"-5\'0"', 52: '5\'0"-5\'2"', 54: '5\'2"-5\'4"', 56: '5\'4"-5\'6"', 58: '5\'6"-5\'8"', 60: '5\'8"-5\'10"' };
  var all = function (o, f) { var r = o.map(f); return r.every(Boolean) ? r : null; };
  window.MRF_SIZES = function (p, cat) {
    var typed = String((p.specs || {})._sc || '').split(/[\n;,]+/).map(function (l) { return l.trim().split(/\s+/); }).filter(function (c) { return c.length >= 3 && c.slice(1).every(function (x) { return /^\d+(\.\d+)?$/.test(x); }); });
    var o = (p.options || []).map(function (x) { return String(x || '').trim(); }).filter(Boolean), t = (cat || '') + ' ' + (p.name || ''), r = null, pant = /জিন্স|প্যান্ট|পায়জামা|ট্রাউজার|jean|pant|trouser|pajama|jogger/i.test(t);
    if (typed.length && !pant) return { by: 'shop', shirt: 1, h: typed.some(function (c) { return c.length > 4; }) ? ['কাঁধ', 'বুক', 'লম্বা', 'হাতা'] : typed.some(function (c) { return c.length > 3; }) ? ['বুক', 'লম্বা', 'হাতা'] : ['বুক', 'লম্বা'], r: typed };
    if (typed.length) return { by: 'shop', h: ['কোমর', 'লম্বা'], r: typed.map(function (c) { return c.slice(0, 3); }) };
    if (!o.length || /colou?r|রং/i.test(p.options_label || '')) return null;
    if (/জুতা|স্যান্ডেল|স্নিকার|লোফার|shoe|sandal|sneaker|loafer/i.test(t) && (r = all(o, function (x) { return /^\d{2}$/.test(x) && x >= 16 && x <= 48 && [x, Math.round((x / 1.5 - 1.5) * 2) / 2]; }))) return { h: ['পায়ের লম্বা (সেমি)'], r: r };
    if (/বোরকা|আবায়া|borka|burka|abaya/i.test(t) && (r = all(o, function (x) { return HT[x] && [x, x, HT[x]]; }))) return { h: ['লম্বা' + IN, 'আপনার উচ্চতা (ফুট)'], r: r };
    if ((r = all(o, function (x) { var m = /^(\d{1,2})\s*-\s*\d{1,2}\s*(Y|বছর|years?)$/i.exec(x), k = m && KID[m[1]]; return k && [x, k[0], k[1]]; }))) return { h: ['বুক' + IN, 'উচ্চতা (সেমি)'], r: r };
    if (pant) { r = all(o, function (x) { if (/^\d{2}$/.test(x) && x >= 24 && x <= 50) return [x, x, x < 30 ? 39 : x < 34 ? 40 : x < 38 ? 41 : 42]; var n = up[x.toUpperCase()]; return n >= 0 && [x, (28 + n * 2) + '-' + (30 + n * 2), 39 + Math.min(3, n)]; }); return r && { h: ['কোমর' + IN, 'লম্বা' + IN], r: r }; }
    var k = TOP.filter(function (x) { return x[0].test(t); })[0]; if (!k) return null;
    r = all(o, function (x) { var n = up[x.toUpperCase()]; return n != null && [x, k[3] + n * (k[4] ? 1 : 0.5), k[1] + n * 2, k[2][Math.max(0, n)] - (n < 0 ? 1 : 0)].concat(k[4] ? [k[4] + n / 2] : []); }); return r && { shirt: 1, h: ['কাঁধ', 'বুক', 'লম্বা'].concat(k[4] ? ['হাতা'] : []), r: r };
  };
})();
