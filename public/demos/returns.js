/* 🔒 Dec 29 2026 00:14 (owner): RETURNS, one file for every shop (customer shops, demos, MY ROSE FASHION).
   The parcel is on the way: "check it while the delivery man waits, a problem = give it back at once, free".
   Delivered: a button, only for the signed-in customer, only on his own order, only inside the shop's return days (the database checks all of it again).
   Wrong / broken / not as shown = the shop pays the courier, a photo is needed. Size / colour / not liked = the customer pays it.
   A page puts <div data-ret="ORDER NO" data-rst="STATUS"> where it wants this and calls __returns.fill(ctx). */
(function () {
  var kept = null, at = 0, who = '';
  var W = {
    btn: ['পার্সেল ফেরত দিন', 'Return this parcel'], left: ['আর {n} দিন', '{n} days left'], why: ['কেন ফেরত দিচ্ছেন?', 'Why do you return it?'],
    wrong: ['ভুল পণ্য এসেছে', 'Wrong product'], damaged: ['ভাঙা, ছেঁড়া বা নষ্ট', 'Broken, torn or damaged'], notsame: ['ছবির সাথে মেলে না', 'Not as in the photo'], size: ['সাইজ মেলেনি', 'Size does not fit'], colour: ['রং পছন্দ হয়নি', 'Do not like the colour'], dislike: ['পছন্দ হয়নি', 'Changed my mind'],
    free: ['এই কারণে ফেরতের কুরিয়ার খরচ দোকান দেবে। আপনার কোনো টাকা লাগবে না।', 'The shop pays the return courier for this reason. It is free for you.'], fee: ['এই কারণে ফেরতের কুরিয়ার খরচ {m} আপনাকে দিতে হবে।', 'For this reason you pay the return courier, {m}.'],
    pic: ['সমস্যার ছবি দিন', 'Add a photo of the problem'], picx: ['ছবি (ইচ্ছা হলে)', 'Photo (optional)'], note: ['দুই একটা কথা লিখুন (ইচ্ছা হলে)', 'A few words (optional)'], keep: ['পণ্য অব্যবহৃত, ট্যাগ ও প্যাকেটসহ রাখুন।', 'Keep it unused, with its tag and packet.'],
    send: ['রিটার্ন পাঠান', 'Send the request'], busy: ['পাঠাচ্ছি…', 'Sending…'], no: ['থাক', 'Cancel'], e1: ['আগে কারণ বাছুন।', 'Choose the reason first.'], e2: ['সমস্যার একটা ছবি দিন।', 'Add one photo of the problem.'], e3: ['এই ছবিটা নেওয়া গেল না, অন্য একটা দিন।', 'This photo cannot be used, choose another.'], e4: ['একটু সমস্যা হয়েছে, আবার চাপুন।', 'Something went wrong, try again.'],
    over: ['এই অর্ডারের ফেরতের সময় শেষ।', 'The return time of this order is over.'], twice: ['এই রিটার্ন আগেই চেয়েছেন।', 'You already asked for this return.'],
    door: ['ডেলিভারির লোক থাকতেই পার্সেল খুলে দেখে নিন। ভুল, ছেঁড়া বা নষ্ট হলে তার হাতেই ফেরত দিন, কোনো টাকা লাগবে না।', 'Open and check the parcel while the delivery man is there. Wrong, torn or broken: give it back to him at once, free.'],
    asked: ['রিটার্ন চাওয়া হয়েছে', 'Return requested'], sent: ['কুরিয়ার পার্সেল নিতে আসবে', 'The courier comes to collect it'], received: ['দোকান পণ্য হাতে পেয়েছে', 'The shop has received it'], done: ['টাকা ফেরত বা বদল হয়েছে', 'Refunded or exchanged'], refused: ['রিটার্ন নেওয়া হয়নি', 'The return was not accepted'],
    all: ['আমার রিটার্ন', 'My returns'], none: ['এখন ফেরত দেওয়ার মতো কোনো অর্ডার নেই। পণ্য হাতে পাওয়ার পর এখানে বাটন আসবে।', 'Nothing to return now. The button comes here after a delivery.'], shopsay: ['দোকান:', 'Shop:']
  };
  var KIND = ['wrong', 'damaged', 'notsame', 'size', 'colour', 'dislike'], BAD = { wrong: 1, damaged: 1, notsame: 1 }, STEP = ['asked', 'sent', 'received', 'done'];
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  function tools(x) { var n = function (v) { v = String(v); return x.en ? v : v.replace(/\d/g, function (d) { return '০১২৩৪৫৬৭৮৯'[d]; }); }; return { n: n, t: function (k, v) { var s = W[k][x.en ? 1 : 0]; if (v) Object.keys(v).forEach(function (a) { s = s.replace('{' + a + '}', v[a]); }); return s; }, m: function (v) { return '৳' + n(Math.round(+v || 0).toLocaleString('en-IN')); } }; }
  // small on the phone: longest side 1000, JPEG (this also takes out where the photo was taken)
  function small(f) { return new Promise(function (ok, no) { if (!/^image\//.test(f.type)) return no(); var u = URL.createObjectURL(f), i = new Image(); i.onload = function () { var k = Math.min(1, 1000 / Math.max(i.width, i.height)), c = document.createElement('canvas'), q = 0.82, t; c.width = Math.round(i.width * k); c.height = Math.round(i.height * k); var g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(i, 0, 0, c.width, c.height); URL.revokeObjectURL(u); do { t = c.toDataURL('image/jpeg', q); q -= 0.12; } while (t.length > 380000 && q > 0.3); if (t.length > 395000) no(); else ok(t); }; i.onerror = function () { URL.revokeObjectURL(u); no(); }; i.src = u; }); }
  function load(x) { if (!x.logged) return Promise.resolve([]); if (kept && who === x.logged && Date.now() - at < 15000) return Promise.resolve(kept); return x.rpc('my_returns', { p_slug: x.slug }).then(function (r) { kept = r || []; who = x.logged; at = Date.now(); return kept; }, function () { return []; }); }
  function track(x, r) {
    var T = tools(x), i = STEP.indexOf(r.status), no = r.status === 'refused';
    return '<div class="rts">' + (no ? '<div class="on bad"><i></i><b>' + T.t('refused') + '</b></div>' : STEP.map(function (s, k) { return '<div class="' + (k <= i ? 'on' : '') + '"><i></i><b>' + T.t(s) + '</b>' + (s === 'sent' && r.courier ? '<small>' + esc(r.courier) + (r.tracking ? ' · ' + esc(r.tracking) : '') + '</small>' : '') + '</div>'; }).join('')) + '</div>' + (r.reply ? '<p class="rtn"><b>' + T.t('shopsay') + '</b> ' + esc(r.reply) + '</p>' : '') + (!no && +r.fee > 0 ? '<p class="rtn">' + T.t('fee', { m: T.m(r.fee) }) + '</p>' : '');
  }
  function form(x, b, o) {
    var T = tools(x), why = '', pics = [];
    b.innerHTML = '<div class="rtf"><b>' + T.t('why') + '</b><div class="rtc">' + KIND.map(function (k) { return '<button type="button" data-k="' + k + '">' + T.t(k) + '</button>'; }).join('') + '</div><p class="rtp" hidden></p><b class="rtl">' + T.t('picx') + '</b><div class="rth"></div><textarea rows="2" maxlength="400" placeholder="' + T.t('note') + '" aria-label="' + T.t('note') + '"></textarea><p class="rtn">' + T.t('keep') + '</p><p class="rte" role="alert"></p><div class="rtg"><button type="button" class="rtx0">' + T.t('no') + '</button><button type="button" class="rtgo">' + T.t('send') + '</button></div></div>';
    var q = function (s) { return b.querySelector(s); }, say = function (s) { q('.rte').textContent = s || ''; };
    var draw = function () { q('.rth').innerHTML = pics.map(function (u, i) { return '<span><img src="' + u + '" alt=""><button type="button" data-c="' + i + '" aria-label="✕">✕</button></span>'; }).join('') + (pics.length < 2 ? '<label>＋<input type="file" accept="image/*" multiple hidden></label>' : ''); };
    draw();
    b.onclick = function (e) {
      var t = e.target.closest('button'); if (!t || !b.contains(t)) return;
      if (t.dataset.k) { why = t.dataset.k; [].forEach.call(b.querySelectorAll('[data-k]'), function (y) { y.className = y === t ? 'on' : ''; }); var p = q('.rtp'); p.hidden = false; p.className = 'rtp' + (BAD[why] ? '' : ' pay'); p.textContent = BAD[why] ? T.t('free') : T.t('fee', { m: T.m(o.fee) }); q('.rtl').textContent = T.t(BAD[why] ? 'pic' : 'picx'); return say(''); }
      if (t.dataset.c) { pics.splice(+t.dataset.c, 1); return draw(); }
      if (t.className === 'rtx0') { b.onclick = b.onchange = null; return one(x, b, o); }
      if (t.className !== 'rtgo') return; if (!why) return say(T.t('e1')); if (BAD[why] && !pics.length) return say(T.t('e2'));
      t.disabled = true; t.textContent = T.t('busy'); say('');
      x.rpc('return_ask', { p_slug: x.slug, p_no: +o.no, p_reason: why, p_note: q('textarea').value.trim(), p_photos: pics }).then(function (r) { kept = null; b.onclick = b.onchange = null; o.ret = { status: 'asked', fee: r && r.fee, reply: '' }; one(x, b, o); }, function (er) { t.disabled = false; t.textContent = T.t('send'); var m = String(er && er.message || ''); say(/over/.test(m) ? T.t('over') : /already/.test(m) ? T.t('twice') : T.t('e4')); });
    };
    b.onchange = function (e) { if (e.target.type !== 'file') return; var l = [].slice.call(e.target.files, 0, 2 - pics.length); say(''); Promise.all(l.map(function (f) { return small(f).then(function (u) { pics.push(u); }, function () { say(T.t('e3')); }); })).then(draw); };
  }
  function one(x, b, o) {
    var T = tools(x); b.className = 'rtx';
    if (o.ret) { b.innerHTML = track(x, o.ret); return; }
    if (!(o.left > 0)) { b.innerHTML = ''; return; }
    b.innerHTML = '<button type="button" class="rtb">↩ ' + T.t('btn') + '<small>' + T.t('left', { n: T.n(o.left) }) + '</small></button>'; b.firstChild.onclick = function () { form(x, b, o); };
  }
  window.__returns = {
    /** x = { slug, en, logged: e-mail or '', rpc(name, body) with the customer's own pass } */
    fill: function (x, root) {
      var l = [].slice.call((root || document).querySelectorAll('[data-ret]')), T = tools(x), all = (root || document).querySelector('[data-retall]'); if (!l.length && !all) return;
      l.forEach(function (b) { if (b.dataset.rst === 'shipped' && !b.firstChild) { b.className = 'rtx'; b.innerHTML = '<p class="rtd">' + T.t('door') + '</p>'; } });
      load(x).then(function (r) {
        l.forEach(function (b) { if (!b.isConnected || b.dataset.rst === 'shipped') return; var o = r.filter(function (y) { return String(y.no) === b.dataset.ret; })[0]; if (o && !b.querySelector('.rtf')) one(x, b, o); });
        if (all && all.isConnected) { var go = r.filter(function (o) { return o.ret || o.left > 0; }); all.innerHTML = go.length ? '' : '<p class="rtn">' + T.t('none') + '</p>'; go.forEach(function (o) { var d = document.createElement('div'), b = document.createElement('div'); d.className = 'rti'; d.innerHTML = '<div class="rtt"><b>#' + T.n(o.no) + ' · ' + esc(o.item || '') + '</b><span>' + T.m(o.total) + '</span></div>'; d.appendChild(b); all.appendChild(d); one(x, b, o); }); }
      });
    }, title: function (en) { return W.all[en ? 1 : 0]; }
  };
  var css = '.rtx:empty{display:none}.rtx{margin:10px 0 4px;font-size:15px;line-height:1.5}.rtx button{font:inherit;cursor:pointer}.rtb{width:100%;min-height:46px;border:1.5px solid currentColor;border-radius:12px;background:none;color:inherit;font-weight:700!important;display:flex;align-items:center;justify-content:center;gap:10px}.rtb small{font-weight:500;opacity:.7}' +
    '.rtd,.rtp{margin:0;padding:11px 14px;border-radius:12px;background:#e7f5ee;color:#0b5a3c;font-size:14.5px}.rtp.pay{background:#fff3df;color:#7a4a0c}.rtf{border:1px solid rgba(128,128,128,.35);border-radius:14px;padding:14px;display:grid;gap:11px}.rtc{display:flex;flex-wrap:wrap;gap:8px}.rtc button{border:1.5px solid rgba(128,128,128,.4);background:none;color:inherit;border-radius:10px;padding:9px 13px;font-size:14.5px}.rtc button.on{border-color:#0f6b57;background:#0f6b57;color:#fff;font-weight:700}' +
    '.rth{display:flex;gap:9px}.rth label,.rth span{width:72px;height:72px;border-radius:12px;overflow:hidden;position:relative;display:grid;place-items:center;border:1.5px dashed rgba(128,128,128,.6);font-size:26px;cursor:pointer}.rth span{border-style:solid}.rth img{width:100%;height:100%;object-fit:cover}.rth span button{position:absolute;top:3px;right:3px;width:24px;height:24px;border:0;border-radius:50%;background:rgba(0,0,0,.65);color:#fff;font-size:12px;line-height:24px;padding:0}.rtf textarea{width:100%;box-sizing:border-box;border:1px solid rgba(128,128,128,.4);border-radius:12px;padding:10px 12px;font:inherit;font-size:16px;background:none;color:inherit;resize:vertical}' +
    '.rtn{margin:0;font-size:13.5px;opacity:.8}.rte{margin:0;color:#c62828;font-weight:700;font-size:14px}.rte:empty{display:none}.rtg{display:grid;grid-template-columns:auto 1fr;gap:9px}.rtg button{height:48px;border-radius:24px;padding:0 20px;font-weight:700}.rtx0{border:1.5px solid rgba(128,128,128,.5);background:none;color:inherit}.rtgo{border:0;background:#0f6b57;color:#fff}.rtgo:disabled{opacity:.6}' +
    '.rts{display:grid}.rts div{display:grid;grid-template-columns:22px 1fr;column-gap:10px;padding-bottom:13px;position:relative;opacity:.55}.rts div.on{opacity:1}.rts i{width:15px;height:15px;border-radius:50%;border:2px solid currentColor;margin:4px auto 0;box-sizing:border-box}.rts .on i{background:#0f8a5f;border-color:#0f8a5f}.rts .bad i{background:#c62828;border-color:#c62828}.rts div:not(:last-child)::after{content:"";position:absolute;left:10px;top:22px;bottom:-2px;width:2px;background:rgba(128,128,128,.35)}.rts b{font-weight:600}.rts small{grid-column:2;opacity:.75;font-size:13px}.rti{border:1px solid rgba(128,128,128,.3);border-radius:14px;padding:13px 14px;margin:0 0 12px}.rtt{display:flex;justify-content:space-between;gap:10px}' +
    '.dark .rtd,.dark .rtp:not(.pay){background:#0e3325;color:#a9e6cb}.dark .rtp.pay{background:#38260c;color:#ffd9a0}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
})();
