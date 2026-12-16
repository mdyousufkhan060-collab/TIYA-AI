/* 🔒 Dec 16 2026 13:43 (owner OK, mockup human-design-mockup.png): DEMO shops that look made by people, not a template.
   Only for demo shops that have an entry in H below (live/customer shops are never touched — their own real data shows).
   Home page of such a demo: who we are line + facts (rating, hours, delivery time) · "today's special" photo with a price
   sticker · round category photos · "most ordered" list with a short Bangla description and "+ নিন" · a real-sounding
   review · "আমাদের কথা" note from the owner · then the normal grid and trust row. Each shop keeps its own look ('kind').
   All names, reviews and notes here are SAMPLE text for the demo; a new shop never gets them (StartStorePage copies only
   products/categories). Own file; store-app.js home() calls window.__human.home(c) when window.__human.has(key).
   Add one shop at a time: FoodBazaar first (owner: "প্রথমে FoodBazaar"). */
(function () {
  function esc(t) { return String(t == null ? '' : t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  var BN = '০১২৩৪৫৬৭৮৯';
  function bnNum(n) { return Number(n).toLocaleString('en-IN').replace(/\d/g, function (d) { return BN[d]; }); }
  var H = {
    foodbazaar: {
      kind: 'menu', font: 'Georgia,"Noto Serif Bengali",serif', bg: '#fffaf3', line: '#f0e6d8',
      who: 'মিরপুর ১০-এর রান্নাঘর · ২০১৯ থেকে',
      facts: ['⭐ ৪.৮ · ১,২৪০ রিভিউ', '🕙 সকাল ১১টা – রাত ১১টা', '🛵 ৩০–৪৫ মিনিট'],
      special: { p: 1, tag: 'আজকের স্পেশাল', title: 'ডাবল চিজ বার্গার, হাতে বানানো বান', sticker: 'আজ শুধু' },
      catBn: { Burger: 'বার্গার', Pizza: 'পিৎজা', 'Fried Chicken': 'ফ্রাইড চিকেন', Biryani: 'বিরিয়ানি', Drinks: 'ড্রিংকস', Desserts: 'ডেজার্ট' },
      listTitle: 'সবচেয়ে বেশি অর্ডার হয়',
      list: [
        [0, 'ক্লাসিক বিফ বার্গার', '১৫০ গ্রাম বিফ প্যাটি, লেটুস, টমেটো আর আমাদের নিজের সস', 'বেস্টসেলার'],
        [1, 'ডাবল চিজ বার্গার', 'দুই পরত বিফ, গলানো চেডার, ক্যারামেল পেঁয়াজ'],
        [8, 'কাচ্চি বিরিয়ানি', 'খাসির মাংস, আলু আর সুগন্ধি চাল — দমে রান্না', 'শুক্রবার বেশি চলে'],
        [5, 'ফ্রাইড চিকেন প্লেটার', '৪ পিস মুচমুচে চিকেন, ফ্রাই আর গার্লিক সস'],
        [3, 'চিজ পিৎজা ১০"', 'মোজারেলা চিজ, টমেটো সস, পাতলা ক্রাস্ট'],
        [10, 'কোল্ড কফি', 'বরফ দেওয়া ঘন কফি, উপরে ক্রিম'],
      ],
      reviews: [
        ['★★★★★', 'গরম গরম পেয়েছি, ৩৫ মিনিটে চলে এসেছে। বান টা খুব নরম।', 'রাকিব হাসান, উত্তরা · ২ দিন আগে'],
        ['★★★★☆', 'কাচ্চিটা ভালো ছিল, মাংস নরম। পরের বার একটু বেশি আলু দিলে খুশি হব 🙂', 'নুসরাত জাহান, মিরপুর ২ · ১ সপ্তাহ আগে'],
      ],
      note: ['আমাদের কথা', 'প্রতিদিন সকালে বাজার থেকে তাজা মাংস আনি, ফ্রোজেন কিছু রাখি না। খাবার পছন্দ না হলে ফোন দিন, বদলে দেব।', '— করিম ভাই, মালিক'],
    },
  };
  function css(h) {
    return '<style>.hl{--hlf:' + h.font + ';--hlb:' + h.line + '}' +
      '.hl-who{margin:2px 2px 8px;color:var(--mute,#78716c);font-size:12.5px}.hl-facts{display:flex;gap:6px;flex-wrap:wrap;margin:0 0 12px}.hl-facts span{font-size:11.5px;background:var(--card,#fff);border:1px solid var(--line,var(--hlb));border-radius:99px!important;padding:5px 10px;color:inherit}' +
      '.hl-hero{position:relative;display:block;height:220px;border-radius:18px!important;overflow:hidden;color:#fff;text-decoration:none}.hl-hero img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}' +
      '.hl-hero:after{content:"";position:absolute;inset:0;background:linear-gradient(90deg,rgba(20,10,0,.78),rgba(0,0,0,0) 72%)}.hl-ht{position:absolute;left:18px;top:20px;z-index:1;max-width:62%}' +
      '.hl-ht em{font-style:normal;font-weight:700;font-size:12.5px;color:#fde68a}.hl-ht b{display:block;font:800 24px/1.2 var(--hlf);margin:5px 0 10px}.hl-ht u{text-decoration:none;display:inline-block;background:#fff;color:var(--c,#15803d);font-weight:800;font-size:13px;padding:8px 14px;border-radius:99px!important}' +
      '.hl-stk{position:absolute;right:16px;bottom:16px;z-index:1;width:82px;height:82px;border-radius:99px!important;background:#facc15;color:#422006;display:grid;place-items:center;text-align:center;transform:rotate(-12deg);box-shadow:0 4px 12px rgba(0,0,0,.3);font:900 17px/1.05 var(--hlf)}.hl-stk small{display:block;font:700 10px Arial}' +
      '.hl-cats{display:flex;gap:14px;overflow-x:auto;scrollbar-width:none;padding:16px 2px 4px}.hl-cats::-webkit-scrollbar{display:none}.hl-cats a{flex:none;text-align:center;font-size:12.5px;font-weight:600;color:inherit;text-decoration:none;width:72px}' +
      '.hl-cats i{display:block;width:68px;height:68px;margin:0 auto 6px;border-radius:99px!important;overflow:hidden;border:3px solid #fff;box-shadow:0 2px 8px rgba(0,0,0,.14);background:#f5f5f4;font-style:normal;font-size:28px;line-height:62px}.hl-cats i img{width:100%;height:100%;object-fit:cover}' +
      '.hl-h{display:flex;justify-content:space-between;align-items:baseline;margin:18px 2px 10px}.hl-h b{font:800 20px var(--hlf)}.hl-h a{font-size:13px;font-weight:700;color:var(--c,#15803d);text-decoration:none}' +
      '.hl-list{display:grid;gap:10px}@media(min-width:760px){.hl-list{grid-template-columns:1fr 1fr}}' +
      '.hl-it{display:flex;gap:12px;background:var(--card,#fff);border:1px solid var(--line,var(--hlb));border-radius:16px!important;padding:10px}.hl-it .im{flex:none;width:96px;height:96px;border-radius:12px!important;overflow:hidden;display:grid;place-items:center;font-size:38px;background:#f5f5f4}.hl-it .im img{width:100%;height:100%;object-fit:cover}' +
      '.hl-it .t{flex:1;min-width:0}.hl-it .t a{color:inherit;text-decoration:none;font-weight:700;font-size:15px}.hl-it .t p{font-size:12px;color:var(--mute,#78716c);margin:3px 0 8px;line-height:1.4}.hl-tag{font-size:10.5px;font-weight:700;color:#b45309;background:#fef3c7;border-radius:6px!important;padding:2px 7px;margin-left:6px;white-space:nowrap}' +
      '.hl-r{display:flex;justify-content:space-between;align-items:center}.hl-r b{color:var(--c,#15803d);font-size:16px}.hl-r s{color:#a8a29e;font-size:11.5px;margin-left:5px}.hl-r button{border:0;background:var(--c,#15803d);color:#fff;font-weight:700;font-size:13px;padding:8px 14px;border-radius:99px!important;cursor:pointer}' +
      '.hl-rvs{display:grid;gap:10px}@media(min-width:760px){.hl-rvs{grid-template-columns:1fr 1fr}}.hl-rv{background:var(--card,#fff);border:1px solid var(--line,var(--hlb));border-radius:16px!important;padding:13px}.hl-rv .s{color:#f59e0b}.hl-rv p{font-size:13.5px;line-height:1.45;margin:6px 0}.hl-rv small{color:var(--mute,#78716c);font-size:11.5px}' +
      '.hl-note{margin:14px 0 6px;background:var(--c,#14532d);color:#fff;border-radius:16px!important;padding:15px 16px}.hl-note b{font:800 17px var(--hlf)}.hl-note p{font-size:13px;line-height:1.5;margin-top:5px;opacity:.92}.hl-note small{display:block;margin-top:8px;font:italic 13px var(--hlf);color:#fde68a}' +
      '</style>';
  }
  window.__human = {
    has: function (key) { return !!H[key]; },
    home: function (c) {
      var h = H[c.key], P = c.P, out = '';
      var sp = P[h.special.p] || P[0], heroImg = (c.S.banners[0] && c.S.banners[0].img) ? c.bimg(c.S.banners[0].img) : (sp && sp.img) || '';
      if (sp && sp.img) heroImg = sp.imgs && sp.imgs[0] ? sp.imgs[0] : sp.img;
      out += css(h) + '<div class="hl"><div class="hl-who">' + esc(h.who) + '</div><div class="hl-facts">' + h.facts.map(function (f) { return '<span>' + esc(f) + '</span>'; }).join('') + '</div>';
      out += '<a class="hl-hero" href="#/p/' + sp.id + '">' + (heroImg ? '<img src="' + esc(heroImg) + '" alt="' + esc(sp.name) + '" fetchpriority="high">' : '') +
        '<span class="hl-ht"><em>' + esc(h.special.tag) + '</em><b>' + esc(h.special.title) + '</b><u>এখনই অর্ডার →</u></span><span class="hl-stk"><span>৳' + bnNum(sp.price) + '<small>' + esc(h.special.sticker) + '</small></span></span></a>';
      if (c.recent) out += c.recent;
      out += '<div class="hl-cats">' + c.S.categories.map(function (k) {
        var f = P.filter(function (p) { return p.cat === k[0] && p.img; })[0];
        return '<a href="#/c/' + encodeURIComponent(k[0]) + '"><i>' + (f ? '<img src="' + esc(f.img) + '" alt="" loading="lazy">' : k[1]) + '</i>' + esc((h.catBn || {})[k[0]] || k[0]) + '</a>';
      }).join('') + '</div>';
      out += '<div class="hl-h"><b>' + esc(h.listTitle) + '</b><a href="#/all">পুরো মেনু ›</a></div><div class="hl-list">' + h.list.map(function (x) {
        var p = P[x[0]]; if (!p) return '';
        return '<div class="hl-it"><a class="im" href="#/p/' + p.id + '">' + c.pic(p) + '</a><div class="t"><a href="#/p/' + p.id + '">' + esc(x[1]) + '</a>' + (x[3] ? '<span class="hl-tag">' + esc(x[3]) + '</span>' : '') +
          '<p>' + esc(x[2]) + '</p><div class="hl-r"><span><b>৳' + bnNum(p.price) + '</b>' + (p.old > p.price ? '<s>৳' + bnNum(p.old) + '</s>' : '') + '</span><button type="button" onclick="__rose.add(' + p.id + ')">+ নিন</button></div></div></div>';
      }).join('') + '</div>';
      out += '<div class="hl-h"><b>যারা খেয়েছেন</b></div><div class="hl-rvs">' + h.reviews.map(function (r) { return '<div class="hl-rv"><div class="s">' + r[0] + '</div><p>“' + esc(r[1]) + '”</p><small>' + esc(r[2]) + ' · ✓ কিনেছেন</small></div>'; }).join('') + '</div>';
      out += '<div class="hl-note"><b>' + esc(h.note[0]) + '</b><p>' + esc(h.note[1]) + '</p><small>' + esc(h.note[2]) + '</small></div>';
      var used = {}; h.list.forEach(function (x) { used[x[0]] = 1; });
      out += '<div class="hl-h"><b>আরও খাবার</b><a href="#/all">সব দেখুন ›</a></div></div><div class="grid">' + P.filter(function (p) { return !used[p.id]; }).slice(0, 8).map(c.card).join('') + '</div>';
      return out + (c.trust ? c.trust() : '');
    },
  };
})();
