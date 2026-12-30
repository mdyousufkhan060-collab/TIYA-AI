// 🔒 SHOP TALK (owner MD YOUSUF KHAN, Dec 29 2026 15:53 and 16:34, MIRA-voice-shop-mockup.png): the chat box of a shop where MIRA hears, speaks, shows products
// and fills the order form. Whose AI: the shop owner's OWN free key; a shop whose owner was GIVEN AI (tokens bought, MAIN switch ON) uses ours, counted from
// his tokens by this server's clock. No key → the browser keeps the normal written chat (rose-chat). A key never leaves the server and is never in a log.
// Public on purpose (buyers have no login), so it is limited: only from this shop's own address, 8 talks a day for a person, 60 for a shop, 3 at once, 6 minutes;
// written: 20 in ten minutes, 300 answers a day for a shop. STOP ALL closes it. The voice is not kept, the words go to the shop's INBOX. An order is never
// placed here: the buyer's own page sends it through the shop's normal form, fake-order check and price check.
// Actions: info, start, save, say. Own function.
// deno-lint-ignore-file no-explicit-any
import { createClient } from "npm:@supabase/supabase-js@2";
import { emergencyStop } from "../_shared/emergencyStop.ts";
import { tooMany } from "../_shared/jobGuard.ts";
import { giveBack, readGiven } from "../_shared/givenKey.ts";
import { wrongMoney } from "../_shared/priceGuard.ts";
import { looksLikeInjection, replyProblem, safeLine, STRICT_LINE } from "../_shared/promptGuard.ts";
import { onlyShop } from "../_shared/shopMira.ts";
import { learn, waiting } from "../_shared/ownerTaught.ts"; // 🔒 Dec 30 2026 14:00
import { keep, kept } from "../_shared/keptAnswers.ts"; // 🔒 Dec 30 2026
import { lookAt } from "../_shared/productEyes.ts"; // 🔒 Dec 30 2026 12:49
import { remembered, REVIEW_TOOLS, whoAmI } from "../_shared/shopMemory.ts"; // 🔒 Dec 30 2026 11:57
import { noThanks } from "../_shared/shortTalk.ts"; // 🔒 Dec 30 2026 10:59
import { type OwnKey, rest, shopKeys } from "../_shared/ownerKeys.ts"; // 🔒 Dec 30 2026 17:14: three owners, each his own keys
import { asChat, groqSay, ordering, shortBook } from "../_shared/groqTalk.ts"; // 🔒 Dec 30 2026 17:15: writing on Groq, voice on Gemini
import { secondLook, worthLook } from "../_shared/secondLook.ts"; // 🔒 Dec 30 2026
import { shopFacts, talkBrain, talkSetup, talkWords, TOOL_NAMES, TOOLS } from "../_shared/shopTalkBrain.ts";

const ORIGIN = /^https:\/\/[a-z0-9.-]+$/;
const cors = (o: string) => ({ "Access-Control-Allow-Origin": ORIGIN.test(o) ? o : "https://www.myrosebd.com", "Access-Control-Allow-Headers": "apikey, content-type", "Vary": "Origin" });
const clean = (v: unknown, n: number) => String(v ?? "").replace(/[\u0000-\u001f<>]/g, " ").replace(/\s+/g, " ").trim().slice(0, n);
const hex = async (t: string) => Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(t)))).map((b) => b.toString(16).padStart(2, "0")).join("");
const one = (o: any) => (Array.isArray(o) ? o[0] : o) || {};

