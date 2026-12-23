/**
 * Dec 23 2026 (owner MD YOUSUF KHAN OK, rose-pc-5-powers-mockup · power 1): HAND CONTROL on the PC (ROSE for Windows).
 * Only after HE turns it on (MEMORY › SKILLS › Hand control, or by voice later): the camera watches his hand on the PC
 * itself (Google MediaPipe hand points, runs inside the app — no picture leaves the PC, no key, no cost).
 * Index finger = the mouse pointer (hand_move), pinch thumb + index = one click (hand_click, in the app, hand.rs).
 * While on, a green "✋ HAND ON · camera" chip is always shown at the top; tap it to turn off. Never starts by itself.
 * Works while the ROSE window is open (best with two screens); a minimised window slows the camera down.
 * Own file; PcSkills.tsx turns it on/off.
 */
type Invoke = (cmd: string, args?: Record<string, unknown>) => Promise<unknown>;
const invoke = (): Invoke | null => {
  const t = (window as unknown as { __TAURI__?: { core?: { invoke?: Invoke } } }).__TAURI__;
  return t?.core?.invoke || null;
};

const VER = '0.10.14';
const LIB = `https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@${VER}/vision_bundle.mjs`;
const WASM = `https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@${VER}/wasm`;
const MODEL = 'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task';

type Pt = { x: number; y: number };
type Landmarker = { detectForVideo: (v: HTMLVideoElement, t: number) => { landmarks?: Pt[][] }; close: () => void };

let running = false;
let stream: MediaStream | null = null;
let lm: Landmarker | null = null;
let timer = 0;
let chip: HTMLDivElement | null = null;
const subs = new Set<(on: boolean) => void>();

export const handOn = () => running;
export const onHand = (f: (on: boolean) => void) => { subs.add(f); return () => subs.delete(f); };
const tell = () => subs.forEach((f) => { try { f(running); } catch { /* ignore */ } });

function showChip(on: boolean) {
  if (!on) { chip?.remove(); chip = null; return; }
  if (chip) return;
  chip = document.createElement('div');
  chip.setAttribute('role', 'button');
  chip.title = 'Tap to turn off';
  chip.textContent = '✋ HAND ON · camera';
  chip.style.cssText = 'position:fixed;top:8px;left:50%;transform:translateX(-50%);z-index:2147483646;background:#22c55e;color:#000;font:800 12px/1 system-ui,sans-serif;padding:7px 12px;cursor:pointer;box-shadow:0 4px 14px rgba(0,0,0,.3)';
  chip.onclick = () => stopHand();
  document.body.appendChild(chip);
}

export async function startHand(): Promise<{ ok: boolean; text: string }> {
  if (running) return { ok: true, text: 'হাত দিয়ে চালানো চালু আছে।' };
  const inv = invoke();
  if (!inv) return { ok: false, text: 'এটা শুধু ROSE-এর কম্পিউটার অ্যাপে চলে।' };
  try {
    stream = await navigator.mediaDevices.getUserMedia({ video: { width: 640, height: 480, facingMode: 'user' }, audio: false });
  } catch {
    return { ok: false, text: 'ক্যামেরা চালু করা গেল না। ক্যামেরার অনুমতি দিন।' };
  }
  try {
    const mod = (await import(/* @vite-ignore */ LIB)) as {
      FilesetResolver: { forVisionTasks: (p: string) => Promise<unknown> };
      HandLandmarker: { createFromOptions: (f: unknown, o: unknown) => Promise<Landmarker> };
    };
    const files = await mod.FilesetResolver.forVisionTasks(WASM);
    lm = await mod.HandLandmarker.createFromOptions(files, { baseOptions: { modelAssetPath: MODEL, delegate: 'GPU' }, runningMode: 'VIDEO', numHands: 1 });
  } catch {
    stream.getTracks().forEach((t) => t.stop()); stream = null;
    return { ok: false, text: 'হাত চেনার অংশটা আনা গেল না। ইন্টারনেট দেখে আবার চেষ্টা করুন।' };
  }
  const video = document.createElement('video');
  video.muted = true; video.playsInline = true; video.srcObject = stream;
  await video.play().catch(() => undefined);
  running = true; showChip(true); tell();

  let sx = 0.5, sy = 0.5, pinched = false, lastT = -1;
  const map = (v: number) => Math.min(1, Math.max(0, (v - 0.2) / 0.6)); // the middle of the camera reaches the whole screen
  timer = window.setInterval(() => {
    if (!running || !lm || video.readyState < 2) return;
    const t = performance.now();
    if (t === lastT) return; lastT = t;
    let res: { landmarks?: Pt[][] };
    try { res = lm.detectForVideo(video, t); } catch { return; }
    const h = res.landmarks?.[0];
    if (!h) { pinched = false; return; }
    const tip = h[8], thumb = h[4], wrist = h[0], mid = h[9];
    const nx = map(1 - tip.x), ny = map(tip.y); // mirror: like a mirror in front of him
    sx += (nx - sx) * 0.35; sy += (ny - sy) * 0.35; // smooth the shake
    void inv('hand_move', { nx: sx, ny: sy }).catch(() => undefined);
    const size = Math.hypot(wrist.x - mid.x, wrist.y - mid.y) || 1;
    const pinch = Math.hypot(tip.x - thumb.x, tip.y - thumb.y) / size < 0.28;
    if (pinch && !pinched) void inv('hand_click').catch(() => undefined);
    pinched = pinch;
  }, 50);
  return { ok: true, text: 'চালু হলো। আঙুল নাড়ালে মাউস নড়বে, বুড়ো আঙুল আর তর্জনী মেলালে ক্লিক।' };
}

export function stopHand(): void {
  running = false;
  window.clearInterval(timer); timer = 0;
  try { lm?.close(); } catch { /* ignore */ }
  lm = null;
  stream?.getTracks().forEach((t) => t.stop()); stream = null;
  showChip(false); tell();
}
