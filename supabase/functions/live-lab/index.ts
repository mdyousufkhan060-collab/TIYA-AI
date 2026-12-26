// 🔒 Dec 26 2026 (owner 07:49: "কালার চেঞ্জ করতে বলি … কোন কথা বলে না"). LIVE LAB: talks with Google's live voice from the server the same way the app
// does, to SEE when she stays silent after a job. Only our own timer key may call it (jobGuard). It reads no user data, sends nothing to
// anyone, and never returns a key. One short talk per call. Own function.
import { createClient } from "npm:@supabase/supabase-js@2";
import { SYSTEM, TOOLS } from "./real.ts";
import { fromOurTimer, refuse } from "../_shared/jobGuard.ts";
const json = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { "Content-Type": "application/json" } });
type Ev = Record<string, unknown>;
Deno.serve(async (req) => {
  const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
  if (!(await fromOurTimer(req, db))) return refuse();
  const b = await req.json().catch(() => ({}));
  const { data: ks } = await db.from("ai_server_keys").select("kind,value").in("kind", ["gemini", "gemini_more"]);
  const key = String((ks || [])[0]?.value || "").split(/[,\s]+/)[0];
  if (!key) return json({ error: "no key" }, 500);
  const say: string[] = (Array.isArray(b.say) ? b.say : []).slice(0, 6).map((x: unknown) => String(x).slice(0, 300));
  const sched = String(b.scheduling || ""), nudge = String(b.nudge || ""), log: Ev[] = [], t0 = Date.now();
  const at = () => Date.now() - t0;
  const ws = new WebSocket(`wss://generativelanguage.googleapis.com/ws/google.ai.generativelanguage.v1beta.GenerativeService.BidiGenerateContent?key=${key}`);
  const send = (m: unknown) => ws.readyState === 1 && ws.send(JSON.stringify(m));
  let audio = 0, said = "", done: (() => void) | null = null, ready: (() => void) | null = null, closed = "";
  ws.onopen = () => send({ setup: { model: `models/${String(b.model || "gemini-3.8-live")}`, generationConfig: { responseModalities: ["AUDIO"], speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: "Zephyr" } } } }, systemInstruction: { parts: [{ text: String(b.system || SYSTEM).slice(0, 60000) }] }, tools: [{ functionDeclarations: b.tools || TOOLS }], outputAudioTranscription: {}, inputAudioTranscription: {} } });
  ws.onclose = (e) => { closed = `${e.code} ${String(e.reason).slice(0, 160)}`; ready?.(); done?.(); };
  ws.onmessage = async (e) => {
    const m = JSON.parse(typeof e.data === "string" ? e.data : await new Response(e.data).text());
    if (m.setupComplete) ready?.();
    for (const p of m.serverContent?.modelTurn?.parts || []) if (p.inlineData?.data) audio += p.inlineData.data.length;
    if (m.serverContent?.outputTranscription?.text) said += m.serverContent.outputTranscription.text;
    for (const c of m.toolCall?.functionCalls || []) {
      log.push({ at: at(), tool: c.name, args: c.args });
      const r = (b.answers || {})[c.name] || { ok: true, instruction: "Done. Say one short warm Bangla line." };
      send({ toolResponse: { functionResponses: [{ id: c.id, name: c.name, response: sched ? { ...r, scheduling: sched } : r }] } });
    }
    if (m.serverContent?.turnComplete) { log.push({ at: at(), turn: said, audio }); said = ""; audio = 0; done?.(); }
  };
  await Promise.race([new Promise<void>((r) => { ready = r; }), new Promise((r) => setTimeout(r, 12000))]);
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
