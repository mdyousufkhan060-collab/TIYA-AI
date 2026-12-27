// 🔒 Dec 27 2026 11:10. Own file. Our server's Gemini key ran out of its prepaid money (HTTP 402) while an advert was running: customers got only the
// ready answers and nobody was told. Now the owner gets ONE notification in 6 hours. Never the key, never a customer's words.
// deno-lint-ignore no-explicit-any
export async function noteKeyEmpty(db: any, ownerId: string, status: number | undefined, message = ""): Promise<void> {
  try {
    if (status !== 402 && !/credits are depleted|billing/i.test(message)) return;
    const title = "NAIRA · Gemini কী-র টাকা শেষ";
    const { data } = await db.from("notifications").select("id").eq("user_id", ownerId).eq("title", title).gt("created_at", new Date(Date.now() - 6 * 3600e3).toISOString()).limit(1);
    if (data?.length) return;
    await db.from("notifications").insert({ user_id: ownerId, title, body: "MIRA এখন শুধু তৈরি করা উত্তর দিচ্ছে, নিজে ভেবে উত্তর দিতে পারছে না। ADMIN › Money › Prices & AI keys-এ একটা নতুন ফ্রি Gemini কী দিন।" });
  } catch { /* a notice never stops an answer */ }
}
