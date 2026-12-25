/**
 * 🔒 Dec 25 2026 (owner MD YOUSUF KHAN 22:55, 23:21 "হ্যাঁ", 23:25 "কমপ্লিট করো এভাবে"): the NEW coloured look.
 * - look: 'new' (coloured home + own entry scene for each one) or 'old' (the neon home of Dec 22 + AgentStage, unchanged).
 *   "পুরাতন রূপে ফিরে আসো" → old · "নতুন রূপে আসো" → new.
 * - colour: three for each member; the chosen one stays (also after closing the app) until he asks for another.
 * Saved on this device only (localStorage). No server, no table. Own file.
 * Two ways in: the AI's own tool (change_look, any wording) and, for the voices without tools, his plain words (lookFromWords).
 */
import { useEffect, useState } from 'react';
import { talkAgent } from './agentTalkNow';
import { irisAllowed } from './agentBrains/iris';

export type LookId = 'rose' | 'mira' | 'arin' | 'zayan' | 'naira' | 'iris';
type Col = { en: string; bn: string; hex: string };
export const LOOK_COLORS: Record<LookId, [Col, Col, Col]> = {
  rose: [{ en: 'pink', bn: 'গোলাপি', hex: '#FF2E93' }, { en: 'blue', bn: 'নীল', hex: '#2F8BFF' }, { en: 'gold', bn: 'সোনালি', hex: '#F5B301' }],
  mira: [{ en: 'teal', bn: 'ফিরোজা', hex: '#2DD4BF' }, { en: 'green', bn: 'সবুজ', hex: '#22C55E' }, { en: 'peach', bn: 'পিচ', hex: '#FF8A65' }],
  arin: [{ en: 'orange', bn: 'কমলা', hex: '#FF8A1F' }, { en: 'blue', bn: 'নীল', hex: '#3B9BFF' }, { en: 'green', bn: 'সবুজ', hex: '#10B981' }],
  zayan: [{ en: 'yellow', bn: 'হলুদ', hex: '#FBBF24' }, { en: 'orange', bn: 'কমলা', hex: '#FB7A1E' }, { en: 'sky', bn: 'আকাশি', hex: '#38BDF8' }],
  naira: [{ en: 'violet', bn: 'বেগুনি', hex: '#A78BFA' }, { en: 'pink', bn: 'গোলাপি', hex: '#F472B6' }, { en: 'gold', bn: 'সোনালি', hex: '#EAB308' }],
  iris: [{ en: 'red', bn: 'রক্ত লাল', hex: '#E11D1D' }, { en: 'fire', bn: 'আগুন কমলা', hex: '#FF5A1F' }, { en: 'green', bn: 'ভূতুড়ে সবুজ', hex: '#2BE36B' }],
};
const NAME_BN: Record<LookId, string> = { rose: 'রোজ', mira: 'মিরা', arin: 'আরিন', zayan: 'জায়ান', naira: 'নাইরা', iris: 'রাফি' };
const isId = (v: unknown): v is LookId => typeof v === 'string' && Object.prototype.hasOwnProperty.call(LOOK_COLORS, v);

const K_LOOK = 'rose_look';
const K_COL = 'rose_look_colors';
const EV = 'rose-look';
const get = (k: string) => { try { return localStorage.getItem(k); } catch { return null; } };
const put = (k: string, v: string) => { try { localStorage.setItem(k, v); } catch { /* blocked storage */ } };

export const lookNow = (): 'new' | 'old' => (get(K_LOOK) === 'old' ? 'old' : 'new');
function picks(): Record<string, number> { try { const v = JSON.parse(get(K_COL) || '{}'); return v && typeof v === 'object' ? v : {}; } catch { return {}; } }
export function lookPick(id: LookId): number { const n = Number(picks()[id]); return n === 1 || n === 2 ? n : 0; }
export const lookColor = (id: string): string => (isId(id) ? LOOK_COLORS[id][lookPick(id)].hex : LOOK_COLORS.rose[0].hex);

