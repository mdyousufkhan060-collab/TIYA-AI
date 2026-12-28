/**
 * 🔒 SHE LETS HIM FINISH, AND NEVER ASKS HIM TO SAY IT ALL AGAIN (owner MD YOUSUF KHAN, Dec 28 2026 13:34: "একটা টপিক বুঝাচ্ছি, মাঝখানে গিয়ে থেমে বলল
 * পুরোপুরি বুঝতে পারিনি, আবার একটু বোঝাবেন … ওই টপিকটা রিপিট করতে চায় না").
 * Measured with real sound (live-lab): Google takes 0.65 s of quiet as "he has finished". He takes a breath in the middle of an explanation →
 * she begins ("তুমি বলছিলে…") on half a sentence, and her own rule for half a sentence was "ঠিক বুঝিনি, আর একবার বলবে?".
 * Now, without making her slower when he is really done:
 * 1. his words sound unfinished, or he is explaining something → her answer is kept back for a moment. He goes on → it is thrown away unheard and
 *    both parts become ONE sentence. He does not go on → it is played.
 * 2. he spoke clearly and she still begins with "ঠিক বুঝিনি / আবার বলো" → that line is never played; she gets his own words again and answers them.
 * Own file, no imports; clientApi.ts only asks it.
 */
const nf = (t: string): string => String(t || '').normalize('NFC').replace(/\u09AF\u09BC/g, '\u09DF').replace(/\u09A1\u09BC/g, '\u09DC').replace(/\u09A2\u09BC/g, '\u09DD');
const R = (s: string): RegExp => new RegExp(nf(s), 'i');
export const wordsIn = (t: string): string[] => nf(t).split(/[^\u0980-\u09FFa-zA-Z0-9]+/).filter(Boolean);

// the sentence is over: a question or an order
const ASK = R('^(বলো|বল|বলেন|বলুন|বলবা|বলবে|দাও|দেও|দে|দেন|দিন|দিবা|দিবে|দেখাও|দেখো|দেখ|দেখান|খোলো|খুলো|খোল|চালাও|চালু|করো|কর|করেন|করুন|করবা|পাঠাও|লেখো|লিখো|বানাও|আঁকো|থামো|থামাও|শোনাও|রাখো|আসো|যাও|ডাকো|কি|কী|কেন|কত|কে|কোথায়|কখন|কেমন|কোনটা|কিনা|নাকি|না|হ্যাঁ|হ্যা|জি|আছে|আচ্ছা|হবে|পারবা|পারবে|পারো|পারি|বুঝছো|বুঝেছো|বুঝলা|ঠিক|ওকে|ok|রোজ|রোজা|মিরা|আরিন|জায়ান|নাইরা|রাফি|ধন্যবাদ|বন্ধ|স্টপ|stop)$');
// words after which something must still come
const OPEN = R('^(তখন|তারপর|তারপরে|এরপর|এরপরে|আর|এবং|মানে|যে|যেটা|যেগুলো|যারা|যখন|যদি|কারণ|কিন্তু|তাহলে|তাইলে|যেমন|অথবা|বা|জন্য|জন্যে|দিয়ে|থেকে|সাথে|সঙ্গে|নিয়ে|হলে|হইলে|গেলে|করলে|দিলে|বললে|আসলে|ধরো|ধরেন|প্রথমে|পরে|মধ্যে|ভিতরে|এই|ওই|সেই|এইটা|একটা|আমার|আমাদের|তোমার|তাদের|ওদের|মতো|মতন|করে|ধরে|বলে|নিয়া|দিয়া|গিয়া|গিয়ে|শোনো|শুনো|শুন)$');
const OPEN_END = R('(লে|তে|য়ে|ইয়া|য়া|র)$');
const TELL = R('বুঝা|বোঝা|বুঝিয়ে|শোনো|শুনো|মন দিয়ে|গুরুত্ব|বলছি|বলতেছি|বলতাছি|বলি শ|ব্যাপারটা|বিষয়টা|বিষয়টা|জিনিসটা|টপিক|ধরো|মনে করো|প্রথমে|কাহিনী|ঘটনা|গল্প|সমস্যাটা|সমস্যা হ');

const lastWord = (t: string): string => { const w = wordsIn(t); return w[w.length - 1] || ''; };
export const isAsk = (t: string): boolean => /[?？]\s*$/.test(t.trim()) || ASK.test(lastWord(t));
/** he has begun to explain something (not: asks HER to explain) */
export const startsTelling = (t: string): boolean => wordsIn(t).length >= 4 && TELL.test(nf(t)) && !isAsk(t);

