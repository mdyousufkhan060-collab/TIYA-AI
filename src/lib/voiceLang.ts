/**
 * 🔒 Dec 21 2026 (owner MD YOUSUF KHAN: "বাংলা সিলেক্ট করলে যেন বাংলায় কথা বলে, হিন্দি সিলেক্ট করলে হিন্দিতে … প্রত্যেকটা জায়গা"):
 * the voice follows the language the user picked in Settings › Voice & Language › Language, for EVERY live model:
 *  - hint(): tells Google which language the person speaks (AudioTranscriptionConfig.languageCodes, BCP-47), so his
 *    words are written in that language — without it Google guesses per sentence (Bangla came out as Hindi/Banglish).
 *  - rule(): one line for her instructions: hear and answer in that language; a line that looks like another language
 *    is still most likely his chosen language.
 *  - fixLetters(): Bangla only — Hindi letters turned into Bangla letters (txFix.ts); other languages untouched.
 * Own file; clientApi.ts uses it in both Live setups and where the heard text comes in.
 */
import { ALL_LANGUAGES, languageCode } from '../types/tiya';
import { banglaLetters } from './txFix';

export function hint(lang?: string): { languageCodes?: string[] } {
  const code = languageCode(lang);
  return { languageCodes: code.startsWith('en') ? [code] : [code, 'en-US'] }; // English words inside a sentence are common
}

export function rule(lang?: string): string {
  const l = ALL_LANGUAGES.find((x) => x.id === lang);
  const name = l ? `${l.id} (${l.native})` : 'Bengali (বাংলা)';
  return `\nLANGUAGE: the user chose ${name}. He speaks ${name} (English words may be mixed in). Always understand him as ${name} and answer in ${name}. If what you heard looks like another language or is written in other letters, it is almost surely ${name} heard badly — read it as ${name}.\n`;
}

export function fixLetters(text: string, lang?: string): string {
  return languageCode(lang).startsWith('bn') ? banglaLetters(text) : text;
}
