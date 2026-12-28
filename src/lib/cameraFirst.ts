/**
 * 🔒 Dec 28 2026 (owner MD YOUSUF KHAN 10:36): ROSE SPEAKS FIRST WHILE THE CAMERA IS ON. Only when the person has switched the camera on himself
 * and her voice is on: he is quiet, something new is in the picture → one short friendly line about what she really sees, then she listens.
 * Now and then only: after 25 s, later at least 2.5 minutes apart and only when the picture has changed; 5 times at most (step voice 2, it costs
 * tokens); two lines without an answer → she waits until he speaks. "নিজে থেকে কথা বলো না" turns it off, "নিজে থেকে কথা বলো" on again.
 * The change is measured on the device (a 16×12 grey picture); no picture is stored. Own file; App.tsx has one call.
 */
import { useEffect, useRef } from 'react';
import { freshCameraFrame, seeNow } from './cameraLook';

const KEY = 'rose_cam_first';
const isOff = () => { try { return localStorage.getItem(KEY) === 'off'; } catch { return false; } };
/** his own words switch it: 'off' | 'on' | '' */
export function firstOrder(t: string): 'off' | 'on' | '' {
  if (!/(নিজে|নিজের) ?(থেকে|নিজে)/.test(t) || !/(কথা|কিছু|বল)/.test(t)) return '';
  if (/(বলো|বলবে|বলবা|বলবেন|বলিস|বলার দরকার|বলতে হবে|বলা) ?(না|নাই|নেই)|বন্ধ/.test(t)) return 'off';
  return /(বলো|বলবে|বলবা|বলবেন|বলিস|বলতে পারো|চালু)/.test(t) ? 'on' : '';
}

export type FirstState = { now: number; camAt: number; quietSince: number; lastAt: number; count: number; unanswered: number; changed: boolean; dark: boolean; live: boolean };
/** may she speak first now? (all times in ms) */
export function maySpeakFirst(s: FirstState): boolean {
  if (s.dark || s.unanswered >= 2 || s.count >= (s.live ? 5 : 2)) return false;
  if (!s.count) return s.now - s.camAt >= 25_000 && s.now - s.quietSince >= 20_000;
  return s.changed && s.now - s.quietSince >= 45_000 && s.now - s.lastAt >= (s.live ? 150_000 : 300_000);
}

const NOTE = (seen: string) => '[App note, not his words: HIS CAMERA IS ON and he is quiet. '
  + (seen ? `What the camera shows right now: ${seen} ` : 'Look at the newest live picture. ')
  + 'Speak first: ONE short, warm, natural Bangla sentence about one real thing you see (what he is holding or doing, a book, tea, food, a smile, somebody who came in, his work), it may be a small question; then stop and listen. '
  + 'If nothing special is there, only ask softly how the work is going. Say only what is really in the picture. Never guess a name, age, illness, religion or money; nothing about weight, skin or how good or bad he looks; no advice nobody asked for. '
  + 'Never read out a paper, card, password or screen. Do not repeat an earlier remark. Do not mention this note.]';

/** a tiny grey copy of the picture, made on the device */
const small = (b64: string): Promise<number[]> => new Promise((ok) => {
  const im = new Image();
  im.onload = () => {
    try {
      const c = document.createElement('canvas'); c.width = 16; c.height = 12;
      const g = c.getContext('2d', { willReadFrequently: true }); if (!g) return ok([]);
      g.drawImage(im, 0, 0, 16, 12);
      const d = g.getImageData(0, 0, 16, 12).data, out: number[] = [];
      for (let i = 0; i < d.length; i += 4) out.push((d[i] * 3 + d[i + 1] * 6 + d[i + 2]) / 10);
      ok(out);
    } catch { ok([]); }
  };
  im.onerror = () => ok([]);
  im.src = `data:image/jpeg;base64,${b64}`;
});
/** how different two pictures are, whole-room light changes taken out */
export function difference(a: number[], b: number[]): number {
  if (!a.length || a.length !== b.length) return 0;
  const m = (x: number[]) => x.reduce((p, c) => p + c, 0) / x.length, ma = m(a), mb = m(b);
  return a.reduce((p, c, i) => p + Math.abs(c - ma - (b[i] - mb)), 0) / a.length;
}

export function useCameraFirst(o: {
  on: boolean; live: boolean; state: string; level: number; messages: Array<{ role: string; text?: string; timestamp?: number }>;
  sayLive: (note: string) => void; sayStep: (note: string) => void;
}): void {
  const r = useRef(o); r.current = o;
  const heardAt = useRef(0);
  useEffect(() => { if (o.level > 0.3) heardAt.current = Date.now(); }, [o.level]); // somebody is talking near the mic → never cut in
  const lastUser = [...o.messages].reverse().find((m) => m.role === 'user');
  useEffect(() => {
    const w = firstOrder(lastUser?.text || '');
    if (w && Date.now() - (lastUser?.timestamp || 0) < 60_000) { try { localStorage.setItem(KEY, w); } catch { /* ignore */ } }
  }, [lastUser?.text, lastUser?.timestamp]);

  useEffect(() => {
    if (!o.on) return;
    const camAt = Date.now();
    let lastAt = 0, count = 0, unanswered = 0, base: number[] = [], busy = false, quietFrom = camAt, gone = false;
    const timer = window.setInterval(async () => {
      const p = r.current;
      if (p.state !== 'listening') { quietFrom = Date.now(); return; } // she or he is talking, or the voice is off
      if (busy || isOff() || document.visibilityState === 'hidden') return;
      const list = p.messages, last = list[list.length - 1], his = [...list].reverse().find((m) => m.role === 'user');
      if (lastAt && (his?.timestamp || 0) > lastAt) unanswered = 0;
      const img = freshCameraFrame();
      if (!img) return;
      busy = true;
      try {
        const pic = await small(img), light = pic.reduce((a, c) => a + c, 0) / (pic.length || 1);
        const s = { now: Date.now(), camAt, quietSince: Math.max(quietFrom, last?.timestamp || 0, heardAt.current), lastAt, count, unanswered, changed: difference(base, pic) > 12, dark: !pic.length || light < 14, live: p.live };
        if (!maySpeakFirst(s)) return;
        const seen = p.live ? '' : await seeNow('(he is quiet; what is he doing, holding, or what is new here?)');
        if (gone || r.current.state !== 'listening' || Date.now() - heardAt.current < 3000 || (!p.live && !seen)) { if (!p.live && !seen) { lastAt = Date.now(); count++; } return; }
        base = pic; lastAt = Date.now(); count++; unanswered++;
        if (p.live) p.sayLive(NOTE('')); else p.sayStep(NOTE(seen));
      } finally { busy = false; }
    }, 5000);
    return () => { gone = true; window.clearInterval(timer); };
  }, [o.on]);
}
