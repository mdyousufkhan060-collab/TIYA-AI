/**
 * LOCKED (owner MD YOUSUF KHAN, Dec 4 2026 10:02 AM — "myrosebd.com-এ ঢুকে আমাকে স্ক্রল করে সব কিছু দেখাও… প্রত্যেকটা জিনিস"):
 * WEBSITE TOUR on the PC: ROSE opens the real myrosebd.com in the browser and moves section by section (same tab,
 * the section's own link #features, #modes, #store …), while she explains each part. The tool answers at once with the
 * lines to say in order; the screen moves by itself about every 9 seconds, so her talking and the page go together.
 * Own file; used by pcRoute.ts (typed) and pcAgent.ts (voice pc_task).
 */
import { pcStep } from './pcAgent';

const SITE = 'https://www.myrosebd.com/';
export const TOUR: Array<[string, string]> = [
  ['top', 'এটা আমাদের ওয়েবসাইট myrosebd.com। শুরুতেই ROSE: বাংলাদেশে বানানো AI সহকারী, যে কথা বলে কাজ করে দেয়।'],
  ['features', 'এখানে ROSE-এর কাজগুলো: ভয়েসে কথা, ফোন ও কম্পিউটার চালানো, দোকান সামলানো, পড়াশোনায় সাহায্য।'],
  ['modes', 'ROSE-এর তিনটা মোড: Personal, Student আর Business। যার যেটা দরকার।'],
  ['store', 'এখানে ১২টা রেডি দোকানের ডিজাইন। পছন্দ করে কয়েক মিনিটে নিজের ওয়েবসাইট চালু করা যায়।'],
  ['pricing', 'এখানে প্ল্যান আর দাম। শুরুতে ১০ দিন ফ্রি ট্রায়াল।'],
  ['download', 'এখান থেকে ROSE অ্যাপ নামানো যায়: ফোনের অ্যাপ আর কম্পিউটারের ROSE।'],
  ['videos', 'এখানে ভিডিও: ROSE কীভাবে কাজ করে নিজের চোখে দেখা যায়।'],
  ['faq', 'এখানে সাধারণ প্রশ্নের উত্তর।'],
  ['plans', 'একদম নিচে যোগাযোগ, WhatsApp আর ডেভেলপারদের তথ্য: MD YOUSUF KHAN আর MD IMTIAZ KHAN।'],
];

export function isTourJob(m: string): boolean {
  return /myrosebd|মাই ?রোজ ?বিডি|তোমাদের (ওয়েবসাইট|সাইট)|আমাদের (ওয়েবসাইট|সাইট)|rose(এর)? (ওয়েবসাইট|website)|রোজের ওয়েবসাইট/i.test(m) &&
    /স্ক্রল|scroll|ঘুরিয়ে|ঘুরে|দেখাও|দেখা|tour|সব কিছু|সবকিছু|প্রত্যেকটা/i.test(m);
}

let running = 0;
/** starts the tour in the background and returns the lines to say, in order */
export async function runPcTour(): Promise<{ ok: boolean; result: string }> {
  const o = await pcStep('open_url', { url: SITE });
  if (!o) return { ok: false, result: 'পিসিতে ROSE চালু নেই।' };
  if (o.status !== 'done') return { ok: false, result: o.text };
  const id = ++running;
  void (async () => {
    await new Promise((r) => setTimeout(r, 9000));
    for (const [hash] of TOUR.slice(1)) {
      if (id !== running) return; // a new tour (or stop) started
      await pcStep('key', { keys: '^l' });
      await pcStep('type_text', { text: `${SITE}#${hash}` });
      await pcStep('key', { keys: '{ENTER}' });
      window.dispatchEvent(new CustomEvent('rose-tour-step', { detail: hash }));
      await new Promise((r) => setTimeout(r, 9000));
    }
  })();
  return { ok: true, result: TOUR.map(([, say], i) => `${i + 1}. ${say}`).join('\n') };
}

export function stopPcTour() { running++; }
