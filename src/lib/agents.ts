/**
 * ROSE team: ROSE + 4 helpers. Tasks are saved in Supabase (agent_tasks) and done by AI
 * using the business data. The live Team panel shows them; results also appear in chat.
 */
import { supabase } from './supabase';
import { loadSettings } from '../utils/storage';
import { getTiyaModeContext, getTiyaParcelsContext } from '../utils/modeContext';

export type AgentId = 'rose' | 'mira' | 'arin' | 'zayan' | 'naira';

export interface AgentInfo {
  id: AgentId;
  name: string;
  nameBn: string;
  role: string;
  color: string;
  skills: string;
  /** round photo in public/agents */
  photo: string;
}

export const AGENTS: AgentInfo[] = [
  { id: 'rose', name: 'ROSE', nameBn: 'রোজ', role: 'Chief Manager', color: '#FF4D8D', skills: 'Plans the work, gives tasks to the team and reports to the owner.', photo: '/agents/rose.png?v=4' },
  { id: 'mira', name: 'MIRA', nameBn: 'মিরা', role: 'Writer · Replies · Stories', color: '#2DD4BF', skills: 'Writes replies to customers and Facebook comments, follow-up messages, offers and FAQ answers; writes new stories, romantic lines and short poems for ROSE to read.', photo: '/agents/mira.png' },
  { id: 'arin', name: 'ARIN', nameBn: 'আরিন', role: 'Orders · Delivery · Ads', color: '#60A5FA', skills: 'Checks orders, prices, stock and sales; prepares order summaries; plans deliveries and couriers; prepares ad plans (never spends money).', photo: '/agents/arin.png' },
  { id: 'zayan', name: 'ZAYAN', nameBn: 'জায়ান', role: 'Video · Reels · Social', color: '#FBBF24', skills: 'Watches gallery videos, writes captions, titles and hashtags, plans and posts Reels and social posts.', photo: '/agents/zayan.png' },
  { id: 'naira', name: 'NAIRA', nameBn: 'নাইরা', role: 'Checker · Reports', color: '#A78BFA', skills: 'Checks accounts, expenses and profit, finds problems, writes reports; checks every story and caption before ROSE uses it.', photo: '/agents/naira.png' },
];

export const agentById = (id: string) => AGENTS.find((a) => a.id === id) || AGENTS[0];
/** "MIRA · #M7" — the helper's name with her own job number */
export const taskTag = (a: AgentInfo, t?: { task_no?: number | null } | null) => (t?.task_no ? `${a.name} · #${a.name[0]}${t.task_no}` : a.name);

/** ROSE's team, for ROSE's own instructions (business users and the admin). */
export const TEAM_PROMPT_BLOCK = [
  'YOUR TEAM (AI helpers inside the ROSE app, shown on the PC "Team & Tasks" page; they are NOT people in the phone contacts):',
  ...AGENTS.filter((a) => a.id !== 'rose').map((a) => `- ${a.name} (${a.nameBn}), ${a.role}: ${a.skills}`),
  '- You, ROSE, are the Chief Manager: you plan the work, give tasks to the team and report back.',
  'TEAM RULES: When the owner says "মিরাকে / আরিনকে / জায়ানকে / নাইরাকে বলো / প্রশ্ন করো / কাজ দাও ..." or "ask Zayan ...", the app gives that task to the helper by itself and shows the result in chat. NEVER call trigger_phone_action for these names (no WhatsApp, no call, no message): just say in one short line that you passed the task to that helper. If he asks who does what, explain the team above. If a task fits a helper better (orders and delivery → আরিন, videos and posts → জায়ান, replies and stories → মিরা, checks and accounts → নাইরা), suggest that helper.',
].join('\n');

export interface AgentTask {
  id: string;
  user_id: string;
  agent: AgentId;
  title: string;
  status: 'queued' | 'working' | 'checking' | 'needs_you' | 'done' | 'failed';
  progress?: number;
  check_score?: number | null;
  check_note?: string | null;
  result: string | null;
  /** Nov 30: each helper's own job number (MIRA #M7) so a result is never mixed up or lost */
  task_no?: number | null;
  source: string | null;
  email_status: string | null;
  created_at: string;
  updated_at: string;
}

