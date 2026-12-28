/* 🔒 MY ROSE FASHION · the order form, the same as in our other shops (owner, Dec 28 2026 22:42): three things are a must and never short (full name, mobile
   number, full address); division, district, upazila and Gmail are free to leave out. Upazilas: /fashion/upz.json (names from the open list
   @bangladeshi/bangladesh-address, MIT; Dhaka = the same areas as our other shops), read only when a district is chosen. */
(function () {
  var U = null, upz = null, esc = function (t) { return U.esc(t); };
  var must = '<b class="mu" aria-hidden="true">*</b>', T = function (l, html, id, bad) { return '<label class="fd" id="w' + id + '"><span>' + l + '</span>' + html + '<em>' + bad + '</em></label>'; };
  var opt = function (v, t, on) { return '<option value="' + esc(v) + '"' + (on ? ' selected' : '') + '>' + esc(t) + '</option>'; };
  var div = function (n) { return window.MRF_BD.filter(function (d) { return d[0] === n; })[0]; }, two = function (d) { return window.MRF_LANG.en ? d[0] : d[1]; };
  var divOf = function (n) { return window.MRF_BD.filter(function (d) { return d[2].some(function (x) { return x[0] === n; }); })[0]; };
  function html(me) {
    U = window.MRF_UI; if (me.district && !me.division) me.division = (divOf(me.district) || [''])[0];
    return '<section class="cs1"><h3><i>' + U.bn(1) + '</i>আপনার তথ্য</h3>' +
      T('পুরো নাম ' + must, '<input id="fName" autocomplete="name" placeholder="যেমন: রহিম উদ্দিন" value="' + esc(me.name || '') + '">', 'Name', 'পুরো নাম লিখুন (নামের প্রথম ও শেষ অংশ), সংক্ষেপে নয়।') +
      T('মোবাইল নম্বর ' + must, '<input id="fPhone" type="tel" inputmode="numeric" autocomplete="tel" placeholder="01XXXXXXXXX" value="' + esc(me.phone || '') + '">', 'Phone', 'সঠিক ১১ সংখ্যার মোবাইল নম্বর লিখুন (01XXXXXXXXX)।') +
      T('পুরো ঠিকানা ' + must, '<textarea id="fAddr" rows="3" autocomplete="street-address" placeholder="বাসা নং, রোড / গ্রাম, এলাকা, কাছের পরিচিত জায়গা">' + esc(me.address || '') + '</textarea>', 'Addr', 'পুরো ঠিকানা লিখুন: বাসা/রোড বা গ্রাম, এলাকা ও কাছের জায়গা।') +
      '<p class="op1">নিচেরগুলো না দিলেও চলবে</p><div class="g3">' + T('বিভাগ', '<select id="fDiv"></select>', 'Div', '') + T('জেলা', '<select id="fDist"></select>', 'Dist', '') + T('উপজেলা / থানা', '<select id="fUpz"></select><input id="fUpzT" hidden placeholder="উপজেলার নাম লিখুন" maxlength="60">', 'Upz', '') + '</div>' +
      T('Gmail', '<input id="fMail" type="email" inputmode="email" autocomplete="email" placeholder="name@gmail.com" value="' + esc(me.email || '') + '">', 'Mail', 'ইমেইলটা ঠিক করে লিখুন, না হলে খালি রাখুন।') +
      '<label class="kp"><input type="checkbox" id="fSave" checked><span>পরের বার জন্য আমার তথ্য রাখুন</span></label></section><section class="cs1"><h3><i>' + U.bn(2) + '</i>ডেলিভারি</h3><div id="zone"></div></section>';
  }
  // district picked: that; not picked: Dhaka when the address says so (the server does the same)
  function dhaka() { var d = U.$('fDist').value; return d ? d === 'Dhaka' : /dhaka|ঢাকা/i.test(U.$('fAddr').value); }
  function zone(charge) { var i = dhaka(); U.$('zone').innerHTML = '<div class="zn">' + U.ico('truck') + '<div><b>' + (i ? 'ঢাকার ভিতরে' : 'ঢাকার বাইরে') + '</b><small>' + (i ? '১-২ দিন' : '২-৪ দিন') + '</small></div><strong>' + U.tk(charge) + '</strong></div>'; }
  function bind(me, changed) {
    var v = U.$('fDiv'), s = U.$('fDist'), z = U.$('fUpz'), o = U.$('fUpzT');
    v.innerHTML = opt('', 'বিভাগ বাছুন') + window.MRF_BD.map(function (d) { return opt(d[0], two(d), d[0] === me.division); }).join('');
    var other = function () { o.hidden = z.value !== '__'; }, dists = function (on) { var d = div(v.value); s.disabled = !d; s.innerHTML = opt('', d ? 'জেলা বাছুন' : 'আগে বিভাগ বাছুন') + (d ? d[2].map(function (x) { return opt(x[0], two(x), x[0] === on); }).join('') : ''); };
    var ups = function (on) {
      var d = s.value; z.disabled = true; z.innerHTML = opt('', d ? 'আনছি…' : 'আগে জেলা বাছুন'); o.hidden = true; if (!d) return;
      (upz = upz || fetch('/fashion/upz.json').then(function (r) { if (!r.ok) throw 0; return r.json(); })).then(function (m) { return m[d] || []; }, function () { upz = null; return []; }).then(function (l) {
        if (!z.isConnected || s.value !== d) return; var known = l.some(function (x) { return x[0] === on; });
        z.innerHTML = opt('', 'উপজেলা বাছুন') + l.map(function (x) { return opt(x[0], two(x), x[0] === on); }).join('') + opt('__', 'অন্যটি (লিখুন)', !l.length || (on && !known)); z.disabled = false; if (on && !known) o.value = on; other();
      });
    };
    dists(me.district); ups(me.upazila); v.onchange = function () { dists(''); ups(''); changed(); }; s.onchange = function () { ups(''); changed(); }; z.onchange = function () { other(); if (!o.hidden) o.focus(); };
    U.$('fAddr').addEventListener('input', function () { if (!s.value) changed(); });
    var p = U.$('fPhone'); p.oninput = function () { var x = p.value.replace(/[০-৯]/g, function (c) { return '০১২৩৪৫৬৭৮৯'.indexOf(c); }).replace(/^\+?88(?=0)/, '').replace(/\D/g, '').slice(0, 11); if (x !== p.value) p.value = x; };
    ['Name', 'Phone', 'Addr', 'Mail'].forEach(function (k) { U.$('f' + k).addEventListener('blur', function () { if (this.value.trim()) U.$('w' + k).className = 'fd' + (bad(read())[k] ? ' bad' : ''); }); });
  }
  function read() { var g = function (x) { var e = U.$(x); return e ? e.value.trim() : ''; }, z = g('fUpz'); return { name: g('fName').replace(/[.\s]+/g, ' ').trim(), phone: g('fPhone'), address: g('fAddr'), division: g('fDiv'), district: g('fDist'), upazila: z === '__' ? g('fUpzT') : z, email: g('fMail').toLowerCase(), save: U.$('fSave').checked }; }
  function bad(o) {
    var w = o.name.split(' ').filter(Boolean);
    return { Name: /[0-9০-৯]/.test(o.name) || w.length < 2 || w.join('').length < 5 || !w.some(function (x) { return x.length >= 3; }) || w.some(function (x) { return x.length === 1; }), Phone: !/^01[3-9]\d{8}$/.test(o.phone),
      Addr: o.address.length < 15 || o.address.split(/[\s,]+/).filter(Boolean).length < 3, Mail: !!o.email && !/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/.test(o.email) };
  }
  window.MRF_CO = { html: html, bind: bind, read: read, bad: bad, dhaka: dhaka, zone: zone };
})();