/** how long her answer is kept back (ms); 0 = he is done, she answers at once */
export function pauseWait(heard: string, telling: boolean): number {
  const w = wordsIn(heard); const n = w.length;
  if (!n || isAsk(heard)) return 0;
  const last = w[n - 1]; const stopped = /[।.!]\s*$/.test(heard.trim());
  if (OPEN.test(last)) return n >= 3 ? 1900 : 1200;
  if (telling && n >= 3) return 1500;
  if (n >= 5 && !stopped && OPEN_END.test(last)) return 1500;
  return n >= 18 ? 1200 : 0;
}

// "ঠিক বুঝিনি, আর একবার বলবে?" in all its forms
const AGAIN = R('বুঝি\\s?নি|বুঝি\\s?নাই|বুঝতে পারি\\s?নি|বুঝতে পারি\\s?নাই|বুঝতে পারছি না|বুঝতে পারলাম না|বুঝলাম না|বুঝে উঠতে|ধরতে পারি\\s?নি|শুনতে পাইনি|আর\\s?এক\\s?বার|আরেক\\s?বার|আবার (একটু |একবার )?(বল|বোঝা|বুঝি)|একটু (বিস্তারিত|খুলে|পরিষ্কার)[^।?]{0,14}বল');
const SORRY = R('^\\s*(ওহ|ইশ|আহা|জি|আচ্ছা|হুম)?[\\s,]*(দুঃখিত|সরি|মাফ|ক্ষমা|আমি (ঠিক|পুরো|আসলে)|ঠিক বুঝ|পুরোপুরি|বুঝ|একটু|আবার|আর\\s?এক|আরেক)');
export const askRepeat = (said: string): boolean => AGAIN.test(nf(said));
/** may this beginning still turn into "say it again"? */
const mayAsk = (said: string): boolean => SORRY.test(nf(said));

/** he said something whole and in Bangla: there is enough to answer */
export function clearWords(t: string): boolean {
  const w = wordsIn(t); if (w.length < 6) return false;
  const letters = w.join(''); const bn = (letters.match(/[\u0980-\u09FF]/g) || []).length;
  return bn / letters.length >= 0.6 && new Set(w).size / w.length >= 0.55 && letters.length / w.length >= 2.4;
}
export const notAgainNote = (his: string): string => `[App note, not his words] Your "please say it again" was NOT played: he has explained it already and will not say it twice. His words: "${his}". Some words may be written wrongly by the microphone: read them from the topic you two are on. Answer him now with what you understood, as if you had understood at once, no sorry. Only if one thing is really missing: say in one short line what you understood and ask for that ONE thing.`;
export const wentQuietNote = (his: string): string => `[App note, not his words] He has finished now. His words: "${his}". Answer them.`;

type P = Record<string, unknown>;
const KEEP = /^(output_transcript|audio|turn_complete)$/;
/** keeps her answer back until it is known that he is done and that it is not "say it again" */
export class TalkGate {
  private q: P[] | null = null;
  private timer: ReturnType<typeof setTimeout> | null = null;
  private free = 0; private born = 0; private probe = false; private buf = '';
  constructor(private out: (p: P) => void, private onRepeat: () => void) {}
  get holding(): boolean { return !!this.q; }
  /** her turn was already over when he went on */
  get ended(): boolean { return !!this.q?.some((p) => p.type === 'turn_complete'); }
  begin(waitMs: number, probe: boolean, now = Date.now()): void {
    if (this.q || (!waitMs && !probe)) return;
    this.q = []; this.buf = ''; this.probe = probe; this.born = now; this.free = now + waitMs;
    this.arm(Math.max(waitMs, probe ? 900 : 0));
  }
  private arm(ms: number): void { if (this.timer) clearTimeout(this.timer); this.timer = setTimeout(() => { this.timer = null; this.release(); }, Math.max(0, ms)); }
  /** true = kept back */
  take(p: P): boolean {
    if (!this.q || !KEEP.test(String(p.type || ''))) return false;
    this.q.push(p);
    if (p.type === 'output_transcript') this.buf += String(p.text || '');
    if (this.probe && (this.buf || p.type === 'turn_complete')) {
      if (askRepeat(this.buf)) { this.drop(); this.onRepeat(); return true; }
      if (!mayAsk(this.buf) || wordsIn(this.buf).length >= 8 || p.type === 'turn_complete') this.probe = false;
      else if (Date.now() < this.born + 1600) this.arm(Math.max(this.free, this.born + 1600) - Date.now());
    }
    if (this.q && !this.probe && Date.now() >= this.free) this.release();
    return true;
  }
  /** a voice in the microphone while she is kept back: wait on, he may be talking */
  voice(now = Date.now()): void {
    if (!this.q || now - this.born > 25000) return;
    this.free = Math.max(this.free, now + 1300); this.arm(this.free - now);
  }
  release(): void { const q = this.q; this.q = null; this.probe = false; if (this.timer) { clearTimeout(this.timer); this.timer = null; } q?.forEach((p) => this.out(p)); }
  drop(): void { this.q = null; this.probe = false; if (this.timer) { clearTimeout(this.timer); this.timer = null; } }
}
