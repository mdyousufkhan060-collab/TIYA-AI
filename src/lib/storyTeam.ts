/**
 * LOCKED (owner, Nov 29 2026 6:00 PM): STORIES by ROSE's team. Its own file.
 *   "একটা গল্প শোনাও" → ROSE asks which kind (if he did not say) → MIRA writes a NEW story → NAIRA checks it (clean, sweet,
 *   not a repeat, Bangla right) and mends it if needed → ROSE tells him who did what and reads it slowly, part by part.
 * Stories are original (never copied from books or the internet), PG, warm. The last titles are kept so none repeats.
 */
import { premiumChat } from './premium';

export type StoryKind = 'romantic' | 'funny' | 'ghost' | 'islamic' | 'inspiring' | 'kids';

export const KIND_BN: Record<StoryKind, string> = {
  romantic: 'রোমান্টিক',
  funny: 'মজার',
  ghost: 'ভূতের',
  islamic: 'ইসলামিক',
  inspiring: 'অনুপ্রেরণার',
  kids: 'ছোটদের',
};

/** "একটা গল্প শোনাও", "গল্প বলো", "গল্প শুনতে চাই" */
export function asksStory(t: string): boolean {
  const s = t.toLowerCase();
  return /গল্প|গপ্প|গল্পো|কাহিনী|কাহিনি|story/.test(s) && /শোনাও|শুনাও|শোনা|শুনতে|বলো|বল\b|বলবে|বলো না|শোনাবে|কর(ো|বে)|চাই|দাও|tell/.test(s) && !/ভিডিও|পোস্ট|কমেন্ট|আপলোড/.test(s);
}

/** which kind he said (null = not said) */
export function storyKind(t: string): StoryKind | null {
  const s = t.toLowerCase();
  if (/রোমান্টিক|রোমান্টি|ভালোবাসা|ভালবাসা|প্রেম|love|romantic/.test(s)) return 'romantic';
  if (/মজার|হাসির|ফানি|funny|কৌতুক|হাসাও/.test(s)) return 'funny';
  if (/ভূত|ভুত|ভয়ের|ভয়ের|horror|ghost/.test(s)) return 'ghost';
  if (/ইসলাম|ইসলামিক|নবী|সাহাবা|ঈমান|islam/.test(s)) return 'islamic';
  if (/অনুপ্রেরণা|মোটিভেশন|মোটিভেশনাল|inspir|motivat|সফলতা/.test(s)) return 'inspiring';
  if (/ছোটদের|বাচ্চাদের|শিশু|রূপকথা|রুপকথা|kids|fairy/.test(s)) return 'kids';
  return null;
}

const SEEN_KEY = 'rose_story_titles';
function seen(): string[] {
  try {
    return JSON.parse(localStorage.getItem(SEEN_KEY) || '[]') as string[];
  } catch {
    return [];
  }
}
function remember(title: string) {
  try {
    localStorage.setItem(SEEN_KEY, JSON.stringify([title, ...seen()].slice(0, 30)));
  } catch {
    /* only for now */
  }
}

const json = (t: string) => {
  const m = String(t || '').match(/\{[\s\S]*\}/);
  try {
    return m ? JSON.parse(m[0]) : null;
  } catch {
    return null;
  }
};

/** MIRA writes, NAIRA checks. Returns the title and the story in parts ready to be spoken, or null. */
export async function teamStory(kind: StoryKind, listener: string): Promise<{ title: string; parts: string[]; mended: boolean } | null> {
  const old = seen();
  const mira = await premiumChat(
    [
      {
        role: 'system',
        content:
          'You are MIRA, the story writer in ROSE\'s team. Write ONE new, original Bengali story (never copied from a book, film or the internet) ' +
          `of this kind: ${KIND_BN[kind]} (${kind}). Natural Bangladeshi Bengali, simple and beautiful, told warmly to be read aloud slowly: ` +
          '7-10 short paragraphs, 180-280 words in all, a clear beginning, a feeling middle and a sweet or meaningful ending. ' +
          'Clean and PG: nothing sexual, no gore, no hate. Islamic stories: respectful, no made-up hadith or quotes. ' +
          `${old.length ? `Do NOT repeat these earlier stories: ${old.slice(0, 15).join(' | ')}. ` : ''}` +
          'Return ONLY JSON: {"title":"...","story":"paragraph\\n\\nparagraph..."}',
      },
      { role: 'user', content: `${listener ? listener + '-এর' : 'আমার'} জন্য একটা ${KIND_BN[kind]} গল্প লেখো।` },
    ],
    { maxTokens: 1500, forVoice: true }, // Gemini writes Bengali best
  );
  const m = mira.ok ? json(mira.text || '') : null;
  if (!m?.story) return null;
  let story = String(m.story);
  const title = String(m.title || KIND_BN[kind] + ' গল্প');
  let mended = false;
  // NAIRA: a quick check; she mends small faults, never writes a different story
  try {
    const naira = await premiumChat(
      [
        {
          role: 'system',
          content:
            'You are NAIRA, the checker in ROSE\'s team. Check this Bengali story before ROSE reads it aloud: clean and PG, kind, ' +
            'Bengali spelling and grammar right, easy to read aloud, ending complete, not a copy of a known story. ' +
            'If it is fine return {"ok":true}. If there are small faults, fix ONLY them and return {"ok":false,"story":"the whole mended story"}. ' +
            'If it is not clean at all return {"ok":false,"reject":true}. Return ONLY JSON.',
        },
        { role: 'user', content: `${title}\n\n${story}` },
      ],
      { maxTokens: 1500, forVoice: true }, // Gemini writes Bengali best
    );
    const n = naira.ok ? json(naira.text || '') : null;
    if (n?.reject) return null;
    if (n && n.ok === false && typeof n.story === 'string' && n.story.length > story.length * 0.6) {
      story = n.story;
      mended = true;
    }
  } catch {
    /* MIRA's story stays */
  }
  remember(title);
  // spoken part by part (one voice piece stays short): paragraphs joined up to ~320 letters
  const paras = story
    .split(/\n\s*\n|\n/)
    .map((p) => p.trim())
    .filter(Boolean)
    // a very long paragraph is cut at its sentences
    .flatMap((p) => (p.length <= 380 ? [p] : p.split(/(?<=[।!?])\s+/)));
  const parts: string[] = [];
  for (const p of paras) {
    const last = parts[parts.length - 1];
    if (last && last.length + p.length < 320) parts[parts.length - 1] = `${last} ${p}`;
    else parts.push(p);
  }
  return { title, parts, mended };
}
