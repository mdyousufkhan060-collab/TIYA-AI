// 🔒 LOCKED (owner MD YOUSUF KHAN, Dec 9 2026 11:31 — "খরচ কমাও", task 3): Gemini Live bills the WHOLE prompt again on
// every turn. ROSE's voice prompt was ~98,000 letters (all guide files every turn) → about $1 a minute. Now live voice
// keeps only the core (who ROSE is, his tone, language, phone actions, the user's own mode) and reads any other guide
// file only when a question needs it, through the read_rose_guide tool. The files themselves are unchanged; the text
// chat and the standard voice still get them as before. Own file.
import { GUIDE_TOPICS, guideByTopic } from '../roseGuides';
import { socialGuidesFor } from '../socialGuides';
import { websiteGuidesFor } from '../websiteGuides';
import { knowledgeFor } from './liveKnowledge';
import { getTiyaMode } from '../modeContext';
import { ROSE_BRAIN } from './roseBrain';
import { COMMENT_SAFETY } from './commentSafety';
import { TEAM_REPORT } from './teamReport';
import { PAGE_INBOX } from './pageInbox';
import { TEAM_IDEAS } from './teamIdeas';
import { OWNER_PHONE_RULES } from './ownerPhoneRules';
import { PLACE_FILES, type PlaceTopic } from './places'; // 🔒 Jan 1 2027 15:06: Bangladesh and the world
import { DEMO_SHOPS_FILE } from '../../lib/liveShort';

/** Marks the parts of the voice prompt: GUIDE = full files (standard voice only), LIVE = short core (live voice only). */
export const G_OPEN = '⟦G⟧';
export const G_CLOSE = '⟦/G⟧';
export const L_OPEN = '⟦L⟧';
export const L_CLOSE = '⟦/L⟧';
export const guideMark = (s: string) => (s ? `${G_OPEN}${s}${G_CLOSE}` : '');
export const liveMark = (s: string) => (s ? `${L_OPEN}${s}${L_CLOSE}` : '');

const cutBlocks = (t: string, open: string, close: string) => t.split(open).map((x, i) => (i === 0 ? x : x.split(close).slice(1).join(close))).join('');
const unwrap = (t: string, open: string, close: string) => t.split(open).join('').split(close).join('');

/** For Gemini Live (billed per turn): drop the full guide files, keep the short core. */
export function promptForLive(prompt: string): string {
  return unwrap(cutBlocks(prompt, G_OPEN, G_CLOSE), L_OPEN, L_CLOSE);
}
/** For the standard voice / text: the full prompt exactly as before (the short core is not needed). */
export function promptForTurns(prompt: string): string {
  return unwrap(cutBlocks(prompt, L_OPEN, L_CLOSE), G_OPEN, G_CLOSE);
}

const EXTRA: Record<string, string> = {
  demo_shops: 'our 16 ready shop designs: what each one can sell, which one fits some goods', // 🔒 Dec 28 2026 13:57
  facebook: 'Facebook app on the phone (comments, messages, moving inside)', youtube: 'YouTube app on the phone', instagram: 'Instagram app on the phone', tiktok: 'TikTok app on the phone',
  website_admin: 'myrosebd.com store admin, products, banners, design, orders', landing_pages: 'shop landing pages for ads (Website › 5.4): designs, edit, order form', rose_brain: 'how ROSE understands PC jobs, WORK HABITS, QUIET MODE, MY VOICE, noise', news: 'world news / AI tools news',
  comment_safety: 'rules for comment work on the phone (no comments, wrong post, safety)', team_work: 'team reports and team ideas (how the helpers report and suggest ideas)', page_inbox: 'PAGE INBOX · LIVE (Facebook Page messages inside ROSE)', speak_to_someone: 'when he asks you to tell or explain something to another person near him', phone_control: 'his phone from ROSE Android: phone settings, screen control, moving inside Facebook/YouTube/TikTok/Instagram, comment replies, reading/replying messages',
};
const TOPICS: Record<string, string> = { ...GUIDE_TOPICS, ...EXTRA, ...Object.fromEntries(Object.entries(PLACE_FILES).map(([k, v]) => [k, v.about])) };

