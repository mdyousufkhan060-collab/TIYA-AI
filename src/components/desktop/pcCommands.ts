/**
 * 🔒 LOCKED (owner, Dec 1 2026 11:11 PM): turns a typed / spoken Bangla or English PC command into a ROSE Helper job.
 * Its own file (knowledge file for PC commands). Change only when the owner asks.
 */
export type PcCmd = { type: string; payload: Record<string, unknown>; needsYes?: boolean };

const APP_WORDS: Array<[RegExp, string]> = [
  [/chrome|ক্রোম/i, 'chrome'], [/edge|এজ/i, 'edge'], [/word|ওয়ার্ড/i, 'word'], [/excel|এক্সেল/i, 'excel'],
  [/power ?point|পাওয়ার ?পয়েন্ট/i, 'powerpoint'], [/notepad|নোটপ্যাড/i, 'notepad'], [/calculator|calc|ক্যালকুলেটর/i, 'calculator'],
  [/paint|পেইন্ট/i, 'paint'], [/settings|সেটিং/i, 'settings'], [/vs ?code|ভিএস কোড/i, 'vs code'], [/whatsapp|হোয়াটসঅ্যাপ/i, 'whatsapp'],
  [/telegram|টেলিগ্রাম/i, 'telegram'], [/spotify|স্পটিফাই/i, 'spotify'], [/camera|ক্যামেরা/i, 'camera'], [/explorer|ফাইল এক্সপ্লোরার/i, 'file explorer'],
];
const FOLDER_WORDS: Array<[RegExp, string]> = [
  [/download|ডাউনলোড/i, 'downloads'], [/document|ডকুমেন্ট/i, 'documents'], [/desktop|ডেস্কটপ/i, 'desktop'],
  [/picture|photo|ছবি|পিকচার/i, 'pictures'], [/music|মিউজিক|গানের ফোল্ডার/i, 'music'], [/video|ভিডিও ফোল্ডার/i, 'videos'],
];
const OPEN = /খোলো|খুলো|খোল|চালু করো|open|start/i;
const CLOSE = /বন্ধ করো|বন্ধ কর|close|quit/i;

