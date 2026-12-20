// 🔒 Dec 20 2026 13:13 (owner MD YOUSUF KHAN OK on news_live_view_demo.png): ROSE NEWS — the real news for the LIVE VIEW.
//   {topic:"world"}            → the newest world stories from BBC World + Al Jazeera, each with its own page text
//   {q:"<anything>"}           → Google News search: headline, source and time only (no page text)
// Only these fixed news sites are fetched (no other address is ever opened), 5 stories at most, signed-in users only
// (verify_jwt). ROSE reads ONLY what comes back from here, so she never makes news up. Own function.
const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type" };
const json = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { ...cors, "Content-Type": "application/json" } });
const UA = { "User-Agent": "Mozilla/5.0 (ROSE-AI news reader; myrosebd.com)", "Accept-Language": "en" };
const ALLOWED = /^https:\/\/(www\.)?(bbc\.co\.uk|bbc\.com|aljazeera\.com)\//i;
const FEEDS = [
  { src: "BBC News", url: "https://feeds.bbci.co.uk/news/world/rss.xml" },
  { src: "Al Jazeera", url: "https://www.aljazeera.com/xml/rss/all.xml" },
];

type Story = { title: string; source: string; at: string; link: string; summary: string; paras: string[] };

const dec = (s: string) =>
  s.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"').replace(/&#39;|&#039;|&apos;/g, "'").replace(/&#(\d+);/g, (_, n) => String.fromCharCode(+n)).replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCharCode(parseInt(n, 16))).replace(/<[^>]+>/g, "").trim();
const tag = (x: string, t: string) => dec((x.match(new RegExp(`<${t}[^>]*>([\\s\\S]*?)</${t}>`, "i")) || [])[1] || "");

async function get(url: string, ms = 7000): Promise<string> {
  const r = await fetch(url, { headers: UA, signal: AbortSignal.timeout(ms), redirect: "follow" });
  if (!r.ok) throw new Error(String(r.status));
  return (await r.text()).slice(0, 1_500_000);
}

function items(xml: string, source: string) {
  return [...xml.matchAll(/<item[\s>][\s\S]*?<\/item>/gi)].map((m) => {
    const x = m[0];
    return { title: tag(x, "title"), link: tag(x, "link"), at: tag(x, "pubDate"), summary: tag(x, "description").slice(0, 400), source: tag(x, "source") || source };
  }).filter((i) => i.title && i.link);
}

/** the story's own paragraphs (text only), at most 8 */
async function pageText(link: string): Promise<string[]> {
  if (!ALLOWED.test(link)) return [];
  try {
    const html = await get(link);
    const body = html.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<figure[\s\S]*?<\/figure>/gi, "");
    return [...body.matchAll(/<p[^>]*>([\s\S]*?)<\/p>/gi)]
      .map((m) => dec(m[1]).replace(/\s+/g, " "))
      .filter((p) => p.length > 60 && p.length < 900 && !/cookie|newsletter|sign up|follow us|copyright|©|all rights reserved|javascript|skip to content|accessibility help|copylink|whatsapp|add al jazeera|published on|getty images|reuters\/|ap photo/i.test(p))
      .slice(0, 8);
  } catch {
    return [];
  }
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  try {
    const b = await req.json().catch(() => ({}));
    const q = String(b?.q || "").trim().slice(0, 120);
    if (q) {
      // a Bangla topic ("ইরানের") is searched in Google News Bangla, any other in English
      const bnq = /[\u0980-\u09FF]/.test(q);
      const loc = bnq ? "hl=bn&gl=BD&ceid=BD:bn" : "hl=en-US&gl=US&ceid=US:en";
      const u = `https://news.google.com/rss/search?q=${encodeURIComponent(q + " when:2d")}&${loc}`;
      const list = items(await get(u), "Google News").slice(0, 5);
      const stories: Story[] = list.map((i) => ({ title: i.title, source: i.source, at: i.at, link: i.link, summary: "", paras: [] }));
      return json({ ok: true, search: `news.google.com › ${q}`, stories });
    }
    const lists = await Promise.all(FEEDS.map((f) => get(f.url).then((x) => items(x, f.src)).catch(() => [])));
    // newest first, taking from both sites in turn so one site does not fill the list
    const mixed: ReturnType<typeof items> = [];
    for (let i = 0; i < 6; i++) for (const l of lists) if (l[i]) mixed.push(l[i]);
    const pick = mixed.filter((i) => !/\/(live|video|av|sounds|programmes)\//i.test(i.link)).slice(0, 5);
    const stories: Story[] = await Promise.all(pick.map(async (i) => ({ ...i, paras: await pageText(i.link) })));
    return json({ ok: true, search: "world news today", stories });
  } catch (e) {
    return json({ ok: false, error: String((e as Error)?.message || e) }, 200);
  }
});
