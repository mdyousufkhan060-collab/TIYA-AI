/**
 * 🔒 SCREENSHOT by voice (owner MD YOUSUF KHAN, Dec 24 2026 23:13: "যে সেকশনে ঢুকতে বলব, ঢুকে স্ক্রিনশট নিতে পারে, WhatsApp-এ অথবা
 * Messenger-এ পাঠাতে পারে; পিসিতেও"). One tool, take_screenshot:
 *   phone → ROSE Android 65+ (ScreenShot.kt): saved in the gallery's ROSE folder · pc → ROSE for Windows: Pictures\ROSE, and copied
 *           from 1.8.8 on (Ctrl+V)
 *   send  → the last picture goes into WhatsApp (that person's chat) or Messenger; HE presses Send. A picture taken on the PC while
 *           he talks on the phone is brought to the phone first, through his own private pc-transfer folder, and removed there.
 * ROSE never opens or reads the picture and never says it is sent. Bank / password screens are refused by both apps. Own file.
 */
import { supabase } from './supabase';
import { pcStep } from './pcAgent';
import { waNumber } from './pcWhatsApp';
import { vtrace } from './voiceTrace';
import { inRoseDesktop } from '../components/desktop/DesktopAllow';
import { PRIVATE_PC, shotFromPeek } from './shotFromPeek'; // 🔒 Dec 26 2026
import { pressSend, shotReady } from './shotSend'; // 🔒 Dec 26 2026 21:36: after his yes she presses Send herself

export const SCREENSHOT_RULE = `\nSCREENSHOT: when he asks for a screenshot ("স্ক্রিনশট নাও / দাও / তোলো", "এই পেজের ছবি তুলে রাখো", "স্ক্রিনশট নিয়ে WhatsApp-এ দাও"), call take_screenshot, never only say it. If he also names a page or section of ROSE to open first, call navigate_app for it, and take_screenshot right after (it waits for the page). For another app give its name in open_first. The picture is first put in the chat; you ask "পাঠিয়ে দেব?", and only after his yes take_screenshot with action send_now presses Send. Never say a picture "was sent" before that answered sent. The words "স্ক্রিনশট নিচ্ছি" alone do nothing: the call must come in the SAME turn. Never use customer_inbox or phone_task for a screenshot. SEE: when he asks what is on the screen, whose video / post it is, or to read something there ("স্ক্রিনে কী আছে", "এটা কার ভিডিও", "কী লেখা আছে পড়ো"), call take_screenshot with action see and his question; answer only from what comes back. "পুরোটা পড়ো", "নিচ পর্যন্ত দেখো" = the same call with exactly these words in question: she then scrolls and reads to the end. Never tell what is on a screen without this call.`;

export function buildShotTool(): Record<string, unknown> {
  return {
    name: 'take_screenshot',
    description:
      'Take a picture of the screen of his PHONE or his PC and keep it, and / or put it into WhatsApp or Messenger. Use it for every "স্ক্রিনশট নাও / দাও", also after a ROSE page or another app was opened. ' +
      'action take = a new screenshot (with send_app it also goes there). action send = put the LAST screenshot into send_app ("ওটা মাকে WhatsApp-এ পাঠাও"). WhatsApp: after his yes action send_now presses Send. Messenger: he presses Send himself.',
    parameters: {
      type: 'OBJECT',
      properties: {
        action: { type: 'STRING', enum: ['take', 'send', 'send_now', 'see'], description: 'take a new one, send the last one, send_now = ONLY after you asked "পাঠিয়ে দেব?" and he said yes: press Send, or see = look at the screen and tell him what is there (nothing is saved)' },
        question: { type: 'STRING', description: 'for see: what he wants to know about the screen, in his words' },
        where: { type: 'STRING', enum: ['phone', 'pc'], description: 'whose screen. Leave empty = the device he is talking on. pc only when he says PC / computer / laptop' },
        open_first: { type: 'STRING', description: 'another app to open before the picture, e.g. "Facebook". Never for a page inside ROSE (use navigate_app for that)' },
        send_app: { type: 'STRING', enum: ['whatsapp', 'messenger'], description: 'only when he says where to send it' },
        contact: { type: 'STRING', description: 'for WhatsApp: the person as he said it, or the number' },
        contact_en: { type: 'STRING', description: 'the same name in English letters, e.g. "MD Imtiaz Khan" (many contacts are saved in English)' },
      },
      required: ['action'],
    },
  };
}