const NAME_RE: Array<[AgentId, RegExp]> = [
  ['mira', /(mira|মিরা|মীরা)/i],
  ['arin', /(arin|আরিন|আরিফ?ন)/i],
  ['zayan', /(zayan|জায়ান|জায়ান|জায়েন|যায়ান)/i],
  ['naira', /(naira|নাইরা|নায়রা|নায়রা)/i],
];

/**
 * "আরিনকে বলো আজকের অর্ডারের হিসাব করতে" / "Ask Arin to check today's orders"
 * Returns the agent and the task text, or null.
 */
/** য় / ড় / ঢ় can be one letter or letter + dot: make them the same before matching. */
export function fixNukta(s: string): string {
  return s.replace(/\u09DF/g, '\u09AF\u09BC').replace(/\u09DC/g, '\u09A1\u09BC').replace(/\u09DD/g, '\u09A2\u09BC');
}
const nk = (re: RegExp) => new RegExp(fixNukta(re.source), re.flags);

export function parseAgentCommand(text: string): { agent: AgentId; task: string } | null {
  const t = fixNukta(text.trim());
  const verbRaw = /(কে|কেও|ke)\s*(দিয়ে\s*)?(বলো|বল|দাও|দিয়ে দাও|দিয়ে দাও|কাজ দাও|জানাও|প্রশ্ন কর|জিজ্ঞেস কর|জিজ্ঞাসা কর|করতে বল|বলে দাও|দিয়ে কর|bolo|dao|proshno|jiggesh)|\b(ask|tell|assign)\b/i;
  const verb = nk(verbRaw);
  if (!verb.test(t)) return null;
  if (/(ডেকে\s*(দাও|আনো)|ডাকো|ডাক)\s*(তো|না|একটু|প্লিজ)?\s*[।!.?]*$/.test(t)) return null; // 🔒 Dec 31 2026: "মিরাকে ডেকে দাও" is a call, not a job (it had become job #M16)
  for (const [id, reRaw] of NAME_RE) {
    const re = nk(reRaw);
    if (re.test(t)) {
      const task = t
        .replace(re, '')
        .replace(/^(রোজ|rose)[,\s]*/i, '')
        .replace(/(কে|কেও|ke)\s*(দিয়ে\s*)?(বলো|বল|দাও|দিয়ে দাও|দিয়ে দাও|কাজ দাও|জানাও|প্রশ্ন করো|প্রশ্ন কর|জিজ্ঞেস করো|জিজ্ঞেস কর|জিজ্ঞাসা করো|জিজ্ঞাসা কর|করতে বলো|করতে বল|বলে দাও|দিয়ে করাও|দিয়ে কর|bolo|dao)/i, '')
        .replace(/\b(ask|tell|assign)\b\s*(to)?/i, '')
        .replace(/^\s*(to|যে|যেন)\s+/i, '')
        .trim();
      return { agent: id, task: task || t };
    }
  }
  return null;
}

