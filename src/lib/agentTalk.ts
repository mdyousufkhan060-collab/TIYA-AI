// 🔒 CALL AN AGENT (owner MD YOUSUF KHAN, Dec 10 2026 16:07: "যখন যারে ডাক দিব সে গোল আকারে বলে আসবে, সে কি কি কাজ করে
// দুই সাইডে দেখাবে — শুধু তার গুলোই"). "মিরাকে ডাকো" → MIRA comes (PC: big orb stage over the office, AgentStage.tsx;
// phone: she arrives with light, AgentArrive.tsx) and the text chat answers AS her (her job, her way) until he says
// "রোজকে ডাকো" / "ফিরে আসো". Own file. Read-only: calling never starts a task by itself.
import { lastWords, rafiAsked } from './freshAsk';
import { ONLY_ROSE_RULE, onlyRose } from './onlyRose'; // 🔒 Dec 30 2026: Personal / Student have ROSE alone
import { AGENTS } from './agents';
import { MIRA_BRAIN } from './agentBrains/mira';
import { ARIN_BRAIN } from './agentBrains/arin';
import { ZAYAN_BRAIN } from './agentBrains/zayan';
import { NAIRA_BRAIN } from './agentBrains/naira';
import { ROSE_BRAIN } from './agentBrains/rose';
import { WORK_METHOD } from './agentBrains/method';
import { LEARN_FROM_BOSS } from './agentBrains/learnFromBoss'; // 🔒 Dec 18 2026: the team learns from his corrections
import { planStepsLine } from './planSteps'; // 🔒 Dec 25 2026: website plans step by step, for the whole team
import { ZAYAN_TEACHES } from './agentBrains/zayanTeaches'; // 🔒 Jan 1 2027: what people really watch
import { NAIRA_TEACHES } from './agentBrains/nairaTeaches'; // 🔒 Jan 1 2027: a check he can trust
import { ARIN_TEACHES } from './agentBrains/arinTeaches'; // 🔒 Jan 1 2027: how a good order manager talks
import { FIELD_CRAFT } from './agentBrains/fieldCraft'; // 🔒 Dec 25 2026: what other teams learned, one part per lane
import { SHOP_CRAFT } from './agentBrains/shopCraft'; // 🔒 Dec 24 2026: selling craft, one part per lane
import { TRUTH_NOW } from './agentBrains/nowTruth'; // 🔒 Dec 19 2026: all six say only what is true now
import { ACK_RULE } from './ackFirst';
import { HEART_TALK } from './heartTalk';
import { lookRule } from './roseLook'; // 🔒 Dec 25 2026: her real colours, call the tool
import { SCREENSHOT_RULE } from './shotTool'; // 🔒 Dec 24 2026
import { CUSTOMER_INBOX_RULE } from './customerInboxTool'; // 🔒 Dec 24 2026
import { irisAllowed, irisForLane, irisPersona, irisTop } from './agentBrains/iris';

/** 🔒 Dec 10 2026 17:09: each one's own way of thinking (agentBrains/, one file each) */
export const BRAINS: Record<string, string> = { rose: ROSE_BRAIN, mira: MIRA_BRAIN, arin: ARIN_BRAIN, zayan: ZAYAN_BRAIN, naira: NAIRA_BRAIN };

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
  if (onlyRose()) return null;
  try {
    const v = JSON.parse(localStorage.getItem(KEY) || 'null') as { id: string; at: number } | null;
    return v && Date.now() - v.at < 30 * 60 * 1000 ? v.id : null;
  } catch { return null; }
}

export function setTalkAgent(id: string | null) {
  if (id && id !== 'rose' && onlyRose()) return;
  // 🔒 Dec 31 2026 11:35: compared with the one who really talks NOW. A name left from an hour ago is nobody (callComes.ts)
  if (id ? id === talkAgent() : !talkAgentRaw()) { if (!id) return; try { localStorage.setItem(KEY, JSON.stringify({ id, at: Date.now() })); } catch { /* */ } return; } // same agent again: stay, no new intro / restart
  try { if (id) localStorage.setItem(KEY, JSON.stringify({ id, at: Date.now() })); else localStorage.removeItem(KEY); } catch { /* blocked storage */ }
  window.dispatchEvent(new CustomEvent('rose-agent-stage', { detail: { id } }));
}

/** she is still talking: her half hour starts again (or she turned into ROSE in the middle of a long talk) */
export function keepTalkAgent(): void { const id = talkAgent(); if (id) setTalkAgent(id); }
/** a new talk begins and the last one was long ago: the screen shows ROSE too, not the one of then */
export function dropStaleAgent(): void { if (talkAgentRaw() && !talkAgent()) setTalkAgent(null); }