export function parsePcCommand(raw: string): PcCmd | null {
  const t = (raw || '').trim();
  if (!t) return null;
  const typed = t.match(/^(?:লিখে দাও|লিখো|type)\s*[:：]?\s*(.+)$/i);
  if (typed) return { type: 'type_text', payload: { text: typed[1] } };
  if (/[শস]া[টড] ?ডাউন|shut ?down|কম্পিউটার বন্ধ|পিসি(টা)? বন্ধ|ল্যাপটপ(টা)? বন্ধ/i.test(t)) return { type: 'shutdown', payload: {}, needsYes: true };
  if (/রিস্টার্ট|restart|রিবুট|reboot/i.test(t)) return { type: 'restart', payload: {}, needsYes: true };
  if (/স্ক্রিনশট|screenshot/i.test(t)) return { type: 'screenshot', payload: {} };
  // Dec 5 2026 (owner, items 8 + 9): install an app (YES first) · print a file by name (YES first) — findfile.rs
  const inst = t.match(/^(.+?)\s*(?:অ্যাপ(?:টা)?|app)?\s*(?:ইনস্টল|ইন্সটল|install)/i) || t.match(/^(?:install)\s+(.+)$/i);
  if (inst && /ইনস্টল|ইন্সটল|install/i.test(t)) {
    const name = inst[1].replace(/\b(pc|পিসিতে|পিসি|কম্পিউটারে|ল্যাপটপে)\b/gi, ' ').replace(/(পিসিতে|কম্পিউটারে|ল্যাপটপে)/g, ' ').trim();
    if (name) return { type: 'install_app', payload: { name }, needsYes: true };
  }
  const pr = t.match(/^(.+?)\s*(?:ফাইল(?:টা)?)?\s*(?:প্রিন্ট|print)/i);
  if (pr && /প্রিন্ট|print/i.test(t)) {
    const name = pr[1].replace(/(পিসিতে|পিসির|কম্পিউটারে|ল্যাপটপে)/g, ' ').replace(/\bpc\b/gi, ' ').trim();
    if (name) return { type: 'print_file', payload: { name }, needsYes: true };
  }
  // Dec 5 2026 (owner "সব কিছু এড করো"): system jobs (desktop/src-tauri/src/system.rs)
  if (/লক কর|লক দাও|\block\b/i.test(t) && !/আনলক|unlock/i.test(t)) return { type: 'lock_pc', payload: {}, needsYes: true };
  if (/স্লিপ|ঘুম পাড়াও|ঘুমাতে দাও|\bsleep\b/i.test(t)) return { type: 'sleep_pc', payload: {}, needsYes: true };
  if (/ব্রাইটনেস|brightness|উজ্জ্বল|স্ক্রিনের আলো|আলো (বাড়া|কমা|বেশি|কম)/i.test(t)) {
    const n = t.match(/(\d{1,3})\s*(%|পার্সেন্ট|percent)/i);
    const action = n ? n[1] : /পুরো|সবচেয়ে বেশি|full|max/i.test(t) ? 'max' : /সবচেয়ে কম|min/i.test(t) ? 'min' : /কমাও|কম|down|lower|dim/i.test(t) ? 'down' : 'up';
    return { type: 'brightness', payload: { action } };
  }
  if (/ব্যাটারি|battery|চার্জ কত|চার্জ আছে|চার্জে আছে|চার্জারে/i.test(t)) return { type: 'battery', payload: {} };
  if (/ব্লুটুথ|bluetooth/i.test(t)) return { type: 'radio_page', payload: { name: 'bluetooth' } };
  if (/ওয়াই ?ফাই|ওয়াই ?ফাই|wi-?fi/i.test(t)) return { type: 'radio_page', payload: { name: 'wifi' } };
  if (/ট্যাব(টা)? বন্ধ|close (the )?tab/i.test(t)) return { type: 'window', payload: { action: 'close_tab' } };
  if (/পরের ট্যাব|next tab/i.test(t)) return { type: 'window', payload: { action: 'next_tab' } };
  if (/(জানালা|উইন্ডো|window).{0,12}(বড়|বড়|ফুল|maximi[sz]e|max)/i.test(t)) return { type: 'window', payload: { action: 'max' } };
  if (/(জানালা|উইন্ডো|window).{0,12}(ছোট|মিনিমাইজ|minimi[sz]e|min)/i.test(t)) return { type: 'window', payload: { action: 'min' } };
  if (/ডেস্কটপ দেখাও|সব (জানালা|উইন্ডো) (ছোট|সরাও)|show (the )?desktop/i.test(t)) return { type: 'window', payload: { action: 'desktop' } };
  if (/আওয়াজ|ভলিউম|volume|সাউন্ড|sound/i.test(t)) {
    if (/কমাও|কম|down|lower/i.test(t)) return { type: 'volume', payload: { action: 'down' } };
    if (/বাড়াও|বাড়া|বেশি|up|raise/i.test(t)) return { type: 'volume', payload: { action: 'up' } };
    return { type: 'volume', payload: { action: 'mute' } };
  }
  if (/মিউট|mute/i.test(t)) return { type: 'volume', payload: { action: 'mute' } };
  if (/পরের গান|next song|next/i.test(t)) return { type: 'media', payload: { action: 'next' } };
  if (/আগের গান|previous/i.test(t)) return { type: 'media', payload: { action: 'prev' } };
  if (/গান (থামাও|বন্ধ|চালাও)|pause|play/i.test(t)) return { type: 'media', payload: { action: 'play' } };
  const url = t.match(/https?:\/\/\S+/i);
  if (url) return { type: 'open_url', payload: { url: url[0] } };
  for (const [re, name] of FOLDER_WORDS) if (re.test(t) && (OPEN.test(t) || /ফোল্ডার|folder/i.test(t))) return { type: 'open_folder', payload: { name } };
  for (const [re, name] of APP_WORDS) {
    if (!re.test(t)) continue;
    if (CLOSE.test(t)) return { type: 'close_app', payload: { name }, needsYes: true };
    return { type: 'open_app', payload: { name } };
  }
  return null;
}
