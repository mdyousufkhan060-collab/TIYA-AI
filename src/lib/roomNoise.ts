/**
 * 🔒 Dec 20 2026 11:18 (owner MD YOUSUF KHAN OK: "আশেপাশের সাউন্ড থাকুক না কেন … কথা ক্লিয়ারলি"): how noisy his room is.
 * The mic gate (clientApi.ts) learns the background level while nobody talks and saves it here every 5 s.
 * At the next talk, Gemini's "start of speech" is HIGH (hears soft voices) in a quiet room and LOW (does not take
 * fans / TV / traffic for speech) in a noisy room. Nothing to switch; one small value in this phone's storage.
 */
const KEY = 'rose_room_noise';
// gate floor ~0.002–0.004 in a quiet room, 0.007+ with a fan / TV / street (floor is capped at 0.011)
const NOISY = 0.0065;

export function saveRoomNoise(floor: number): void {
  try { if (Number.isFinite(floor) && floor > 0) localStorage.setItem(KEY, String(Math.round(floor * 10000) / 10000)); } catch { /* ignore */ }
}

export function roomIsNoisy(): boolean {
  try { return Number(localStorage.getItem(KEY) || 0) >= NOISY; } catch { return false; }
}

export function startSensitivity(): 'START_SENSITIVITY_HIGH' | 'START_SENSITIVITY_LOW' {
  return roomIsNoisy() ? 'START_SENSITIVITY_LOW' : 'START_SENSITIVITY_HIGH';
}
