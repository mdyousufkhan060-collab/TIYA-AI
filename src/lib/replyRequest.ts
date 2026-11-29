/**
 * Does he want ROSE to reply to the comments of his post, and which post?
 * Its own file (owner's rule: every fix in its own file). Nov 28: "দুনামবার ভিডিওয়াতে রিপ্লাই করে আসো" did not
 * start the reply job (no word "কমেন্ট", and Whisper wrote "দুনামবার"), so ROSE wandered on Facebook and went silent.
 */

const BN = '০১২৩৪৫৬৭৮৯';
// Nov 29 (LOCKED): Whisper also writes "নম্মার", "নাম্মার", "লম্বর", "নামার" — every "n/l-a-m-b/m-a-r" form is a number word
const NUM_WORD = '(?:[নল]া?ম্?[বম]া?র|নং|no\\.?|number)';

/** "দুই নম্বর ভিডিও", "দুনামবার", "২য় পোস্ট", "দ্বিতীয়", "second video", "post 3" → 2, 2, 2, 2, 2, 3 (null = not said) */
export function postNumber(t: string): number | null {
  const s = t.toLowerCase().replace(/[০-৯]/g, (d) => String(BN.indexOf(d)));
  const d = s.match(new RegExp(`(\\d{1,2})\\s*(?:${NUM_WORD}|য়|তম|th|nd|rd|st)?\\s*(?:পোস্ট|ভিডিও|post|video)|(?:পোস্ট|ভিডিও|post|video)\\s*${NUM_WORD}?\\s*(\\d{1,2})|(\\d{1,2})\\s*${NUM_WORD}`));
  if (d) {
    const n = Number(d[1] || d[2] || d[3]);
    if (n >= 1 && n <= 30) return n;
  }
  const words: [RegExp, number][] = [
    // Nov 29 3:30 PM (LOCKED): "এক নম্মার ভিডিও", "প্রথম ভিডিও" = video 1 (the newest)
    [new RegExp(`(?:^|\\s)(?:এক|এ্যক|একটা)\\s*${NUM_WORD}|প্রথম\\s*(?:ভিডিও|বিডিও|পোস্ট)|first (?:video|post)|1st`), 1],
    [new RegExp(`দ্বিতীয়|second|2nd|(?:দু|তু|দো)(?:ই|টা|ইটা)?\\s*${NUM_WORD}`), 2],
    [new RegExp(`তৃতীয়|third|3rd|তিন\\s*${NUM_WORD}`), 3],
    [new RegExp(`চতুর্থ|fourth|4th|চার\\s*${NUM_WORD}`), 4],
    [new RegExp(`পঞ্চম|fifth|5th|পাঁচ\\s*${NUM_WORD}`), 5],
    [new RegExp(`ষষ্ঠ|sixth|6th|ছয়\\s*${NUM_WORD}`), 6],
    // Nov 29 1:55 PM (LOCKED): Whisper writes ৯ নম্বর as "নাই নম্বার", "নয় নামবার", "নই নম্বর"
    [new RegExp(`সাত\\s*${NUM_WORD}`), 7],
    [new RegExp(`আট\\s*${NUM_WORD}`), 8],
    [new RegExp(`(?:^|\\s)(?:নয়|নয়|নাই|নই|নো|নও)\\s*${NUM_WORD}`), 9],
    [new RegExp(`দশ\\s*${NUM_WORD}`), 10],
  ];
  for (const [re, n] of words) if (re.test(s)) return n;
  // a bent number word right before নম্বর/নাম্বার, by its first sound ("চান নম্বর" = 4, "পাস নাম্বার" = 5)
  const bent = s.match(new RegExp(`(\\S{1,4})\\s*${NUM_WORD}`));
  if (bent) {
    const w = bent[1];
    const byStart: [RegExp, number][] = [[/^দু|^দো/, 2], [/^তি/, 3], [/^চা/, 4], [/^পা/, 5], [/^ছ|^সাই|^সয়|^সয়|^চয়|^চয়/, 6], [/^সাত|^সাদ|^সাথ/, 7], [/^আট/, 8], [/^ন[য়ওাই]|^নয়|^নো/, 9], [/^দশ/, 10]];
    for (const [re, n] of byStart) if (re.test(w)) return n;
  }
  // Nov 28: the number glued into নম্বর ("পাস্তম্বার" = পাঁচ নম্বর, "চান্নাম্বার" = চার নম্বর): by its first sound
  const glued = s.match(GLUED);
  if (glued) {
    const byStart: [RegExp, number][] = [[/^দু|^দো/, 2], [/^তি/, 3], [/^চা/, 4], [/^পা/, 5], [/^ছ|^সাই|^সয়|^সয়|^চয়|^চয়/, 6], [/^সাত|^সাদ|^সাথ/, 7], [/^আট/, 8], [/^দশ/, 10]];
    for (const [re, n] of byStart) if (re.test(glued[1])) return n;
  }
  return null;
}

