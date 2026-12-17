// 🔒 Dec 14 2026 20:55 (owner MD YOUSUF KHAN: "ওদেরকে আরো ইন্টেলিজেন্ট" — research item 3, MIRA's lane):
// MIRA LEARNS FROM THE SHOP OWNER'S OWN REPLIES. The last answers the owner (or staff) typed by hand in the website chat
// (rose_chat sender = 'owner', not auto replies) are paired with the customer line before them and given to MIRA as
// examples of THIS shop's tone, length and words. Facts (prices, stock) still come only from the live shop data, and the
// price check still runs. Dec 17 2026: rows marked auto (free first answers, auto replies) are never examples. Nothing to switch on: the more the owner replies, the more MIRA sounds like the shop. Own file.
// deno-lint-ignore-file no-explicit-any
const cut = (t: string, n: number) => String(t || '').replace(/\s+/g, ' ').trim().slice(0, n);

export async function ownerStyleLine(db: any, col: 'store_id' | 'business_id', id: string | null | undefined): Promise<string> {
  if (!id) return '';
  try {
    const { data } = await db.from('rose_chat').select('visitor,sender,body,created_at,auto').eq(col, id).in('sender', ['customer', 'owner'])
      .gt('created_at', new Date(Date.now() - 120 * 86400000).toISOString()).order('created_at', { ascending: false }).limit(300);
    const rows = ((data || []) as any[]).reverse();
    // the shop's own AUTO REPLIES are saved as 'owner' too — skip exact repeats of the same text (a template, not a person)
    const seen = new Map<string, number>();
    for (const r of rows) if (r.sender === 'owner') seen.set(r.body, (seen.get(r.body) || 0) + 1);
    const pairs: string[] = [];
    for (let i = rows.length - 1; i > 0 && pairs.length < 6; i--) {
      const a = rows[i];
      if (a.sender !== 'owner' || a.auto || (seen.get(a.body) || 0) > 1 || cut(a.body, 400).length < 4) continue;
      const q = rows.slice(0, i).reverse().find((r) => r.visitor === a.visitor && r.sender === 'customer');
      if (!q) continue;
      pairs.push(`Customer: ${cut(q.body, 160)}\nShop: ${cut(a.body, 240)}`);
    }
    if (!pairs.length) return '';
    return `HOW THIS SHOP'S OWNER ANSWERS (real replies the owner typed — copy their tone, length, greeting and words; these may be old, so take every price, stock and offer ONLY from the shop information below, never from these examples):\n${pairs.reverse().join('\n---\n')}`;
  } catch {
    return '';
  }
}
