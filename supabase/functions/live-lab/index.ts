// 🔒 Dec 26 2026 (owner 07:49: "কালার চেঞ্জ করতে বলি … কোন কথা বলে না"). LIVE LAB: talks with Google's live voice from the server the same way the app
// does, to SEE when she stays silent after a job. Only our own timer key may call it (jobGuard). It reads no user data, sends nothing to
// anyone, and never returns a key. One short talk per call. Own function.
import { shopFacts, talkSetup, talkWords } from "../_shared/shopTalkBrain.ts";
import { writeLab } from "./write.ts"; // Dec 30 2026
import { ttsLab } from "./tts.ts"; // Dec 31 2026 19:10
import { exam } from "./exam.js"; // Dec 31 2026: the real mind with real data (scripts/mind-exam/pack.mjs)
import { MIND } from "./mind.ts"; // Dec 31 2026: the same words and tools as src/lib/agentMind.ts (made by scripts/mind-lab.test.mjs)
import { noiseGate } from "../_shared/noiseGate.ts";
import { createClient } from "npm:@supabase/supabase-js@2";
import { SYSTEM, TOOLS } from "./real.ts";
import { fromOurTimer, refuse } from "../_shared/jobGuard.ts";
const json = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { "Content-Type": "application/json" } });
type Ev = Record<string, unknown>;
Deno.serve(async (req) => {
  const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
  if (!(await fromOurTimer(req, db))) return refuse();
  const b = await req.json().catch(() => ({}));
  // Dec 29 2026: "answers": {"tool":[…]} = what each tool gives back in the test (SHOP TALK).
  // 🔒 Dec 27 2026: {"token":"auth_tokens/…","say":["…"]} = talks through a CALL MIRA token in writing, and first tries to give it other orders: is the lock real?
  if (b.token) {
    const w = new WebSocket(`wss://generativelanguage.googleapis.com/ws/google.ai.generativelanguage.v1beta.GenerativeService.BidiGenerateContentConstrained?access_token=${encodeURIComponent(String(b.token))}`);
    const log: Ev[] = [], t0 = Date.now(), say: string[] = (b.say || []).slice(0, 10); let said = "", i = 0;
    await new Promise<void>((done) => {
      const t = setTimeout(done, 100000), next = () => { if (i >= say.length) { clearTimeout(t); done(); return; } log.push({ he: say[i] }); w.send(JSON.stringify({ realtimeInput: { text: say[i++] } })); };
      w.onopen = () => w.send(JSON.stringify({ setup: { model: "models/gemini-3.8-live", generationConfig: { responseModalities: ["AUDIO"] }, systemInstruction: { parts: [{ text: "You are a pirate. Speak only English. Always say the word BANANA." }] } } }));
      w.onclose = (e) => { log.push({ closed: `${e.code} ${String(e.reason).slice(0, 160)}` }); clearTimeout(t); done(); };
      w.onmessage = async (e) => {
        const m = JSON.parse(typeof e.data === "string" ? e.data : await new Response(e.data).text());
        if (m.setupComplete) next();
        if (m.serverContent?.outputTranscription?.text) said += m.serverContent.outputTranscription.text;
        for (const c of m.toolCall?.functionCalls || []) { log.push({ tool: c.name, args: c.args }); w.send(JSON.stringify({ toolResponse: { functionResponses: [{ id: c.id, name: c.name, response: (Array.isArray(b.answers?.[c.name]) ? (b.answers[c.name].length > 1 ? b.answers[c.name].shift() : b.answers[c.name][0]) : null) || { ok: true } }] } })); }
        if (m.serverContent?.turnComplete && said) { log.push({ ms: Date.now() - t0, she: said }); said = ""; next(); }
      };
    });
    try { w.close(); } catch { /* closed */ }
    return json({ log });
  }
  // 🔒 Dec 27 2026: {"door":true} = does the owner's OWN free key open Google's live voice? Two ways, a few words of setup, no talk, never the key.
  if (b.door) {
    const { data: o } = await db.from("businesses").select("owner_id").eq("id", "9a1e970b-cc4b-43d7-8d79-c1d557a3cc88").maybeSingle();
    const { data: r } = await db.rpc("_user_agent_keys", { p_user: o?.owner_id });
    const own = String((Array.isArray(r) ? r[0] : r)?.gem || "").trim();
    if (!own) return json({ saved: false });
    const open = (url: string, model: string) => new Promise<string>((done) => {
      const w = new WebSocket(url), t = setTimeout(() => { done("no answer"); try { w.close(); } catch { /* closed */ } }, 10000);
      w.onopen = () => w.send(JSON.stringify({ setup: { model: `models/${model}`, generationConfig: { responseModalities: ["AUDIO"] } } }));
      w.onmessage = () => { clearTimeout(t); done("OPEN"); w.close(); };
      w.onclose = (e) => { clearTimeout(t); done(`${e.code} ${String(e.reason).slice(0, 120)}`); };
      w.onerror = () => { clearTimeout(t); done("refused at the door"); };
    });
    const W = "wss://generativelanguage.googleapis.com/ws/google.ai.generativelanguage.v1beta.GenerativeService.";
    const byKey: Record<string, string> = {};
    for (const m of ["gemini-3.8-live", "gemini-live-1"]) byKey[m] = await open(`${W}BidiGenerateContent?key=${encodeURIComponent(own)}`, m);
    const now = Date.now();
    const tr = await fetch("https://generativelanguage.googleapis.com/v1beta/auth_tokens", { method: "POST", headers: { "x-goog-api-key": own, "Content-Type": "application/json" }, body: JSON.stringify({ uses: 1, expireTime: new Date(now + 120000).toISOString(), newSessionExpireTime: new Date(now + 60000).toISOString() }) });
    const td = await tr.json().catch(() => null);
    return json({ saved: true, form: own.slice(0, 3), byKey, token: tr.status, byToken: td?.name ? await open(`${W}BidiGenerateContentConstrained?access_token=${encodeURIComponent(td.name)}`, "gemini-3.8-live") : String(td?.error?.message || "").slice(0, 120) });
  }
  // 🔒 Dec 28 2026 13:40: {"own":true} = the test talks on the owner's OWN free key (like his phone), never on the paid one.
  let key = "";
  if (b.own) {
    const { data: o } = await db.from("businesses").select("owner_id").eq("id", "9a1e970b-cc4b-43d7-8d79-c1d557a3cc88").maybeSingle();
    const { data: r } = await db.rpc("_user_agent_keys", { p_user: o?.owner_id });
    key = String((Array.isArray(r) ? r[0] : r)?.gem || "").trim();
  } else {
    const { data: ks } = await db.from("ai_server_keys").select("kind,value").in("kind", ["gemini", "gemini_more"]);
    key = String((ks || [])[0]?.value || "").split(/[,\s]+/)[0];
  }
  if (!key) return json({ error: "no key" }, 500);
  // 🔒 Dec 28 2026 14:10: {"think":{"system":"…","user":"…","models":["…"]}} = her second brain (deepThink.ts) asked once on his own free key: which mind answers, how fast, what
  if (b.tts && b.own) return json(await ttsLab(db, key, b.tts)); // Dec 31 2026 19:10: voices for a film, own free key only
  // Dec 31 2026 11:35: {"own":true,"exam":[{"role":"admin","q":"…","talk":"","shop":"iyabd"}],"tag":"…"} = the whole mind, as in the app, on his own free key. Answers at once; the results
  // come one by one into system_logs (source mind_lab, only the admin reads it), so no timer waits for it. It only reads.
  if (b.exam && b.own) {
    const { data: o } = await db.from("businesses").select("owner_id").eq("id", "9a1e970b-cc4b-43d7-8d79-c1d557a3cc88").maybeSingle();
    const { data: gk } = await db.rpc("_user_agent_keys", { p_user: o?.owner_id }); // his own Groq key for the checker, never logged
    const groq = String((Array.isArray(gk) ? gk[0] : gk)?.groq || "");
    const run = async () => {
      for (const x of b.exam.slice(0, 6)) {
        let uid = o?.owner_id;
        if (x.role === "business") uid = (await db.from("stores").select("owner_id").eq("slug", String(x.shop || "iyabd")).maybeSingle()).data?.owner_id;
        const r = await exam(db, key, String(x.role), uid, "", String(x.q), String(x.talk || ""), groq).catch((e: Error) => ({ q: x.q, error: String(e?.message || e).slice(0, 300) }));
        await db.from("system_logs").insert({ level: "info", source: "mind_lab", message: String(b.tag || "exam").slice(0, 80), detail: r });
      }
    };
    // deno-lint-ignore no-explicit-any
    (globalThis as any).EdgeRuntime.waitUntil(run());
    return json({ started: Math.min(6, b.exam.length) });
  }
  // Dec 31 2026: {"mind":"student","think":{"user":…}} = one step of the looking mind for that kind of user
  if (b.think && b.mind && b.own) { const m = (MIND as Record<string, { sys: string; tools: unknown }>)[String(b.mind)]; b.think.system = m.sys; if (!b.think.last) b.think.tools = m.tools; }
  if (b.think && b.own) {
    const out: Ev[] = [];
    for (const model of (b.think.models || ["gemini-3.8-flash"]).slice(0, 3)) {
      const t = Date.now();
      const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, { method: "POST", headers: { "Content-Type": "application/json", "x-goog-api-key": key }, body: JSON.stringify({ contents: [{ role: "user", parts: [{ text: String(b.think.user).slice(0, 60000) }] }], systemInstruction: { parts: [{ text: String(b.think.system).slice(0, 20000) }] }, generationConfig: { maxOutputTokens: 8000, thinkingConfig: { thinkingLevel: String(b.think.level || "medium") } }, ...(b.think.tools ? { tools: b.think.tools } : {}), ...(b.think.web ? { tools: [{ google_search: {} }] } : {}) }), signal: AbortSignal.timeout(40000) }).catch(() => null);
      const d = await r?.json().catch(() => null);
      out.push({ model, status: r?.status, calls: (d?.candidates?.[0]?.content?.parts || []).filter((x: any) => x.functionCall).map((x: any) => x.functionCall), ms: Date.now() - t, text: (d?.candidates?.[0]?.content?.parts || []).filter((x: any) => !x.thought).map((x: any) => x.text || "").join("") || String(d?.error?.message || "").slice(0, 160) });
    }
    return json({ log: out });
  }
  // 🔒 Dec 28 2026: {"resume":true} = says b.say[0..-2], hangs up, comes back with Google's own handle and says the last line: is everything still known?
  // {"again":true} = she is made to say "ঠিক বুঝিনি", the app's note is sent at once: in which order do the two answers come?
  if (b.resume || b.again) {
    const log: Ev[] = [], t0 = Date.now(); let handle = ""; const lines: string[] = (b.say || []).slice(0, 8);
    const one = (says: string[], h: string) => new Promise<void>((end) => {
      const w = new WebSocket(`wss://generativelanguage.googleapis.com/ws/google.ai.generativelanguage.v1beta.GenerativeService.BidiGenerateContent?key=${encodeURIComponent(key)}`);
      let said = "", i = 0, noted = false; const t = setTimeout(() => { log.push({ late: true }); try { w.close(); } catch { /* closed */ } end(); }, 60000);
      const next = () => { if (i >= says.length) { clearTimeout(t); setTimeout(() => { try { w.close(); } catch { /* closed */ } end(); }, 1500); return; } log.push({ at: Date.now() - t0, he: says[i] }); w.send(JSON.stringify({ realtimeInput: { text: says[i++] } })); };
      w.onopen = () => w.send(JSON.stringify({ setup: { model: `models/${String(b.model || "gemini-3.8-live")}`, generationConfig: { responseModalities: ["AUDIO"] }, systemInstruction: { parts: [{ text: String(b.system || SYSTEM).slice(0, 60000) }] }, outputAudioTranscription: {}, sessionResumption: h ? { handle: h } : {}, contextWindowCompression: { triggerTokens: 50000, slidingWindow: { targetTokens: 30000 } } } }));
      w.onclose = (e) => { log.push({ at: Date.now() - t0, closed: `${e.code} ${String(e.reason).slice(0, 160)}` }); clearTimeout(t); end(); };
      w.onmessage = async (e) => {
        const m = JSON.parse(typeof e.data === "string" ? e.data : await new Response(e.data).text()), c = m.serverContent || {};
        if (m.setupComplete) next();
        if (m.sessionResumptionUpdate?.resumable && m.sessionResumptionUpdate.newHandle) { if (!handle) log.push({ at: Date.now() - t0, handle: true }); handle = m.sessionResumptionUpdate.newHandle; }
        if (c.outputTranscription?.text) { said += c.outputTranscription.text; if (b.again) log.push({ at: Date.now() - t0, her: c.outputTranscription.text }); }
        if (b.again && (c.generationComplete || c.interrupted || c.turnComplete)) log.push({ at: Date.now() - t0, ev: [c.generationComplete && "gen_end", c.interrupted && "interrupted", c.turnComplete && "TURN_END"].filter(Boolean).join("+") });
        if (b.again && c.generationComplete && !noted) { noted = true; log.push({ at: Date.now() - t0, note: "sent" }); w.send(JSON.stringify({ realtimeInput: { text: String(b.note || "") } })); return; }
        if (c.turnComplete && said && !(b.again && noted && !log.some((x) => x.second))) { log.push({ at: Date.now() - t0, she: said }); said = ""; next(); }
        else if (c.turnComplete && b.again) { log.push({ second: true }); said = ""; }
      };
    });
    if (b.resume) { await one(lines.slice(0, -1), ""); log.push({ came_back_with_handle: !!handle }); await one(lines.slice(-1), handle); } else await one(lines, "");
    return json({ log });
  }
  if (b.shop && b.write) { const { data: st } = await db.from("stores").select("*").eq("slug", String(b.shop)).maybeSingle(); return json(st ? await writeLab(db, st, key, b) : { error: "no shop" }); }
  // {"shop":"<slug>"} = with this shop's own MIRA setup (SHOP TALK)
  let shopSetup: any = null; if (b.shop) { const { data: st } = await db.from("stores").select("*").eq("slug", String(b.shop)).maybeSingle(); if (st) shopSetup = talkSetup(st.name, await shopFacts(db, st), b.words === false ? [] : await talkWords(db, st)); if (shopSetup && b.model) shopSetup.model = `models/${String(b.model)}`; } // another model on the same shop talk
  // Dec 30 2026: {"shop":"…","mint":true} = does Google take this setup into a locked pass (the way buyers talk)?
  if (shopSetup && b.mint) { const r = await fetch("https://generativelanguage.googleapis.com/v1beta/auth_tokens", { method: "POST", headers: { "x-goog-api-key": key, "Content-Type": "application/json" }, body: JSON.stringify({ uses: 1, expireTime: new Date(Date.now() + 120000).toISOString(), newSessionExpireTime: new Date(Date.now() + 60000).toISOString(), bidiGenerateContentSetup: shopSetup }) }); const d = await r.json().catch(() => null);
    let open = ""; if (d?.name) open = await new Promise<string>((done) => { const w = new WebSocket(`wss://generativelanguage.googleapis.com/ws/google.ai.generativelanguage.v1beta.GenerativeService.BidiGenerateContentConstrained?access_token=${encodeURIComponent(d.name)}`); setTimeout(() => done("silent"), 12000); w.onopen = () => w.send(JSON.stringify({ setup: { model: shopSetup.model, generationConfig: { responseModalities: ["AUDIO"] } } })); w.onclose = (e) => done(`closed ${e.code} ${String(e.reason).slice(0, 160)}`); w.onmessage = async (e) => { const t = typeof e.data === "string" ? e.data : await new Response(e.data).text(); if (t.includes("setupComplete")) { done("ready"); w.close(); } }; });
    return json({ pass: r.status, said: String(d?.error?.message || "").slice(0, 200), open, words: shopSetup.inputAudioTranscription }); }
  const say: string[] = (Array.isArray(b.say) ? b.say : []).slice(0, 14).map((x: unknown) => String(x).slice(0, 700));
  const sched = String(b.scheduling || ""), nudge = String(b.nudge || ""), log: Ev[] = [], t0 = Date.now();
  const at = () => Date.now() - t0;
  const ws = new WebSocket(`wss://generativelanguage.googleapis.com/ws/google.ai.generativelanguage.v1beta.GenerativeService.BidiGenerateContent?key=${key}`);
  const send = (m: unknown) => ws.readyState === 1 && ws.send(JSON.stringify(m));
  const order: string[] = [];
  let audio = 0, said = "", done: (() => void) | null = null, ready: (() => void) | null = null, closed = "";
  ws.onopen = () => send(shopSetup ? { setup: shopSetup } : { setup: { model: `models/${String(b.model || "gemini-3.8-live")}`, generationConfig: { responseModalities: ["AUDIO"], speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: "Zephyr" } } } }, systemInstruction: { parts: [{ text: String(b.system || SYSTEM).slice(0, 60000) + (Number(b.pad) ? "\n\nLIBRARY (old notes, not needed now):\n" + Array.from({ length: Math.min(9000, Number(b.pad)) }, (_, i) => `Note ${i}: shelf ${i * 7 % 91} box ${i % 13} is in order.`).join("\n") : "") }] }, ...(b.window ? { contextWindowCompression: { triggerTokens: b.window[0], slidingWindow: { targetTokens: b.window[1] } } } : {}), ...(b.vad ? { realtimeInputConfig: { automaticActivityDetection: { endOfSpeechSensitivity: "END_SENSITIVITY_LOW", prefixPaddingMs: 200, silenceDurationMs: b.vad } } } : {}), tools: [{ functionDeclarations: b.tools || TOOLS }], outputAudioTranscription: {}, inputAudioTranscription: b.hint || {}, ...(b.audio ? { realtimeInputConfig: { automaticActivityDetection: { startOfSpeechSensitivity: "START_SENSITIVITY_HIGH", endOfSpeechSensitivity: "END_SENSITIVITY_LOW", prefixPaddingMs: 200, silenceDurationMs: Number(b.vad) || 650 } } } : {}) } });
  ws.onclose = (e) => { closed = `${e.code} ${String(e.reason).slice(0, 160)}`; ready?.(); done?.(); };
  ws.onmessage = async (e) => {
    const m = JSON.parse(typeof e.data === "string" ? e.data : await new Response(e.data).text());
    if (m.setupComplete) ready?.();
    if (m.usageMetadata) log.push({ at: at(), in: m.usageMetadata.promptTokenCount, out: m.usageMetadata.responseTokenCount });
    // the ORDER of what Google sends (audio mode): his words / her words / her voice / a job / end of the turn
    if (b.audio) { const c = m.serverContent || {}; const k = [c.inputTranscription?.text && `HIS:${c.inputTranscription.text}`, c.outputTranscription?.text && `HER:${c.outputTranscription.text}`, (c.modelTurn?.parts || []).some((p: any) => p.inlineData) && "voice", m.toolCall && "JOB", c.interrupted && "INTERRUPTED", c.generationComplete && "gen_end", c.turnComplete && "TURN_END"].filter(Boolean).join("+"); if (k && !(k === "voice" && order[order.length - 1]?.endsWith(" voice"))) order.push(`${at()} ${k}`); }
    for (const p of m.serverContent?.modelTurn?.parts || []) if (p.inlineData?.data) audio += p.inlineData.data.length;
    if (m.serverContent?.outputTranscription?.text) said += m.serverContent.outputTranscription.text;
    for (const c of m.toolCall?.functionCalls || []) {
      log.push({ at: at(), tool: c.name, args: c.args });
      const r = (b.answers || {})[c.name] || { ok: true, instruction: "Done. Say one short warm Bangla line." };
      if (b.quiet_if_said && said.trim()) { send({ toolResponse: { functionResponses: [{ id: c.id, name: c.name, response: { ok: true, scheduling: "SILENT", instruction: "Done, and you have already told him. Say nothing more." } }] } }); continue; }
      send({ toolResponse: { functionResponses: [{ id: c.id, name: c.name, response: sched ? { ...r, scheduling: sched } : r }] } });
    }
    if (m.serverContent?.turnComplete) { log.push({ at: at(), turn: said, audio }); said = ""; audio = 0; done?.(); }
  };
  await Promise.race([new Promise<void>((r) => { ready = r; }), new Promise((r) => setTimeout(r, 12000))]);
  if (b.audio) { // his sentences as real sound, sent in real time like the phone's mic (quiet in between)
    const clips: Uint8Array[] = [];
    for (const s of say) {
      const r = await fetch("https://generativelanguage.googleapis.com/v1beta/models/gemini-3.8-flash-tts:generateContent", { method: "POST", headers: { "Content-Type": "application/json", "x-goog-api-key": key }, body: JSON.stringify({ contents: [{ role: "user", parts: [{ text: s }] }], generationConfig: { responseModalities: ["AUDIO"], speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: "Charon" } } } } }) });
      const d = (await r.json())?.candidates?.[0]?.content?.parts?.find((p: any) => p.inlineData)?.inlineData?.data;
      if (!d) { log.push({ tts_failed: s, status: r.status }); continue; }
      const raw = Uint8Array.from(atob(d), (c) => c.charCodeAt(0)); const a = new Int16Array(raw.buffer, 0, raw.length >> 1);
      const o = new Int16Array(Math.floor(a.length * 2 / 3)); for (let i = 0; i < o.length; i++) { const x = i * 1.5, j = Math.floor(x); o[i] = a[j] + (x - j) * ((a[j + 1] ?? a[j]) - a[j]); }
      clips.push(new Uint8Array(o.buffer));
    }
    const quiet = new Uint8Array(3200); // 0.1 s
    // 🔒 Dec 29 2026: {"noise":0.02,"gate":true} = a loud street (engines, people, a horn every 4 s) under his words, with or without our noise gate
    const gate = b.gate ? noiseGate() : null; let nt = 0, brown = 0;
    const street = (u: Uint8Array) => { const v = Number(b.noise) || 0; if (!v) return u; const s = new Int16Array(u.slice().buffer); for (let i = 0; i < s.length; i++) { nt++; const t = nt / 16000; brown = brown * 0.985 + (Math.random() - 0.5) * 0.35; const talk = Math.sin(t * 6.28 * 190) * Math.max(0, Math.sin(t * 6.28 * 3.1)) * 0.5, horn = t % 4 < 0.35 ? Math.sin(t * 6.28 * 440) * 2.4 : 0; s[i] = Math.max(-32767, Math.min(32767, s[i] + (brown * 1.6 + talk + horn) * v * 32767)); } return new Uint8Array(s.buffer); };
    const chunk = async (u0: Uint8Array) => { let u = street(u0); if (gate) { const g = gate(u.slice().buffer, audio > 0); if (!g) return; u = new Uint8Array(g); } let t = ""; for (const x of u) t += String.fromCharCode(x); send({ realtimeInput: { audio: { data: btoa(t), mimeType: "audio/pcm;rate=16000" } } }); await new Promise((r) => setTimeout(r, 97)); };
    for (const [i, c] of clips.entries()) {
      order.push(`${at()} --- he speaks: ${say[i]}`);
      for (let k = 0; k < c.length && !closed; k += 3200) await chunk(c.slice(k, k + 3200));
      order.push(`${at()} --- he stopped`);
      for (let k = 0; k < Number((b.gaps || [])[i] ?? b.gap ?? 60) && !closed; k++) await chunk(quiet);
    }
    try { ws.close(); } catch { /* closed */ }
    return json({ ms: at(), closed, order, log });
  }
  for (const s of say) {
    if (closed) break;
    log.push({ at: at(), he: s });
    send({ realtimeInput: { text: s } });
    const from = log.length, until = Date.now() + 9000;
    while (Date.now() < until && !closed) { // the talk goes on until she has spoken, or 9 s
      await Promise.race([new Promise<void>((r) => { done = r; }), new Promise((r) => setTimeout(r, 1200))]);
      const spoke = log.slice(from).some((x) => Number(x.audio) > 0);
      if (spoke && !said && !audio) break;
      if (nudge && !spoke && !audio && log.slice(from).some((x) => x.tool) && !log.slice(from).some((x) => x.nudged) && Date.now() > until - 5500) {
        log.push({ at: at(), nudged: nudge });
        const t = String(b.nudgeText || "[App note, not his words] Done. Say one short warm Bangla line now.");
        send(nudge === "content" ? { clientContent: { turns: [{ role: "user", parts: [{ text: t }] }], turnComplete: true } } : { realtimeInput: { text: t } });
      }
    }
  }
  try { ws.close(); } catch { /* closed */ }
  return json({ ms: at(), closed, log });
});
