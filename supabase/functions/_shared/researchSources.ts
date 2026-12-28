// 🔒 Dec 28 2026 (owner 14:53: "রোজের জন্য কোন কোন অ্যাপ দরকার রিসার্চের জন্য ওইগুলো কানেক্ট কর"). THE FREE SOURCES ROSE CAN LOOK IN. Own file.
// Fixed addresses only (a question can never choose the address), read only, no key, no login. Every one was tried on Dec 28 2026.
// WEB SEARCH (Parallel's free search MCP, then Exa's) is free for personal use, so it is asked only for the owner; customers have Google Search on their own key.
// deno-lint-ignore-file no-explicit-any
export type Hit = { source: string; title: string; text: string; url: string; date?: string };
export const SOURCES = ["web", "wikipedia", "papers", "health", "code", "trends", "money", "books"] as const;
export type Src = typeof SOURCES[number];
const UA = { "User-Agent": "ROSE-MyRoseBD/1.0 (https://myrosebd.com; info@myrosebd.com)" };
const enc = encodeURIComponent;
export const clean = (t: unknown, n: number) => String(t ?? "").replace(/<[^>]+>/g, " ").replace(/&(amp|lt|gt|quot|#39|nbsp);/g, (_, k) => (({ amp: "&", lt: "<", gt: ">", quot: '"', "#39": "'", nbsp: " " }) as any)[k]).replace(/\s+/g, " ").trim().slice(0, n);
const get = async (u: string, ms = 9000) => { let r = await fetch(u, { headers: UA, signal: AbortSignal.timeout(ms) }); if (r.status === 502 || r.status === 503) { await new Promise((d) => setTimeout(d, 700)); r = await fetch(u, { headers: UA, signal: AbortSignal.timeout(ms) }); } if (!r.ok) throw new Error(`HTTP ${r.status}`); return r; };
/** one question to a public MCP server (the same way Claude's connectors work) */
export async function mcp(url: string, name: string, args: Record<string, unknown>, ms = 14000): Promise<string> {
  const r = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json, text/event-stream", ...UA }, body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "tools/call", params: { name, arguments: args } }), signal: AbortSignal.timeout(ms) });
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  const t = await r.text(), line = t.trimStart().startsWith("{") ? t : (t.split("\n").filter((l) => l.startsWith("data:")).pop() || "").slice(5);
  const d = JSON.parse(line);
  if (d.error || d.result?.isError) throw new Error(String(d.error?.message || "refused").slice(0, 120));
  return (d.result?.content || []).map((c: any) => c.text || "").join("\n");
}
const tag = (x: string, t: string) => clean((x.match(new RegExp(`<${t}[^>]*>([\\s\\S]*?)</${t}>`)) || [])[1], 1200);

async function wiki(lang: string, q: string, n: number): Promise<Hit[]> {
  const d = await (await get(`https://${lang}.wikipedia.org/w/api.php?action=query&generator=search&gsrsearch=${enc(q)}&gsrlimit=${n}&prop=extracts&exintro=1&explaintext=1&exlimit=${n}&format=json`)).json();
  return Object.values(d.query?.pages || {}).sort((a: any, b: any) => a.index - b.index).map((p: any) => ({ source: "Wikipedia", title: p.title, text: clean(p.extract, 900), url: `https://${lang}.wikipedia.org/?curid=${p.pageid}` })).filter((h) => h.text.length > 40);
}
export const readWeb = (raw: string): Hit[] => { try { return (JSON.parse(raw).results || []).slice(0, 5).map((x: any) => ({ source: "Web", title: clean(x.title || x.url, 160), text: clean((x.excerpts || []).join(" "), 1300), url: String(x.url || ""), date: x.publish_date || undefined })); } catch { return []; } };

export async function look(s: Src, en: string, bn: string, who: { owner: boolean; session: string }): Promise<Hit[]> {
  const q = en || bn;
  if (s === "web") {
    if (!who.owner) return [];
    try { const h = readWeb(await mcp("https://search.parallel.ai/mcp", "web_search", { objective: bn || en, search_queries: [en, bn].filter(Boolean).map((x) => x.slice(0, 120)), session_id: who.session })); if (h.length) return h; } catch { /* the second one */ }
    return [{ source: "Web", title: q.slice(0, 120), text: clean(await mcp("https://mcp.exa.ai/mcp", "web_search_exa", { query: q, numResults: 4 }), 4500), url: "" }].filter((h) => h.text.length > 60);
  }
  if (s === "wikipedia") return (await Promise.all([bn ? wiki("bn", bn, 2).catch(() => []) : [], en ? wiki("en", en, 2).catch(() => []) : []])).flat();
  if (s === "papers") {
    const [a, c] = await Promise.all([
      get(`https://export.arxiv.org/api/query?search_query=all:${enc(en || bn).replace(/%20/g, "+AND+all:")}&sortBy=relevance&max_results=3`).then((r) => r.text()).then((x) => x.split("<entry>").slice(1).map((e) => ({ source: "arXiv", title: tag(e, "title"), text: tag(e, "summary").slice(0, 700), url: tag(e, "id"), date: tag(e, "published").slice(0, 10) }))).catch(() => [] as Hit[]),
      get(`https://api.crossref.org/works?query=${enc(q)}&rows=3&select=title,DOI,issued,abstract,container-title&mailto=info@myrosebd.com`).then((r) => r.json()).then((d) => (d.message?.items || []).map((x: any) => ({ source: "Crossref", title: clean(x.title?.[0], 200), text: clean(x.abstract, 600) || clean(x["container-title"]?.[0], 120), url: `https://doi.org/${x.DOI}`, date: String(x.issued?.["date-parts"]?.[0]?.[0] || "") }))).catch(() => [] as Hit[]),
    ]);
    return [...a, ...c];
  }
  if (s === "health") {
    const d = await (await get(`https://www.ebi.ac.uk/europepmc/webservices/rest/search?query=${enc(q)}&format=json&resultType=core&pageSize=4`)).json();
    return (d.resultList?.result || []).map((x: any) => ({ source: "Europe PMC", title: clean(x.title, 200), text: clean(x.abstractText, 800), url: x.doi ? `https://doi.org/${x.doi}` : `https://europepmc.org/article/${x.source}/${x.id}`, date: x.firstPublicationDate })).filter((h: Hit) => h.text);
  }
  if (s === "code") {
    const [g, st, c7] = await Promise.all([
      get(`https://api.github.com/search/repositories?q=${enc(q)}&per_page=3`).then((r) => r.json()).then((d) => (d.items || []).map((x: any) => ({ source: "GitHub", title: x.full_name, text: `${clean(x.description, 300)} · ${x.stargazers_count} stars · ${x.license?.spdx_id || "no license"}`, url: x.html_url, date: String(x.pushed_at || "").slice(0, 10) }))).catch(() => [] as Hit[]),
      get(`https://api.stackexchange.com/2.3/search/advanced?q=${enc(q)}&site=stackoverflow&pagesize=3&sort=relevance&filter=withbody`).then((r) => r.json()).then((d) => (d.items || []).map((x: any) => ({ source: "Stack Overflow", title: clean(x.title, 160), text: clean(x.body, 500), url: x.link }))).catch(() => [] as Hit[]),
      (async () => { const lib = (await mcp("https://mcp.context7.com/mcp", "resolve-library-id", { libraryName: q.split(/\s+/).slice(0, 3).join(" "), query: q }, 8000)).match(/library ID: (\/\S+)/)?.[1]; if (!lib) return [] as Hit[]; return [{ source: "Context7", title: lib, text: clean(await mcp("https://mcp.context7.com/mcp", "query-docs", { libraryId: lib, query: q }, 9000), 2200), url: `https://context7.com${lib}` }]; })().catch(() => [] as Hit[]),
    ]);
    return [...c7, ...g, ...st];
  }
  if (s === "trends") {
    const x = await (await get("https://trends.google.com/trending/rss?geo=BD")).text();
    return x.split("<item>").slice(1, 13).map((e) => ({ source: "Google Trends BD", title: tag(e, "title"), text: `${tag(e, "ht:approx_traffic")} searches · ${tag(e, "ht:news_item_title")}`, url: "https://trends.google.com/trending?geo=BD", date: tag(e, "pubDate") }));
  }
  if (s === "money") {
    const WB: Array<[string, string]> = [["FP.CPI.TOTL.ZG", "Inflation, % a year"], ["NY.GDP.MKTP.KD.ZG", "GDP growth, % a year"], ["NY.GDP.PCAP.CD", "GDP per person, USD"], ["IT.NET.USER.ZS", "People using the internet, %"]];
    const [r, ...w] = await Promise.all([
      get("https://open.er-api.com/v6/latest/USD").then((x) => x.json()).then((d) => { const b = d.rates?.BDT; return b ? [{ source: "ExchangeRate-API", title: "Today's money rates in BDT", text: ["USD", "EUR", "GBP", "INR", "SAR", "AED", "MYR", "SGD", "CNY"].map((c) => `1 ${c} = ${(b / d.rates[c]).toFixed(2)} BDT`).join(", "), url: "https://www.exchangerate-api.com", date: d.time_last_update_utc }] : []; }).catch(() => [] as Hit[]),
      ...WB.map(([id, name]) => get(`https://api.worldbank.org/v2/country/BD/indicator/${id}?format=json&per_page=6`).then((x) => x.json()).then((d) => { const v = (d[1] || []).filter((y: any) => y.value !== null).slice(0, 3); return v.length ? [{ source: "World Bank", title: `Bangladesh: ${name}`, text: v.map((y: any) => `${y.date}: ${Number(y.value).toFixed(2)}`).join(", "), url: `https://data.worldbank.org/indicator/${id}?locations=BD` }] : []; }).catch(() => [] as Hit[])),
    ]);
    return [r, ...w].flat() as Hit[];
  }
  if (s === "books") {
    const d = await (await get(`https://openlibrary.org/search.json?q=${enc(q)}&limit=5&fields=title,author_name,first_publish_year,key`)).json();
    return (d.docs || []).map((x: any) => ({ source: "Open Library", title: clean(x.title, 160), text: `${(x.author_name || []).slice(0, 2).join(", ")} · ${x.first_publish_year || ""}`, url: `https://openlibrary.org${x.key}` }));
  }
  return [];
}