export function setLook(v: 'new' | 'old') {
  if (v === lookNow()) return;
  put(K_LOOK, v);
  window.dispatchEvent(new CustomEvent(EV, { detail: { look: v } }));
}
export function setLookColor(id: LookId, n: number) {
  if (!LOOK_COLORS[id]?.[n]) return;
  const same = lookPick(id) === n && lookNow() === 'new';
  put(K_COL, JSON.stringify({ ...picks(), [id]: n }));
  put(K_LOOK, 'new'); // a colour belongs to the new look
  if (!same) window.dispatchEvent(new CustomEvent(EV, { detail: { look: 'new', id, color: LOOK_COLORS[id][n].hex } }));
}

/** 'new' / 'old', and a redraw when a colour changes */
export function useRoseLook(): 'new' | 'old' {
  const [, turn] = useState(0);
  useEffect(() => {
    const on = () => turn((n) => n + 1);
    window.addEventListener(EV, on);
    return () => window.removeEventListener(EV, on);
  }, []);
  return lookNow();
}

// ---------- his plain words (every voice, also without tools) ----------
const COLOR_WORDS: Array<[RegExp, string[]]> = [
  [/আগুন/, ['fire']], [/ভূতুড়ে|ভুতুড়ে|ভূতুড়ে|ভুতুড়ে/, ['green']],
  [/গোলাপি|গোলাপী|পিংক|পিঙ্ক|\bpink\b/i, ['pink']], [/আকাশি|আকাশী|আসমানি|\bsky\b/i, ['sky', 'blue']],
  [/নীল|ব্লু|\bblue\b/i, ['blue', 'sky']], [/সোনালি|সোনালী|গোল্ডেন|গোল্ড|\bgold(en)?\b/i, ['gold', 'yellow']],
  [/ফিরোজা|টিল|\bteal\b/i, ['teal']], [/সবুজ|গ্রিন|গ্রীন|\bgreen\b/i, ['green']], [/পিচ|\bpeach\b/i, ['peach']],
  [/কমলা|অরেঞ্জ|\borange\b/i, ['orange', 'fire', 'peach']], [/হলুদ|ইয়েলো|ইয়েলো|\byellow\b/i, ['yellow', 'gold']],
  [/বেগুনি|বেগুনী|পার্পল|ভায়োলেট|\b(violet|purple)\b/i, ['violet']], [/লাল|রেড|\bred\b/i, ['red', 'pink']],
];
const WHO: Array<[LookId, RegExp]> = [
  ['mira', /মিরা|মীরা|\bmira\b/i], ['arin', /আরিন|\barin\b/i], ['zayan', /জায়ান|জায়ান|\bzayan\b/i], ['naira', /নাইরা|নায়রা|নায়রা|\bnaira\b/i],
  ['iris', /রাফি|রাফী|\brafi\b/i], ['rose', /রোজ|\brose\b/i],
];
/** another thing's colour (shop, picture, text …) is not ROSE's own colour */
const OTHER = /(দোকান|ওয়েব|ওয়েব|সাইট|ব্যানার|ছবি|ভিডিও|লেখা|টেক্সট|বাটন|জামা|শার্ট|হুডি|প্যান্ট|কাপড়|পণ্য|প্রোডাক্ট|লোগো|থিম|থাকলে|কত|দাম|আছে|\bshop\b|\bsite\b|\bproduct\b)/i;

