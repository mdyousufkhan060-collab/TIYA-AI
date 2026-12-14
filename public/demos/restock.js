/* 🔒 Dec 14 2026 (owner OK, mockup restock_notify_mockup): "NOTIFY ME" on an OUT-OF-STOCK product page (ARIN's lane).
   The customer leaves a phone number; when the shop owner adds stock, the admin Products list shows "N WAITING · SEND SMS"
   (RestockRow.tsx) and the SMS goes only after the owner's YES. Shown only when the product has no stock. In a demo shop
   it only shows a thank-you (nothing saved). Saved through rpc restock_wait_add (limits inside). Own file; store-app.js
   only calls window.__restock(p, ctx). */
(function () {
  var URL0 = 'https://ukgwipazzjstjkdfaozg.supabase.co', KEY = 'sb_publishable_CRMgURG899vqIqUIsADWgw_p90ZliES', C = {};
  window.__restock = function (p, c) {
    C = c || {};
    var bn = C.lang === 'bn';
    return '<div id="rsBox" style="margin-top:12px;border:1px solid #e2e8f0;border-radius:12px;padding:12px">' +
      '<p style="margin:0 0 8px;font-size:14px;font-weight:600">🔔 ' + (bn ? 'আবার স্টকে এলে আপনাকে জানাব' : "We'll tell you when it's back") + '</p>' +
      '<div style="display:flex;gap:8px"><input id="rsPhone" type="tel" inputmode="numeric" maxlength="14" placeholder="01XXXXXXXXX" ' +
      'style="flex:1;min-width:0;border:1px solid #cbd5e1;border-radius:10px;padding:10px;font-size:15px">' +
      '<button type="button" onclick="__restockGo(\'' + String(p.uuid || '') + '\')" style="border:0;border-radius:10px;padding:10px 16px;background:#14161c;color:#fff;font-weight:700">Notify me</button></div>' +
      '<p id="rsMsg" style="margin:8px 0 0;font-size:13px;color:#475569"></p></div>';
  };
  window.__restockGo = function (pid) {
    var bn = C.lang === 'bn', inp = document.getElementById('rsPhone'), msg = document.getElementById('rsMsg');
    var ph = String(inp && inp.value || '').replace(/\D/g, '').slice(-11);
    if (!/^01[3-9]\d{8}$/.test(ph)) { msg.style.color = '#dc2626'; msg.textContent = bn ? 'সঠিক মোবাইল নম্বর লিখুন (01 দিয়ে শুরু, ১১ সংখ্যা)' : 'Enter a valid mobile number (01…, 11 digits)'; return; }
    var done = function () { msg.style.color = '#16a34a'; msg.textContent = bn ? '✓ ধন্যবাদ! পণ্যটা আবার এলে দোকান আপনাকে জানাবে।' : '✓ Thank you! The shop will tell you when it is back.'; if (inp) inp.disabled = true; };
    if (!C.live || !C.store || !pid) return done();
    fetch(URL0 + '/rest/v1/rpc/restock_wait_add', { method: 'POST', headers: { apikey: KEY, Authorization: 'Bearer ' + KEY, 'Content-Type': 'application/json' },
      body: JSON.stringify({ p_store: C.store, p_product: pid, p_phone: ph }) })
      .then(function (r) { return r.json(); })
      .then(function (j) {
        if (j && (j.ok || j.error === 'in_stock')) return done();
        msg.style.color = '#dc2626';
        msg.textContent = j && j.error === 'limit' ? (bn ? 'আজ আর নেওয়া যাচ্ছে না, পরে চেষ্টা করুন।' : 'Please try again later.') : (bn ? 'হলো না, আবার চেষ্টা করুন।' : 'Could not save, please try again.');
      })
      .catch(function () { msg.style.color = '#dc2626'; msg.textContent = bn ? 'হলো না, আবার চেষ্টা করুন।' : 'Could not save, please try again.'; });
  };
})();