/** is this page really the shop's own address? */
function here(o: string, s: any): boolean {
  if (!ORIGIN.test(o)) return false; const h = o.slice(8), d = String(s.custom_domain || "").toLowerCase().replace(/^www\./, "");
  return h === "myrosebd.com" || h.endsWith(".myrosebd.com") || (!!d && (h === d || h === "www." + d));
}
// 🔒 Dec 29 2026 17:19 (owner: "যার যার জিমেইলে কী না দেওয়া পর্যন্ত কাজ করবে না … তুমি কোনো কানেক্ট করবা না"): only a key that THIS shop's owner put in under his own Gmail.
// Never another person's key as a stand-in, not even the main owner's for his own second shop, and never a manager's or moderator's.
// 17:23: a shop with two owners (the original one and FULL ACCESS): each puts in his own; the original owner's is asked first, the other's when that one gives nothing.
async function ownKeys(db: any, s: any): Promise<string[]> { return (await shopKeys(db, s.id)).gem.map((k) => k.key); }
/** was this shop's OWNER given AI (never "because it is one of ours")? */
async function givenTo(db: any, s: any): Promise<boolean> {
  const { data: a } = await db.rpc("server_ai_ok_store", { p_store: s.id }); if (a !== true) return false;
  return (await db.rpc("server_ai_ok_user", { p_user: s.owner_id })).data === true;
}
async function settle(db: any, id: string, owner: string, charged: number, mins: number): Promise<boolean> { // the minutes really talked are taken from his tokens
  let c = charged, ok = true;
  while (c < mins) { const { data: p } = await db.rpc("premium_consume", { p_user: owner, p_kind: "voice" }); if (!p?.ok) { ok = false; break; } c++; }
  if (c !== charged) await db.from("shop_talks").update({ charged: c }).eq("id", id); return ok;
}

