/* 🔒 SHOP CHAT · voice is off (owner OK, Dec 30 2026 12:47, MIRA-Voice-Limit-Design.png): what somebody sees who talked 3 times in a day without ordering. The server decides (_shop_voice); this only shows it.
   Writing and ordering by hand stay open. WhatsApp = the shop's own number; a shop without a number shows no such button. */
window.SHOPCHAT_LIMIT = function (H, T, mk, order) {
  var n = String(H.whatsapp() || '').replace(/[০-৯]/g, function (d) { return '০১২৩৪৫৬৭৮৯'.indexOf(d); }).replace(/\D/g, '').replace(/^(00)?880?/, '').replace(/^0+/, ''), ok = /^1[3-9]\d{8}$/.test(n);
  return function (v) {
    var e = mk('div', 'lim'), k = function (bn, en) { return T(bn, en); };
    e.appendChild(mk('h4', '', v.forever ? k('ভয়েস এখন বন্ধ', 'Voice is off now') : k('আজকের মতো ভয়েস শেষ', 'No more voice for today')));
    e.appendChild(mk('p', '', (v.forever ? k('স্যার, আপাতত ভয়েসে কথা বলার সুযোগ বন্ধ। ', 'Speaking by voice is closed for now. ') : k('স্যার, আজকের মতো ভয়েসে কথা বলার সুযোগ শেষ। ', 'Your voice talks for today are used up. ')) +
      (ok ? k('অর্ডার বা কিছু জানতে আমাদের WhatsApp-এ নক দিন, আমরা সাহায্য করব। ', 'To order or ask something, message us on WhatsApp and we will help. ') : k('অর্ডার বা কিছু জানতে এখানে লিখুন, আমরা সাহায্য করব। ', 'To order or ask something, write here and we will help. ')) + k('চাইলে নিচের বাটন থেকে নিজেও অর্ডার করতে পারেন।', 'You can also order yourself with the button below.')));
    if (ok) { var a = mk('a', 'go wa'), i = mk('img'); i.src = '/brand/social/whatsapp.png'; i.alt = ''; a.href = 'https://wa.me/880' + n + '?text=' + encodeURIComponent(k('আসসালামু আলাইকুম, ভয়েসে কথা বলার সুযোগ শেষ হয়ে গেছে। আমি একটু জানতে চাই।', 'Hello, my voice talks are used up. I want to ask something.')); a.target = '_blank'; a.rel = 'noopener'; a.append(i, k('WhatsApp-এ নক দিন', 'Message on WhatsApp')); e.appendChild(a); }
    var b = mk('button', 'go', k('নিজে অর্ডার করুন', 'Order it yourself')); b.type = 'button'; b.onclick = order; e.appendChild(b);
    e.appendChild(mk('small', '', v.forever ? (ok ? k('আবার চালু করতে WhatsApp-এ জানান।', 'Message us to open it again.') : k('আবার চালু করতে এখানে লিখুন।', 'Write here to open it again.')) : k('কাল আবার মুখে কথা বলতে পারবেন।', 'You can speak again tomorrow.'))); return e;
  };
};