export type Nat = { ok: boolean; text: string; id: string; raw?: Record<string, unknown> };
type N = { run: (json: string) => string };
const native = (): N | null => { const n = (window as unknown as { TiyaNative?: N }).TiyaNative; return n && typeof n.run === 'function' ? n : null; };
let rid = 0;
export function nat(payload: Record<string, unknown>, wait = 20000): Promise<Nat> {
  const n = native();
  if (!n) return Promise.resolve({ ok: false, text: 'NO_APP', id: '' });
  const id = `shot${Date.now()}${rid++}`;
  return new Promise((resolve) => {
    const done = (raw: string) => {
      window.clearTimeout(t); window.removeEventListener('rose-native-result', on as EventListener);
      try { const j = JSON.parse(raw) as { success?: boolean; message?: string; id?: string }; resolve({ ok: !!j.success, text: String(j.message || ''), id: String(j.id || ''), raw: j as Record<string, unknown> }); } catch { resolve({ ok: false, text: String(raw).slice(0, 120), id: '' }); }
    };
    const on = (e: Event) => { const d = (e as CustomEvent<{ rid?: string; result?: string }>).detail; if (d?.rid === id) done(String(d.result || '')); };
    const t = window.setTimeout(() => done('{"success":false,"message":"timeout"}'), wait);
    window.addEventListener('rose-native-result', on as EventListener);
    try { const r = n.run(JSON.stringify({ ...payload, async: true, rid: id })); if (typeof r === 'string' && !/"pending"/.test(r)) done(r); } catch (e) { done(JSON.stringify({ success: false, message: String(e) })); }
  });
}
/** the app's number (65 = the first one with screenshots); 0 = not the Android app */
export function appVersion(): number {
  const n = (window as unknown as { TiyaNative?: { info?: () => string } }).TiyaNative;
  try { return parseInt(String((JSON.parse(n?.info?.() || '{}') as { version?: string }).version || '0'), 10) || 0; } catch { return 0; }
}
const pause = (ms: number) => new Promise((r) => setTimeout(r, ms));

let last: { where: 'phone'; id: string; at: number } | { where: 'pc'; path: string; copied: boolean; at: number; b64?: string } | null = null;

const plain = (t: string) => t.replace(/^SHOT_[A-Z_]+\s*/, '').trim();
const no = (instruction: string, why = '') => ({ ok: false, instruction, ...(why ? { why } : {}) });
let askedAt = 0;
/** when take_screenshot was last called (shotRescue.ts) */
export const shotAskedAt = () => askedAt;
/** the ways one person can be saved: as he said it, in English letters, and both without "MD / মোঃ" */
export function contactWays(bn: string, en: string): string[] {
  const bare = (t: string) => t.replace(/^\s*(md\.?|mohammad|muhammad|এমডি\.?|মোঃ|মো\.|মোহাম্মদ|মুহাম্মদ)\s+/i, '').trim();
  return [...new Set([bn, en, bare(bn), bare(en)].map((t) => t.trim()).filter((t) => t.length > 1))];
}

/** PC picture → his own private folder → this phone (then removed from the folder) */
async function pcToPhone(path: string): Promise<string> {
  const { data: u } = await supabase.auth.getUser();
  if (!u?.user) return '';
  const bin = supabase.storage.from('pc-transfer');
  const key = `${u.user.id}/from-pc-${Date.now()}-shot.png`;
  const { data: su } = await bin.createSignedUploadUrl(key);
  if (!su?.signedUrl) return '';
  try {
    const r = await pcStep('upload_file', { path, url: su.signedUrl });
    if (r?.status !== 'done') return '';
    const { data } = await bin.download(key);
    if (!data) return '';
    const b64 = await new Promise<string>((res) => { const f = new FileReader(); f.onload = () => res(String(f.result).split(',')[1] || ''); f.onerror = () => res(''); f.readAsDataURL(data); });
    return b64 ? (await nat({ action: 'shot_keep', b64 })).id : '';
  } finally { void bin.remove([key]); }
}

