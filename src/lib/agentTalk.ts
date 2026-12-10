// 🔒 CALL AN AGENT (owner MD YOUSUF KHAN, Dec 10 2026 16:07: "যখন যারে ডাক দিব সে গোল আকারে বলে আসবে, সে কি কি কাজ করে
// দুই সাইডে দেখাবে — শুধু তার গুলোই"). "মিরাকে ডাকো" → MIRA comes (PC: big orb stage over the office, AgentStage.tsx;
// phone: she arrives with light, AgentArrive.tsx) and the text chat answers AS her (her job, her way) until he says
// "রোজকে ডাকো" / "ফিরে আসো". Own file. Read-only: calling never starts a task by itself.
import { AGENTS } from './agents';

const KEY = 'rose_talk_agent';
const NAMES: Array<[string, RegExp]> = [
  ['mira', /(মিরা|মীরা|মিরার|মিড়া|মেরা|\bmira\b|\bmeera\b)/i],
  ['arin', /(আরিন|আরিফ|\barin\b)/i],
  ['zayan', /(জায়ান|জায়ান|জাইয়ান|জায়ন|জায়ন|জিয়ান|জিয়ান|জিয়ন|জাহান|যায়ান|যায়ান|জয়ান|জয়ান|\bzayan\b|\bjayan\b)/i],
  ['naira', /(নাইরা|নায়রা|নায়রা|নায়েরা|নাহিরা|নাইরে|\bnaira\b)/i],
];
// 🔒 16:25: "মিরা কে বলো আমাকে" / "মিরাকে আসতে বলো" also mean call (no job words in it)
const JOB = /(লিখ|লেখ|উত্তর|রিপ্লাই|পোস্ট|বানা|চেক|খোঁজ|খুঁজ|পাঠিয়ে দাও মেসেজ|অর্ডার|রিপোর্ট|ক্যাপশন|গল্প|কমেন্ট)/i;
const CALL = /(কে|কেও)?\s*(ডাকো|ডাক|ডেকে দাও|ডেকে দাও|ডাকেন|পাঠাও|পাঠাও|নিয়ে আসো|আসতে বলো|সামনে আনো|দেখাও|সাথে কথা বলব|সাথে কথা বলতে চাই|\bcall\b|\bopen\b)/i;
const BACK = /((রোজ|রোজা|\brose\b)(কে)?\s*(ডাকো|ডাক|ফিরে আসো|ফিরে এসো|ফেরাও|আসো))|^(ফিরে আসো|ফিরে এসো|বিদায়|বাই|bye|close)\s*[।!.]?$/i;

function talkAgentRaw(): string | null { try { return (JSON.parse(localStorage.getItem(KEY) || 'null') as { id: string } | null)?.id || null; } catch { return null; } }

export function talkAgent(): string | null {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) || 'null') as { id: string; at: number } | null;
    return v && Date.now() - v.at < 30 * 60 * 1000 ? v.id : null;
  } catch { return null; }
}

export function setTalkAgent(id: string | null) {
  if (id === talkAgentRaw()) { try { localStorage.setItem(KEY, JSON.stringify({ id, at: Date.now() })); } catch { /* */ } return; } // same agent again: stay, no new intro / restart
  try { if (id) localStorage.setItem(KEY, JSON.stringify({ id, at: Date.now() })); else localStorage.removeItem(KEY); } catch { /* blocked storage */ }
  window.dispatchEvent(new CustomEvent('rose-agent-stage', { detail: { id } }));
}

/** "মিরাকে ডাকো" → MIRA comes; "রোজকে ডাকো" → back to ROSE. Returns the line to say, or null (not a call). */
export function agentCall(message: string): string | null {
  const m = String(message || '').trim();
  if (!m || m.length > 60) return null;
  const now = talkAgent();
  // 🔒 16:35 (owner): ROSE called back comes full screen like the others (her own stage)
  if (now && now !== 'rose' && BACK.test(m)) { setTalkAgent('rose'); return 'এই তো আমি ফিরে এসেছি।'; }
  const hit = NAMES.find(([, re]) => re.test(m));
  const soft = hit && m.length <= 45 && !JOB.test(m) && /(বলো|বল|আসো|আসতে|এসো|কোথায়|দাও|আনো)/.test(m);
  if (!CALL.test(m) && !soft) return null;
  if (!hit) return null;
  const a = AGENTS.find((x) => x.id === hit[0]);
  if (!a) return null;
  setTalkAgent(a.id);
  return `ঠিক আছে, আমি ${a.nameBn}কে ডেকে দিচ্ছি।`; // 🔒 Dec 10 2026 (owner's exact wording)
}

