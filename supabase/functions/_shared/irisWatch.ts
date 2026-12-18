// 🔒 Dec 17 2026 (owner MD YOUSUF KHAN OK: "ওদেরকে আরো ইন্টেলিজেন্ট"): IRIS'S WATCH LIST — real headlines from public news
// (Google News RSS, no login, no key) on the topics that touch MY ROSE BD's users: bKash / Nagad, courier (Pathao, Steadfast,
// RedX), Meta / Facebook rules for Bangladesh, e-commerce rules in Bangladesh, Gemini / AI news. Only titles + source +
// date + link of the last 14 days. Own file; iris-daily puts them in its prompt so the news it reports is real.
// Facebook groups are NOT watched (they need a login and Facebook does not allow it).
const TOPICS: Array<[string, string, string]> = [
  // [query, language, lane]
  ["bKash OR Nagad merchant", "bn", "ARIN"],
  ["Pathao OR Steadfast OR RedX courier", "bn", "ARIN"],
  ["Facebook Meta Bangladesh page ads", "en", "ZAYAN"],
  ["ই-কমার্স বাংলাদেশ নীতিমালা", "bn", "ARIN"],
  ["Gemini API new model", "en", "ROSE"],
  ["AI customer service small business", "en", "MIRA"],
  // 🔒 Dec 18 2026 (owner: "ফ্রি আর শক্তিশালী এআই… প্রতিদিন রিসার্চ"): IRIS'S AI LAB — free / stronger AI that can make the team smarter
  ["free AI model API launch OR free tier", "en", "ROSE"],
  ["Gemini OR Gemma OR Groq OR DeepSeek OR Qwen new model release", "en", "ROSE"],
  ["Bangla OR Bengali language AI model", "en", "MIRA"],
  ["AI agent memory OR tool use OR RAG technique", "en", "NAIRA"],
];

const pick = (xml: string, tag: string) => (xml.match(new RegExp(`<${tag}[^>]*>([\\s\\S]*?)</${tag}>`)) || [, ""])[1]
  .replace(/<!\[CDATA\[|\]\]>/g, "").replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/<[^>]+>/g, "").trim();

export async function irisWatch(): Promise<string[]> {
  const since = Date.now() - 14 * 86400000;
  const out: string[] = [];
  await Promise.all(TOPICS.map(async ([q, hl, lane]) => {
    const url = `https://news.google.com/rss/search?q=${encodeURIComponent(q + " when:14d")}&hl=${hl}&gl=BD&ceid=BD:${hl}`;
    const r = await fetch(url, { headers: { "User-Agent": "IRIS-myrosebd" }, signal: AbortSignal.timeout(8000) }).catch(() => null);
    const xml = r?.ok ? await r.text().catch(() => "") : "";
    const items = xml.split("<item>").slice(1, 5);
    for (const it of items) {
      const t = pick(it, "title"), link = pick(it, "link"), src = pick(it, "source"), d = Date.parse(pick(it, "pubDate"));
      if (!t || (d && d < since)) continue;
      out.push(`[${lane}] ${t.slice(0, 160)}${src ? " — " + src.slice(0, 40) : ""} (${d ? new Date(d).toISOString().slice(0, 10) : "?"}) ${link}`);
    }
  }));
  return out.slice(0, 32);
}
