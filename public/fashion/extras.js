/* 🔒 Dec 30 2026 18:00 (owner: "বাকি সব কাজগুলো কমপ্লিট কর", SILKZO-Photo-Search-Stock-Design.png): the two things the other shops already have, here in SILKZO's own look:
   a camera in the search box (photo → the product that looks like it, on the owners' own key), and "tell me when it is back" on a product that is out of stock (the shop owner sees N WAITING
   and sends the SMS himself). Same server parts as the other shops: store-image-search, restock_wait_add. Own file; shop.js and product.js only call MRF_X. */
window.MRF_X = (function () {
  var D = window.MRF, EN = window.MRF_LANG && window.MRF_LANG.en, T = function (b, e) { return EN ? e : b; }, busy = false;
  function cam(ico) { return '<button type="button" class="cmr" data-cam aria-label="' + T('ছবি দিয়ে খুঁজুন', 'Search by photo') + '">' + ico + '</button>'; }
  function small(f) { // at most 512 px, so it goes fast on a phone line
    return new Promise(function (ok, no) { var i = new Image(), u = URL.createObjectURL(f); i.onload = function () { var k = Math.min(1, 512 / Math.max(i.width, i.height)), c = document.createElement('canvas'); c.width = Math.round(i.width * k); c.height = Math.round(i.height * k); c.getContext('2d').drawImage(i, 0, 0, c.width, c.height); URL.revokeObjectURL(u); ok(c.toDataURL('image/jpeg', 0.72).split(',')[1]); }; i.onerror = no; i.src = u; });
  }
  function look(f) {
    var U = window.MRF_UI, st = D.home() && D.home().store; if (busy || !st) return; busy = true; U.toast(T('ছবিটা দেখছি…', 'Looking at your photo…'));
    Promise.all([small(f), fetch(D.URL + '/rest/v1/store_products?select=id,name&store_id=eq.' + st.id + '&active=eq.true&order=sort&limit=120', { headers: { apikey: D.KEY } }).then(function (r) { return r.ok ? r.json() : []; })]).then(function (x) {
      return fetch(D.URL + '/functions/v1/store-image-search', { method: 'POST', headers: { 'Content-Type': 'application/json', apikey: D.KEY }, body: JSON.stringify({ image: x[0], slug: D.SLUG, names: x[1].map(function (p) { return p.name; }) }) }).then(function (r) { return r.json(); }).then(function (j) {
        if (!j || !j.query) throw 0; var q = j.query.trim().toLowerCase(), hit = x[1].filter(function (p) { return p.name.trim().toLowerCase() === q; })[0];
        if (hit) { U.toast(T('এই পণ্যটা পেলাম', 'Found this one')); location.hash = '#/p/' + hit.id; } else location.hash = '#/s/' + encodeURIComponent(j.query);
      });
    }).catch(function () { U.toast(T('ছবিটা থেকে খুঁজে পেলাম না। নাম লিখে খুঁজুন।', 'Could not find it from the photo. Please write the name.')); }).then(function () { busy = false; });
  }
  function back(p) { return '<form class="bk1" data-back1="' + p.id + '"><b>' + T('আবার এলে আপনাকে জানাব', 'We will tell you when it is back') + '</b><span>' + T('নম্বর দিন, স্টকে এলে মেসেজ যাবে।', 'Leave your number, a message comes when it is in stock.') + '</span><input type="tel" inputmode="numeric" maxlength="14" placeholder="01XXXXXXXXX" aria-label="' + T('মোবাইল নম্বর', 'Mobile number') + '"><button class="bt">' + T('আমাকে জানাবেন', 'Notify me') + '</button><em role="status"></em></form>'; }
  document.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('[data-cam]'); if (!b) return; e.preventDefault(); e.stopPropagation(); var i = document.createElement('input'); i.type = 'file'; i.accept = 'image/*'; i.onchange = function () { if (i.files && i.files[0]) look(i.files[0]); }; i.click(); }, true);
  document.addEventListener('submit', function (e) {
    var f = e.target.closest && e.target.closest('[data-back1]'); if (!f) return; e.preventDefault(); var i = f.querySelector('input'), m = f.querySelector('em'), b = f.querySelector('button'), st = D.home() && D.home().store;
    var ph = i.value.replace(/[০-৯]/g, function (d) { return '০১২৩৪৫৬৭৮৯'.indexOf(d); }).replace(/\D/g, '').slice(-11); if (!/^01[3-9]\d{8}$/.test(ph)) { m.className = 'no'; m.textContent = T('১১ সংখ্যার সঠিক নম্বর দিন।', 'Enter a correct 11-digit number.'); i.focus(); return; }
    b.disabled = true; D.rpc('restock_wait_add', { p_store: st.id, p_product: f.getAttribute('data-back1'), p_phone: ph }).then(function (j) { if (!j || !(j.ok || j.error === 'in_stock')) throw 0; m.className = 'ok'; m.textContent = T('✓ ধন্যবাদ! আবার এলে দোকান আপনাকে জানাবে।', '✓ Thank you! The shop will tell you.'); i.disabled = true; }).catch(function () { b.disabled = false; m.className = 'no'; m.textContent = T('হলো না, একটু পরে আবার চেষ্টা করুন।', 'Could not save, please try again later.'); });
  });
  return { cam: cam, back: back };
})();