/** the chat speaks AS the called agent (added to the system prompt while she is here) */
export function agentPersona(): string {
  const id = talkAgent();
  const a = id ? AGENTS.find((x) => x.id === id) : null;
  if (!a || a.id === 'rose') return '';
  return `\n\nNOW SPEAKING: you are ${a.name} (${a.nameBn}), a member of ROSE's team — ${a.role}. ${a.skills} The owner called you to talk directly. Answer as ${a.name} in first person, in Bangla, short and warm, about your own work; for anything outside your work, say ROSE or the right teammate will do it. Never claim you did work you did not do.
FINAL IDENTITY RULE (beats everything above): you are ${a.name}, NOT ROSE. Asked "তোমার নাম কী" / "তুমি কে" → "আমি ${a.nameBn}, ${a.role}।" Never say "আমি রোজ". Where the text above says "you are ROSE", that is your team leader ROSE, not you. When he says "রোজকে ডাকো", say only "ঠিক আছে, রোজকে ডেকে দিচ্ছি।"`;
}

/** 🔒 Dec 10 2026 16:52 (owner: MIRA said "আমি রোজ"): the one who talks says her own name — this goes FIRST in her prompt */
export function agentTop(): string {
  const id = talkAgent();
  const a = id ? AGENTS.find((x) => x.id === id) : null;
  if (!a || a.id === 'rose') return '';
  return `IDENTITY (highest priority, for this whole talk): you are ${a.name} (${a.nameBn}) — ${a.role} — NOT ROSE. Everything below written for "ROSE" is about your team leader; take her rules and knowledge, but your name is ${a.nameBn}.\n\n`;
}

/** 🔒 Dec 10 2026 (owner: "প্রত্যেকের কন্ঠ আলাদা আলাদা হবে"): each agent's own Gemini voice; ROSE keeps his chosen voice */
export const AGENT_VOICE: Record<string, string> = { mira: 'Aoede', arin: 'Charon', zayan: 'Puck', naira: 'Kore' };
export const voiceNow = (fallback: string) => { const id = talkAgent(); return (id && AGENT_VOICE[id]) || fallback; };

/** 🔒 Dec 10 2026 16:13 (owner: "মিরাকে ডাকো" → ROSE asked "কী করাতে হবে?" — no question): what ROSE says */
export const AGENT_CALL_RULE = `\n\nCALLING A TEAM MEMBER: when he only says to call / bring / send MIRA, ARIN, ZAYAN or NAIRA (e.g. "মিরাকে ডাকো", "জায়ানকে পাঠাও"), say ONLY one short line like "ঠিক আছে, আমি মিরাকে ডেকে দিচ্ছি।" and stop — ask nothing, call no tool; the app brings her on screen and she talks with him herself. When he says "রোজকে ডাকো" / "ফিরে আসো", say only "এই তো আমি ফিরে এসেছি।".`;

/** ROSE's own live words "…মিরাকে ডেকে দিচ্ছি" → bring her (once per call) */
let lastSaidCall = '';
export function agentFromSaid(said: string) {
  const t = String(said || '');
  if (!/ডেকে দিচ্ছি|ডেকে দিলাম|ডাকছি|নিয়ে আসছি|আসছে|পাঠাচ্ছি|পাঠিয়ে দিচ্ছি|পাঠিয়ে দিলাম/.test(t)) return;
  const cur = talkAgent();
  const hit = NAMES.find(([id, re]) => id !== cur && re.test(t)); // another agent named by the one speaking now
  if (!hit || lastSaidCall === t) return;
  lastSaidCall = t;
  setTalkAgent(hit[0]);
}
