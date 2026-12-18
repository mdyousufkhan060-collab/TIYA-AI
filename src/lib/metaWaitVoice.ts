/**
 * 🔒 Dec 18 2026 (owner): until Meta approves MY ROSE BD's app, shop owners can't turn on Messenger / Instagram / WhatsApp
 * auto replies. When a shop owner taps one of those cards in INBOX › CONNECT ＋ and it is not on yet, ROSE says so in her
 * own voice — once per card per visit. No fixed line: ROSE writes it herself from the facts (owner: "বান্ধা কোনো লাইন
 * থাকবে না"); only if no AI answers she reads the bare facts. Runs on the owner's own key (think → own Gemini / Groq / pool).
 */
import { speakText } from './feedback';
import { think } from './pcAgent';
import { ROSE_BRAIN } from './agentBrains/rose';
import { loadSettings } from '../utils/storage';

const said = new Set<string>();
const NAME: Record<string, string> = { messenger: 'Messenger', instagram: 'Instagram', whatsapp: 'WhatsApp' };

export async function sayMetaWait(k: string): Promise<void> {
  if (!NAME[k] || said.has(k)) return;
  said.add(k);
  const facts = [
    `channel: ${NAME[k]}`,
    'state: not on yet for shops — MY ROSE BD is still waiting for Meta (Facebook) approval',
    'after approval: it turns on by itself, the owner presses nothing; customers\' messages come to INBOX and MIRA answers them',
    'until then: the website chat already works; the Facebook Page card can be connected now',
    'the owner\'s free days / plan are not used up by this wait',
  ].join('\n');
  const sys = `${ROSE_BRAIN}\n\nYou are ROSE speaking aloud to a shop owner in Bangla. Say in 1–2 short, warm, natural sentences what the facts mean for them. Use only the facts. No lists, no emojis, no English except the app name.`;
  let text = '';
  try { text = (await think(sys, facts, 160)).trim(); } catch { text = ''; }
  if (!text) text = `${NAME[k]}: Meta-র অনুমতি এলেই নিজে থেকে চালু হবে। ততদিন ওয়েবসাইটের চ্যাট চালু আছে।`;
  const s = loadSettings();
  try { await speakText(text, s?.voiceName, undefined, String(s?.apiKey || '').split(',')[0].trim() || undefined); } catch { /* quiet */ }
}
