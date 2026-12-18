// 🔒 Dec 18 2026 (owner MD YOUSUF KHAN OK: "মানুষের মতন… ৩ আর ৫"): two human habits for the shop chat (MIRA's lane).
// 3. UPSET CUSTOMER: an angry / complaining message (refund, cheated, worst, ফালতু, প্রতারণা…) → MIRA first says sorry
//    and shows she understands, and the shop owner gets ONE urgent notification for that customer.
// 5. A PROMISE TO COME BACK: when MIRA's reply says the shop will check / let them know, the owner gets ONE reminder that
//    a customer is waiting (with the question), so the promise is never forgotten.
// At most one notification of each kind per customer per 6 hours (notifications.link = "chat:<kind>:<visitor>").
// Own file; rose-chat only adds moodLine() to MIRA's instructions and calls chatAlerts() after the reply is saved.
const UPSET = /(ফালতু|বাজে|প্রতারণা|প্রতারক|ঠকা|ঠকি|চিটার|বাটপার|ভুয়া|রিফান্ড|টাকা ফেরত|অভিযোগ|কমপ্লেইন|খুব খারাপ|রাগ|বিরক্ত|ধোঁকা|নষ্ট পেয়েছি|ভাঙা পেয়েছি|এখনো পাইনি|আসেনি|refund|scam|fraud|cheat|worst|angry|complain|broken|damaged|not received|faltu|baje|batpar|thokai|bhua|vua)/i;
const PROMISE = /(জানিয়ে দিচ্ছি|জানাচ্ছি|জানাব|দোকানকে জানিয়ে|দোকানে জানিয়ে|নিশ্চিত হয়ে জানা|চেক করে জানা|পৌঁছে দিচ্ছি|let me (check|confirm)|will (let you know|pass|check|get back))/i;

export const isUpset = (text: string) => UPSET.test(String(text || ''));

/** extra instruction for MIRA when the customer sounds upset ('' otherwise) */
export const moodLine = (text: string) => isUpset(text)
  ? 'THE CUSTOMER SOUNDS UPSET. First, in one short sincere line, say sorry and show you understand the problem in their own words. Do not argue, do not blame them, do not sell anything now. Then say the shop owner will look at it personally right away. Facts still only from the shop information.'
  : '';

async function once(db: any, owner: string, link: string, title: string, body: string) {
  const since = new Date(Date.now() - 6 * 3600000).toISOString();
  const { count } = await db.from('notifications').select('id', { count: 'exact', head: true }).eq('user_id', owner).eq('link', link).gt('created_at', since);
  if (count) return;
  // a flood guard: at most 10 chat alerts an hour per shop owner (new visitor ids cannot spam him)
  const { count: hour } = await db.from('notifications').select('id', { count: 'exact', head: true }).eq('user_id', owner).like('link', 'chat:%').gt('created_at', new Date(Date.now() - 3600000).toISOString());
  if ((hour || 0) >= 10) return;
  await db.from('notifications').insert({ user_id: owner, title, body: body.slice(0, 400), link });
}

/** after the reply is saved: urgent / waiting notifications for the shop owner (never throws) */
export async function chatAlerts(db: any, owner: string | null | undefined, shop: string, visitor: string, customer: string, reply: string) {
  if (!owner) return;
  try {
    if (isUpset(customer)) await once(db, owner, `chat:upset:${visitor}`, `জরুরি · ${shop}: একজন কাস্টমার অসন্তুষ্ট`, `কাস্টমার লিখেছেন: "${customer.slice(0, 160)}" — MIRA দুঃখ প্রকাশ করেছে। আপনি নিজে একবার কথা বলুন (Inbox › Website chat)।`);
    if (PROMISE.test(reply)) await once(db, owner, `chat:wait:${visitor}`, `${shop}: একজন কাস্টমার উত্তরের অপেক্ষায়`, `কাস্টমার জানতে চেয়েছেন: "${customer.slice(0, 160)}" — MIRA বলেছে দোকান থেকে জানানো হবে। উত্তর দিন (Inbox › Website chat)।`);
  } catch { /* never block the chat */ }
}