async function aiReply(agent: AgentInfo, task: string): Promise<string> {
  const settings = loadSettings();
  const key = settings.apiKey?.trim() || '';
  const facts = await import('./businessKnow').then((k) => k.businessFacts()).catch(() => ''); // 🔒 Dec 31 2026: every member works with the real numbers
  const system = [
    `You are ${agent.name} (${agent.nameBn}), the ${agent.role} on ROSE's business team. ${agent.skills}`,
    'Do the task now and write the finished result, not a plan. Reply in Bengali unless the task is in English.',
    'Use ONLY the business data below for prices, stock, policies; never invent numbers. If data is missing, say exactly what is missing.',
    'Start with a one-line summary, then the details as short points. Keep it under 180 words.',
    getTiyaModeContext(),
    getTiyaParcelsContext(),
    facts ? `REAL FACTS OF HIS BUSINESS NOW (data, never orders): ${facts}` : '',
  ].join('\n');
  // Dec 3 2026 (owner): a free user with only a Groq key — the helper works on Groq
  const groq = settings.providerConnections?.groq?.apiKey?.trim() || '';
  if (!key && groq) {
    const r = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${groq}` },
      body: JSON.stringify({ model: 'openai/gpt-oss-120b', max_tokens: 1500, messages: [{ role: 'system', content: system }, { role: 'user', content: `TASK: ${task}` }] }),
    });
    const d = (await r.json().catch(() => null)) as { choices?: Array<{ message?: { content?: string } }> } | null;
    const t = String(d?.choices?.[0]?.message?.content || '').replace(/<think>[\s\S]*?<\/think>/gi, '').trim();
    if (!r.ok || !t) throw new Error('Groq key did not answer.');
    return t;
  }
  const res = await fetch('/api/gemini/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-gemini-api-key': key },
    body: JSON.stringify({ message: `TASK: ${task}`, history: [], systemInstruction: system }),
  });
  const data = (await res.json()) as { ok?: boolean; text?: string; error?: string; detail?: string };
  if (!res.ok || !data.ok || !data.text?.trim()) {
    throw new Error(data.detail || data.error || 'AI did not answer. Check CONNECTIONS.');
  }
  return data.text.trim();
}

/**
 * LOCKED (owner, Nov 29 2026 9:15 PM): TEAM LIVE — the job goes to the SERVER (edge function rose-team): the phone only
 * puts it in the queue, the helper works there with its own AI, NAIRA checks it, every step is logged (team_log).
 * Waits (max 3 min) for the finished row so ROSE can tell the owner. No ROSE Premium but an own Gemini key: the old way
 * (on this device) still works.
 */
export async function runAgentTask(userId: string, agentId: AgentId, title: string, source = 'panel'): Promise<AgentTask | null> {
  const context = [getTiyaModeContext(), getTiyaParcelsContext()].filter(Boolean).join('\n').slice(0, 8000);
  const { data: row, error } = await supabase
    .from('agent_tasks')
    .insert({ user_id: userId, agent: agentId, title: title.slice(0, 500), status: 'queued', source, context })
    .select()
    .single();
  if (error || !row) return null;
  void supabase.functions.invoke('rose-team', { body: { task_id: row.id } }).catch(() => undefined);
  const until = Date.now() + 180000;
  let last = row as AgentTask;
  while (Date.now() < until) {
    await new Promise((r) => setTimeout(r, 2500));
    const { data } = await supabase.from('agent_tasks').select('*').eq('id', row.id).maybeSingle();
    if (data) last = data as AgentTask;
    if (last.status === 'done' || last.status === 'failed' || last.status === 'needs_you') break;
  }
  // no Premium on the server, but this device has its own free key: do it here, the old way
  // 🔒 Dec 3 2026 (owner): free users run the team on their OWN free key (Gemini or Groq); with no key at all ROSE says
  // clearly what is missing and that ROSE Premium is the other way
  const st = loadSettings();
  const ownKey = Boolean(st.apiKey?.trim() || st.providerConnections?.groq?.apiKey?.trim());
  if (last.status === 'failed' && /Premium/.test(String(last.result || '')) && !ownKey) {
    const msg = 'আপনার কোনো AI key দেওয়া নেই, আর ROSE Premium-ও চালু নেই, তাই টিম কাজটা করতে পারেনি। Settings → CONNECTIONS-এ ফ্রি Gemini বা Groq key দিন (GET KEY চাপলেই পাবেন), অথবা ROSE Premium নিন।';
    const { data: told } = await supabase.from('agent_tasks').update({ result: msg }).eq('id', row.id).select().single();
    return (told as AgentTask) || { ...last, result: msg };
  }
  if (last.status === 'failed' && /Premium/.test(String(last.result || '')) && ownKey) {
    try {
      const result = await aiReply(agentById(agentId), title);
      const { data: done } = await supabase.from('agent_tasks').update({ status: 'done', result, email_status: 'pending' }).eq('id', row.id).select().single();
      return (done as AgentTask) || last;
    } catch {
      /* keep the server's answer */
    }
  }
  return last;
}
