// 🔒 Dec 18 2026 (owner: a customer wrote "Kapor" / "Ekhon 15 den free" and got an ENGLISH reply): our customers are in
// Bangladesh, so a reply is in Bangla unless the message is clearly English. Bengali letters → Bangla; Banglish
// (Bangla in English letters) → Bangla; only a plain English sentence → English. Own file.
// 🔒 Dec 25 2026 08:50 (owner: "যে ইংরেজিতে লেখে তাকে ইংরেজিতে, যে বাংলাদেশি তাকে বাংলায়"): one loose word ("Price", "Ok", "Hi")
// says nothing about the language, so the earlier messages of the chat decide, else Bangla (chatLang).
const BANGLISH = /\b(ami|amar|amra|amake|amader|apni|apnar|apnara|apnader|tumi|tomar|koto|kot|kto|dam|ki|kii|kivabe|kibhabe|kemne|kemon|kmn|keno|kothay|kothai|kobe|chai|cai|chacchi|chachi|lagbe|lagba|dorkar|korte|korbo|korba|kori|koren|korun|krte|krbo|parbo|parbe|pari|paren|nibo|nebo|nite|niben|din|den|dao|diben|dibo|dite|ekhon|akhon|ache|achhe|ase|achi|nai|nei|na|hobe|hbe|hoy|hoyeche|vai|bhai|vaiya|bhaiya|apu|bon|dokan|kapor|kapod|jama|bebsa|bebsha|babsa|bajar|taka|tk|khoroch|khoroc|porbe|pora|kintu|ar|thik|valo|bhalo|jabe|dekhan|dekhao|dekhte|pathan|pathao|janan|jante|bolen|bolun|bikri|kinbo|kinte|shikhte|kaj|ektu|kichu|onek|konta|kono|naki|der|jonno|jonne|sathe|theke|pabo|pabe|paoa|bechi|becha|bikri|dewa|deoa|nijer|kore|kmne|ta|assalamu\w*|assalam\w*|asalam\w*|aslam\w*|salam|walaikum|inshallah|dhonnobad)\b/i;
// words a real English sentence cannot do without (nouns like price / website / shop are used inside Bangla every day)
const GLUE = /\b(i|i'm|im|i've|me|my|mine|we|our|us|you|your|he|she|they|it|its|this|that|these|the|a|an|is|are|am|was|were|be|been|do|does|did|don't|have|has|had|want|wants|need|would|could|should|will|can|can't|may|how|what|which|where|when|why|who|much|many|with|for|from|about|of|to|in|on|at|and|or|but|not|any|please|send|tell|show|give|looking|like|know|get|make|there)\b/gi;

const ascii = (t: string) => /^[\x00-\x7F\s\u2018\u2019\u201C\u201D\u2013\u2014\u2026\p{Extended_Pictographic}\uFE0F]*$/u.test(t);
/** what one message shows: "bn", "en", or "" = it does not say */
export function langOfText(text: string): "bn" | "en" | "" {
  const t = String(text || "").replace(/https?:\/\/\S+|\S+@\S+/g, " ").replace(/[\u2018\u2019]/g, "'").trim();
  if (/[\u0980-\u09FF]/.test(t)) return "bn";
  if (!/[a-z]/i.test(t) || !ascii(t)) return "";
  if (BANGLISH.test(t)) return "bn";
  const words = t.match(/[a-z']+/gi)?.length || 0, glue = new Set((t.match(GLUE) || []).map((x) => x.toLowerCase())).size;
  return (words >= 3 && glue >= 1) || (words === 2 && glue >= 1 && /\b(how|what|where|when|why|who|can|do|is|are)\b/i.test(t)) ? "en" : "";
}
/** the language to answer in: this message, else the newest earlier message that shows one, else Bangla */
export function chatLang(now: string, pastNewestFirst: string[] = []): "bn" | "en" {
  // 🔒 Dec 25 2026 21:10: "bkash payment r courier system pabo to" from someone who wrote Banglish before got an English answer →
  // someone who already wrote Bangla / Banglish gets English only for a full English sentence (6+ words, 3+ English glue words)
  if (langOfText(now) === "en" && pastNewestFirst.some((t) => langOfText(t) === "bn")) {
    const w = now.match(/[a-z']+/gi)?.length || 0, g = new Set((now.match(GLUE) || []).map((x) => x.toLowerCase())).size;
    if (w < 6 || g < 3) return "bn";
  }
  for (const t of [now, ...pastNewestFirst]) { const l = langOfText(t); if (l) return l; }
  return "bn";
}
/** true = answer in Bangla (one message alone) */
export const replyBn = (text: string): boolean => chatLang(text) === "bn";

/** the order for the AI */
export const langLine = (l: "bn" | "en") => l === "en"
  ? "LANGUAGE NOW: this customer writes English. Write the whole reply in simple, natural English. No Bengali letters, no \"স্যার / ম্যাডাম\" (Sir / Madam only if the name clearly shows it)."
  : "LANGUAGE NOW: this customer is Bangladeshi. Write the reply in easy everyday Bangla in Bengali letters, also when they typed Bangla with English letters (Banglish) or only one English word. Usual words like website, order, page stay as people say them (ওয়েবসাইট, অর্ডার, পেজ). Never answer in English and never in Banglish letters.";
/** the reply came in the wrong language */
export function offLang(reply: string, l: "bn" | "en"): boolean {
  const t = String(reply || "").replace(/https?:\/\/\S+/g, ""), b = (t.match(/[\u0980-\u09FF]/g) || []).length, e = (t.match(/[a-z]/gi) || []).length;
  return l === "en" ? b > 3 : e > 20 && b < e;
}
