// ---- BUSINESS PREMIUM Auto-pilot: discount asks (LOCKED by owner, Nov 28 2026; ROSE coupon code 11:30 PM) ----
// ROSE asks Gemini to answer a discount ask with {"discount":{"product":"...","price":N|null}}; this file decides.
export type Prod = { id: string; name: string; price: number };
export async function handleDiscount(db: any, storeId: string, ownerId: string | null, shopName: string, visitor: string, raw: string, prods: Prod[], bn: boolean): Promise<string | null> {
  const m = raw.match(/\{[\s\S]*"discount"[\s\S]*\}/);
  if (!m) return null;
  let j: any = null;
  try { j = JSON.parse(m[0]); } catch { return null; }
  const want = String(j?.discount?.product || '').trim().toLowerCase();
  const asked = Number(j?.discount?.price) > 0 ? Math.round(Number(j.discount.price)) : null;
  const p = prods.find((x) => x.name.toLowerCase() === want) || prods.find((x) => want && (x.name.toLowerCase().includes(want) || want.includes(x.name.toLowerCase())));
  if (!p) return bn ? 'কোন পণ্যে ছাড় চান, পণ্যের নামটা একটু লিখবেন?' : 'Which product would you like a discount on? Please write its name.';
  const price = Number(p.price) || 0;
  const { data: ap } = await db.from('store_autopilot').select('discount_on').eq('store_id', storeId).maybeSingle();
  if (ap && ap.discount_on === false) return bn ? `দুঃখিত, এখন ছাড় দেওয়া হচ্ছে না। ${p.name}-এর দাম ${price} টাকা।` : `Sorry, there are no discounts now. ${p.name} is ${price} Tk.`;
  const { data: rule } = await db.from('store_discount_rules').select('max_pct,max_tk').eq('store_id', storeId).eq('product_id', p.id).maybeSingle();
  let limit: number | null = null;
  if (rule) {
    const offs: number[] = [];
    if (rule.max_pct != null) offs.push(Math.floor((price * Number(rule.max_pct)) / 100));
    if (rule.max_tk != null) offs.push(Math.floor(Number(rule.max_tk)));
    const off = offs.length ? Math.min(...offs) : 0;
    limit = Math.max(0, price - off);
    if (off <= 0) return bn ? `দুঃখিত, ${p.name}-এ ছাড় নেই। দাম ${price} টাকা।` : `Sorry, there is no discount on ${p.name}. The price is ${price} Tk.`;
  }
  if (limit != null && (asked == null || asked >= limit)) {
    const give = asked == null ? limit : Math.min(asked, price);
    // LOCKED (owner, Nov 28 11:30 PM): the agreed price becomes a one-time coupon ROSE-XXXX (24 h); the shop page fills it in
    const { data: code } = await db.rpc('_rose_coupon', { p_store: storeId, p_product: p.id, p_price: price, p_give: give, p_visitor: visitor });
    const cd = String(code || '');
    if (!cd) return bn ? `${p.name}-এর দাম ${price} টাকা।` : `${p.name} is ${price} Tk.`;
    return bn ? `ঠিক আছে! ${p.name} আপনি পাবেন ${give} টাকায়। আপনার ছাড়ের কোড ${cd}। অর্ডার করলে কোডটা নিজে থেকেই বসে যাবে (২৪ ঘণ্টা চালু, একবার ব্যবহার করা যাবে)।` : `OK! You get ${p.name} for ${give} Tk. Your discount code is ${cd}. It fills in by itself when you order (valid 24 hours, one use).`;
  }
  const { data: rq } = await db.from('store_discount_requests').insert({ store_id: storeId, product_id: p.id, product_name: p.name, price, asked_price: asked, limit_price: limit, visitor, channel: 'chat' }).select('id').single();
  if (ownerId && rq) {
    await db.from('notifications').insert({ user_id: ownerId, title: `Discount request · ${shopName}`, body: `${p.name}: customer wants ${asked ?? 'a discount'}${asked ? ' Tk' : ''} (price ${price} Tk${limit != null ? ', your limit ' + limit + ' Tk' : ''}). Open WEBSITE ADMIN › AUTO-PILOT › APPROVALS.` });
  }
  return bn ? `আমি দোকানের মালিকের সাথে কথা বলছি, একটু অপেক্ষা করুন। উত্তর এলেই এখানে জানিয়ে দেব।` : `I am asking the shop owner now, please wait a little. I will tell you here as soon as they answer.`;
}
