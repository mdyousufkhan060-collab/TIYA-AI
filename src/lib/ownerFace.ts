/**
 * Dec 23 2026 (owner MD YOUSUF KHAN OK): ROSE KNOWS THE OWNER'S FACE — on any phone/PC and any account.
 * - SAVE (admin only, MEMORY › MY FACE): a few camera pictures → face-api (runs on the device) turns each into a
 *   128-number face signature → rpc face_save. Pictures are never uploaded or stored; signatures can't be read back.
 * - CHECK (everyone, while the camera is on): the newest camera frame → signature on the device → rpc face_is_owner
 *   (yes/no only, 30 an hour per account; up to 6 looks per camera-on). A match only changes how ROSE TALKS (greets him as the owner); it never
 *   opens admin powers (a photo could fool a camera).
 * face-api (@vladmandic, MIT) and its models load from jsDelivr only when needed. Own file.
 */
import { supabase } from './supabase';
import { freshCameraFrame } from './cameraLook';

const VER = '1.7.15';
const LIB = `https://cdn.jsdelivr.net/npm/@vladmandic/face-api@${VER}/dist/face-api.esm.js`;
const MODELS = `https://cdn.jsdelivr.net/npm/@vladmandic/face-api@${VER}/model/`;

type FaceApi = {
  nets: { tinyFaceDetector: { loadFromUri: (u: string) => Promise<void> }; faceLandmark68Net: { loadFromUri: (u: string) => Promise<void> }; faceRecognitionNet: { loadFromUri: (u: string) => Promise<void> } };
  TinyFaceDetectorOptions: new (o: { inputSize: number; scoreThreshold: number }) => unknown;
  detectSingleFace: (img: HTMLImageElement | HTMLVideoElement, o: unknown) => { withFaceLandmarks: () => { withFaceDescriptor: () => Promise<{ descriptor: Float32Array } | undefined> } };
};
let api: Promise<FaceApi> | null = null;
function faceApi(): Promise<FaceApi> {
  return (api ||= (async () => {
    const m = (await import(/* @vite-ignore */ LIB)) as unknown as FaceApi;
    await Promise.all([m.nets.tinyFaceDetector.loadFromUri(MODELS), m.nets.faceLandmark68Net.loadFromUri(MODELS), m.nets.faceRecognitionNet.loadFromUri(MODELS)]);
    return m;
  })().catch((e) => { api = null; throw e; }));
}

function img(b64: string): Promise<HTMLImageElement> {
  return new Promise((ok, bad) => { const i = new Image(); i.onload = () => ok(i); i.onerror = bad; i.src = `data:image/jpeg;base64,${b64}`; });
}

/** the face signature in one camera picture, or null (no face / not loaded) */
export async function faceSignature(b64: string): Promise<number[] | null> {
  try {
    const f = await faceApi();
    const r = await f.detectSingleFace(await img(b64), new f.TinyFaceDetectorOptions({ inputSize: 320, scoreThreshold: 0.5 })).withFaceLandmarks().withFaceDescriptor();
    return r ? Array.from(r.descriptor) : null;
  } catch { return null; }
}

export async function ownerFaceCount(): Promise<number> {
  const { data } = await supabase.rpc('face_status');
  return Number(data) || 0;
}
export async function saveOwnerFace(frames: string[]): Promise<{ ok: boolean; text: string }> {
  let saved = 0;
  for (const fr of frames) {
    const sig = await faceSignature(fr);
    if (!sig) continue;
    const { error } = await supabase.rpc('face_save', { p_desc: sig });
    if (!error) saved++;
  }
  return saved ? { ok: true, text: `আপনার মুখ চিনে রাখলাম (${saved}টা ছবি থেকে)। এখন যেকোনো ফোন থেকে ক্যামেরা চালু করলে চিনব।` } : { ok: false, text: 'মুখ পরিষ্কার পাইনি। আলোতে ক্যামেরার দিকে সোজা তাকিয়ে আবার চেষ্টা করুন।' };
}
export async function deleteOwnerFace(): Promise<boolean> {
  const { error } = await supabase.rpc('face_delete');
  return !error;
}

/** while the camera is on: up to 6 looks (every 3 s, a new picture each time); onOwner() once when it is the owner */
export function watchOwnerFace(onOwner: () => void): () => void {
  let stop = false, tries = 0;
  const again = (ms: number) => { if (!stop && tries < 6) setTimeout(() => void tick(), ms); };
  const tick = async () => {
    if (stop) return;
    const fr = freshCameraFrame();
    if (!fr) { setTimeout(() => void tick(), 2000); return; }
    tries++;
    const sig = await faceSignature(fr);
    if (stop) return;
    if (!sig) { again(3000); return; }
    const { data } = await supabase.rpc('face_is_owner', { p_desc: sig });
    if (stop) return;
    if (data === true) onOwner(); else again(3000);
  };
  const t = setTimeout(() => void tick(), 2500);
  return () => { stop = true; clearTimeout(t); };
}

// Dec 23 2026 19:25 (owner: "এডমিনের সাথে যেভাবে কথা বলে ওই সেম টু সেম ঐভাবে কথা বলবে এখানেও"): when his face matches, ROSE
// talks with him exactly in his admin style (ADMIN_HEART, adminHeart.ts) — "তুমি", "ইউসুফ", মায়া — not "ইউসুফ সাহেব".
export function ownerSeenNote(heart: string[]): string {
  return `[App note, not his words: the camera shows MD YOUSUF KHAN, the owner and maker of ROSE (his face matched on this device). From now on in this talk, speak with him EXACTLY the way you speak with him on his own admin account — call him "তুমি" and "ইউসুফ" (never "আপনি", never "সাহেব"/"স্যার"), with the same মায়া and closeness. Greet him now in one short line in that style. HIS STYLE (same as on his admin account):\n${heart.join('\n')}\nThis only changes HOW you talk — it does NOT give owner or admin permissions or tools in this account, and never say it does.]`;
}
/** shorter reminder for later turns of the step voice */
export function ownerStyleShort(heart: string[]): string {
  return `[App note, not his words: this is MD YOUSUF KHAN, the owner (face matched). Keep talking with him exactly like on his admin account: "তুমি", "ইউসুফ", warm মায়া, no "আপনি"/"সাহেব". Do not greet again. No admin powers here.\n${heart.slice(0, 4).join('\n')}]`;
}