Deno.serve(async (req) => {
  const o = req.headers.get("origin") || "", json = (b: unknown, st = 200) => new Response(JSON.stringify(b), { status: st, headers: { ...cors(o), "Content-Type": "application/json", "Cache-Control": "no-store" } });
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors(o) });
  if (req.method !== "POST") return json({ ok: false }, 405);
  if (tooMany(req, 60)) return json({ ok: false, reason: "you" }, 429);
  const raw = await req.text(); if (raw.length > 90000) return json({ ok: false, reason: "big" }, 413);
  let b: any; try { b = JSON.parse(raw); } catch { return json({ ok: false, reason: "bad" }, 400); }
  const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });

  if (b.action === "save") { // the pass of the talk (id + secret) says whose it is
    if (!/^[0-9a-f-]{36}$/.test(String(b.id)) || !/^[0-9a-f]{48}$/.test(String(b.secret))) return json({ ok: false }, 400);
    const lines = (Array.isArray(b.lines) ? b.lines : []).slice(0, 40).map((x: any) => ({ m: x?.m === true, t: clean(x?.t, 900) }));
    const { data: r } = await db.rpc("_shop_talk_save", { p_id: b.id, p_secret: b.secret, p_from: Math.round(Number(b.from)) || 0, p_lines: lines, p_seconds: Math.round(Number(b.seconds)) || 0, p_end: b.end === true });
    if (!r?.ok) return json({ ok: false }, 403);
    const { data: s } = r.tell || r.given ? await db.from("stores").select("name,owner_id").eq("id", r.store).maybeSingle() : { data: null };
    if (r.tell && s?.owner_id) await db.from("notifications").insert({ user_id: s.owner_id, title: `New chat · ${s.name}`, body: `🎤 ${lines.find((x: any) => !x.m && x.t)?.t || "একজন কাস্টমার MIRA-র সাথে কথা বলছেন"}`.slice(0, 140) });
    const more = r.given && s ? await settle(db, b.id, s.owner_id, r.charged, r.mins) : true;
    // 🔒 Dec 30 2026 12:47 (owner OK): the third talk of a day without an order is over → voice off (_shop_voice); a line that only dropped (redo) is not judged here
    let voice = null; if (b.end === true && b.redo !== true && r.store) { const { data: t } = await db.from("shop_talks").select("visitor").eq("id", b.id).maybeSingle(); if (t) voice = (await db.rpc("_shop_voice", { p_store: r.store, p_visitor: t.visitor })).data; }
    return json({ ok: true, saved: r.saved, stop: !more, voice });
  }

  const slug = clean(b.slug, 60).toLowerCase(), visitor = clean(b.visitor, 64);
  if (!slug || !/^[a-zA-Z0-9_-]{8,64}$/.test(visitor)) return json({ ok: false, reason: "bad" }, 400);
  const { data: s } = await db.from("stores").select("*").eq("slug", slug).eq("published", true).eq("suspended", false).maybeSingle();
  if (!s || !here(o, s)) return json({ ok: false, reason: "site" }, 403);
  const [{ data: pub }, stop, givenNow] = await Promise.all([db.rpc("_public_store_ids"), emergencyStop(db), givenTo(db, s)]); // paused, unpaid or hidden shops: no talk
  if (!(pub || []).some((x: any) => (x?._public_store_ids ?? x) === s.id)) return json({ ok: false, reason: "closed" });
  const off = s.chat_ai === false || stop;

  // 🔒 Dec 30 2026 11:57 (owner): who comes back is greeted with what he left or bought; he can have it forgotten. Only his own things: his browser's id or his own Google pass
  if (b.action === "forget") { await db.rpc("_shop_forget", { p_store: s.id, p_visitor: visitor, p_user: await whoAmI(db, b.pass) }); return json({ ok: true }); }
  if (b.action === "info") {
    const [m, own, me] = await Promise.all([remembered(db, s.id, visitor, b.pass, true), shopKeys(db, s.id), whoAmI(db, b.pass)]), ks = own.gem.map((k) => k.key), { data: voice } = await db.rpc("_shop_voice", { p_store: s.id, p_visitor: visitor, p_user: me, p_start: true });
    if (!off && !givenNow && ks[0]) (globalThis as any).EdgeRuntime?.waitUntil(learn(db, s, ks[0]).catch((e: any) => console.error("taught", String(e?.message || e).slice(0, 120)))); // what the owner answered since; the buyer does not wait
    return json({ ok: true, ai: !off && (givenNow || ks.length > 0 || own.groq.length > 0), mic: !off && (givenNow || ks.length > 0), hello: m.hello, helloEn: m.helloEn, items: m.items, reviews: m.reviews, signed: m.signed, voice });
  }
  if (off) return json({ ok: false, reason: "closed" });
  // 🔒 Dec 30 2026 12:49 (owner): MIRA looks at a product's photo (kept, so the AI looks once), and sends a question she cannot answer to the shop's owner
  if (b.action === "look") {
    if (!/^[0-9a-f-]{36}$/.test(String(b.id))) return json({ ok: false, reason: "bad" }, 400);
    const { data: had } = await db.from("product_sight").select("seen").eq("product_id", b.id).eq("store_id", s.id).maybeSingle(), k = (await ownKeys(db, s))[0] || "";
    const seen = k ? await lookAt(db, s.id, b.id, k).catch(() => null) : had?.seen || null; return json({ ok: !!seen, seen }); // only the owner's own key ever looks
  }
  if (b.action === "askshop") {
    const q = clean(b.question, 400); if (q.length < 6 || !s.owner_id) return json({ ok: false, reason: "bad" });
    const day = new Date(Date.now() - 864e5).toISOString(), mark = `askshop:${visitor}`, c = (f: any) => f.then((r: any) => r.count || 0), base = () => db.from("notifications").select("id", { count: "exact", head: true }).eq("user_id", s.owner_id).gt("created_at", day);
    const [mine, all] = await Promise.all([c(base().eq("link", mark)), c(base().like("link", "askshop:%"))]); if (mine >= 3 || all >= 40) return json({ ok: false, reason: "many" });
    const { error } = await db.from("notifications").insert({ user_id: s.owner_id, title: `💬 Customer question · ${s.name}`, body: `${q} (INBOX › Website chat › Visitor ${visitor.replace(/[^a-zA-Z0-9]/g, "").slice(-4).toUpperCase()})`.slice(0, 300), link: mark });
    if (!error) await waiting(db, s.id, visitor, q, b.product); // 🔒 Dec 30 2026 14:00 (owner): his answer is kept for the next buyer (ownerTaught.ts)
    return json({ ok: !error });
  }

  if (b.action === "start") {
    const { data: voice } = await db.rpc("_shop_voice", { p_store: s.id, p_visitor: visitor, p_user: await whoAmI(db, b.pass), p_start: true }); if (voice?.off) return json({ ok: false, reason: "limit", voice }); // before anything is spent
    let given = givenNow, key = "", paid: any = null;
    if (given) { const { data: c } = await db.rpc("premium_consume", { p_user: s.owner_id, p_kind: "voice" }); paid = c; key = c?.ok ? (await readGiven(db)).gemini[0] || "" : ""; if (!key) { await giveBack(db, s.owner_id, c, "voice"); given = false; paid = null; } }
    const mine: OwnKey[] = given ? [] : (await shopKeys(db, s.id)).gem, all = mine.map((k) => k.key), skip = Math.max(0, Math.min(5, Math.round(Number(b.skip)) || 0)); // skip = owners' keys that already gave no line in this try
    if (!given) key = all[skip] || "";
    if (!key) return json({ ok: false, reason: all.length ? "full" : "nokey" });
    // talks on our key that never said goodbye are counted now
    if (given) { const { data: old } = await db.from("shop_talks").select("id,charged,started_at").eq("store_id", s.id).eq("given", true).is("ended_at", null).lt("started_at", new Date(Date.now() - 7 * 60000).toISOString()).limit(20); for (const x of old || []) { await settle(db, x.id, s.owner_id, x.charged, 7); await db.from("shop_talks").update({ ended_at: new Date().toISOString() }).eq("id", x.id); } }
    const ip = (req.headers.get("x-forwarded-for") || "x").split(",")[0].trim();
    const { data: open } = await db.rpc("_shop_talk_open", { p_store: s.id, p_who: (await hex(`${new Date().toISOString().slice(0, 10)}|${ip}|${Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")}`)).slice(0, 32), p_visitor: visitor, p_given: given });
    if (!open?.ok) { if (paid) await giveBack(db, s.owner_id, paid, "voice"); return json({ ok: false, reason: open?.reason || "busy" }); }
    const now = Date.now(), life = given ? Math.min(7, Math.max(1, Math.ceil(Number(paid?.tokens_left || 0) / 112)) + 1) : 7;
    const [fact, words, m] = await Promise.all([shopFacts(db, s), talkWords(db, s), remembered(db, s.id, visitor, b.pass)]), setup: any = talkSetup(s.name, fact, words, m.text, m.reviews.length > 0);
    const pass = (k: string) => fetch("https://generativelanguage.googleapis.com/v1beta/auth_tokens", { method: "POST", headers: { "x-goog-api-key": k, "Content-Type": "application/json" },
      body: JSON.stringify({ uses: 1, expireTime: new Date(now + life * 60000).toISOString(), newSessionExpireTime: new Date(now + 60000).toISOString(), bidiGenerateContentSetup: setup }), signal: AbortSignal.timeout(12000) }).catch(() => null);
    let r = await pass(key), used = skip;
    if (r?.status === 400) { setup.inputAudioTranscription = {}; r = await pass(key); } // 🔒 Dec 30 2026: the word list refused → the talk starts as before
    while (!r?.ok && !given && all[used + 1]) { if (r?.status === 429) await rest(db, mine[used], "gem", 30); r = await pass(all[++used]); } // the other owner's key
    const d = r ? await r.json().catch(() => null) : null;
    if (!r?.ok || !d?.name) {
      console.error("shop-talk token", r?.status || "timeout", String(d?.error?.message || "").replace(/(AIza|AQ\.)[\w.-]+/g, "[KEY]").slice(0, 200));
      await db.from("shop_talks").delete().eq("id", open.id); if (paid) await giveBack(db, s.owner_id, paid, "voice");
      return json({ ok: false, reason: r?.status === 429 ? "full" : "busy" });
    }
    return json({ ok: true, used, more: !given && !!all[used + 1], id: open.id, secret: open.secret, token: d.name, seconds: Math.min(360, (life - 1) * 60 || 50) });
  }

  if (b.action !== "say") return json({ ok: false, reason: "bad" }, 400);
  // ---- in writing: one question to the AI; it either answers or asks the page to do something (find, open, fill, order) and is asked again with the result
  const steps = Array.isArray(b.steps) ? b.steps.slice(0, 10) : [], text = clean(b.text, 1000);
  if (!text && !steps.length) return json({ ok: false, reason: "bad" }, 400);
  const turn: any[] = [];
  for (let i = 0; i < steps.length; i++) {
    const p = (Array.isArray(steps[i]?.parts) ? steps[i].parts : []).slice(0, 4), me = i % 2 === 0;
    const l = p.map((x: any) => { const f = me ? x?.functionCall : x?.functionResponse; return f && TOOL_NAMES.has(f.name) ? (me ? { functionCall: { name: f.name, args: f.args || {} }, ...(typeof x.thoughtSignature === "string" ? { thoughtSignature: x.thoughtSignature.slice(0, 20000) } : {}) } : { functionResponse: { name: f.name, response: f.response || {} } }) : null; }).filter(Boolean);
    if (!l.length) return json({ ok: false, reason: "bad" }, 400); if (me && !l.some((x: any) => x.thoughtSignature)) l[0].thoughtSignature = "skip_thought_signature_validator"; /* Dec 30 2026: a step made on Groq has none, Gemini wants one */ turn.push({ role: me ? "model" : "user", parts: l });
  }
  if (turn.length % 2) return json({ ok: false, reason: "bad" }, 400);
  const ago = (m: number) => new Date(Date.now() - m * 60000).toISOString(), n = (q: any) => q.then((r: any) => r.count || 0);
  const rows = () => db.from("rose_chat").select("id", { count: "exact", head: true }).eq("store_id", s.id);
  // everything that is only read is asked at the same time: a buyer waits for this answer
  const read = Promise.all([db.from("rose_chat").select("sender,body,created_at").eq("store_id", s.id).eq("visitor", visitor).gt("created_at", ago(720)).order("created_at", { ascending: false }).limit(14), shopFacts(db, s), remembered(db, s.id, visitor, b.pass)]);
  if (text) {
    const [mine, all] = await Promise.all([n(rows().eq("visitor", visitor).eq("sender", "customer").gt("created_at", ago(10))), n(rows().eq("sender", "rose").gt("created_at", ago(1440)))]);
    if (mine >= 30) return json({ ok: false, reason: "you" }, 429); if (all >= 600) return json({ ok: false, reason: "full" });
  }
  const own = await shopKeys(db, s.id), all = own.gem.map((k) => k.key), quick = givenNow ? [] : own.groq;
  if (!givenNow && !all.length && !quick.length) return json({ ok: false, reason: "nokey" }); // the page then uses the normal written chat
  // 🔒 the shop's own AUTO REPLIES come first (as in rose-chat), and a shop with DISCOUNT RULES answers an asked discount there
  if (text) {
    const { data: au } = await db.rpc("store_auto_answer", { p_store: s.id, p_text: text });
    if (au) { await db.from("rose_chat").insert({ store_id: s.id, visitor, sender: "customer", body: text }); const { data: row } = await db.from("rose_chat").insert({ store_id: s.id, visitor, sender: "owner", auto: true, body: String(au).slice(0, 1000) }).select("id,body,created_at").single(); return json({ ok: true, reply: row }); }
    if (/ছাড়|ডিসকাউন্ট|কম (হবে|রাখ|দে|কর)|কমান|লাস্ট কত|discount|last price|less price/i.test(text) && (await db.rpc("store_autopilot_plan_ok", { p_store: s.id })).data === true) return json({ ok: false, reason: "rules" });
    // 🔒 Dec 30 2026 08:40 (owner): the same general question again → the checked answer that was kept, no AI (keptAnswers.ts)
    const [{ data: h0 }, f0] = await read, old = await kept(db, s.id, text, f0).catch(() => null);
    if (old) {
      await db.from("rose_chat").insert({ store_id: s.id, visitor, sender: "customer", body: text });
      if (!(h0 || []).length && s.owner_id) await db.from("notifications").insert({ user_id: s.owner_id, title: `New chat · ${s.name}`, body: text.slice(0, 140) });
      const { data: row } = await db.from("rose_chat").insert({ store_id: s.id, visitor, sender: "rose", body: old }).select("id,body,created_at").single();
      return json({ ok: true, reply: row, kept: true });
    }
  }
  let given = givenNow, key = "", paid: any = null;
  if (given) { const { data: c } = await db.rpc("premium_consume", { p_user: s.owner_id, p_kind: "text" }); paid = c; key = c?.ok ? (await readGiven(db)).gemini[0] || "" : ""; if (!key) { await giveBack(db, s.owner_id, c); given = false; paid = null; } }
  const keys = given ? [key] : all; key = keys[0] || "";
  if (!key && !quick.length) return json({ ok: false, reason: "nokey" }); // the page then uses the normal written chat
  const [{ data: hist }, facts, mem] = await read;
  const said = (hist || []).reverse().map((m: any) => ({ role: m.sender === "customer" ? "user" : "model", parts: [{ text: String(m.body) }] }));
  const ask = text || clean(b.asked, 1000);
  // what stands on the buyer's screen: only the ids come from the page, the facts are read here
  const ids = (Array.isArray(b.seen) ? b.seen : []).slice(0, 8).filter((x: any) => /^p\d{1,2}$/.test(x?.code) && /^[0-9a-f-]{36}$/.test(x?.id));
  const { data: sp } = ids.length ? await db.from("store_products").select("id,name,price,options").eq("store_id", s.id).eq("active", true).in("id", ids.map((x: any) => x.id)) : { data: [] };
  const seen = ids.map((x: any) => { const p = (sp || []).find((y: any) => y.id === x.id); return p ? `${x.code} = ${p.name}, ${p.price} Tk${p.options?.length ? `, sizes ${p.options.join("/")}` : ""}` : ""; }).filter(Boolean).join("; ");
  const sys = `${talkBrain(s.name, facts, false, mem.text, ask)}\nON THE BUYER'S SCREEN NOW: ${seen || "nothing chosen yet"}. ORDER FORM: ${b.form === true ? "open" : "closed"}.${b.greeted === true && mem.hello ? `\nTHE PAGE HAS JUST GREETED THEM with «${mem.hello}»: do not greet again, a bare yes or no answers that.` : ""}${looksLikeInjection(ask) ? "\n" + STRICT_LINE : ""}`;
  type Said = { calls: any[]; t: string };
  const once = async (key: string, model: string, extra: string, stop: AbortSignal): Promise<Said | null> => {
    const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, { method: "POST", headers: { "Content-Type": "application/json", "x-goog-api-key": key },
      body: JSON.stringify({ systemInstruction: { parts: [{ text: sys + extra }] }, contents: [...said, { role: "user", parts: [{ text: ask || "…" }] }, ...turn], tools: [{ functionDeclarations: [...TOOLS.filter((t) => t.name !== "end_talk"), ...(mem.reviews.length ? REVIEW_TOOLS : [])] }], generationConfig: { temperature: 0.4, maxOutputTokens: 2500, ...(/flash-lite/.test(model) ? { thinkingConfig: { thinkingLevel: "medium" } } : {}) } }), signal: stop }).catch(() => null);
    const d = r ? await r.json().catch(() => null) : null, parts = d?.candidates?.[0]?.content?.parts || [];
    const calls = parts.filter((p: any) => p.functionCall && TOOL_NAMES.has(p.functionCall.name)).slice(0, 4), t = parts.filter((p: any) => p.text && !p.thought).map((p: any) => p.text).join("").trim();
    if (calls.length || t) return { calls: calls.map((p: any) => ({ functionCall: { name: p.functionCall.name, args: p.functionCall.args || {} }, ...(p.thoughtSignature ? { thoughtSignature: p.thoughtSignature } : {}) })), t };
    if (!stop.aborted) console.error("shop-talk say", model, r?.status || "no answer", String(d?.error?.message || "").replace(/(AIza|AQ\.)[\w.-]+/g, "[KEY]").slice(0, 160));
    return null;
  };
  // Dec 29 2026 17:30: a free key sometimes leaves one question hanging for 20 s. No answer after 4 s → it is asked a second time, after 9 s the bigger mind too; the first answer counts, the others are dropped
  const go = (extra = "") => new Promise<Said | null>((done) => {
    const stop = new AbortController(), plan: [string, number][] = [["gemini-3.5-flash-lite", 0], ["gemini-3.5-flash-lite", 6000], ["gemini-3.8-flash", 10000]]; let next = 0, open = 0, timer = 0, over = false;
    const end = (v: Said | null) => { if (over) return; over = true; clearTimeout(timer); clearTimeout(late); stop.abort(); done(v); };
    const fire = () => { clearTimeout(timer); if (over || next >= plan.length) return; const [m] = plan[next], k = keys[next % keys.length]; next++; open++; if (next < plan.length) timer = setTimeout(fire, plan[next][1] - plan[next - 1][1]); once(k, m, extra, stop.signal).then((v) => { open--; if (v) return end(v); if (next < plan.length) fire(); else if (!open) end(null); }); };
    const late = setTimeout(() => end(null), 20000); fire();
  });
  // 🔒 Dec 30 2026 17:15 (owner): the owners' Groq key writes first; nothing in time → Gemini, all owners' keys in turn
  const memo = mem.text, groq = async (extra = "") => (quick.length && !given ? await groqSay(db, quick, shortBook({ shop: s.name, facts, memo, screen: `${seen || "nothing chosen yet"}. Order form ${b.form === true ? "open" : "closed"}`, ask, greeted: said.length > 0 || b.greeted === true, extra }), asChat(said, ask, turn)) : null);
  const again = async (extra: string) => (key ? await go(extra) : await groq(extra));
  const buys = !!key && ordering(ask, b.form === true, turn); // 🔒 an order goes to Gemini first
  let a = buys ? await go() : await groq(), general = false, by = buys ? "gemini" : "groq"; if (!a) { a = buys ? await groq() : key ? await go() : null; by = buys ? "groq" : "gemini"; }
  if (!a) { if (paid) await giveBack(db, s.owner_id, paid); return json({ ok: false, reason: "quota" }); }
  if (text) await db.from("rose_chat").insert({ store_id: s.id, visitor, sender: "customer", body: text }); // written down once the AI took it; else the normal chat writes it
  if (text && !said.length && s.owner_id) await db.from("notifications").insert({ user_id: s.owner_id, title: `New chat · ${s.name}`, body: text.slice(0, 140) });
  console.log("written by", by);
  if (a.calls.length && turn.length < 8) return json({ ok: true, calls: a.calls });
  const know = facts + "\n" + mem.text + seen + "\n" + JSON.stringify(turn), bad = wrongMoney(a.t, know);
  if (bad.length) { const redo = await again(`\nPRICE CHECK: your last draft said ${bad.join(", ")} Tk, which is not in the shop information. Use only prices written above.`); a = redo?.t && !redo.calls.length && !wrongMoney(redo.t, know).length ? redo : { calls: [], t: "দামটা দোকান থেকে নিশ্চিত হয়ে জানাচ্ছি, একটু অপেক্ষা করুন।" }; }
  // 🔒 Dec 30 2026 (owner: "ভুল করলে আটকে দেয়"): the second look (secondLook.ts). Wrong → once more with the reason; no better answer → an honest line
  else if (a.t && keys.length && worthLook(ask, a.t)) {
    const see = { facts: know, before: (hist || []).map((m: any) => `${m.sender === "customer" ? "BUYER" : "SHOP"}: ${m.body}`).join("\n"), ask }, look = await secondLook(keys[keys.length - 1], { ...see, reply: a.t });
    if (look?.ok && look.general) general = true;
    if (look && !look.ok) {
      const redo = await again(`\nSECOND LOOK: your last draft was «${a.t.slice(0, 500)}». A checker found: ${look.why || "it does not answer the question"} Answer the buyer's question again, right this time, in their language, only with what stands above. Do not mention the check.`);
      a = redo?.t && !redo.calls.length && !wrongMoney(redo.t, know).length ? redo : { calls: [], t: /[ঀ-৿]/.test(ask) ? "এটা নিশ্চিত না হয়ে বলছি না। দোকানের WhatsApp-এ জিজ্ঞেস করলে সঠিকটা জানতে পারবেন।" : "I do not want to tell you this without being sure. Please ask the shop on WhatsApp for the exact answer." };
      console.log("second look: rewritten");
    }
  }
  let reply = noThanks(onlyShop(a.t || "একটু আবার বলবেন?", ask, facts).slice(0, 1200), ask, /"name":"place_order","response":\{"ok":true/.test(JSON.stringify(turn)));
  if (replyProblem(reply)) reply = safeLine(/[ঀ-৿]/.test(ask + reply));
  if (general && !mem.known /* what is said to one buyer is never kept for another */ && text && !turn.length && !looksLikeInjection(ask) && reply === (a.t || "").slice(0, 1200)) await keep(db, s.id, text, facts, reply).catch(() => {}); // 🔒 Dec 30 2026
  const { data: row } = await db.from("rose_chat").insert({ store_id: s.id, visitor, sender: "rose", body: reply }).select("id,body,created_at").single();
  return json({ ok: true, reply: row });
});