const GLUED = /(?:^|\s)([^\sন]\S{0,4}?)(?:ম্বা?র|মবা?র|নাম্বা?র)/;

/** he said some "নম্বর" but ROSE could not hear which number → she must ask, never guess the newest video */
export function numberUnclear(t: string): boolean {
  const s = t.toLowerCase();
  // a month ("নভেম্বর", "নাউম্বর") is not a "নম্বর" (Nov 28: "১৯ নভেম্বর" made ROSE ask for a number)
  const noMonths = s.replace(/\S*(নভে|নভম|নাউম|নবেম|নোভেম|ডিসে|সেপ্টে)\S*/g, ' ');
  return postNumber(noMonths) === null && (new RegExp(NUM_WORD).test(noMonths) || /ম্বা?র|মবা?র|ম্মা?র/.test(noMonths));
}

const REPLY = /রিপ্লাই|রিফ্লাই|রিপলাই|রিপ্লে|রিপ্লায়|রিপ্লাইয়|reply/;

/** a reply-the-comments job: "কমেন্টে রিপ্লাই দাও", or "রিপ্লাই" about his post / video / Facebook */
export function asksCommentReplies(t: string): boolean {
  const s = t.toLowerCase();
  const comment = /কমেন্ট|কমেন|কমন|কোমেন্ট|কমেন্ড|comment|মন্তব্য/.test(s);
  const post = /পোস্ট|ভিডিও|post|video|ফেসবুক|facebook|প্রোফাইল/.test(s);
  if (comment && REPLY.test(s)) return true;
  // Nov 28: "ভিডিওতে গিয়ে দেখো কোনো কমেন্ট থাকলে…" (cut before "রিপ্লাই") = the reply job
  if (comment && post && /থাকলে|থাকে|আছে কিনা|আছে কি না|আসে কিনা|দেখো|দেখ/.test(s)) return true;
  if (comment && /উত্তর|জবাব|দাও|দেও|দিয়া|দিয়ে|করো|করে দ/.test(s) && !/পড়ে শোনাও|পড়ো|শোনাও|দেখাও|কয়টা|কতগুলো|read|show/.test(s)) return true;
  // "দুই নম্বর ভিডিওতে রিপ্লাই করে আসো" (no word "comment")
  return post && REPLY.test(s) && !/মেসেজ|message|ইনবক্স|inbox|হোয়াটসঅ্যাপ|whatsapp|মেসেঞ্জার|messenger/.test(s);
}

/**
 * LOCKED (owner, Nov 28): "আমার ফেসবুকে ৫ নম্বর ভিডিওতে যাও" (only go there, no reply asked) → the post number;
 * ROSE walks to that post, stops, and asks him what to do. null = not this request.
 */
export function goToPostNumber(t: string): number | null {
  const s = t.toLowerCase();
  if (!/ভিডিও|পোস্ট|video|post/.test(s)) return null;
  if (!/যাও|জাও|যা[ওয়]|ঢুকো|ধুকো|দুকো|ঢোকো|ঢুকে|ধুকে|দুকে|খোলো|খুলো|খুলে|নিয়ে যাও|চলে যাও|দেখো|go to|open/.test(s)) return null;
  if (asksCommentReplies(s)) return null;
  return postNumber(s);
}

/**
 * LOCKED (owner, Nov 28): "আমি ৩ ঘণ্টা আগে যে ভিডিও ছেড়েছি" → minutes ago (180). null = no age said.
 * Units: মিনিট, ঘণ্টা/ঘন্টা, দিন, সপ্তাহ, মাস (and English). Numbers in Bangla digits, English digits or words.
 */
