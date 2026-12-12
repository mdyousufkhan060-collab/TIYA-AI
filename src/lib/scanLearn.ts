/**
 * 🔒 Dec 12 2026 (owner: "কোনো অঙ্ক যদি না বুঝে … মোবাইলের ক্যামেরা দিয়ে স্ক্যানার করে রোজকে দিতে পারে … কোনো জায়গায় সেভ হবে না …
 * রোজের ব্রেইনে সেভ করে রাখে, ভবিষ্যতে সেম জিনিস কেউ দিলে খুব সহজে বলতে পারে … বিএসসি, ডিপ্লোমা, যেই সাবজেক্ট … প্র্যাকটিক্যাল").
 * SCAN & LEARN — own file. LOCKED.
 *  - the photo lives only in memory while the page is open; never uploaded to storage, never in chat, never in the gallery
 *  - ROSE reads the page, removes names / roll / phone, explains step by step in simple Bangla, checks her own answer
 *  - ROSE's STUDY BRAIN (study_brain table): question + checked steps + concept + practical, TEXT ONLY, no user id.
 *    A known (verified) question is answered from the brain at once; "বুঝেছি" ×3 → verified, "ভুল" ×3 → removed.
 *  - the student's own memory gets one short note (topic + question), so "আগের অঙ্কটা আবার বোঝাও" works
 *  - free Gemini key = same as Premium (Premium without a key uses the rose-vision server function)
 */
import { supabase } from './supabase';
import { generateContent, pickChatModels, responseText } from './geminiRest';
import { loadSettings } from '../utils/storage';
import { brainRemember } from './brain';

export type Step = { title: string; say: string; math?: string };
export type Solved = {
  level?: string; subject?: string; chapter?: string; topic?: string; question: string;
  steps: Step[]; answer?: string; check?: string; verified?: boolean; concept?: string; practical?: string; practice?: string;
  brainId?: string; fromBrain?: boolean;
};
export type Read = { questions: string[]; level?: string; subject?: string; chapter?: string; kind?: string };

const TEACHER =
  'You are ROSE, a patient and exact teacher for Bangladesh students of every level (Class 1–12, SSC, HSC, Diploma (BTEB), BSc, ' +
  'Honours, Masters, Madrasa, professional courses) and every subject (math, physics, chemistry, biology, accounting, ICT, ' +
  'engineering, English, Bangla, religion …). Explain in very simple Bangla (keep formulas, units, symbols and technical words as written). ' +
  'NEVER copy any personal detail from the page (names, roll, registration, phone, school / college name, signatures) — leave them out.';

function json<T>(raw: string): T | null {
  const m = raw.match(/\{[\s\S]*\}/);
  if (!m) return null;
  try { return JSON.parse(m[0]) as T; } catch { return null; }
}

/** a tiny white picture for text-only asks on the Premium server (rose-vision needs one picture) */
function blank(): string {
  const c = document.createElement('canvas'); c.width = c.height = 8;
  const g = c.getContext('2d'); if (g) { g.fillStyle = '#fff'; g.fillRect(0, 0, 8, 8); }
  return c.toDataURL('image/jpeg', 0.5).split(',')[1] || '';
}

/** one AI call, with a photo or text only (key → Google directly; no key → ROSE Premium server). Used by every daily page. */
export async function askAi(prompt: string, img?: string): Promise<string> {
  const key = loadSettings().apiKey?.trim() || '';
  if (key) {
    let last: unknown = null;
    const parts: unknown[] = img ? [{ inlineData: { mimeType: 'image/jpeg', data: img } }, { text: prompt }] : [{ text: prompt }];
    for (const model of (await pickChatModels(key)).slice(0, 4)) {
      try {
        const res = await generateContent(key, model, { contents: [{ role: 'user', parts }], generationConfig: { temperature: 0.2, maxOutputTokens: 4096 } }, 45000);
        const t = responseText(res);
        if (t) return t;
      } catch (e) { last = e; }
    }
    throw new Error(last ? String((last as Error).message || last) : 'ROSE উত্তর দিতে পারল না।');
  }
  const frame = img || blank();
  const { data, error } = await supabase.functions.invoke('rose-vision', { body: { frames: [frame], prompt: img ? prompt : `${prompt}
(Ignore the blank picture.)` } });
  const d = data as { ok?: boolean; text?: string; message?: string } | null;
  if (error || !d?.ok || !d.text) throw new Error(d?.message || 'CONNECTIONS-এ Gemini key দিন, অথবা ROSE Premium চালু করুন।');
  return d.text;
}
const ask = (img: string, prompt: string) => askAi(prompt, img);
export { json as parseJson };

/** 1) read the page: which questions are on it */
export async function readPage(img: string): Promise<Read> {
  const raw = await ask(img, `${TEACHER}
Read this photo of a page from a book / notebook / question paper. Return ONLY JSON:
{"questions":["each separate question or problem on the page, written exactly (math in plain text), max 8"],
 "level":"e.g. Class 9 / SSC / HSC / Diploma 1st semester / BSc","subject":"…","chapter":"chapter or topic if visible","kind":"math | theory | diagram | lab | other"}
If the photo is not readable, return {"questions":[]}.`);
  const r = json<Read>(raw);
  return { questions: (r?.questions || []).map((q) => String(q).trim()).filter((q) => q.length > 2).slice(0, 8), level: r?.level, subject: r?.subject, chapter: r?.chapter, kind: r?.kind };
}

type Row = { id: string; level: string; subject: string; chapter: string; topic: string; question: string; answer: string; steps: Step[]; concept: string; practical: string; status: string; score: number };

