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