const NUM_WORDS: [RegExp, number][] = [
  // Whisper often bends them: "চাদ"/"চাইর" = চার, "তিনি" = তিন, "পাচ" = পাঁচ, "দো"/"দু" = দুই
  [/আধা/, 0.5], [/এক|১/, 1], [/দুই|দু|দো|২/, 2], [/তিন|তিনি|তিনো|৩/, 3], [/চার|চাদ|চাইর|চাপ|চার্|৪/, 4], [/পাঁচ|পাচ|পাজ|পাছ|পাঁছ|৫/, 5], [/ছয়|ছয়|সাই|সয়|সয়|৬/, 6], [/সাত|৭/, 7],
  [/আট|৮/, 8], [/নয়|নয়|নাই|নই|নো|৯/, 9], [/দশ|১০/, 10], [/এগারো/, 11], [/বারো/, 12],
];
/**
 * LOCKED (owner, Nov 29 2026 3:10 PM): Bangla number words 11–60 ("তেতাল্লিশ মিনিট"), also when speech bends them
 * ("তল্লিস", "তাতালেশ" = 43). Compared by their consonants (vowel signs dropped, স/ষ = শ); the nearest one wins, and on a
 * tie the one starting with the same sound. More than one letter off = not a number (never a guess).
 */
const BN_11_60: Array<[string, number]> = [
  ['এগারো', 11], ['বারো', 12], ['তেরো', 13], ['চৌদ্দ', 14], ['পনেরো', 15], ['ষোলো', 16], ['সতেরো', 17], ['আঠারো', 18], ['উনিশ', 19], ['বিশ', 20],
  ['একুশ', 21], ['বাইশ', 22], ['তেইশ', 23], ['চব্বিশ', 24], ['পঁচিশ', 25], ['ছাব্বিশ', 26], ['সাতাশ', 27], ['আঠাশ', 28], ['উনত্রিশ', 29], ['ত্রিশ', 30],
  ['একত্রিশ', 31], ['বত্রিশ', 32], ['তেত্রিশ', 33], ['চৌত্রিশ', 34], ['পঁয়ত্রিশ', 35], ['ছত্রিশ', 36], ['সাঁইত্রিশ', 37], ['আটত্রিশ', 38], ['উনচল্লিশ', 39], ['চল্লিশ', 40],
  ['একচল্লিশ', 41], ['বিয়াল্লিশ', 42], ['তেতাল্লিশ', 43], ['চুয়াল্লিশ', 44], ['পঁয়তাল্লিশ', 45], ['ছেচল্লিশ', 46], ['সাতচল্লিশ', 47], ['আটচল্লিশ', 48], ['উনপঞ্চাশ', 49], ['পঞ্চাশ', 50],
  ['একান্ন', 51], ['বাহান্ন', 52], ['তিপ্পান্ন', 53], ['চুয়ান্ন', 54], ['পঞ্চান্ন', 55], ['ছাপ্পান্ন', 56], ['সাতান্ন', 57], ['আটান্ন', 58], ['উনষাট', 59], ['ষাট', 60],
];
const skel = (w: string) =>
  w.normalize('NFC').replace(/[\u09BE-\u09CC\u09CD\u0981\u0982\u09D7]/g, '').replace(/[সষ]/g, 'শ').replace(/[য়য]/g, '').replace(/ঊ/g, 'উ').replace(/ৎ/g, 'ত');
function editDist(a: string, b: string): number {
  const A = [...a], B = [...b];
  const d = Array.from({ length: A.length + 1 }, (_, i) => [i, ...Array(B.length).fill(0)]);
  for (let j = 1; j <= B.length; j++) d[0][j] = j;
  for (let i = 1; i <= A.length; i++) for (let j = 1; j <= B.length; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (A[i - 1] === B[j - 1] ? 0 : 1));
  return d[A.length][B.length];
}
export function bnWordNumber(w: string): number | null {
  const k = skel(w.replace(/(টা|টি|খানা)$/, ''));
  if ([...k].length < 2) return null;
  let best: number | null = null, bd = 9, bScore = -1;
  const mine = new Set([...k]);
  for (const [word, n] of BN_11_60) {
    const sk = skel(word);
    const dd = editDist(k, sk);
    // tie: same first sound first, then the most shared letters ("তাতালেশ" has ল like তেতাল্লিশ, not র like তেত্রিশ)
    const score = ([...sk][0] === [...k][0] ? 10 : 0) + [...new Set([...sk])].filter((c) => mine.has(c)).length;
    if (dd < bd || (dd === bd && score > bScore)) { best = n; bd = dd; bScore = score; }
  }
  return bd === 0 || (bd === 1 && [...k].length >= 4) ? best : null;
}