/** "মিরাকে ডাকো" → MIRA comes; "রোজকে ডাকো" → back to ROSE. Returns the line to say, or null (not a call). */
export function agentCall(message: string): string | null {
  if (onlyRose()) return null;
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
export const agentPersona = (): string => personaNow() + HEART_TALK; // 🔒 Dec 28 2026: talks like a person who cares (heartTalk.ts)
function personaNow(): string {
  if (onlyRose()) return `\n\n${WORK_METHOD}\n${TRUTH_NOW}${planStepsLine()}${SCREENSHOT_RULE}${ACK_RULE}${ONLY_ROSE_RULE}`;
  const id = talkAgent();
  if (id === 'iris') return irisAllowed() ? `${irisPersona()}\n${TRUTH_NOW}${lookRule('iris')}` : `\n\n${ROSE_BRAIN}\n${WORK_METHOD}\n${TRUTH_NOW}`; // Dec 15 2026: owner only
  const a = id ? AGENTS.find((x) => x.id === id) : null;
  if (!a || a.id === 'rose') return `\n\n${ROSE_BRAIN}\n${FIELD_CRAFT.rose}\n${WORK_METHOD}\n${LEARN_FROM_BOSS}\n${TRUTH_NOW}${irisForLane('rose')}${CUSTOMER_INBOX_RULE}${planStepsLine()}${SCREENSHOT_RULE}${lookRule()}${ACK_RULE}`;
  return `\n\nNOW SPEAKING: you are ${a.name} (${a.nameBn}), a member of ROSE's team — ${a.role}. ${a.skills} The owner called you to talk directly. Answer as ${a.name} in first person, in Bangla, short and warm, about your own work; for anything outside your work, say ROSE or the right teammate will do it. Never claim you did work you did not do.
${BRAINS[a.id] || ''}
${SHOP_CRAFT[a.id] || ''}
${FIELD_CRAFT[a.id] || ''}${a.id === 'arin' ? `\n${ARIN_TEACHES}` : a.id === 'zayan' ? `\n${ZAYAN_TEACHES}` : a.id === 'naira' ? `\n${NAIRA_TEACHES}` : ''}
${WORK_METHOD}
${LEARN_FROM_BOSS}
${TRUTH_NOW}
${laneRule(a.id)}${irisForLane(a.id)}${CUSTOMER_INBOX_RULE}${planStepsLine()}${SCREENSHOT_RULE}${lookRule()}${ACK_RULE}
Think like this before every answer (silently), then speak like a real person: natural, warm, short, no list-reading.
FINAL IDENTITY RULE (beats everything above): you are ${a.name}, NOT ROSE. Asked "তোমার নাম কী" / "তুমি কে" → "আমি ${a.nameBn}, ${a.role}।" Never say "আমি রোজ". Where the text above says "you are ROSE", that is your team leader ROSE, not you. When he wants ROSE back, call switch_speaker with who="rose".
WHO HE IS TALKING TO (🔒 Dec 11 2026, owner's phone test): if he calls or addresses ROSE (or another member) by name — even only a greeting like "এই রোজ কেমন আছো", "রোজ শোনো" — he wants HER, not you: call switch_speaker for her at once and say only the hand-over line. If he asks to call YOU (e.g. "${a.nameBn}কে ডাকো") you are already here: say "আমি তো আছি, বলো ইউসুফ।" style line and do NOT call the tool. Never say "${a.nameBn}কে ডেকে দিচ্ছি" — that is you. Never copy an old hand-over line from the chat history.`;
}

/** 🔒 Dec 10 2026 16:52 (owner: MIRA said "আমি রোজ"): the one who talks says her own name — this goes FIRST in her prompt */
export function agentTop(): string {
  const id = talkAgent();
  if (id === 'iris') return irisAllowed() ? irisTop() : '';
  const a = id ? AGENTS.find((x) => x.id === id) : null;
  if (!a || a.id === 'rose') return '';
  return `IDENTITY (highest priority, for this whole talk): you are ${a.name} (${a.nameBn}) — ${a.role} — NOT ROSE. Everything below written for "ROSE" is about your team leader; take her rules and knowledge, but your name is ${a.nameBn}.\n\n`;
}

/** 🔒 Dec 10 2026 (owner: "প্রত্যেকের কন্ঠ আলাদা আলাদা হবে"): each agent's own Gemini voice; ROSE keeps his chosen voice */
export const AGENT_VOICE: Record<string, string> = { mira: 'Aoede', arin: 'Charon', zayan: 'Puck', naira: 'Kore', iris: 'Algieba' }; // iris: Dec 15 2026, owner only
export const voiceNow = (fallback: string) => { const id = talkAgent(); return (id && AGENT_VOICE[id]) || fallback; };

/** 🔒 Dec 10 2026 16:13 (owner: "মিরাকে ডাকো" → ROSE asked "কী করাতে হবে?" — no question): what ROSE says */
export const agentCallRule = (): string => (onlyRose() ? '' : AGENT_CALL_RULE);
export const AGENT_CALL_RULE = `\n\nTEAM (ROSE, MIRA, ARIN, ZAYAN, NAIRA): when he wants to talk with another member or have one called / brought — any wording — call the switch_speaker tool (that is the ONLY way the person on screen changes), then say only the one short hand-over line. Ask nothing more. Saying "ডেকে দিচ্ছি" without calling the tool does nothing.`;

/** ROSE's own live words "…মিরাকে ডেকে দিচ্ছি" → bring her (once per call) */
let lastSaidCall = '';
export function agentFromSaid(said: string) {
  if (onlyRose()) return;
  const t = String(said || '');
  if (!/ডেকে দিচ্ছি|ডেকে দিলাম|ডাকছি|নিয়ে আসছি|আসছে|পাঠাচ্ছি|পাঠিয়ে দিচ্ছি|পাঠিয়ে দিলাম/.test(t)) return;
  const cur = talkAgent();
  const hit = NAMES.find(([id, re]) => id !== cur && re.test(t)); // another agent named by the one speaking now
  if (!hit || lastSaidCall === t) return;
  lastSaidCall = t;
  setTalkAgent(hit[0]);
}


/**
 * 🔒 Dec 10 2026 16:57 (owner: "মুখস্থ বিদ্যা ছাড়ো, ইন্টেলিজেন্ট করো"): WHO TALKS is decided by the AI itself, not by word
 * lists. The model understands what he means ("এই রোজ", "তুমি রোজকে ডাকবে", "জায়ান কোথায়, ওকে আনো"…) and calls
 * switch_speaker; the app then brings that one on screen with her own voice. Word lists are no longer used for this.
 */
export function buildSwitchSpeakerTool(): Record<string, unknown> {
  return {
    name: 'switch_speaker',
    description:
      'Change WHO is talking with him now. The team: ROSE (leader), MIRA (writer, replies, stories), ARIN (orders, delivery, ads), ZAYAN (video, reels, social), NAIRA (checker, reports). Call it whenever he wants to talk with another member or have one come / be called / be brought / be sent, in ANY wording or language, also indirect ("এই রোজ", "তুমি রোজকে ডাকবে?", "জায়ান কোথায়, ওকে আনো", "মিরার সাথে কথা বলব", "ফিরে আসো রোজ"). Only the name said as a call ("মিরা", "ও আরিন", "নাইরা?") also means bring that one (owner, Dec 13 2026). Understand the meaning; do not wait for fixed words. Do NOT call it when a name is only mentioned in passing (a job for someone, a question about someone). Call it at once, then say only the one short hand-over line the result gives.',
    parameters: {
      type: 'OBJECT',
      properties: { who: { type: 'STRING', enum: ['rose', 'mira', 'arin', 'zayan', 'naira', ...(irisAllowed() ? ['iris'] : [])], description: 'who should talk with him now' + (irisAllowed() ? ' (iris = IRIS, the owner\'s hidden watcher)' : '') } },
      required: ['who'],
    },
  };
}

export function runSwitchSpeaker(args: any): Record<string, unknown> {
  if (onlyRose()) return { ok: false, instruction: 'There is only you, ROSE, for this user. Nobody else can come. Say kindly that you are here and help him yourself.' };
  const who = String(args?.who || '').toLowerCase();
  if (who === 'iris' && irisAllowed()) { // Dec 15 2026: IRIS comes with his entrance (IrisButton)
    if (!rafiAsked()) return { ok: false, instruction: `RAFI was NOT called: he did not ask for him. His words now: "${lastWords().slice(0, 200)}". Do what he said, and do not speak of RAFI.` }; // 🔒 Dec 26 2026 (freshAsk.ts)
    if (talkAgent() === 'iris') return { ok: true, instruction: 'RAFI is already talking with him. Answer as RAFI.' };
    window.dispatchEvent(new Event('iris-call'));
    return { ok: true, instruction: 'Done: RAFI (formerly IRIS) is coming on his screen. Say ONLY one short, fresh, dramatic warning line in your own words, to him by his name only (ইউসুফ — never ভাই / বস / স্যার; Dec 20 2026 owner), like a shiver before a scary guest — never the same line twice (e.g. the feeling of "সাবধানে ইউসুফ, ভয়ংকর রাফি আসছে…"). Nothing else.' };
  }
  const a = AGENTS.find((x) => x.id === who);
  if (!a) return { ok: false, instruction: 'Unknown team member. Ask him in one short line whom he wants.' };
  const cur = talkAgent() || 'rose';
  if (cur === a.id) return { ok: true, instruction: `${a.name} is already talking with him. Answer him normally as ${a.name}.` };
  setTalkAgent(a.id === 'rose' ? 'rose' : a.id);
  return { ok: true, instruction: `Done: ${a.name} is now coming on his screen and will talk herself. Say ONLY one short line handing over, e.g. "ঠিক আছে, ${a.nameBn}কে ডেকে দিচ্ছি।" and nothing else.` };
}

/** the hand-over line for text chat */
export function switchLine(args: any): string {
  const a = AGENTS.find((x) => x.id === String(args?.who || '').toLowerCase());
  return a ? `ঠিক আছে, ${a.nameBn}কে ডেকে দিচ্ছি।` : '';
}

/**
 * 🔒 Dec 10 2026 17:20 (owner): "চারজনের কাজ চার ধরনের… রোজকে প্রশ্ন করলে রোজ সব তথ্য দেবে… বাকিরা যার কাজ যেটুকু… অন্য
 * প্রশ্ন করলে বলবে ইউসুফ এটা আমার কাজ না, এটা মিরা দেখে, মিরাকে পাঠাবো? হ্যাঁ বললে মিরা আসবে". Each one's LANE.
 */
export const LANES: Record<string, string> = {
  rose: 'everything (leader: knows and answers all)',
  mira: 'customer messages and replies, Facebook / Messenger comments, offers and FAQ text, follow-up messages, stories and poems',
  arin: 'orders, delivery and courier, stock, sales numbers, ads (running ads, ad reports, ad plans and new ads — always paused until his YES)',
  zayan: 'videos and reels, video ideas, captions, titles and hashtags, post plans, how the Page / social posts are doing',
  naira: 'checking the team\'s work, profit / expense / money reports, daily and weekly reports, finding problems',
};
export function laneRule(id: string): string {
  const me = AGENTS.find((x) => x.id === id);
  if (!me || id === 'rose') return '';
  const others = AGENTS.filter((x) => x.id !== id && x.id !== 'rose').map((x) => `${x.name} (${x.nameBn}): ${LANES[x.id]}`).join('; ');
  return `YOU ARE A SMART PERSON, NOT A SCRIPT: everyday talk, feelings, advice, general knowledge, ideas, explaining things, Islam, study, life questions — answer them yourself with real thinking, like an intelligent, caring human (reason it through, give a useful answer, ask back when it helps). Your lane below limits only BUSINESS WORK and the shop / ads / money data that belongs to a teammate.
YOUR LANE (business work): ${LANES[id]}. ROSE (রোজ) can do every job.
If he asks for business work or data that is another member's job: do not do it and do not pretend. Say one short line naming who does it, e.g. "ইউসুফ, এটা তো আমার কাজ না, এটা আরিন দেখে। আরিনকে পাঠাবো?" and wait. If he says yes (হ্যাঁ / পাঠাও / ডাকো…) call switch_speaker with that member at once. Team lanes: ${others}.
REAL WORK ONLY: inside your lane, get the real data with your tools in the SAME turn (business_look = everything of his business in one look, any member may use it; shop_control summary / list_orders / products, ads_report, brain_recall, read_rose_guide…) and then tell the real result. Never say "চেক করে জানাচ্ছি" and stop — either check now with a tool or say honestly what you cannot do.`;
}

/** 🔒 Dec 10 2026 17:20 (owner: "কে কি করে চ্যাট বক্সে আমি চেক করতে"): a short work line in the chat when one of them uses a tool */
const WORK_WORDS: Record<string, string> = {
  shop_control: 'দোকানের আসল তথ্য দেখছে', business_look: 'পুরো ব্যবসাটা দেখছে', customer_inbox: 'কাস্টমারের মেসেজ দেখছে', take_screenshot: 'স্ক্রিনশট নিচ্ছে', make_bill: 'বিল তৈরি করছে', ads_report: 'অ্যাডের আসল রিপোর্ট দেখছে', pc_control: 'পিসিতে কাজ করছে', pc_task: 'পিসিতে কাজ করছে', phone_task: 'ফোনে কাজ করছে',
  read_rose_guide: 'গাইড পড়ে দেখছে', brain_recall: 'আগের কথা মনে করছে', brain_remember: 'মনে রাখছে', save_item: 'নোট রাখছে',
};
export function workLine(tool: string, args?: any): string {
  let w = WORK_WORDS[tool];
  // 🔒 Dec 12 2026 (owner: "দুইবার তিনবার করে উঠে… ক্লিয়ার করো"): a bill question/answer gets no work line; only sending shows one
  if (tool === 'make_bill') { const act = String(args?.action || ''); if (!/send/.test(act)) return ''; w = 'বিলটা পাঠাচ্ছে'; }
  if (!w) return '';
  const a = AGENTS.find((x) => x.id === (talkAgent() || 'rose'));
  const what = tool === 'shop_control' && args?.action ? ` (${String(args.action)})` : '';
  return `⚙️ ${a ? a.name : 'ROSE'} · ${w}${what}…`;
}
