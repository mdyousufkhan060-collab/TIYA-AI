// 🔒 Jan 1 2027 00:41 (owner: "বারবার ওয়েবসাইটের লিংক কেন দেওয়া হয় বারবার ছবি কেন দেওয়া হয়"). Own file, MY ROSE BD's own inbox only.
// One person got the pictures of the same shop twice (the rule looked only at the last 16 lines), another two different shops in one minute.
// Now the WHOLE chat counts: one sample shop with pictures per person. Again or another one only when they ask to see, or type other goods themselves.
type Line = { me: boolean; body?: string };
const n = (s: unknown) => String(s || "").normalize("NFC");
const SEE = new RegExp(n("দেখতে চাই|দেখাও|দেখান|দেখাবেন|নমুনা|ডেমো|ডিজাইন|স্যাম্পল|আরেকটা দোকান|অন্য দোকান|লিংক|ছবি (দেন|দিন|পাঠান)") + "|\\b(link|design|demo|sample|dekhan|dekhao|dekhbo|dekhte chai|show me)\\b", "i");
const LINK = /https?:\/\/[^\s]+/g, clean = (u: string) => u.replace(/[).,।]+$/, "");

/** the shop whose pictures may go now, or none. key = chosen by MIRA, typed = the shop for goods they typed themselves in this message */
export function oncePictures(keys: string[], text: string, whole: Line[], url: (k: string) => string, all: string[], typed = ""): string[] {
  const said = whole.filter((p) => p.me).map((p) => n(p.body)).join("\n"), shown = all.filter((k) => said.includes(url(k)));
  if (!shown.length) return keys.slice(0, 1);
  const photo = /^\s*(\[|📷)/u.test(text), ask = !photo && SEE.test(n(text));
  return keys.filter((k) => ask ? true : !shown.includes(k) && !photo && k === typed && shown.length < 2).slice(0, 1);
}
/** a line that is only a link they already have goes out again only when they ask for it */
export function onceLinks(reply0: string, text: string, whole: Line[]): string {
  const reply = /myrosebd\.com\/start[\s\S]*myrosebd\.com\/start/.test(reply0) ? reply0.replace(/([^\n]*myrosebd\.com\/start[^\n]*?)\s*[:：]\s*https:\/\/www\.myrosebd\.com\/start/, "$1।") : reply0; // the same address twice in one line
  if (SEE.test(n(text)) || new RegExp(n("ভিডিও|কোথায়|পাচ্ছি না|আসছে না|হারি") + "|video|kothay|pacchi na", "i").test(n(text))) return reply;
  const had = new Set(whole.filter((p) => p.me).flatMap((p) => (n(p.body).match(LINK) || []).map(clean)));
  const lines = String(reply || "").split("\n"), out: string[] = [];
  for (const l of lines) {
    const u = l.match(LINK) || [], only = u.length === 1 && l.replace(LINK, "").replace(/[👉\s]/gu, "") === "";
    if (!only || !had.has(clean(u[0]))) { out.push(l); continue; }
    while (out.length && !out[out.length - 1].trim()) out.pop();
    if (/:\s*$/.test(out[out.length - 1] || "")) { const k = out.pop()!.replace(/[^।.!?]*:\s*$/, "").trim(); if (k) out.push(k); out.push(""); } // "… এই ভিডিওতে দেখানো আছে:" without its link says nothing
  }
  const r = out.join("\n").replace(new RegExp(n("(এই )?ভিডিওটা (একবার )?দেখে (নিন, )?"), "g"), out.length < lines.length ? "" : "$&").replace(/\n{3,}/g, "\n\n").trim();
  return r.length > 15 ? r : reply;
}
