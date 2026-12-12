/**
 * 🔒 LOCKED (owner MD YOUSUF KHAN, Dec 12 2026 21:21 — Personal / Student only, by voice; Business is a different system).
 * "MD Yousuf Khan আইডিতে যাও, প্রথম ভিডিওতে / একদিন আগের ভিডিওতে রিপ্লাই করো", "ISLAM BOLCHE পেজে গিয়ে রিপ্লাই করো":
 * before the comments are opened, ROSE (1) goes into the ID or Page he NAMED if Facebook is in another one
 * ("switch profile"), and (2) when he named an age ("একদিন আগের") finds that video instead of the newest.
 * A profile that is not logged in on this phone cannot be logged in by ROSE (she never types passwords) — she says so.
 * Own file; App.tsx only calls it. The open / reply steps themselves are unchanged.
 */
import type { PhoneAction } from '../utils/phoneActions';
import { matchProfile, plainName } from './pageRequest';
import { postAgeMinutes } from './replyRequest';

type Run = (app: string) => Promise<{ success: boolean; messageBn: string }>;
const OPEN = /^open (latest post comments|post \d+ comments)$/i;
const ls = {
  get(k: string): string | null { try { return localStorage.getItem(k); } catch { return null; } },
  set(k: string, v: string) { try { localStorage.setItem(k, v); } catch { /* only for now */ } },
};

function known(): string[] {
  try { const p = JSON.parse(ls.get('rose_fb_profiles') || '') as { names?: string[] }; return Array.isArray(p.names) ? p.names : []; } catch { return []; }
}

/** reads "PROFILES: a|P:b|…" and keeps it the same way the voice path does (his own ID first) */
function saveProfiles(text: string): string[] {
  const list = (text.match(/PROFILES:\s*([^"\n]+)/) || [])[1];
  if (!list) return [];
  const raw = list.split('|').map((x) => x.trim()).filter((x) => x && !/^(P:)?(dismiss|close|back)$/i.test(x));
  const names = raw.map((x) => x.replace(/^P:/, ''));
  let main = ls.get('rose_fb_main') || '';
  if (!main || !names.includes(main)) main = raw.find((x) => !x.startsWith('P:'))?.replace(/^P:/, '') || names[0];
  ls.set('rose_fb_main', main);
  const nowIn = names[0];
  ls.set('rose_fb_active', nowIn && nowIn !== main ? plainName(nowIn) : '');
  names.sort((a, b) => (a === main ? -1 : b === main ? 1 : 0));
  ls.set('rose_fb_profiles', JSON.stringify({ names, at: Date.now() }));
  return names;
}

const NAMES_ACCOUNT = /পেজ|পেইজ|page|আইডি|আইডিতে|আইডির|\bid\b|প্রোফাইল|profile|নামে/i;

export async function prepareCommentJob(action: PhoneAction, said: string, run: Run): Promise<{ action: PhoneAction; stop?: string }> {
  const app = String((action as { app?: string }).app || '').trim();
  if (action.action !== 'open_app' || !OPEN.test(app)) return { action };
  const t = String(said || '');
  // 1) the ID or Page he named. 🔒 Dec 12 2026 21:30 (owner: "ইসলাম বলছে বললাম, তবুও ওই পেজে না গিয়ে আইডির পোস্টে
  // রিপ্লাই করছে"): the remembered "where Facebook is now" was old, so no switch happened. Now, whenever a name is heard,
  // the phone's own switcher is read FRESH (its first row, with the ✓, is where Facebook is right now), then ROSE
  // switches if needed — a page name alone is enough, no "পেজ" word needed.
  const cached = known();
  const namedCached = cached.length ? matchProfile(t, cached) : null;
  if (NAMES_ACCOUNT.test(t) || namedCached || !cached.length) {
    const r = await run('list my profiles');
    const names = r.success ? saveProfiles(r.messageBn) : cached;
    const nowRow = (r.messageBn.match(/PROFILES:\s*([^|"\n]+)/) || [])[1]?.replace(/^P:/, '').trim() || '';
    const named = names.length ? matchProfile(t, names) : null;
    if (named) {
      if (plainName(nowRow) !== plainName(named)) {
        const s2 = await run(`switch profile ${plainName(named)}`);
        const sw = (s2.messageBn.match(/SWITCHED:\s*([^"\n]+)/) || [])[1];
        if (!s2.success || !sw) {
          return { action, stop: `${plainName(named)}-এ ঢুকতে পারিনি। এই ফোনের Facebook-এ ওই আইডি বা পেজটা লগইন করা নেই মনে হচ্ছে; আমি পাসওয়ার্ড লিখি না, তাই একবার নিজে লগইন করে দিন, তারপর আবার বলুন।` };
        }
        ls.set('rose_fb_active', plainName(sw) === plainName(names[0]) ? '' : plainName(sw));
        await new Promise((r2) => setTimeout(r2, 5000)); // Facebook opens that profile / page
      } else if (r.success) {
        await run('facebook home'); // already there: close the switcher list
      }
    } else if (r.success) {
      await run('facebook home');
    }
  }
  // 2) "একদিন আগের ভিডিও" → that video, not the newest
  const age = /নম্বর|নাম্বার|number|প্রথম|দ্বিতীয়|তৃতীয়/.test(t) ? null : postAgeMinutes(t);
  if (age !== null && age > 0) {
    const r = await run(`find post age ${age}`);
    if (!r.success || !/AGE_(EXACT|CLOSEST)/.test(r.messageBn)) {
      return { action, stop: String(r.messageBn || '').replace(/TRACE<<[\s\S]*?>>TRACE/, '').trim() || 'ওই সময়ের ভিডিওটা খুঁজে পাইনি।' };
    }
    return { action: { action: 'open_app', app: 'open comments here' } as PhoneAction };
  }
  return { action };
}

/** the last line after "reply all comments" (owner: "শেষ হয়ে গেলে … বলবে … এখন কী করব?") */
export function replyEndNote(resultText: string, ok: boolean): string {
  const n = (resultText.match(/(\d+)টা কমেন্টে রিপ্লাই/) || [])[1];
  if (!ok) return '';
  return `\nSAY THIS (one or two short Bengali lines, warm, by his name): তোমার রিপ্লাই কমেন্টগুলো শেষ হয়ে গেছে${n ? ` — ${n}টা কমেন্টে রিপ্লাই দিয়েছি` : ''}। এখন কী করবো?`;
}