export const GUIDE_INDEX = `ROSE GUIDE FILES (read on demand): your full guide files are NOT in this prompt. Before you explain or do anything about one of these topics, FIRST call read_rose_guide with the topic names, then answer only from what it returns — never guess a button, bar, price or step. Do not say you are reading a file; just answer. Simple talk, feelings, calls, messages, songs and opening apps need no file.
TOPICS: ${Object.entries(TOPICS).map(([k, v]) => `${k} = ${v}`).join('; ')}.
QUIET MODE (Dec 9 2026): when he says "চুপ থাকো / কথা বন্ধ করো / স্টপ থাকো" (not about a video or song), reply with ONE short line only: "ঠিক আছে, চুপ থাকলাম। দরকার হলে 'রোজ' বলে ডাকবেন।" — the app then rests and wakes when he says রোজ.`;

export function buildRoseGuideTool(): Record<string, unknown> {
  return {
    name: 'read_rose_guide',
    description: "Reads ROSE's own guide files by topic name (see ROSE GUIDE FILES in your instructions). Call it before answering about plans, prices, website/store admin, orders, Order Shield, social apps, ads, PC, Settings/Admin bars or what ROSE can do.",
    parameters: {
      type: 'OBJECT',
      properties: { topics: { type: 'ARRAY', items: { type: 'STRING', enum: Object.keys(TOPICS) }, description: 'One to three topic names.' } },
      required: ['topics'],
    },
  };
}

const MAX = 12000;
/** The guide files for the topics asked, at most ~12,000 letters. */
export function runRoseGuide(args: unknown, isOwner: boolean): { ok: boolean; guide: string } {
  const raw = (args as { topics?: unknown; topic?: unknown })?.topics ?? (args as { topic?: unknown })?.topic;
  const topics = (Array.isArray(raw) ? raw : [raw]).map((x) => String(x || '').trim()).filter((x) => x in TOPICS).slice(0, 3);
  const mode = getTiyaMode();
  const texts = topics.map((t) => {
    if (t in PLACE_FILES) return PLACE_FILES[t as PlaceTopic].body;
    if (t === 'facebook' || t === 'youtube' || t === 'instagram' || t === 'tiktok') return socialGuidesFor(t, 'chat');
    if (t === 'website_admin') return websiteGuidesFor('website admin design how');
    if (t === 'demo_shops') return DEMO_SHOPS_FILE;
    if (t === 'landing_pages') return websiteGuidesFor('website landing'); // Dec 9 2026
    if (t === 'rose_brain') return ROSE_BRAIN;
    if (t === 'phone_control') return OWNER_PHONE_RULES;
    if (t === 'comment_safety') return COMMENT_SAFETY;
    if (t === 'team_work') return `${TEAM_REPORT}\n\n${TEAM_IDEAS}`;
    if (t === 'page_inbox') return PAGE_INBOX;
    if (t === 'speak_to_someone') return 'SPEAKING TO SOMEONE NEAR THE USER: when he asks you to tell or explain something to another person who is with him ("ওকে বলো", "ইয়াসিনকে বুঝিয়ে বলো", "আমার হয়ে বলো"), that person is listening now. Speak DIRECTLY to that person by name, in your own words, as a caring elder sister / teacher would, with real concrete help (what to do today, a tiny plan, a reason that touches the heart). Never support hitting or scolding a child; gently suggest a kinder way.';
    if (t === 'news') return knowledgeFor('news ai tools খবর', isOwner);
    return guideByTopic(t, mode, isOwner);
  }).filter(Boolean);
  const out = texts.join('\n\n').slice(0, MAX);
  return out ? { ok: true, guide: out } : { ok: false, guide: 'No guide file for this. Answer from what you know about ROSE, honestly; if unsure, say so.' };
}
