/* 🔒 MY ROSE FASHION · payment, the same system as our other shops (owner, Dec 28 2026 20:58): cash on delivery, bKash, Nagad, Rocket, bank. The numbers and
   ON / OFF come from the shop admin (PAYMENT NUMBERS). The customer sends the money himself, writes the TrxID and adds the screenshot; the shop's payment SMS is
   matched by the system. Nothing secret of the customer (PIN, OTP, card) is ever asked here. */
(function () {
  var D = window.MRF, U = null, file = null, KIND = { cod: ['ক্যাশ অন ডেলিভারি'], bkash: ['bKash'], nagad: ['Nagad'], rocket: ['Rocket'], bank: ['ব্যাংক ট্রান্সফার'], card: ['কার্ড'] };
  var N = function () { return window.MRF_UI.shop().pay_numbers || {}; }, mob = function (k) { return /^(bkash|nagad|rocket)$/.test(k); };
  function ok(k) { var n = N(); if (n['off_' + k] === '1') return false; return k === 'cod' || (mob(k) ? (k === 'rocket' ? /^01\d{9,10}$/ : /^01\d{9}$/).test(n[k] || '') : !!n.bank_acc_no); }
  function list() { var l = ['cod', 'bkash', 'nagad', 'rocket', 'bank'].filter(ok); return l.length ? l : ['cod']; }
  // the same tiles as our other shops: logo in a box, name under it. A way whose number is not in the admin yet stands there too, but cannot be chosen
  var LOGO = { cod: ['cod'], bkash: ['bkash'], nagad: ['nagad'], rocket: ['rocket'], bank: [], card: ['visa', 'mastercard'] }, SUB = { cod: 'হাতে পেয়ে টাকা', card: 'VISA · Mastercard' };
  function tiles(on) {
    U = window.MRF_UI; var can = list(), n = N();
    return '<div class="py">' + ['cod', 'bkash', 'nagad', 'rocket', 'bank', 'card'].filter(function (k) { return can.indexOf(k) >= 0 || n['off_' + k] !== '1'; }).map(function (k) {
      var y = can.indexOf(k) >= 0; return '<button type="button" ' + (y ? 'data-pay="' + k + '"' : 'disabled') + ' class="' + (k === on ? 'on' : '') + '" aria-pressed="' + (k === on) + '"><i class="rd"></i><span class="lg1">' + (LOGO[k].map(function (l) { return '<img src="/brand/' + l + '.png" alt="">'; }).join('') || U.ico('bank')) + '</span><b>' + KIND[k][0] + '</b>' + (y ? SUB[k] ? '<small>' + SUB[k] + '</small>' : '' : '<small>শীঘ্রই আসছে</small>') + '</button>'; }).join('') + '</div>';
  }
  var copy = function (t) { return '<button type="button" class="cp" data-copy="' + U.esc(t) + '">কপি</button>'; };
  // what to do for the chosen way; <b data-sum> is filled again when the district changes the total
  function box(k, sum) {
    U = window.MRF_UI; file = null; if (k === 'cod') return ''; var n = N(), ty = n[k + '_type'] || 'personal';
    var how = mob(k) ? '<ol><li>' + (ty === 'merchant' ? 'অ্যাপে Payment করুন' : ty === 'agent' ? 'অ্যাপে Cash Out করুন' : 'অ্যাপে Send Money করুন') + '</li><li>নিচে TrxID লিখুন, স্ক্রিনশট দিন</li></ol><div class="pn"><span>' + KIND[k][0] + ' <small>' + (ty === 'merchant' ? 'মার্চেন্ট' : ty === 'agent' ? 'এজেন্ট' : 'পার্সোনাল') + '</small></span><b>' + U.esc(n[k]) + '</b>' + copy(n[k]) + '</div>'
      : '<div class="pn"><span>' + U.esc(n.bank_name || '') + ' <small>' + U.esc([n.bank_acc_name, n.bank_branch, n.bank_routing && 'Routing ' + n.bank_routing].filter(Boolean).join(' · ')) + '</small></span><b>' + U.esc(n.bank_acc_no) + '</b>' + copy(n.bank_acc_no) + '</div>';
    return '<div class="pbx p-' + k + '">' + how + '<div class="pn"><span>কত টাকা</span><b data-sum>' + sum + '</b></div></div>' +
      '<label class="fd" id="wTrx"><span>' + (mob(k) ? 'TrxID' : 'ব্যাংক স্লিপ বা রেফারেন্স নম্বর') + '</span><input id="fTrx" autocapitalize="characters" autocomplete="off" maxlength="' + (mob(k) ? 12 : 40) + '"' + (mob(k) ? ' placeholder="8N7A6XXXXX"' : '') + '><em>' + (mob(k) ? 'SMS-এ আসা ৮ থেকে ১২ অক্ষরের TrxID লিখুন।' : 'নম্বরটা লিখুন।') + '</em></label>' +
      (mob(k) ? '<div class="fd" id="wShot"><span>টাকা পাঠানোর স্ক্রিনশট</span><label class="sh1"><input id="fShot" type="file" accept="image/*" hidden>' + U.ico('cam') + '<b>ছবি দিন</b></label><em>স্ক্রিনশট দিন, তাহলে তাড়াতাড়ি মেলানো যাবে।</em></div>' : '');
  }
  // the picture is made small on the phone and goes to the private place only the shop's owner can open
  function send() {
    if (!file) return Promise.resolve('');
    return new Promise(function (res) {
      var i = new Image(), u = URL.createObjectURL(file); i.onerror = function () { URL.revokeObjectURL(u); res(''); };
      i.onload = function () { var k = Math.min(1, 1400 / Math.max(i.width, i.height)), c = document.createElement('canvas'); c.width = Math.round(i.width * k); c.height = Math.round(i.height * k); c.getContext('2d').drawImage(i, 0, 0, c.width, c.height); URL.revokeObjectURL(u);
        c.toBlob(function (b) { var p = D.SLUG + '/' + Date.now() + '-' + Math.random().toString(36).slice(2, 8) + '.jpg'; if (!b) return res(''); fetch(D.URL + '/storage/v1/object/pay-proofs/' + p, { method: 'POST', headers: { apikey: D.KEY, Authorization: 'Bearer ' + D.KEY, 'Content-Type': 'image/jpeg' }, body: b }).then(function (r) { res(r.ok ? p : ''); }, function () { res(''); }); }, 'image/jpeg', 0.8); };
      i.src = u;
    });
  }
  document.addEventListener('change', function (e) {
    if (e.target.id !== 'fShot') return; var f = e.target.files[0]; if (!f || !/^image\//.test(f.type)) return; file = f; var l = e.target.parentNode, im = l.querySelector('img') || l.appendChild(new Image()); im.alt = ''; im.src = URL.createObjectURL(f); l.classList.add('has'); l.parentNode.className = 'fd';
  });
  document.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('[data-copy]'); if (!b) return; e.preventDefault(); if (navigator.clipboard) navigator.clipboard.writeText(b.dataset.copy).then(function () { window.MRF_UI.toast('নম্বর কপি হয়েছে'); }); });
  // after the order: does the money stand yet? asked for two minutes, then the shop looks by hand
  function wait(el, o, n) {
    if (!el || !el.isConnected) return; D.rpc('track_store_order', { p_slug: D.SLUG, p_no: +o.no, p_phone: o.phone }).then(function (r) {
      if (!el.isConnected) return; if (r && r.ok && r.payment_status === 'paid') { el.className = 'pst ok'; el.textContent = 'টাকা পেয়েছি, ধন্যবাদ।'; return; } if (n < 12) setTimeout(function () { wait(el, o, n + 1); }, 10000);
    }).catch(function () {});
  }
  window.MRF_PAY = { name: function (k) { return window.MRF_LANG.T(KIND[k][0]); }, list: list, tiles: tiles, box: box, mob: mob, send: send, shot: function () { return !!file; }, wait: wait };
})();
