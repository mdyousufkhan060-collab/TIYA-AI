/* 🔒 SHOP CHAT · what else MIRA can do (owner, Dec 30 2026 12:49): look at a product's photo, find an order by its number and mobile, ask the shop's owner. The server and the database decide;
   nothing here knows a secret. Returns null for a tool that is not one of these. */
window.SHOPCHAT_MORE = function (H, ask, idOf) {
  var SAY = { new: 'received, not confirmed yet', confirmed: 'confirmed', packed: 'packed', shipped: 'on the way with the courier', delivered: 'delivered', cancelled: 'cancelled', returned: 'returned' }, tries = 0;
  var num = function (v) { return String(v || '').replace(/[০-৯]/g, function (d) { return '০১২৩৪৫৬৭৮৯'.indexOf(d); }).replace(/\D/g, ''); };
  return function (name, a) {
    if (name === 'look_at_product') { var id = idOf(a.code); if (!id) return Promise.resolve({ ok: false, why: 'unknown code: use find_products first' });
      return ask({ action: 'look', id: id }).then(function (r) { return r.ok && r.seen ? { ok: true, seen_in_photo: r.seen, note: 'Say it is so in the photo; the real colour can differ a little. Cloth and quality cannot be seen.' } : { ok: false, why: 'the photo could not be read now' }; }); }
    if (name === 'order_status') { var no = num(a.number), m = num(a.mobile).replace(/^88(?=01)/, ''); if (!no || no.length > 12 || !/^01[3-9]\d{8}$/.test(m)) return Promise.resolve({ ok: false, why: 'ask for the order number and the full 11 digit mobile number' });
      if (++tries > 5) return Promise.resolve({ ok: false, why: 'too many tries: ask_shop' });
      return fetch(H.url + '/rest/v1/rpc/track_store_order', { method: 'POST', headers: { apikey: H.key, 'Content-Type': 'application/json' }, body: JSON.stringify({ p_slug: H.slug, p_no: +no, p_phone: m }) }).then(function (r) { return r.json(); }).then(function (o) {
        return o && o.ok ? { ok: true, status: SAY[o.status] || o.status, courier: o.courier || 'not given to a courier yet', tracking: o.tracking || undefined, total: o.total, ordered_on: String(o.created_at || '').slice(0, 10) } : { ok: false, why: 'no order with this number and mobile together: check both once, then ask_shop' }; }); }
    if (name === 'ask_shop') return ask({ action: 'askshop', question: String(a.question || '').slice(0, 400), product: a.code ? idOf(a.code) || '' : '' }).then(function (r) { return r.ok ? { ok: true, note: 'The owner has the question. The answer comes in this chat; no time is known.' } : { ok: false, why: r.reason === 'many' ? 'already asked enough today: they can write on the shop\'s WhatsApp' : 'it did not go: give the shop\'s WhatsApp' }; });
    return null;
  };
};
