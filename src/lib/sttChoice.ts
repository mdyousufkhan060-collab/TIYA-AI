// LOCKED (owner, Dec 1 2026 1:28 AM): change only when MD YOUSUF KHAN asks.
/**
 * LISTENING CHOICE (owner, Dec 1 2026: "মুখে কথা বলি, ক্লিয়ার শুনছে না" — the final fix). Own file.
 * Tested Dec 1 with the same Bangla sentences:
 *  - gemini-3.5-transcribe (Google's own speech-to-text model): all 3 right, in Bangla script, ~1.6–2.2 s
 *  - gemini-3.5-flash-lite (used before): wrote "রোজ, আমার প্রিয় রং নীল" as Hindi letters "रोज़, अमर प्रिय रंग नील"
 *  - Whisper is known to be very weak for Bangla (public tests), so it only tells "was anything said?"
 * In the Android app, Google's phone recognizer (the Gboard engine, NativeStt.kt) comes first; this is for the rest.
 */
// 🔒 Dec 30 2026 (owner 08:14): gemini-transcribe-1 first (3.5-transcribe takes only 3 requests a minute on a free key); both get the word list (hearWords.ts)
export const STT_MODELS = ['gemini-transcribe-1', 'gemini-3.5-transcribe', 'gemini-3.5-flash', 'gemini-3.1-flash-lite', 'gemini-3.5-flash-lite'];

export function sttPrompt(language: string): string {
  const bn = isBangla(language);
  return (
    `Transcribe only the main speaker close to the microphone (usually ${language || 'Bengali'}), in that language's own script` +
    (bn ? ' — Bangla speech MUST be written in Bangla letters (বাংলা অক্ষর), never Hindi/Devanagari, even for a dialect such as Noakhali; keep his own dialect words' : '') +
    '. Ignore TV, music, traffic and far voices. If there is no clear close speech, output nothing. Output only the words, with no times or numbers before them.'
  );
}

/** 🔒 Dec 30 2026: only Google's transcribe models know these fields */
export const sttExtra = (model: string, language: string, words: string[]) =>
  /transcribe/.test(model) ? { audioTranscriptionConfig: { ...(isBangla(language) ? { languageCodes: ['bn-BD', 'en-US'] } : {}), ...(words.length ? { customVocabulary: words } : {}) } } : {};

export const isBangla = (language: string) => /bengali|bangla|বাংলা|^bn/i.test(language || 'bengali');

/** clean the words; '' = wrong (Bangla wanted but written in Hindi letters) so the next model is asked */
export function cleanStt(text: string, language: string): string {
  const t = String(text || '')
    .replace(/\d{1,2}:\d{2}:\d{2}([.,]\d+)?(\s*(-|–|-->)\s*\d{1,2}:\d{2}:\d{2}([.,]\d+)?)?/g, ' ')
    .replace(/(^|\s)\d{1,2}:\d{2}:?(?=\s|$)/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (isBangla(language) && /[ऀ-ॿ]/.test(t) && !/[ঀ-৿]/.test(t)) return '';
  return t;
}