export type LookAsk = { look?: 'new' | 'old'; id?: LookId; pick?: number };
export function lookFromWords(said: string, now: string = talkAgent() || 'rose'): LookAsk | null {
  const t = String(said || '').normalize('NFC').trim();
  if (!t || t.length > 90 || OTHER.test(t)) return null;
  if (/(পুরাতন|পুরনো|পুরানো|পুরোনো|আগের)\s*(রূপ|রুপ|লুক|স্ক্রিন|চেহারা|পর্দা|সাজ|ডিজাইন)/.test(t) && /(আসো|এসো|যাও|দাও|আনো|দেখাও|ফির|করো|চাই)/.test(t)) return { look: 'old' };
  if (/(নতুন|রঙিন|রঙ্গিন)\s*(রূপ|রুপ|লুক|স্ক্রিন|চেহারা|পর্দা|সাজ|ডিজাইন)/.test(t) && /(আসো|এসো|যাও|দাও|আনো|দেখাও|ফির|করো|চাই)/.test(t)) return { look: 'new' };
  const hit = COLOR_WORDS.find(([re]) => re.test(t));
  if (!hit || !/(রঙ|রং|কালার|\bcolou?r\b)/i.test(t) || !/(আসো|এসো|আসতে|হও|হয়ে|হয়ে|বদল|পাল্ট|ফির|সাজো|ধরো|come|change)/i.test(t)) return null;
  const who = WHO.find(([, re]) => re.test(t))?.[0] || (isId(now) ? now : 'rose');
  // "রোজ, মিরাকে সবুজ রঙে আসতে বলো" → MIRA (listed before ROSE)
  if (who === 'iris' && !irisAllowed()) return null;
  for (const en of hit[1]) { const n = LOOK_COLORS[who].findIndex((c) => c.en === en); if (n >= 0) return { id: who, pick: n }; }
  return { id: who, pick: -1 };
}

export function applyLook(a: LookAsk): boolean {
  if (a.id && a.pick !== undefined && a.pick >= 0) { setLookColor(a.id, a.pick); return true; }
  if (a.look) { setLook(a.look); return true; }
  return false;
}

// ---------- what SHE says ----------
/**
 * 🔒 Dec 25 2026 23:42 (owner's PC picture: ROSE said "একদম নীল রঙে আসলাম" but stayed pink): the voice sometimes only SAYS it and
 * never calls change_look. Her own finished words ("…রঙে আসলাম / এলাম / হয়ে গেছি") now make it true.
 */
const CAME = /(আসলাম|এলাম|এসেছি|এসে গেছি|এসে গেলাম|হয়ে গেছি|হয়ে গেছি|হয়ে গেলাম|হয়ে গেলাম|হলাম|সাজলাম|সেজেছি|বদলে নিলাম|বদলে ফেললাম|পাল্টে নিলাম|ধরলাম)/g;
export function lookFromSaid(said: string, by: string = talkAgent() || 'rose'): LookAsk | null {
  const id: LookId = isId(by) ? by : 'rose';
  if (id === 'iris' && !irisAllowed()) return null;
  for (const line of String(said || '').normalize('NFC').split(/[।!?\n]+/)) {
    const ends = [...line.matchAll(CAME)]; if (!ends.length) continue;
    const t = line.slice(0, ends[ends.length - 1].index); // only what stands before "আসলাম"
    if (OTHER.test(t)) continue;
    if (/(পুরাতন|পুরনো|পুরানো|পুরোনো|আগের)\s*(রূপ|রুপ|লুক|চেহারা|সাজ)/.test(t)) return { look: 'old' };
    if (/(নতুন|রঙিন|রঙ্গিন)\s*(রূপ|রুপ|লুক|চেহারা|সাজ)/.test(t)) return { look: 'new' };
    if (!/(রঙ|রং|কালার|\bcolou?r\b)/i.test(t) && !/(নীল|সোনালি|সোনালী|গোলাপি|গোলাপী)\s*$/.test(t.trim())) continue;
    let best = -1, pick = -1; // "গোলাপি থেকে নীল রঙে আসলাম" → the last colour
    for (const [re, ens] of COLOR_WORDS) {
      for (const m of t.matchAll(new RegExp(re.source, 'gi'))) {
        const n = ens.map((en) => LOOK_COLORS[id].findIndex((c) => c.en === en)).find((q) => q >= 0);
        if (n !== undefined && (m.index ?? 0) > best) { best = m.index ?? 0; pick = n; }
      }
    }
    if (pick >= 0) return { id, pick };
  }
  return null;
}