async function send(app: 'whatsapp' | 'messenger', contact: string, en = ''): Promise<Record<string, unknown>> {
  if (!last || Date.now() - last.at > 30 * 60000) return no('There is no fresh screenshot. Ask if you should take one now.');
  const label = app === 'messenger' ? 'Messenger' : 'WhatsApp';
  if (appVersion() >= 65) {
    const id = last.where === 'phone' ? last.id : last.b64 ? (await nat({ action: 'shot_keep', b64: last.b64 })).id : await pcToPhone(last.path);
    if (!id) return no('The PC picture could not be brought to the phone. It is still on the PC in Pictures\\ROSE. Tell him so.');
    // a name is tried in every way it may be saved; not found → WhatsApp still opens with the picture and he picks the person
    let r: Nat = { ok: false, text: 'SHOT_NO_CONTACT', id: '' };
    const ways = app === 'whatsapp' ? contactWays(contact, en) : [];
    for (const c of ways) { r = await nat({ action: 'shot_send', id, app, contact: c }); if (!/SHOT_NO_CONTACT/.test(r.text)) break; }
    if (/SHOT_NO_CONTACT/.test(r.text)) {
      r = await nat({ action: 'shot_send', id, app, contact: '' });
      if (r.ok && ways.length) return { ok: true, ready_in: label, instruction: `Not sent yet. "${contact || en}" was not found in the phone contacts, so WhatsApp is open with the picture: he picks the person and presses Send. Tell him this in one short line.` };
    }
    if (r.ok && app === 'whatsapp' && (contact || en)) { shotReady({ where: 'phone', names: ways, num: waNumber(contact) }); return { ok: true, ready_in: label, needs_yes: true, instruction: `NOT sent yet. The picture stands in the chat of "${contact || en}". Ask him in one short line: "${contact || en}-কে পাঠিয়ে দেব?" When he says yes, call take_screenshot with action send_now at once. Never say it is sent before that answers.` }; }
    return r.ok ? { ok: true, ready_in: label, instruction: `Not sent yet: ${r.text} Tell him this in one short line.` } : no(`It did not work: ${plain(r.text)} Tell him honestly.`, plain(r.text));
  }
  if (last.where !== 'pc') return no('Sending needs the ROSE app 65 or newer on this phone. Say so.');
  if (!last.copied) return no('The picture is saved on the PC in Pictures\\ROSE, but this ROSE for Windows cannot copy a picture yet (needs 1.8.8). Tell him to attach it from that folder.'.replace('Pictures\\ROSE', last.b64 ? 'Downloads\\ROSE' : 'Pictures\\ROSE'));
  const num = app === 'whatsapp' ? waNumber(contact) : '';
  const o = await pcStep('open_url', { url: app === 'messenger' ? 'https://www.messenger.com/' : num ? `https://web.whatsapp.com/send?phone=${num}` : 'https://web.whatsapp.com/' });
  if (o?.status !== 'done') return no(`${label} could not be opened on the PC. The picture is copied, he can press Ctrl+V anywhere.`);
  if (app === 'whatsapp' && (contact || en)) { shotReady({ where: 'pc', names: contactWays(contact, en), num }); return { ok: true, ready_in: label, needs_yes: true, instruction: `NOT sent yet. WhatsApp is open on the PC and the picture is copied. ${num ? '' : `Ask him to open the chat of "${contact || en}" there. `}Ask: "পাঠিয়ে দেব?" When he says yes, call take_screenshot with action send_now.` }; }
  return { ok: true, ready_in: label, instruction: `NOT sent yet. ${label} is open on the PC and the picture is copied. Tell him: ${num ? '' : 'চ্যাটটা খুলে '}Ctrl+V চেপে Enter দিন।` };
}

export async function runShotTool(args: any): Promise<Record<string, unknown>> {
  askedAt = Date.now();
  const r = await shotNow(args);
  vtrace('shot', `app ${appVersion()} ${args?.action || ''} ${args?.send_app || ''} ${r.ok ? 'ok' : String(r.why || r.instruction || '').slice(0, 90)}`); // no names, no picture
  return r;
}