export function postAgeMinutes(t: string): number | null {
  const s = t.toLowerCase().replace(/[০-৯]/g, (d) => String('০১২৩৪৫৬৭৮৯'.indexOf(d)));
  // Nov 28: "গতকাল / কালকে একটা ভিডিও ছাড়ছিলাম" = 1 day; "পরশু" = 2 days (no number needed)
  if (/ভিডিও|বিডিও|পোস্ট|video|post/.test(s) && !/আগে|আগের|ago/.test(s)) {
    if (/গতকাল|গত কাল|কালকে|কালকের|কাল কে|গতকালের|yesterday/.test(s)) return 1440;
    if (/পরশু/.test(s)) return 2880;
  }
  if (!/আগে|আগের|আগি|আগো|আগা|ago/.test(s)) return null;
  const unit = s.match(/(মিনিট|minute|min\b|ঘণ্টা|ঘন্টা|ঘন্টে|hour|hr\b|দিন|day|সপ্তাহ|সপ্তা|শপ্তা|শাপতা|শাপ্তা|সাপতা|সাপ্তা|সপতা|হপ্তা|সাপ্তাহ|শপ্তাহ|week|মাস|month)/);
  if (!unit) return null;
  const mult = /মিনিট|minute|min/.test(unit[1]) ? 1 : /ঘণ্টা|ঘন্টা|ঘন্টে|hour|hr/.test(unit[1]) ? 60 : /দিন|day/.test(unit[1]) ? 1440 : /সপ্তাহ|সপ্তা|শপ্তা|শাপতা|শাপ্তা|সাপতা|সাপ্তা|সপতা|হপ্তা|সাপ্তাহ|শপ্তাহ|week/.test(unit[1]) ? 10080 : 43200;
  const before = s.slice(0, unit.index);
  const d = before.match(/(\d{1,3})\s*$/) || before.match(/(\d{1,3})\D{0,6}$/);
  let n = d ? Number(d[1]) : NaN;
  if (Number.isNaN(n)) {
    // the number word right before the unit, as a whole word ("তিন দিন"), never a piece of another word
    // (Nov 28: "একটু … তিন দিন" was read as 1 day because "এক" was found first)
    const words = before.trim().split(/[\s,।]+/).slice(-3).reverse();
    outer: for (const w of words) {
      for (const [re, v] of NUM_WORDS) {
        if (new RegExp(`^(${re.source})(টা|টি|খানা)?$`).test(w)) { n = v; break outer; }
      }
    }
    // 11–60 said as a word ("তেতাল্লিশ", bent "তাতালেশ")
    if (Number.isNaN(n) && words[0]) {
      const v = bnWordNumber(words[0]);
      if (v != null) n = v;
    }
    // still nothing: a short bent word right before the unit, by its first sound (Whisper writes পাস/পাশ/পাজ for
    // পাঁচ, চাদ/চাপ for চার, তিম for তিন …)
    if (Number.isNaN(n) && words[0] && words[0].length <= 4) {
      const w = words[0];
      const byStart: [RegExp, number][] = [[/^দু|^দো/, 2], [/^তি/, 3], [/^চা/, 4], [/^পা/, 5], [/^ছ|^সাই|^সয়|^সয়|^চয়|^চয়/, 6], [/^সাত|^সাদ|^সাথ/, 7], [/^আট/, 8], [/^ন[য়ওাই]/, 9], [/^দশ/, 10]];
      for (const [re, v] of byStart) if (re.test(w)) { n = v; break; }
    }
  }
  if (Number.isNaN(n)) {
    if (/খানেক/.test(s)) n = 1; // "ঘণ্টাখানেক আগে"
    else return null; // no number heard: not guessed (Nov 28: a guess sent ROSE to the wrong video)
  }
  return Math.round(n * mult);
}

/** his yes to "এটাতে ঢুকবো?" */
export function saysYes(t: string): boolean {
  return /^(হ্যাঁ|হা|হুম|হ্যা|জি|জ্বি|ঠিক আছে|ok|okay|yes|ঢুকো|ঢোকো|ধুকো|দুকো|করো|দাও|চলো)/.test(t.trim().toLowerCase()) ||
    (/হ্যাঁ|ঢুক|ঢোক|ধুক|দুক|ডুক|ওটাতেই|ওইটাতে|এটাতেই|রিপ্লাই|রিফ্লাই|দাও|করো|শুরু/.test(t) && !/^(না|নাহ|নো)(?=$|[\s,।])|নিচে|নিচের/.test(t.trim()));
}

