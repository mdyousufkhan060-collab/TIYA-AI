/**
 * POST CHECK (SOCIAL POST → CHECK POST) — LOCKED (Dec 1 2026)
 * ZAYAN checks the video/picture, MIRA checks the title and captions, ARIN says if it is
 * worth an ad (a plan only, never spends money), ROSE gives the score and summary.
 * Pictures are taken from the video on the device; only those pictures go to Gemini.
 * Change only when MD YOUSUF KHAN asks.
 */
import { loadSettings } from '../utils/storage';

export type CheckItem = { t: 'ok' | 'fix' | 'tip'; text: string };
export type CheckPart = { score: number; items: CheckItem[] };
export type PostCheck = {
  id: string;
  at: number;
  name: string;
  score: number;
  verdict: string;
  line: string;
  zayan: CheckPart;
  mira: CheckPart;
  arin: CheckPart;
  summary: string;
};

const SAVE_KEY = 'rose_post_checks_v1';

function shrink(src: CanvasImageSource, w: number, h: number): string {
  const s = Math.min(1, 512 / Math.max(w, h));
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(w * s));
  c.height = Math.max(1, Math.round(h * s));
  c.getContext('2d')?.drawImage(src, 0, 0, c.width, c.height);
  return c.toDataURL('image/jpeg', 0.72).split(',')[1] || '';
}

/** 6 pictures from a video (start, 1.5s, 3s, middle, later, end) plus its size and length */
export async function videoFrames(file: File): Promise<{ frames: string[]; seconds: number; w: number; h: number }> {
  const url = URL.createObjectURL(file);
  const v = document.createElement('video');
  v.muted = true;
  v.playsInline = true;
  v.preload = 'auto';
  v.src = url;
  try {
    await new Promise<void>((ok, bad) => {
      v.onloadeddata = () => ok();
      v.onerror = () => bad(new Error('This video could not be opened here.'));
      window.setTimeout(() => bad(new Error('The video took too long to open.')), 15000);
    });
    const d = Number.isFinite(v.duration) ? v.duration : 0;
    const at = [0.3, 1.5, 3, d * 0.5, d * 0.75, Math.max(0, d - 0.5)].filter((t, i, a) => t <= d && a.indexOf(t) === i);
    const frames: string[] = [];
    for (const t of at) {
      await new Promise<void>((ok) => {
        const done = () => {
          v.removeEventListener('seeked', done);
          ok();
        };
        v.addEventListener('seeked', done);
        v.currentTime = t;
        window.setTimeout(done, 3000);
      });
      const f = shrink(v, v.videoWidth, v.videoHeight);
      if (f) frames.push(f);
    }
    return { frames, seconds: Math.round(d), w: v.videoWidth, h: v.videoHeight };
  } finally {
    URL.revokeObjectURL(url);
  }
}

/** one picture (photo file or poster data URL) */
export async function pictureFrame(src: File | string): Promise<{ frames: string[]; w: number; h: number }> {
  const url = typeof src === 'string' ? src : URL.createObjectURL(src);
  try {
    const img = new Image();
    await new Promise<void>((ok, bad) => {
      img.onload = () => ok();
      img.onerror = () => bad(new Error('This picture could not be opened.'));
      img.src = url;
    });
    return { frames: [shrink(img, img.naturalWidth, img.naturalHeight)], w: img.naturalWidth, h: img.naturalHeight };
  } finally {
    if (typeof src !== 'string') URL.revokeObjectURL(url);
  }
}

export const POST_CHECK_PROMPT =
  'You are ROSE with three team members checking a social media post BEFORE it is posted. Write every text in Bengali (brand names and platform names may stay English). Be honest and specific to what you see; never invent facts.\n' +
  'ZAYAN checks the video or picture: is it clear and well lit, is the size right for Reels/Shorts/TikTok (9:16) or feed, do the first 3 seconds grab attention, is there text on screen (many watch muted), is the product clearly shown. If there is no media, say that once.\n' +
  'MIRA checks the title and captions per platform: hook, keywords, price or offer stated, call to action (order/message/WhatsApp), hashtag count, spelling, length.\n' +
  'ARIN says if this post is worth boosting as an ad, a small starting budget in Taka with days, and who to show it to. ARIN never spends money: always add one item that the ad runs only after the owner says YES. No guaranteed results.\n' +
  'ROSE gives one total score 0-100, a short verdict in English capitals (READY TO POST, READY WITH SMALL FIXES, or NEEDS WORK), one short line, and a 2-3 sentence summary of what to fix first and a good time to post (say it is a general suggestion).\n' +
  'Each part has a score 0-100 and 3-5 items; t is "ok" (good), "fix" (must fix) or "tip" (suggestion).\n' +
  'Return ONLY JSON: {"score":0,"verdict":"","line":"","zayan":{"score":0,"items":[{"t":"ok","text":""}]},"mira":{"score":0,"items":[]},"arin":{"score":0,"items":[]},"summary":""}';

