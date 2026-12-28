/**
 * Dec 23 2026 (owner MD YOUSUF KHAN OK): the camera for the PREMIUM STEP voice (usePremiumVoice), which has no live
 * picture stream. CameraPreview always gives its newest frame here (keepFrame). When the camera is on and he asks
 * about what ROSE sees ("আমাকে দেখো", "এটা কী", "কেমন লাগছে"…) or it is the first turn after the camera came on,
 * ROSE looks at that one picture (his own Gemini key first, then ROSE's server rose-vision for Premium) and the short
 * description goes next to his words as an app note. Pictures are never stored. Own file; App.tsx + usePremiumVoice.ts
 * each have one line.
 */
import { loadSettings } from '../utils/storage';
import { quickGemini } from './geminiQuick';
import { agentModels } from './agentSkills';
import { supabase } from './supabase';

let frame = '';
let frameAt = 0;
let firstTurnDone = false;
let ownerNote = '';
/** Dec 23 2026: set once when the owner's face matched (ownerFace.ts); the step voice says it on the next turn */
let ownerLater = '';
export function setOwnerSeenNote(n: string, later = ''): void { ownerNote = n; ownerLater = later; }

export function keepFrame(jpegBase64: string): void {
  if (!jpegBase64) return;
  if (!frame) firstTurnDone = false;
  frame = jpegBase64; frameAt = Date.now();
}
export function clearFrame(): void { frame = ''; frameAt = 0; firstTurnDone = false; ownerNote = ''; }
export const freshCameraFrame = () => (frame && Date.now() - frameAt < 8000 ? frame : '');

const ASKS_LOOK = /দেখ|দেখছ|দেখতে|কী আছে|কি আছে|এটা কী|এটা কি|কেমন লাগ|চিনতে|আমাকে|চেহারা|ছবি|পড়ে শোনাও|পড়ো|look|see|what is this|camera|ক্যামেরা/i;

async function describe(img: string, ask: string): Promise<string> {
  const key = String(loadSettings()?.apiKey || '').split(',')[0].trim();
  const prompt = `This is a live phone/PC camera picture. The user said: "${ask}". In 1-2 short English sentences, say exactly what is visible that helps answer him (person, face, mood, objects, any text). Do not guess names. If the picture is too dark or empty, say so.`;
  if (key) {
    for (const model of (await agentModels(key)).slice(0, 2)) {
      try {
        const t = await quickGemini(key, model, { contents: [{ role: 'user', parts: [{ inlineData: { mimeType: 'image/jpeg', data: img } }, { text: prompt }] }], generationConfig: { temperature: 0.2 } }, 200);
        if (t) return t.trim();
      } catch { /* next model */ }
    }
  }
  try {
    const { data } = await supabase.functions.invoke('rose-vision', { body: { frames: [img], prompt } });
    if (data?.ok && data?.text) return String(data.text).trim();
  } catch { /* nothing */ }
  return '';
}

/** Dec 28 2026 (cameraFirst.ts): one look at the picture that is on right now, '' when there is none or it could not be read */
export const seeNow = async (ask: string): Promise<string> => { const img = freshCameraFrame(); return img ? describe(img, ask) : ''; };

/** an app note for this turn, or '' (camera off, no question about seeing) */
export async function cameraNoteFor(input: string): Promise<string> {
  const img = freshCameraFrame();
  if (!img) return '';
  // first turn: the full note (greet him); later turns: only the fact, so ROSE still knows who he is
  const own = ownerNote;
  if (ownerNote && ownerLater) ownerNote = ownerLater;
  const wants = ASKS_LOOK.test(input) || !firstTurnDone;
  if (!wants) return own;
  firstTurnDone = true;
  const seen = await Promise.race([describe(img, input), new Promise<string>((r) => setTimeout(() => r(''), 6000))]);
  return (own ? own + '\n' : '') + (seen
    ? `[App note, not his words: the CAMERA IS ON. What the camera shows right now: ${seen} — react to it naturally only if it fits his words; never say the camera is off.]`
    : '[App note, not his words: the camera is ON but the picture could not be read just now; do not say the camera is off — say you could not see clearly.]');
}