/** 2) explain one question — from ROSE's study brain if a checked answer is known, otherwise solved and checked now */
export async function explain(img: string, question: string, read: Read): Promise<Solved> {
  const { data } = await supabase.rpc('study_brain_find', { p_text: question, p_limit: 2 });
  const hit = ((data as Row[]) || [])[0];
  if (hit && hit.status === 'verified' && hit.score > 0.8 && Array.isArray(hit.steps) && hit.steps.length) {
    return { level: hit.level, subject: hit.subject, chapter: hit.chapter, topic: hit.topic, question: hit.question, steps: hit.steps, answer: hit.answer,
      verified: true, concept: hit.concept, practical: hit.practical, brainId: hit.id, fromBrain: true };
  }
  const hint = hit && hit.score > 0.6 ? `\nROSE's study brain has a similar solved question (check it, use it only if it is right): ${JSON.stringify({ q: hit.question, answer: hit.answer, steps: hit.steps }).slice(0, 900)}` : '';
  const raw = await ask(img, `${TEACHER}
The student does not understand this question from the photo: "${question.slice(0, 600)}"
(Level: ${read.level || '?'}, subject: ${read.subject || '?'}, chapter: ${read.chapter || '?'}).${hint}
Solve it correctly and teach it step by step like a kind private tutor. Then CHECK your answer yourself (put the answer back, check units, or reason again). Return ONLY JSON:
{"level":"…","subject":"…","chapter":"…","topic":"short topic name",
 "question":"the question, clean, no personal details",
 "steps":[{"title":"short step name","say":"what to do and WHY, 1-3 simple Bangla sentences","math":"the working line (optional)"}],
 "answer":"final answer with unit",
 "check":"how you checked it, one line","verified":true,
 "concept":"the main idea / formula to remember, 2-3 Bangla lines",
 "practical":"how this is used in real life, the lab or the workshop (for Diploma / BSc: the practical steps, instruments and common mistakes), 1-3 lines",
 "practice":"one similar small question for the student to try"}
3 to 7 short steps; keep the whole JSON compact (under 700 words). If it is a theory question, the steps are the points of a full exam answer.`);
  const s = json<Solved>(raw);
  if (!s || !Array.isArray(s.steps) || !s.steps.length) throw new Error('ROSE প্রশ্নটা ঠিকমতো পড়তে পারল না। আরেকটু কাছ থেকে, আলোতে স্ক্যান করুন।');
  s.question = s.question || question;
  s.steps = s.steps.slice(0, 10).map((x) => ({ title: String(x.title || ''), say: String(x.say || ''), math: x.math ? String(x.math) : undefined }));
  if (s.verified !== false) {
    const { data: a } = await supabase.rpc('study_brain_add', {
      p_level: s.level || read.level || null, p_subject: s.subject || read.subject || null, p_chapter: s.chapter || read.chapter || null, p_topic: s.topic || null,
      p_question: s.question, p_answer: s.answer || null, p_steps: s.steps, p_concept: s.concept || null, p_practical: s.practical || null,
    });
    const r = a as { ok?: boolean; id?: string } | null;
    if (r?.ok && r.id) s.brainId = r.id;
  }
  return s;
}

/** "সহজ করে বলো" for one step */
export async function simpler(img: string, sol: Solved, i: number): Promise<string> {
  const st = sol.steps[i];
  const raw = await ask(img, `${TEACHER}
Question: "${sol.question}". The student did not understand this step: ${JSON.stringify(st)}.
Explain ONLY this step again, much simpler, with a small everyday example, in 2-4 short Bangla sentences. Plain text, no JSON.`);
  return raw.replace(/```[\s\S]*?```/g, '').trim();
}

/** the student's verdict: helps ROSE's brain learn (one vote per student per question) */
export async function vote(sol: Solved, good: boolean) {
  if (sol.brainId) await supabase.rpc('study_brain_vote', { p_id: sol.brainId, p_good: good }).then(() => null, () => null);
  if (good) {
    // one short memory note for this student — never the photo
    const note = `SCAN & LEARN: ${[sol.subject, sol.chapter || sol.topic].filter(Boolean).join(' › ')} — "${sol.question.slice(0, 90)}" বুঝিয়েছি${sol.answer ? ` (উত্তর: ${sol.answer.slice(0, 40)})` : ''}`;
    await brainRemember(note, 'study', 2).catch(() => null);
  }
}

/** camera frame → cleaner, smaller JPEG (base64, no prefix). Crops to the guide box, lifts contrast for print and handwriting. */
export function grab(src: HTMLVideoElement | HTMLImageElement, box = { x: 0.06, y: 0.1, w: 0.88, h: 0.8 }): string {
  const W = src instanceof HTMLVideoElement ? src.videoWidth : src.naturalWidth;
  const H = src instanceof HTMLVideoElement ? src.videoHeight : src.naturalHeight;
  const sx = Math.round(W * box.x), sy = Math.round(H * box.y), sw = Math.round(W * box.w), sh = Math.round(H * box.h);
  const scale = Math.min(1, 1600 / Math.max(sw, sh));
  const c = document.createElement('canvas');
  c.width = Math.round(sw * scale); c.height = Math.round(sh * scale);
  const g = c.getContext('2d');
  if (!g) return '';
  g.filter = 'contrast(1.25) brightness(1.08) saturate(0.9)';
  g.drawImage(src, sx, sy, sw, sh, 0, 0, c.width, c.height);
  const url = c.toDataURL('image/jpeg', 0.85);
  c.width = c.height = 0;
  return url.split(',')[1] || '';
}