const num = (x: any) => Math.max(0, Math.min(100, Math.round(Number(x) || 0)));
const part = (p: any): CheckPart => ({
  score: num(p?.score),
  items: (Array.isArray(p?.items) ? p.items : [])
    .slice(0, 6)
    .map((i: any) => ({ t: i?.t === 'ok' || i?.t === 'fix' ? i.t : 'tip', text: String(i?.text || '').trim() }))
    .filter((i: CheckItem) => i.text),
});

export function parsePostCheck(raw: string): Omit<PostCheck, 'id' | 'at' | 'name'> | null {
  const m = raw.match(/\{[\s\S]*\}/);
  if (!m) return null;
  try {
    const j = JSON.parse(m[0]);
    if (!j || typeof j !== 'object') return null;
    return {
      score: num(j.score),
      verdict: String(j.verdict || 'CHECKED').toUpperCase().slice(0, 40),
      line: String(j.line || ''),
      zayan: part(j.zayan),
      mira: part(j.mira),
      arin: part(j.arin),
      summary: String(j.summary || ''),
    };
  } catch {
    return null;
  }
}

/** runs the check; texts = what is written for each platform now */
export async function runPostCheck(input: {
  kind: string;
  about: string;
  name: string;
  texts: Record<string, { title: string; caption: string }>;
  media?: { frames: string[]; seconds?: number; w: number; h: number } | null;
}): Promise<PostCheck> {
  const s = loadSettings();
  const res = await fetch('/api/post-check', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-gemini-api-key': s.apiKey?.trim() || '' },
    body: JSON.stringify({
      frames: input.media?.frames || [],
      info:
        `Post type: ${input.kind}. About: ${input.about || '(not given)'}. File: ${input.name || 'none'}.` +
        (input.media ? ` Size: ${input.media.w}x${input.media.h}${input.media.seconds ? `, ${input.media.seconds} seconds` : ''}.` : ' No media.') +
        `\nWritten text per platform: ${JSON.stringify(input.texts)}`,
    }),
  });
  const data = await res.json();
  if (!res.ok || !data?.ok) throw new Error(data?.detail || 'ROSE could not check now. Check CONNECTIONS.');
  const r = data.report as Omit<PostCheck, 'id' | 'at' | 'name'>;
  return { ...r, id: Math.random().toString(36).slice(2), at: Date.now(), name: input.name || input.about.slice(0, 40) || 'Post' };
}

/** MIRA rewrites the texts using the report's fixes; returns the same shape back */
export async function fixTextsWithMira(
  texts: Record<string, { title: string; caption: string }>,
  report: PostCheck,
): Promise<Record<string, { title: string; caption: string }>> {
  const s = loadSettings();
  const fixes = [...report.mira.items, ...report.zayan.items].filter((i) => i.t !== 'ok').map((i) => i.text);
  const res = await fetch('/api/gemini/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-gemini-api-key': s.apiKey?.trim() || '' },
    body: JSON.stringify({
      message: `Texts: ${JSON.stringify(texts)}\nFixes to apply: ${JSON.stringify(fixes)}`,
      history: [],
      systemInstruction:
        'You are MIRA, ROSE\'s writer. Improve each platform text using the fixes, keep the same language and meaning, keep it ready to post. Do not invent prices or facts that are not given; if a price is missing, add a short line like "দাম জানতে ইনবক্স করুন". ' +
        'Return ONLY JSON with the same keys: {"youtube":{"title":"","caption":""},...}',
    }),
  });
  const data = await res.json();
  if (!res.ok || !data?.ok || !data.text) throw new Error(data?.detail || 'MIRA could not write now.');
  const m = String(data.text).match(/\{[\s\S]*\}/);
  const j = m ? JSON.parse(m[0]) : null;
  if (!j) throw new Error('MIRA wrote something unexpected. Try again.');
  const out: Record<string, { title: string; caption: string }> = { ...texts };
  for (const k of Object.keys(texts)) {
    if (j[k]) out[k] = { title: String(j[k].title ?? texts[k].title ?? ''), caption: String(j[k].caption || texts[k].caption) };
  }
  return out;
}

export function savedChecks(): PostCheck[] {
  try {
    const a = JSON.parse(window.localStorage.getItem(SAVE_KEY) || '[]');
    return Array.isArray(a) ? a : [];
  } catch {
    return [];
  }
}

export function saveCheck(r: PostCheck): void {
  try {
    const a = [r, ...savedChecks().filter((x) => x.id !== r.id)].slice(0, 30);
    window.localStorage.setItem(SAVE_KEY, JSON.stringify(a));
  } catch {
    /* ignore */
  }
}