async function shotNow(args: any): Promise<Record<string, unknown>> {
  try {
    const app = args?.send_app === 'messenger' ? 'messenger' : args?.send_app === 'whatsapp' ? 'whatsapp' : '';
    const contact = String(args?.contact || '').trim().slice(0, 80);
    const en = String(args?.contact_en || '').trim().slice(0, 80);
    if (args?.action === 'see') return await (await import('./phoneEyes')).seeScreen(args?.where === 'pc' || (args?.where !== 'phone' && !appVersion() && inRoseDesktop()) ? 'pc' : 'phone', String(args?.question || ''));
    if (args?.action === 'send_now') return await pressSend();
    shotReady(null);
    if (args?.action === 'send') return app ? await send(app, contact, en) : no('Ask him: WhatsApp-এ না Messenger-এ?');
    const v = appVersion();
    const pc = args?.where === 'pc' || (args?.where !== 'phone' && !v && inRoseDesktop());
    const open = String(args?.open_first || '').trim().slice(0, 60);
    if (pc) {
      if (open) { const o = await pcStep('open_app', { name: open, app: open }); if (o && o.status !== 'done') return no(`${open} did not open on the PC: ${o.text}. No picture was taken.`); await pause(3500); } else await pause(1200);
      const r = await pcStep('screenshot', {});
      if (!r) return no('His PC is not on, or ROSE for Windows is not open there. Tell him.');
      if (r.status === 'done' && r.result?.path) last = { where: 'pc', path: String(r.result.path), copied: r.result.copied === true, at: Date.now() };
      else {
        // 🔒 Dec 26 2026 20:27 (owner: "আমাদের পিসিতে স্ক্রিনশট হয় কিনা দেখো … ঠিক কর"): ROSE for Windows before 1.8.8 has no "screenshot" of its own,
        // but it can look at the screen (peek) → that picture is kept in Downloads\\ROSE (shotFromPeek.ts). A private window stays refused.
        const p = PRIVATE_PC.test(String(r.text || '')) ? null : await shotFromPeek();
        if (!p) return no(`No picture was taken: ${r.text}`);
        last = { where: 'pc', path: p.path, copied: false, at: Date.now(), b64: p.b64 };
        if (!app) return { ok: true, taken: 'pc', instruction: p.path ? 'Taken and kept on the PC in Downloads\\ROSE. Say it in one short line.' : 'Taken. It could not be kept in a folder on the PC, but it can be sent to WhatsApp from the phone. Say it honestly in one short line.' };
      }
    } else {
      if (!v) return no('A web browser cannot take a screenshot by itself. On the phone it needs the ROSE Android app 65 or newer, on the PC ROSE for Windows. Tell him in one line.', 'ব্রাউজারে হয় না, ROSE অ্যাপ লাগবে');
      if (v < 65) return no(`This phone has ROSE ${v}. Screenshots start with ROSE 65. Tell him to update the app. No picture was taken.`, `এই ফোনে ROSE ${v}, লাগবে ROSE 65`);
      if (open) { const o = await nat({ action: 'open_app', app: open }); if (!o.ok) return no(`${open} did not open. No picture was taken.`); await pause(3500); } else await pause(1200);
      const r = await nat({ action: 'screenshot' });
      if (/SHOT_ACCESS/.test(r.text)) return no('For a picture of another app, ROSE Access must be ON in the phone Settings › Accessibility › ROSE (not in the Google Play app). ROSE\'s own pages work without it. Tell him shortly. No picture was taken.', 'অন্য অ্যাপের ছবির জন্য ফোনের Settings › Accessibility › ROSE চালু লাগবে');
      if (!r.ok || !r.id) return no(`No picture was taken: ${plain(r.text) || 'the phone did not answer'}. Tell him honestly.`, plain(r.text) || 'ফোন সাড়া দেয়নি');
      last = { where: 'phone', id: r.id, at: Date.now() };
    }
    if (app) return await send(app, contact, en);
    return { ok: true, taken: pc ? 'pc' : 'phone', instruction: pc ? `Taken and saved on the PC in Pictures\\ROSE${last.where === 'pc' && last.copied ? ', and copied (Ctrl+V)' : ''}. Say it in one short line.` : 'Taken and kept in the gallery, folder ROSE. Say it in one short line. If he wants, it can go to WhatsApp or Messenger.' };
  } catch (e) { return no(`The screenshot did not work (${String((e as Error)?.message || e).slice(0, 80)}). Tell him honestly.`); }
}

/** the line in the chat, also used when no model words the result */
export function shotChatLine(r: Record<string, unknown>): string {
  if (r.sent) return '✅ স্ক্রিনশট পাঠানো হয়েছে।';
  if (r.ready_in) return r.needs_yes ? `📸 স্ক্রিনশট ${String(r.ready_in)}-এ তৈরি। পাঠাতে "হ্যাঁ" বলুন।` : `📸 স্ক্রিনশট ${String(r.ready_in)}-এ তৈরি, Send আপনি চাপবেন।`;
  if (r.taken === 'pc') return `📸 পিসির স্ক্রিনশট রাখা হয়েছে${/Downloads/.test(String(r.instruction)) ? ': Downloads › ROSE' : /Pictures/.test(String(r.instruction)) ? ': Pictures › ROSE' : ''}`;
  if (r.taken) return '📸 স্ক্রিনশট রাখা হয়েছে: গ্যালারি › ROSE';
  if (r.why) return `📸 স্ক্রিনশট হয়নি: ${String(r.why)}`;
  return '';
}