/** right after ROSE stopped on a video: "দেখো রিপ্লাই বাকি আছে কিনা, রিপ্লাই দাও" (any reply / comment talk) = that video */
export function asksReplyHere(t: string): boolean {
  const s = t.toLowerCase();
  // "না, এখানে আর বাকি নাই" is not a reply job
  if (/বাকি নাই|বাকি নেই|আর নাই|আর নেই|শেষ হয়ে গেছে|^না[,\s]/.test(s)) return false;
  // "নিচে আরো আছে দেখো" / "আরো বাকি আছে" right after a reply job = go on with the same comments
  return REPLY.test(s) || (/কমেন্ট|কমেন|কমন|comment/.test(s) && /দেখো|চেক|check|করো|দাও|খুল/.test(s)) ||
    /আরো ?আছে|আরও ?আছে|আরোআসে|আরো আসে|বাকি আছে|বাকি রয়ে|নিচে আরো|নিচে আরও|নিচে দেখো/.test(s);
}

/** 4320 → "৩ দিন", 180 → "৩ ঘণ্টা" (how ROSE says back the age he meant) */
export function ageWords(min: number, heard = ''): string {
  const bn = (n: number) => String(n).replace(/\d/g, (d) => '০১২৩৪৫৬৭৮৯'[Number(d)]);
  if (min < 60) return `${bn(Math.max(1, min))} মিনিট`;
  if (min < 1440) return `${bn(Math.round(min / 60))} ঘণ্টা`;
  // Nov 28 (owner): he said "৯ দিন" and ROSE said "১ সপ্তাহ" — she says it back in HIS unit
  if (/সপ্তাহ|সপ্তা|শপ্তা|শাপতা|শাপ্তা|সাপতা|সাপ্তা|সপতা|হপ্তা|সাপ্তাহ|শপ্তাহ|week/.test(heard) && min >= 10080) return `${bn(Math.round(min / 10080))} সপ্তাহ`;
  if (/মাস|month/.test(heard) && min >= 43200) return `${bn(Math.round(min / 43200))} মাস`;
  if (min < 10080 || /দিন|day/.test(heard)) return `${bn(Math.round(min / 1440))} দিন`;
  if (min < 43200) return `${bn(Math.round(min / 10080))} সপ্তাহ`;
  return `${bn(Math.round(min / 43200))} মাস`;
}

/** he named a time ("… দিন আগের ভিডিও") but ROSE could not hear the number: ask again, never guess */
export function ageWithoutNumber(t: string): boolean {
  const s = t.toLowerCase();
  return postAgeMinutes(s) === null && /(মিনিট|ঘণ্টা|ঘন্টা|দিন|সপ্তাহ|সপ্তা|শপ্তা|শাপতা|শাপ্তা|সাপতা|সাপ্তা|সপতা|হপ্তা|সাপ্তাহ|শপ্তাহ|মাস|hour|day|week)\s*(আগে|আগের|আগি|আগো|ago)/.test(s) && /ভিডিও|বিডিও|ভিডিয়ো|পোস্ট|video|post|রিল/.test(s);
}

/**
 * LOCKED (owner, Nov 28): several videos in one order — "৪ নম্বর ভিডিওর রিপ্লাই শেষ করে তারপর ৫ নম্বরে যাও" →
 * [4, 5] in the order he said them. One number → [n]. None → [].
 */
export function postNumbersInOrder(t: string): number[] {
  const parts = t.split(/তারপর|তারপরে|এরপর|এরপরে|পরে|পরবর্তীতে|আবার|then|after that|,|।/);
  const out: number[] = [];
  for (const p of parts) {
    const n = postNumber(p);
    if (n && !out.includes(n)) out.push(n);
  }
  return out;
}

/**
 * Nov 28 (owner): "এটা না, নিচেরটায় যাও", "নিচের ভিডিওটা দেখো", "পরের ভিডিওতে যাও" → his next video below the one
 * ROSE is on. ROSE goes there, says its date/age and asks "এটাতে ঢুকবো?".
 */
export function asksNextDown(t: string): boolean {
  const s = t.toLowerCase();
  // Nov 28: Whisper writes it many ways ("আরনিচ জাও", "নিছে টাই জাও"): any নিচ/নিছ with a go-word = the next video,
  // unless he is talking about comments further down
  if (/নি[চছ]/.test(s) && /যাও|জাও|যান|জান|চলো|নামো|নামাও|যাইও|যা[\s।,]|জা[\s।,]|যা$|জা$/.test(s) && !/কমেন্ট|কমন|comment|আরো আছে|আরও আছে/.test(s)) return true;
  return /নি[চছ]ের ?(টা|টায়|টাতে|টি|ডায়|ভিডিও|পোস্ট|বিডিও)|নি[চছ]েরটা|নি[চছ]ে ?(যাও|জাও|যান|জান|যা|জা|নামো|নামাও|চলো)|নিচের দিকে|পরের ?(টা|টায়|ভিডিও|পোস্ট)|এর পরের|next (video|post)|below/.test(s);
}

