// MIRA TEST (Dec 19 2026, for checking MIRA's answers before the owner's customers see them). Own function.
// Only the cron key (cron_keys 'jobs') may call it. It sends nothing to anyone: it only returns MIRA's would-be replies.
// Same order and settings as fb-webhook's ask(): Groq gpt-oss-120b (1500) first, then Gemini 3.5 flash (2048 like fb-webhook, thoughts dropped).
// Dec 19 2026: a 4 s pause between cases so the nightly self-check does not hit Groq's per-minute limit.
// Called from SQL: select _mira_test('[{"k":"name","user":"CUSTOMER Customer WROTE NOW: ..."}]'::jsonb); then read net._http_response.
// 🔒 Dec 25 2026: the self-check now runs the REAL code of our inbox (_shared/ourMira.ts, same as fb-webhook), so it tests what customers get.
import { createClient } from "npm:@supabase/supabase-js@2";
import { AsyncLocalStorage } from "node:async_hooks"; // 🔒 Dec 27 2026: asked with {"rooms":true}: do two jobs at once keep their own things?
import { hearLab } from "../_shared/hearLab.ts";
import { secondLook } from "../_shared/secondLook.ts"; // Dec 30 2026
import { shopFacts } from "../_shared/shopTalkBrain.ts";
import { ourMira } from "../_shared/ourMira.ts";
import { banglishNow, toBanglish } from "../_shared/sameLetters.ts"; // Jan 1 2027
import { lessonsFor } from "../_shared/agentLessons.ts";
import { insightsFor } from "../_shared/chatInsights.ts";
import { onlyShop, shopCraft, shopTalk } from "../_shared/shopMira.ts"; // 🔒 Dec 26 2026: cases with "info" are a customer's shop, not ours
import { numberBefore, VOICE_AFTER_NUMBER } from "../_shared/voiceKept.ts"; // Dec 29 2026: {"voice":true} = the voice after a number
import { CHECK, WAYS } from "../_shared/thinkWays.ts";
import { pickWays } from "../_shared/brainPick.ts"; // 🔒 Dec 28 2026
import { audioOf } from "../_shared/hearLater.ts"; // Dec 30 2026
import { hearVoice } from "../_shared/miraVoice.ts";
import { aacFromMp4, lookIn } from "../_shared/mp4Sound.ts";
import { OUR_WORDS } from "../_shared/hearWords.ts";
import { nairaReads } from "../_shared/nairaReads.ts";
import { seePhoto } from "../_shared/miraEyes.ts";
import { designKinds } from "../_shared/shopPicker.ts";
import { salesTalk } from "../_shared/salesTalk.ts";
import { tapsFor } from "../_shared/tapTalk.ts"; // 🔒 Dec 26 2026
import { loadPlans, planTalk } from "../_shared/planTalk.ts"; // 🔒 Dec 25 2026 21:22
const OUR = "9a1e970b-cc4b-43d7-8d79-c1d557a3cc88"; // MY ROSE BD
const json = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { "Content-Type": "application/json" } });
Deno.serve(async (req) => {
  const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
  const { data: ck } = await db.from("cron_keys").select("value").eq("name", "jobs").maybeSingle();
  if (!ck?.value || req.headers.get("x-cron-key") !== ck.value) return json({ error: "no" }, 403);
  const body = await req.json().catch(() => ({ cases: [] }));
  if (body.rooms) {
    const A = new AsyncLocalStorage<{ n: number }>(), wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
    const one = (n: number) => A.run({ n: 0 }, async () => { await wait(5 * (9 - n)); A.getStore()!.n = n; await db.from("cron_keys").select("name").limit(1); await wait(10); return A.getStore()?.n === n; });
    return json({ rooms: await Promise.all([1, 2, 3, 4, 5, 6, 7, 8].map(one)) });
  }
  // 🔒 Dec 27 2026 14:00: {"look":["1492552296703-…"]} = the rule "every new demo photo is looked at first" when no browser is open: his own free key
  // looks at the Unsplash pictures (only that site, at most 40) and tells what is in them and if a person or a hand is there. Saves nothing.
  if (Array.isArray(body.look)) {
    const { data: o } = await db.from("businesses").select("owner_id").eq("id", "9a1e970b-cc4b-43d7-8d79-c1d557a3cc88").maybeSingle();
    const { data: r } = await db.rpc("_user_agent_keys", { p_user: o?.owner_id });
    const key = String((Array.isArray(r) ? r[0] : r)?.gem || "").trim();
    if (!key) return json({ error: "no own key" });
    const ids = body.look.map(String).filter((x: string) => /^[0-9]{10,16}-[0-9a-f]{12}$/.test(x)).slice(0, 40), parts: any[] = [];
    await Promise.all(ids.map(async (id: string, i: number) => {
      const p = await fetch(`https://images.unsplash.com/photo-${id}?auto=format&fm=jpg&fit=crop&q=60&w=420&h=420`, { signal: AbortSignal.timeout(20000) }).catch(() => null);
      if (!p?.ok) { parts[i] = null; return; }
      const b = new Uint8Array(await p.arrayBuffer()); let t = ""; for (let k = 0; k < b.length; k += 0x8000) t += String.fromCharCode(...b.subarray(k, k + 0x8000));
      parts[i] = [{ text: `PICTURE ${i} (${id})` }, { inlineData: { mimeType: "image/jpeg", data: btoa(t) } }];
    }));
    const ask = 'You check product photos for a herbal medicine shop. For EVERY picture give an honest look. Return ONLY JSON: [{"i":0,"what":"exactly what is seen, 6-14 words","person":false,"hand":false,"brand":"text or brand name seen, or empty","clean":1-10 how good it is as a product photo}]. person / hand = true if any part of a human is visible, even small. Do not guess the plant when unsure: say the colour and form.';
    const tried: string[] = [];
    for (const m of ["gemini-3.5-flash", "gemini-3.5-flash-lite", "gemini-flash-latest"]) {
      const q = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${m}:generateContent`, { method: "POST", headers: { "Content-Type": "application/json", "x-goog-api-key": key }, body: JSON.stringify({ contents: [{ role: "user", parts: [...parts.filter(Boolean).flat(), { text: ask }] }], generationConfig: { temperature: 0, maxOutputTokens: 6000, responseMimeType: "application/json" } }), signal: AbortSignal.timeout(60000) }).catch(() => null);
      const d = q ? await q.json().catch(() => null) : null, t = (d?.candidates?.[0]?.content?.parts || []).filter((x: any) => !x?.thought).map((x: any) => x?.text || "").join("");
      if (q?.ok && t) return json({ by: m, missing: ids.filter((_: string, i: number) => !parts[i]), ids, seen: t });
      tried.push(`${m} ${q?.status || "timeout"}`);
    }
    return json({ error: "busy", tried });
  }
  // 🔒 Dec 28 2026: {"tools":[…],"system":"…","asks":["…"]} = which of ROSE's tools does the AI pick for these words? Own free key, nothing is run or sent.
  if (Array.isArray(body.tools) && Array.isArray(body.asks)) {
    const { data: o } = await db.from("businesses").select("owner_id").eq("id", OUR).maybeSingle();
    const { data: r } = await db.rpc("_user_agent_keys", { p_user: o?.owner_id });
    const key = String((Array.isArray(r) ? r[0] : r)?.gem || "").split(/[,\s]+/)[0].trim(), out: unknown[] = [];
    if (!key) return json({ error: "no own key" });
    for (const q of body.asks.map(String).slice(0, 12)) {
      const x = await fetch("https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent", { method: "POST", headers: { "Content-Type": "application/json", "x-goog-api-key": key }, body: JSON.stringify({ systemInstruction: { parts: [{ text: String(body.system || "").slice(0, 6000) }] }, contents: [{ role: "user", parts: [{ text: q.slice(0, 600) }] }], tools: [{ functionDeclarations: body.tools.slice(0, 20) }], generationConfig: { maxOutputTokens: 1200 } }), signal: AbortSignal.timeout(20000) }).catch(() => null);
      const d = x ? await x.json().catch(() => null) : null;
      out.push({ q, status: x?.status || 0, got: (d?.candidates?.[0]?.content?.parts || []).filter((z: any) => !z?.thought).map((z: any) => z?.functionCall ? { [z.functionCall.name]: z.functionCall.args } : z?.text) });
    }
    return json({ tools_test: out });
  }
  // 🔒 Dec 27 2026 20:35: {"photo":"<message id of our own Page>"} = what do MIRA's eyes say about this customer photo? Own free key, sends nothing.
  if (body.photo) {
    const { data: pg } = await db.from("fb_pages").select("token,user_id").eq("page_id", "1576685345519418").maybeSingle();
    const { data: own } = await db.from("business_messages").select("id").eq("ext_id", String(body.photo)).eq("business_id", OUR).maybeSingle();
    const { data: r } = await db.rpc("_user_agent_keys", { p_user: pg?.user_id });
    if (!pg || !own) return json({ error: "not ours" });
    const m = await fetch(`https://graph.facebook.com/v25.0/${encodeURIComponent(String(body.photo))}?fields=attachments`, { headers: { Authorization: `Bearer ${pg.token}` } }).then((x) => x.json()).catch(() => null);
    const att = (m?.attachments?.data || []).filter((a: any) => a?.image_data?.url).map((a: any) => ({ type: "image", payload: { url: a.image_data.url } })), why: string[] = [];
    return json({ photos: att.length, seen: await seePhoto(att, String((Array.isArray(r) ? r[0] : r)?.gem || "").split(/[,\s]+/).filter(Boolean), designKinds(), why), why });
  }
  const cases = Array.isArray(body.cases) ? body.cases : [];
  const hear = body.hear || cases.find((c: any) => c?.hear)?.hear; // Dec 29 2026: ways of listening compared, own free key (_shared/hearLab.ts)
  if (hear) {
    const { data: o } = await db.from("businesses").select("owner_id").eq("id", OUR).maybeSingle();
    const { data: r } = await db.rpc("_user_agent_keys", { p_user: o?.owner_id });
    const key = String((Array.isArray(r) ? r[0] : r)?.gem || "").split(/[,\s]+/)[0].trim();
    return json(key ? await hearLab(key, hear) : { error: "no own key" });
  }
  // Dec 30 2026: {"second":[{ask,reply,before?}],"shop":"slug"} = what does the SECOND LOOK say about these answers? Own free key, nothing sent.
  const sec = cases.find((c: any) => c?.second);
  if (sec) {
    const { data: o } = await db.from("businesses").select("owner_id").eq("id", OUR).maybeSingle();
    const { data: r } = await db.rpc("_user_agent_keys", { p_user: o?.owner_id });
    const key = String((Array.isArray(r) ? r[0] : r)?.gem || "").split(/[,\s]+/)[0].trim(), out: unknown[] = [];
    const { data: st } = await db.from("stores").select("*").eq("slug", String(sec.shop || "")).maybeSingle();
    if (!key || !st) return json({ error: "no own key or shop" });
    const facts = await shopFacts(db, st);
    for (const q of sec.second.slice(0, 12)) { const t = Date.now(); out.push({ ask: q.ask, reply: q.reply, look: await secondLook(key, { facts, before: String(q.before || ""), ask: String(q.ask), reply: String(q.reply) }, 9000), ms: Date.now() - t }); }
    return json({ facts: facts.slice(0, 1500), second: out });
  }
  // Dec 30 2026 22:20: {"voice_of":"m_…"} = can this customer voice of our own Page be heard now? Own free key, nothing sent, nothing saved
  const vo = cases.find((c: any) => c?.voice_of)?.voice_of;
  if (vo) {
    const { data: pg } = await db.from("fb_pages").select("token,user_id").eq("page_id", "1576685345519418").maybeSingle();
    const { data: own } = await db.from("business_messages").select("id").eq("ext_id", String(vo)).eq("business_id", OUR).maybeSingle();
    const { data: r } = await db.rpc("_user_agent_keys", { p_user: pg?.user_id });
    if (!pg || !own) return json({ error: "not ours" });
    const f = await fetch(`https://graph.facebook.com/v25.0/${encodeURIComponent(String(vo))}?fields=attachments`, { headers: { Authorization: `Bearer ${pg.token}` } }).then((x) => x.json()).catch(() => null), att = audioOf(f), why: string[] = [];
    if (cases.some((c: any) => c?.matrix)) { // which name and which bytes does Google take?
      const raw = new Uint8Array(await (await fetch(att[0].payload.url)).arrayBuffer()), plain = aacFromMp4(raw), key = String((Array.isArray(r) ? r[0] : r)?.gem || "").split(/[,\s]+/)[0], tries: unknown[] = [];
      const e = (u: Uint8Array) => { let s = ""; for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode(...u.subarray(i, i + 0x8000)); return btoa(s); };
      for (const [n, u, m] of [["raw", raw, "audio/mp4"], ["adts", plain, "audio/aac"]] as Array<[string, Uint8Array | null, string]>) {
        if (!u) continue;
        const x = await fetch("https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent", { method: "POST", headers: { "Content-Type": "application/json", "x-goog-api-key": key }, body: JSON.stringify({ contents: [{ parts: [{ inline_data: { mime_type: m, data: e(u) } }, { text: "Write down the Bangla words you hear. No clear speech: EMPTY" }] }] }) }), d = await x.json().catch(() => null);
        tries.push([n, m, x.status, String(d?.candidates?.[0]?.content?.parts?.map((q: any) => q.text || "").join("") || d?.error?.message || "").slice(0, 120)]);
      }
      return json({ look: lookIn(raw), adts: plain ? [plain.length, [...plain.subarray(0, 24)].map((v) => v.toString(16).padStart(2, "0")).join("")] : null, tries });
    }
    return json({ why, voices: att.length, kinds: (f?.attachments?.data || []).map((a: any) => [a.mime_type, Object.keys(a)]), heard: await hearVoice(att, String((Array.isArray(r) ? r[0] : r)?.gem || "").split(/[,\s]+/).filter(Boolean), OUR_WORDS, why) });
  }
  if (!body.try) body.try = cases.find((c: any) => c?.try)?.try; // _mira_test() only passes cases
  // 🔒 Dec 29 2026 18:55: a test never spends our paid key, also while its switch is ON (owner, Dec 27): only the owner's own free key
  let ks: any[] = [], via = "";
  {
    const { data: o } = await db.from("businesses").select("owner_id").eq("id", "9a1e970b-cc4b-43d7-8d79-c1d557a3cc88").maybeSingle();
    const { data: r } = await db.rpc("_user_agent_keys", { p_user: o?.owner_id });
    const w = Array.isArray(r) ? r[0] : r; via = "own free key";
    ks = [w?.gem && { kind: "gemini", value: w.gem }, w?.groq && { kind: "groq", value: w.groq }].filter(Boolean);
  }
  const split = (v?: string) => String(v || "").split(/[,\s]+/).map((k) => k.trim()).filter(Boolean);
  const by = (k: string) => (ks || []).filter((r: any) => r.kind === k || r.kind === k + "_more").flatMap((r: any) => split(r.value));
  const groq = by("groq").slice(0, 1), gem = by("gemini").reverse().slice(0, 3); // Dec 27 2026: the newest (free) key first, never only the paid one
  const groqAsk = async (system: string, user: string) => {
    for (const key of groq) for (const model of ["openai/gpt-oss-120b", "qwen/qwen3.8-27b"]) {
      const r = await fetch("https://api.groq.com/openai/v1/chat/completions", { method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` }, body: JSON.stringify({ model, messages: [{ role: "system", content: system }, { role: "user", content: user }], max_tokens: 1500, temperature: 0.5 }), signal: AbortSignal.timeout(30000) }).catch(() => null);
      const d = r ? await r.json().catch(() => null) : null;
      const t = d?.choices?.[0]?.message?.content?.replace(/<think>[\s\S]*?<\/think>/gi, "").trim();
      if (r?.ok && t) return { by: `groq ${model}`, t };
    }
    return null;
  };
  const fails: string[] = [], t0 = Date.now();
  const gemAsk = async (system: string, user: string, only?: typeof WAYS) => {
    // 🔒 Dec 27 2026 21:30: {"try":{"model":"…","think":"medium","max":6000}} = compare one model / thinking level on the same questions
    const T = body.try && /^gemini-[a-z0-9.-]{3,40}$/.test(String(body.try.model || "")) ? body.try : null;
    const ways = only || (T ? [1, 2].map(() => ({ model: String(T.model), ms: 40000, gen: { maxOutputTokens: Number(T.max) || 2048, ...(T.think ? { thinkingConfig: { thinkingLevel: String(T.think) } } : {}) } })) : pickWays(user)); // the same ways as the live inbox
    for (const key of gem) for (const { model, gen, ms } of ways) {
      const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, { method: "POST", headers: { "Content-Type": "application/json", "x-goog-api-key": key }, body: JSON.stringify({ systemInstruction: { parts: [{ text: system }] }, contents: [{ role: "user", parts: [{ text: user }] }], generationConfig: gen }), signal: AbortSignal.timeout(ms) }).catch(() => null);
      const d = r ? await r.json().catch(() => null) : null;
      const t = (d?.candidates?.[0]?.content?.parts || []).filter((p: any) => !p?.thought).map((p: any) => p?.text || "").join("").trim();
      if (r?.ok && t) return { by: model, t };
      if (T) { fails.push(`${r?.status || "timeout"} ${d?.candidates?.[0]?.finishReason || d?.error?.status || ""} ${(d?.error?.details || []).flatMap((x: any) => x?.violations || []).map((v: any) => `${v.quotaId}=${v.quotaValue}`).join(" ")}`); if (r?.status === 429 || r?.status === 503) await new Promise((x) => setTimeout(x, 6000)); }
    }
    return null;
  };
  
  const data = String(body.system || "").split("BUSINESS DATA:\n").slice(1).join("BUSINESS DATA:\n");
  const [les, ins, talk] = await Promise.all([lessonsFor(db, OUR).catch(() => ""), insightsFor(db, OUR).catch(() => ""), salesTalk(db)]);
  const plans = planTalk(await loadPlans(db).catch(() => null), true);
  const lessons = [les, ins].filter(Boolean).join("\n");
  const run = async (c: { k?: string; user?: string; info?: string; now?: string; nocheck?: boolean; whole?: boolean; draft?: string; voice?: boolean }) => {
    if (c.info) {
      const said = String(c.user || ""), sy = ["You are MIRA (মিরা), the warm, polite chat assistant of ROSE's team, answering a customer's Messenger message to the business's Facebook Page.", "Use ONLY the BUSINESS DATA for prices, stock, offers, delivery, policies. Never invent a price, product, offer or promise.", "ask_owner when: a bigger discount, a complaint, damaged or late order, refund, an angry customer, or the answer is not in the data.", "Chat replies: 1-5 short lines, friendly, in the customer's own language.", shopTalk(talk), shopCraft(said, c.info), 'Return ONLY JSON: {"action":"reply"|"ask_owner"|"ignore","reply":"the message (for ask_owner: a short holding line)"}', `BUSINESS DATA:\n${c.info}`].join("\n");
      const a = (await gemAsk(sy, `CUSTOMER WROTE NOW: ${said}`)) || (await groqAsk(sy, `CUSTOMER WROTE NOW: ${said}`));
      let reply = a?.t || "", raw = "", act = ""; try { const j = JSON.parse(reply.slice(reply.indexOf("{"), reply.lastIndexOf("}") + 1)); raw = String(j.reply || ""); act = String(j.action || ""); reply = onlyShop(raw, said, c.info); } catch { /* shown as it is */ }
      return { k: c.k, by: a?.by || "none", action: act, text: reply, cut: raw && raw !== reply ? raw : undefined };
    }
    const u = String(c.user || ""), m = u.match(/^([\s\S]*?)CUSTOMER [^\n]*? ?WROTE NOW: ([\s\S]*)$/);
    const past = String(m?.[1] || "").split(/\n(?=(?:MIRA|CUSTOMER): )/).map((l) => l.trim().match(/^(MIRA|CUSTOMER): ([\s\S]*)$/)).filter(Boolean).map((x) => ({ me: x![1] === "MIRA", body: x![2] }));
    // {"draft":"…"} = only NAIRA: what does she say about this reply? (planted mistakes must be caught, good lines must pass)
    if (c.draft) { let raw = ""; const n = await nairaReads(c.draft, m?.[2] || u, past, plans, true, async (s, x) => (raw = (await gemAsk(s, x, [CHECK]))?.t || "") || null).catch(() => null); return { k: c.k, by: "naira", text: JSON.stringify({ reply: n ? n.reply : "GOOD", why: n?.why || "", raw: raw.slice(0, 900) }) }; }
    let by = "none";
    const o = await ourMira({ data, text: m?.[2] || u, past, extra: c.voice && numberBefore(past) ? VOICE_AFTER_NUMBER : "", lessons, talk, plans, card: c.card || "", whole: Boolean(body.whole || c.whole), now: c.now ? Date.parse(c.now) : undefined }, async (s, x) => { const a = (await gemAsk(s, x)) || (body.try ? null : await groqAsk(s, x)); if (a) by = a.by; return a?.t || null; }, body.nocheck || c.nocheck ? undefined : async (s, x) => { const a = await gemAsk(s, x, [CHECK]); return a?.t || null; }).catch(() => null);
    const letters = o && o.lang === "bn" && banglishNow(m?.[2] || u, past.filter((p) => !p.me).map((p) => p.body).reverse()) ? (await toBanglish(o.reply, async (q, x) => (await gemAsk(q, x))?.t || (await groqAsk(q, x))?.t || null)) || "FAILED" : undefined;
    return { k: c.k, by, letters, text: o ? JSON.stringify(o) : "", taps: o?.action === "reply" ? tapsFor(o.reply, o.lang === "bn", o.designs.length > 0, m?.[2] || u, past.filter((p) => !p.me).map((p) => p.body).join("\n")).map((t) => t.title) : [] };
  };
  const out: unknown[] = [], list = cases.slice(0, 24); // two at a time with a short pause: all fit in the 150 s the database waits
  for (let i = 0; i < list.length; i += 2) { if (i) await new Promise((r) => setTimeout(r, 2500)); out.push(...await Promise.all(list.slice(i, i + 2).map(run))); }
  return json({ via, out, tried: body.try || null, fails, ms: Date.now() - t0 });
});
