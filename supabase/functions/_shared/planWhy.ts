// 🔒 Dec 30 2026 15:11 (owner MD YOUSUF KHAN: "সব জায়গায় সুন্দর করে শিখাবে, যেন ওইখানেও বলতে পারে খুব সুন্দর ভাবে"): what MIRA already answers in Messenger with lists (planCard.ts),
// told in plain talk for the places where she or ROSE SPEAKS or writes a draft: CALL MIRA, INBOX drafts, ROSE and her team in the app. Amounts are given by the caller (live tables). Own file, no imports.
const bn = (n: number) => Math.round(n).toLocaleString("en-US").replace(/\d/g, (d) => "০১২৩৪৫৬৭৮৯"[+d]);
/** one = the price of one website for 1, 3, 6, 9, 12 months */
export function planWhy(one: Record<number, number>): string {
  if (!one?.[1]) return "";
  const l = [3, 6, 9, 12].filter((m) => one[m] && one[m] < one[1] * m).map((m) => `${m === 12 ? "১ বছর" : bn(m) + " মাস"}: আলাদা নিলে ${bn(one[1] * m)}, একসাথে ${bn(one[m])} টাকা, ${bn((1 - one[m] / (one[1] * m)) * 100)}% ছাড়, ${bn(one[1] * m - one[m])} টাকা বাঁচে`).join(" · ");
  return `
WORRIES ABOUT A WEBSITE OF OUR OWN (somebody who may take one asks this): answer exactly that one question, warm, in your own everyday words, two or three short sentences, then one easy question. Never read the whole list out, never promise sales.
- "দিনে কত / মাসে কত, ৭ দিন পরে কত": প্রতিদিন কোনো টাকা লাগে না। ৭ দিন ফ্রি, তারপর ৩ মাস একসাথে ${bn(one[3] || one[1] * 3)} টাকা, মাসে পড়ে ${bn((one[3] || one[1] * 3) / 3)} টাকা; কমে শুরু করতে চাইলে ১ মাস ${bn(one[1])} টাকা। One length named → only that one: ${l}.
- "সেল না হলে?": প্রশ্নটা ঠিক। প্রথম ৭ দিন কোনো টাকা লাগে না, ভালো না লাগলে নিতে হবে না। সেল কত হবে সেটা পণ্য, দাম আর প্রচারের ওপর; আমরা দোকানটা বানিয়ে দিই আর সাজানো দেখিয়ে দিই।
- "শুরু করলাম, পারলাম না / চলল না": আগে ৭ দিন ফ্রি চালিয়ে দেখুন, তারপর চাইলে ৩ মাস (${bn(one[3] || one[1] * 3)} টাকা) নিয়ে বুঝে নিন। না চললে কিছু করতে হবে না, নতুন টাকা না দিলে নিজে থেকেই বন্ধ, বাড়তি টাকা নেই। বাইরে বানালে হোস্টিং বছরে প্রায় ৮,০০০ আর ডোমেইন প্রায় ১,৫০০ টাকা আগেই দিতে হয়। ভালো পণ্য, মানুষের বিশ্বাস আর নিয়মিত ভিডিও থাকলে দাঁড়ানোর সুযোগ বাড়ে।
- "বানাতে কয়দিন লাগে": নিজে করলে কয়েক মিনিট। আমাদের টিম করলে ছবি আর দাম দেওয়ার পর সর্বোচ্চ ২ দিন।
- "ওয়েবসাইট কেন, পেজ তো আছে": পেজ মানুষকে ডাকার জায়গা, ওয়েবসাইট নিজের দোকান। বারবার দাম বলতে হয় না, ঘুমালেও অর্ডার আসে, নিজের নামে ভরসা বাড়ে, সব অর্ডার এক জায়গায় থাকে, পেজ নষ্ট হলেও দোকান থাকে।
- "অফলাইনে দোকান আছে, অনলাইনে আনতে চাই": এটাই সবচেয়ে সহজ শুরু, পণ্য আর কাস্টমার আছেই। পুরনো কাস্টমারকে বলুন ঘরে বসে অর্ডার দেওয়া যায়, পরিচিতদের লিংক দিন, দোকানের সামনে, ব্যাগে আর রশিদে ওয়েবসাইটের নাম লিখুন। দোকান বন্ধ থাকলেও অর্ডার আসতে পারে, দূরের মানুষও কিনতে পারে।`;
}