/** in every one's instructions: her real colours, and that words alone change nothing */
export function lookRule(id: string = talkAgent() || 'rose'): string {
  const k: LookId = isId(id) && (id !== 'iris' || irisAllowed()) ? id : 'rose';
  return `\nMY LOOK: you have exactly three colours: ${LOOK_COLORS[k].map((c) => `${c.bn} (${c.en})`).join(', ')}; now ${LOOK_COLORS[k][lookPick(k)].bn}. Asked which colours you have, name only these three. Whenever he wants your colour or look changed in any words ("কালার পরিবর্তন করো", "তোমার পছন্দের রঙে আসো" → choose another one of your three yourself), call change_look in the SAME turn, then say one short line. Saying "নীল রঙে এলাম" without the call changes nothing. "পুরাতন রূপে ফিরে আসো" = change_look look="old".`;
}

// ---------- the AI's own tool ----------
export function buildLookTool(): Record<string, unknown> {
  return {
    name: 'change_look',
    description:
      'Change how ROSE herself or a team member looks on this screen: her colour ("ব্লু কালারে আসো", "সোনালি হয়ে যাও", "মিরা সবুজ রঙে আসুক") or the whole look (look="old" for "পুরাতন রূপে ফিরে আসো / আগের মতো স্ক্রিন দাও", look="new" for the coloured one). Understand any wording. The colour stays until he asks for another. Never for the colour of a shop, website, picture, video, text or product.',
    parameters: {
      type: 'OBJECT',
      properties: {
        look: { type: 'STRING', enum: ['new', 'old'], description: 'only when he asks for the old or the new look' },
        who: { type: 'STRING', enum: ['rose', 'mira', 'arin', 'zayan', 'naira', ...(irisAllowed() ? ['iris'] : [])], description: 'whose colour; empty = the one talking now' },
        color: { type: 'STRING', description: 'the colour in English: pink, blue, gold, teal, green, peach, orange, yellow, sky, violet, red, fire' },
      },
    },
  };
}

export function runLookTool(args: any): Record<string, unknown> {
  const look = String(args?.look || '').toLowerCase();
  const color = String(args?.color || '').toLowerCase();
  if (!color && (look === 'old' || look === 'new')) {
    setLook(look);
    return { ok: true, instruction: look === 'old' ? 'Done: the old look is back. Say one short warm Bangla line, and that "নতুন রূপে আসো" brings the coloured one.' : 'Done: the coloured look is on. Say one short warm Bangla line.' };
  }
  const asked = String(args?.who || '').toLowerCase() || talkAgent() || 'rose';
  const id: LookId = isId(asked) ? asked : 'rose';
  if (id === 'iris' && !irisAllowed()) return { ok: false, instruction: 'Not possible. Offer ROSE\'s own colours in one short line.' };
  const words = COLOR_WORDS.find(([re]) => re.test(color))?.[1] || [color];
  const n = LOOK_COLORS[id].findIndex((c) => words.includes(c.en));
  const names = LOOK_COLORS[id].map((c) => c.bn).join(', ');
  if (n < 0) return { ok: false, instruction: `${NAME_BN[id]} has only three colours: ${names}. Say it in one short Bangla line and ask which one.` };
  setLookColor(id, n);
  return { ok: true, instruction: `Done: ${NAME_BN[id]} is now ${LOOK_COLORS[id][n].bn} and stays so until he asks for another colour. Say one short warm Bangla line.` };
}
/** the line for the text chat */
export function lookLine(args: any, r: Record<string, unknown>): string {
  if (!r.ok) { const id = String(args?.who || talkAgent() || 'rose').toLowerCase(); const k: LookId = isId(id) && (id !== 'iris' || irisAllowed()) ? id : 'rose'; return `${NAME_BN[k]} তিনটা রঙে আসতে পারে: ${LOOK_COLORS[k].map((c) => c.bn).join(', ')}। কোনটা?`; }
  if (!args?.color) return args?.look === 'old' ? 'পুরাতন রূপে ফিরে এলাম। "নতুন রূপে আসো" বললে আবার রঙিন হব।' : 'নতুন রঙিন রূপে এলাম।';
  return 'হয়ে গেছে। আপনি না বলা পর্যন্ত এই রঙেই থাকব।';
}
