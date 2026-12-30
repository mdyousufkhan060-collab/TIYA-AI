/**
 * 🔒 Dec 18 2026 (owner: "কথাগুলো নিজে নিজে… বলছে আবার উঠছে, থামছে না"). Own file.
 * The voice log of 14:10–14:12 showed ROSE answering people talking in the room ("এই যে মুরগিগুলা কার?", "কে", "এই যে
 * এই যে") and his own dictation meant for someone else. Rule, PC app only: while she is in a talk (she answered in the
 * last 25 s, or the voice was just started) anything goes; after 25 s with no talk WITH her, a sentence needs her name
 * (রোজ / ROSE …) or a "রোজ" wake in the last 6 s — otherwise no reply. The phone app is not changed.
 */
import { inRoseDesktop } from '../components/desktop/DesktopAllow';
import { wakeOk } from './pcWake';
import { pcJobBusy } from './pcAgent';
import { lastTalkAt, saidInMs, saidToHer } from './talkClock'; // 🔒 Dec 30 2026

const TALK_MS = 25_000;
// 🔒 Dec 30 2026 18:19 (owner): up to two minutes after the last exchange a sentence that is clearly said to her ("তুমি…", an order, a window / app) is hers without her name
const NEAR_MS = 120_000;
// agents called by name count as talking to her too
const AGENT = /(মিরা|মীরা|আরিন|জায়ান|জাইয়ান|নায়রা|নাইরা|আইরিস|রাফি|রাফী|mira|arin|zayan|naira|iris|rafi)/i;

/** true = this sentence is room talk: give no reply */
export function roomTalk(heard: string, convoAt: number): boolean {
  if (!inRoseDesktop()) return false;
  const h = String(heard || '').trim();
  if (!h) return false;
  if (pcJobBusy()) return false; // a job of his is running: he is talking with her
  const quiet = Date.now() - saidInMs(h) - Math.max(convoAt, lastTalkAt()); // counted to where he BEGAN to speak, not to where he ended
  if (quiet < TALK_MS) return false;
  if (quiet < NEAR_MS && saidToHer(h)) return false;
  if (wakeOk(h) || AGENT.test(h)) return false;
  return true;
}
