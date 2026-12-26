// 🔒 Dec 25 2026 (owner 09:55: "ওদের ভাষাগুলো দেখে দেখে ঠিক করবে"). Own file. The daily look at our Messenger puts wording fixes here.
// PLAIN_LINE = words MIRA should not use, with what people say instead. noFreeSite() = the website is never "free", only the first 15 days are.
export const PLAIN_LINE = `PLAIN WORDS (say the second one): বাধ্যবাধকতা নেই → কিছু দিতে হবে না; ইতিমধ্যে / ইতোমধ্যে → এখন; হিডেন চার্জ → লুকানো খরচ; অগ্রিম → আগে; ট্রাস্ট → ভরসা; স্বয়ংক্রিয়ভাবে → নিজে থেকেই; সুনির্দিষ্ট → ঠিক; "ফ্রি / বিনামূল্যে সেটআপ", "ফ্রিতে সাজিয়ে দেব" → আমরা সাহায্য করব (never say our help is free). Never write "ফ্রি ওয়েবসাইট": only the first 15 days are free. "ভরসা বাড়ে", "বিক্রি বাড়ে" → কাস্টমার নিজে দেখে অর্ডার করতে পারে. The first word of a reply is never a web address (not https://…, not myrosebd.com/…): begin with people's words ("ওয়েবসাইট বানানো সহজ: Gmail দিয়ে ঢুকে …") and put the address after them.`;

export const noFreeSite = (reply: string): string =>
  String(reply || "").replace(/(?:একদম |সম্পূর্ণ )?(?:ফ্রি|বিনামূল্যে(?:র)?) ওয়েবসাইট/g, (m, at: number, all: string) => /(১৫|15)\s*(দিন|দিনের)\s*$/.test(all.slice(0, at)) ? m : "ওয়েবসাইট");
