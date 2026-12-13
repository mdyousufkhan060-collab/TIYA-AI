/* 🔒 Dec 13 2026 (owner OK, mockup product_page_questions_mockup): PRODUCT QUESTIONS (MIRA) on every product page,
   under Description, above Reviews. Built at view time ONLY from the shop's real data (sizes, delivery charge, return
   rule, payment methods), so it is always up to date and never invents a price. No buttons: tap a question to open it.
   Own file; store-app.js only calls window.__pfaq(p, ctx). Same in every shop and the demos. */
(function () {
  function esc(t) { return String(t == null ? '' : t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  window.__pfaq = function (p, c) {
    var bn = c.lang === 'bn', N = c.num || String, qa = [];
    // 1) delivery
    if (c.din != null && c.dout != null) {
      qa.push(bn
        ? ['ডেলিভারি কত দিনে আর চার্জ কত?', 'ঢাকার ভিতরে ১-২ দিনে, চার্জ ' + N(c.din) + ' টাকা। ঢাকার বাইরে ২-৪ দিনে, চার্জ ' + N(c.dout) + ' টাকা।']
        : ['How fast is delivery and what does it cost?', 'Inside Dhaka 1-2 days, ' + c.din + ' Tk. Outside Dhaka 2-4 days, ' + c.dout + ' Tk.']);
    }
    // 2) sizes / options
    var O = p.opts && p.opts.length ? { label: p.optLabel || '', values: p.opts } : (c.options || null);
    if (O && O.values && O.values.length > 1) {
      var lab = O.label || (bn ? 'সাইজ' : 'Size');
      qa.push(bn ? ['কোন কোন ' + lab + ' পাওয়া যায়?', O.values.join(', ') + '। অর্ডার করার সময় পছন্দেরটা বেছে নিন।']
        : ['Which ' + lab.toLowerCase() + ' options are there?', O.values.join(', ') + '. Choose yours when you order.']);
    }
    // 3) return rule
    var d = c.ret;
    if (d != null) {
      qa.push(bn
        ? ['পণ্য পছন্দ না হলে ফেরত দেওয়া যাবে?', d > 0 ? 'হ্যাঁ, পণ্য হাতে পাওয়ার ' + N(d) + ' দিনের মধ্যে ফেরত দেওয়া যাবে (দোকানের ফেরতের নিয়ম অনুযায়ী)।' : 'এই পণ্যটি ফেরত নেওয়া হয় না। অর্ডারের আগে সাইজ ও বিবরণ দেখে নিন।']
        : ['Can I return it?', d > 0 ? 'Yes, within ' + d + ' days of delivery (shop return rule).' : 'This product cannot be returned. Please check the size and details before ordering.']);
    }
    // 4) payment
    var pay = [bn ? 'ক্যাশ অন ডেলিভারি' : 'Cash on delivery'];
    var pn = c.pay || {};
    if (pn.bkash) pay.push('bKash');
    if (pn.nagad) pay.push('Nagad');
    if (pn.rocket) pay.push('Rocket');
    qa.push(bn ? ['কীভাবে টাকা দেব?', pay.join(', ') + '। পণ্য হাতে পেয়ে টাকা দিতে পারবেন।']
      : ['How can I pay?', pay.join(', ') + '. You can pay when the product arrives.']);
    if (!qa.length) return '';
    return '<div class="psec pfaq"><div class="sh"><b>' + (bn ? 'প্রশ্ন ও উত্তর' : 'Questions & answers') + '</b></div>' +
      qa.slice(0, 4).map(function (x) { return '<details><summary>' + esc(x[0]) + '</summary><p>' + esc(x[1]) + '</p></details>'; }).join('') + '</div>';
  };
  var st = document.createElement('style');
  st.textContent = '.pfaq details{border-top:1px solid var(--line);padding:9px 0}.pfaq details:first-of-type{border-top:0}' +
    '.pfaq summary{cursor:pointer;font-weight:600;font-size:14px;list-style:none;display:flex;justify-content:space-between;gap:10px}' +
    '.pfaq summary::-webkit-details-marker{display:none}.pfaq summary:after{content:"⌄";opacity:.6}.pfaq details[open] summary:after{content:"⌃"}' +
    '.pfaq p{margin:6px 0 0;font-size:13.5px;line-height:1.55;opacity:.85}';
  document.head.appendChild(st);
})();
