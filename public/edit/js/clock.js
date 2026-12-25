// MY ROSE BD Editing — the clock of the preview (Dec 25 2026, owner: "হ্যাং করতেছে", the voice jumped from place to place).
// Before: the clock ran on its own and a slow phone's video was pushed (sought) forward again and again; every push made it
// slower still. Now the playing video leads and the clock follows it, so its sound is never cut. When the video needs a
// moment, the clock waits for it. Other sounds are brought back by playing a little slower / faster; a jump is the last way.
const HOLD = 1.6; // seconds the clock waits for a video that does not come, then it goes on
let held = 0;
const fixed = new Map(); // element → when it was last moved
export function clockStart() { held = 0; fixed.clear(); }

/** next time. t: now, dt: real seconds since the last step, lead: { e, start, dur, speed, in } or null */
export function clockNext(t, dt, lead) {
  if (!lead || lead.e.ended || lead.e.error) { held = 0; return { t: t + dt, wait: false }; }
  const e = lead.e;
  if (e.seeking || e.readyState < 3 || e.paused) {
    held += dt; if (held < HOLD) return { t, wait: held > 0.25 };
    return { t: t + dt, wait: false };
  }
  held = 0;
  const at = lead.at ? lead.at(e.currentTime) : lead.start + (e.currentTime - lead.in) / lead.speed, err = at - (t + dt);
  // small difference: slide; big one (the page itself was stuck): take the video's place. Never backwards
  const step = Math.abs(err) > 0.35 ? dt + err : dt + err * 0.12;
  return { t: t + Math.max(0, step), wait: false };
}
/** keep a second sound / overlay with the clock */
export function follow(e, want, rate) {
  if (e.seeking) return; const d = e.currentTime - want, a = Math.abs(d), now = performance.now();
  if (a > 0.6 && now - (fixed.get(e) || -9999) > 1500) { fixed.set(e, now); try { e.currentTime = want; } catch (z) { /* not ready */ } return; }
  const r = a > 0.12 ? rate * (d > 0 ? 0.95 : 1.05) : a < 0.05 ? rate : e.playbackRate; // stays corrected until it is close
  if (Math.abs(e.playbackRate - r) > 0.001) e.playbackRate = r;
}
