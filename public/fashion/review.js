/* MY ROSE FASHION · a buyer writes what he thinks, with up to 2 photos (owner, Dec 28 2026 18:10). One form for the product page and for MY ORDERS.
   The database lets only a real buyer of this product write (order found by his phone number), once an order; the shop looks at it before everybody sees it. */
(function () {
  var D = window.MRF, U = null;
  // the photo is made small on the phone: longest side 1000, JPEG under ~280 KB (this also takes out where it was taken)
  function small(f) {
    return new Promise(function (ok, no) {
      if (!/^image\//.test(f.type)) return no(); var u = URL.createObjectURL(f), i = new Image();
      i.onload = function () { var k = Math.min(1, 1000 / Math.max(i.width, i.height)), c = document.createElement('canvas'), q = 0.82, t; c.width = Math.round(i.width * k); c.height = Math.round(i.height * k); var x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(i, 0, 0, c.width, c.height); URL.revokeObjectURL(u); do { t = c.toDataURL('image/jpeg', q); q -= 0.12; } while (t.length > 380000 && q > 0.3); if (t.length > 395000) no(); else ok(t); };
      i.onerror = function () { URL.revokeObjectURL(u); no(); }; i.src = u;
    });
  }
  // p = { id, name, phone } ; phone is known when it opens from MY ORDERS
  window.MRF_REVIEW = function (box, p, done) {
    U = window.MRF_UI; if (!box) return; if (box.firstChild) { box.innerHTML = ''; return; } var O = window.MRF_ORDERS, me = O.me(), n = 0, pics = [];
    box.innerHTML = '<form class="rfm" novalidate><div class="stp" role="group" aria-label="কত তারা">' + [1, 2, 3, 4, 5].map(function (x) { return '<button type="button" data-n="' + x + '" aria-label="' + U.bn(x) + ' তারা">' + U.ico('star') + '</button>'; }).join('') + '<span>পণ্যটা কেমন লেগেছে?</span></div><textarea rows="3" maxlength="500" aria-label="আপনার মতামত" placeholder="কাপড়, মাপ, রং কেমন ছিল লিখুন"></textarea><div class="ph9"></div>' +
      '<div class="two1"><input class="nm" autocomplete="name" aria-label="আপনার নাম" placeholder="আপনার নাম" value="' + U.esc(me.name || '') + '">' + (p.phone ? '' : '<input class="tl" inputmode="tel" autocomplete="tel" aria-label="যে নম্বরে অর্ডার দিয়েছিলেন" placeholder="যে নম্বরে অর্ডার দিয়েছিলেন" value="' + U.esc(me.phone || '') + '">') + '</div><p class="er" role="alert"></p><button class="bt gr">পাঠান</button></form>';
    var f = box.firstChild, q = function (x) { return f.querySelector(x); }, say = function (t) { q('.er').textContent = t || ''; };
    var draw = function () { q('.ph9').innerHTML = pics.map(function (u, i) { return '<span><img src="' + u + '" alt=""><button type="button" data-cut="' + i + '" aria-label="সরান">' + U.ico('x') + '</button></span>'; }).join('') + (pics.length < 2 ? '<label>' + U.ico('cam') + '<b>ছবি দিন</b><input type="file" accept="image/*" multiple hidden></label>' : ''); };
    draw();
    f.addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; if (b.dataset.n) { n = +b.dataset.n; [].forEach.call(f.querySelectorAll('[data-n]'), function (y) { y.className = +y.dataset.n <= n ? 'on' : ''; }); } else if (b.dataset.cut) { pics.splice(+b.dataset.cut, 1); draw(); } });
    f.addEventListener('change', function (e) { if (e.target.type !== 'file') return; var l = [].slice.call(e.target.files, 0, 2 - pics.length); say(''); Promise.all(l.map(function (x) { return small(x).then(function (t) { pics.push(t); }, function () { say('এই ছবিটা নেওয়া গেল না, অন্য একটা দিন।'); }); })).then(draw); });
    f.addEventListener('submit', function (e) {
      e.preventDefault(); var t = q('textarea').value.trim(), nm = q('.nm').value.trim(), ph = p.phone || O.ph(q('.tl').value);
      if (!n) return say('আগে তারা চাপুন।'); if (t.length < 5) return say('দুই একটা কথা লিখুন।'); if (nm.length < 2) return say('আপনার নাম লিখুন।'); if (!/^01[3-9]\d{8}$/.test(ph)) return say('যে নম্বরে অর্ডার দিয়েছিলেন সেটা লিখুন।');
      var b = q('.bt'); b.disabled = true; b.textContent = 'পাঠাচ্ছি…'; say('');
      D.rpc('add_store_review', { p_slug: D.SLUG, p_product: p.id, p_phone: ph, p_name: nm, p_stars: n, p_text: t, p_photos: pics }).then(function () { box.innerHTML = '<p class="hint">ধন্যবাদ। দোকান দেখে নিলে সবার সামনে আসবে।</p>'; if (done) done(); })
        .catch(function (x) { b.disabled = false; b.textContent = 'পাঠান'; say(/Only buyers/.test(x.message) ? 'এই নম্বরে পণ্যটার কোনো অর্ডার পাইনি। যে নম্বরে অর্ডার দিয়েছিলেন সেটা লিখুন।' : /already/.test(x.message) ? 'এই অর্ডারের মতামত আগেই দিয়েছেন।' : 'একটু সমস্যা হয়েছে, আবার চাপুন।'); });
    });
    f.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  };
})();