/** his "না" to "এটাতে ঢুকবো?" (without asking for the next one) */
export function saysNo(t: string): boolean {
  return /^(না|নাহ|নো|no)(?=$|[\s,।!.])/.test(t.trim().toLowerCase());
}

/** Bangla month names as Whisper writes them (নভেম্বর often comes as নাউম্বর / নভম্বর) → month 1–12 */
const MONTHS_BN: [RegExp, number][] = [
  [/জানু|january|jan\b/, 1], [/ফেব্রু|february|feb\b/, 2], [/মার্চ|march/, 3], [/এপ্রিল|april/, 4], [/(^|\s)মে(\s|$)|\bmay\b/, 5],
  [/জুন|june/, 6], [/জুলাই|july/, 7], [/আগস্ট|অগাস্ট|august/, 8], [/সেপ্টে|september/, 9], [/অক্টো|october/, 10],
  [/নভে|নভম|নাউম|নবেম|নোভেম|november|nov\b/, 11], [/ডিসে|december|dec\b/, 12],
];
/** day words 1–31 (longest first), plus bent first sounds ("উন্নিষ্ট" = উনিশ) */
const DAY_WORDS: [RegExp, number][] = [
  [/^(ঊ|উ)নত্রিশ/, 29], [/^একত্রিশ/, 31], [/^(ত্রিশ|তিরিশ)/, 30], [/^আঠাশ/, 28], [/^সাতাশ/, 27], [/^ছাব্বিশ/, 26], [/^প[ঁ]?চিশ/, 25],
  [/^চব্বিশ/, 24], [/^তেইশ/, 23], [/^বাইশ/, 22], [/^একুশ/, 21], [/^(বিশ|কুড়ি)/, 20], [/^(ঊ|উ)ন/, 19], [/^আঠা?রো/, 18],
  [/^সতেরো/, 17], [/^ষোল/, 16], [/^পনেরো/, 15], [/^চৌদ্দ/, 14], [/^তেরো/, 13], [/^বারো/, 12], [/^এগারো/, 11], [/^দশ/, 10],
  [/^নয়|^নয়/, 9], [/^আট/, 8], [/^সাত/, 7], [/^ছয়|^ছয়/, 6], [/^পাঁচ|^পাচ/, 5], [/^চার/, 4], [/^তিন/, 3], [/^দুই/, 2], [/^এক/, 1],
];
/**
 * Nov 28 (owner): "১৯ নভেম্বর যেটা আছে ওটাতে ঢুকো", "উনিশ নভেম্বরের ভিডিও" → { day: 19, month: 11 }. null = no date.
 */
export function postDate(t: string): { day: number; month: number } | null {
  const s = t.toLowerCase().replace(/[০-৯]/g, (d) => String('০১২৩৪৫৬৭৮৯'.indexOf(d)));
  const words = s.split(/[\s,।!?]+/).filter(Boolean);
  for (let i = 0; i < words.length; i++) {
    const m = MONTHS_BN.find(([re]) => re.test(words[i]));
    if (!m) continue;
    const before = words[i - 1] || '';
    const after = words[i + 1] || '';
    let day = Number((before.match(/^(\d{1,2})/) || after.match(/^(\d{1,2})/) || [])[1]);
    if (!day) for (const [re, v] of DAY_WORDS) if (re.test(before)) { day = v; break; }
    if (day >= 1 && day <= 31) return { day, month: m[1] };
  }
  return null;
}

export function dateWords(d: { day: number; month: number }): string {
  const bn = (n: number) => String(n).replace(/\d/g, (x) => '০১২৩৪৫৬৭৮৯'[Number(x)]);
  const names = ['জানুয়ারি', 'ফেব্রুয়ারি', 'মার্চ', 'এপ্রিল', 'মে', 'জুন', 'জুলাই', 'আগস্ট', 'সেপ্টেম্বর', 'অক্টোবর', 'নভেম্বর', 'ডিসেম্বর'];
  return `${bn(d.day)} ${names[d.month - 1]}`;
}
