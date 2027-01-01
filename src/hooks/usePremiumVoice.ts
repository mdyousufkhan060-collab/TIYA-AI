import { wakeFilter, strayWhileBusy } from '../lib/pcWake';
import { voiceOnlyOn, isOwnerWav } from '../lib/voiceLock';
import { cleanPetNames } from '../utils/roseFiles/petNames';
import { quickPhoneCommand } from '../lib/quickOpenApp';
import { micHeld } from '../lib/voiceMute';
import { pcHear, soundOnPc } from '../lib/pcMode'; // 🔒 Jan 1 2027
import { useCallback, useEffect, useRef, useState } from 'react';
import { dialectize } from '../utils/roseFiles/dialects';
import { setMicLevel } from '../lib/micLevel';
import { pickBrainFiles, warmBrainFiles } from '../utils/roseBrainFiles';
import { isTrackingAsk, trackingAnswer } from '../lib/trackingCheck';
import { memoryForTurn, rememberIfAsked } from '../lib/voiceMemory';
import { cameraNoteFor } from '../lib/cameraLook';
import { nativeSttResult, nativeSttUsable } from '../lib/nativeSttGuard';
import type { LanguageOption, VoiceState } from '../types/tiya';
import { premiumTtsStream, premiumChat, premiumStt, premiumTts, type PremiumChatMessage } from '../lib/premium';
import { openQuietMic, type QuietMic } from '../lib/quietMic';
import { isVoiceMuted } from '../lib/voiceMute';
import { fadePcm } from '../lib/pcmFade';
import { pcmStreamPlayer } from '../lib/pcmStream';
import { voiceCaptions } from '../lib/voiceCaptions';
import { quickAnswer } from '../lib/quickAnswers';
import { lastLanguageLine, localTimeLine } from '../utils/prompts';
import { phoneSpeak, phoneSpeaking, stopPhoneSpeak } from '../lib/phoneVoice';
import { canDoHint } from '../utils/roseFiles/canDoHint';
import { placeHint } from '../utils/roseFiles/places'; // 🔒 Jan 1 2027
import { adsHowHint } from '../utils/roseFiles/adsHowHint'; // Dec 6 2026
import { getTiyaMode } from '../utils/modeContext';
import { isReviewAsk, reviewData, postReviewText } from '../lib/dailyReview'; // Dec 6 2026
import { isScheduleAsk, hasPendingSchedule, pageScheduleTurn } from '../lib/pageSchedule';
import { isCleanupAsk, hasPendingCleanup, cleanupTurn } from '../lib/adminCleanup'; // Dec 6 2026 21:12
import { ageWithoutNumber, ageWords, asksCommentReplies, asksReplyHere, goToPostNumber, postAgeMinutes, postNumber, asksNextDown, dateWords, numberUnclear, postDate, postNumbersInOrder, saysNo, saysYes } from '../lib/replyRequest';
import { callNameOf, greetFirst, nameCallAnswer, okWithName } from '../lib/nameCall';
import { cachedTts, prefetchTts, rememberTts } from '../lib/ttsCache';
import { asksEnterPage, asksFacebookHome, asksFeedScroll, asksPhoneHome, asksListPages, asksOpenFacebookOnly, matchProfile, plainName } from '../lib/pageRequest';
import { phoneActionToolDeclaration } from '../lib/clientApi';
// Dec 2 2026 (owner): ROSE saves tasks / notes / ideas from voice (lib/saveItemTool.ts, LOCKED)
import { buildSaveItemTool, runSaveItem } from '../lib/saveItemTool';
import { savedLine } from '../lib/remindOnce'; // 🔒 Dec 28 2026
import { buildShopTool, runShopTool } from '../lib/shopTool';
import { ackLine } from '../lib/ackFirst'; // 🔒 Dec 24 2026
import { myTools } from '../lib/onlyRose'; // 🔒 Dec 30 2026
import { buildLookTool, runLookTool } from '../lib/roseLook'; // 🔒 Dec 25 2026: her colour / the look by voice
import { buildShotTool, runShotTool } from '../lib/shotTool'; // 🔒 Dec 24 2026
import { buildCustomerInboxTool, runCustomerInbox } from '../lib/customerInboxTool'; // 🔒 Dec 24 2026
import { buildBillTool, runBillTool } from '../lib/billTool';
import { buildBusinessLookTool, lookIfEmpty, runBusinessLook, toolRan } from '../lib/businessKnow'; // 🔒 Dec 31 2026
import { buildPcTool, runPcTool } from '../lib/pcTool';
import { buildSwitchSpeakerTool, runSwitchSpeaker } from '../lib/agentTalk';
import { buildShowShopsTool, runShowShops } from '../lib/shopShow';
import { buildManageAdsTool, runManageAds } from '../lib/manageAds'; // 🔒 Dec 28 2026
import { buildMyTasksTool, runMyTasks } from '../lib/myTasks'; // 🔒 Dec 28 2026
import { buildResearchTool, runResearch } from '../lib/roseResearch'; // 🔒 Dec 28 2026 14:53
import { buildDeepThinkTool, mindFirst, runDeepThink } from '../lib/deepThink'; // 🔒 Dec 28 2026 13:57
import { buildBoardTool, chartToo, drawIfMissed, runBoard, wantsBoard } from '../lib/roseBoard'; // 🔒 Dec 28 2026
import { buildPcAgentTool, runPcAgent } from '../lib/pcAgent';
import { runPcJob } from '../lib/phonePc'; // 🔒 Dec 27 2026
import { inAppSearch } from '../lib/currentApp';
import { buildPhoneAgentTool, runPhoneAgent } from '../lib/phoneAgent';
import { routePcMessage, pcFirstAsk } from '../lib/pcRoute';
import { lifeAnswer, isLifeAsk } from '../lib/lifeAnswer';
import { detectAdsAsk, adsAnswer } from '../lib/adsIntent';
import { routeVoiceNote } from '../lib/voiceNote';
import { isDocJob } from '../lib/pcDocs';
import { detectDigestAsk, digestAnswer } from '../lib/digestIntent';
import { ownKeys, warmOwnTts } from '../lib/ownKeyVoice';
import { withDayMarks } from '../lib/dayMarks';
import { extractActionFromText, validatePhoneAction } from '../utils/phoneActions';
import type { PhoneAction } from '../types/tiya';
import { catchTalkStyle } from '../lib/talkStyle';
import { onOtherVoice, sayVoiceStarted, sayVoiceStopAll } from '../lib/voiceOwner';
import { isTimeAsk, timeLine } from '../lib/timeAsk';
import { aiAnswer, asksLater, asksVideoUpload, packOf, PUBLISH_MARK, uploadPlace, yesNo } from '../lib/videoUpload';
import { fixHeard } from '../lib/sttFix';
import { catchReplyMode, getReplyMode, replyModeLine, setReplyMode } from '../lib/replyMode';
import { asksStory, KIND_BN, storyKind, teamStory, type StoryKind } from '../lib/storyTeam';
/** "নতুনটা দাও" = the newest gallery video (number 1) — speech bends it to "নোতুন", "নুতুন" */
const NEWEST = /নতুন|নোতুন|নুতুন|নুতন|লেটেস্ট|latest|newest|সবচেয়ে নতুন|সবচেয়ে নতুন|শেষ(ের|ে)? (তোলা|বানানো)/;

// LOCKED (owner, Nov 29 10:10 AM): his words type themselves live while he talks (he wants this)
const SHOW_LIVE_WORDS = true;
// LOCKED (owner, Nov 29 11:25 AM): Google's voice is sometimes out of quota and the backup voice takes 5-27 s, so her
// words showed whole and she said nothing. Now the backup gets at most 6 s; later than that the phone's own voice
// says it at once, typing along — she is never silent and never late.
// LOCKED (owner, Nov 29 12:50 PM): ROSE speaks ONLY in her own woman's voice. The phone's voice (a man's on his
// Samsung) is used only when the server gives no voice at all; she waits up to 15 s for her own voice.
const VOICE_WAIT_MS = 15000;
// Google's streamed voice failed a moment ago (limit): skip it for 90 s and go straight to the sentence voices (saves ~1 s)
let streamBadUntil = 0;
function inTime<T>(p: Promise<T>, ms: number): Promise<T | null> {
  return Promise.race([p, new Promise<null>((r) => window.setTimeout(() => r(null), ms))]);
}

/**
 * ROSE PREMIUM voice (no API key on the phone).
 * Listen with the browser's speech recognition -> reply from the ROSE server
 * (uses VOICE credits) -> speak with server TTS. Separate from the Live voice
 * hook, which is untouched and still used when the user has their own key.
 */

const LANG_CODE: Partial<Record<LanguageOption, string>> = {
  Bengali: 'bn-BD',
  English: 'en-US',
  Hindi: 'hi-IN',
  Urdu: 'ur-PK',
  Arabic: 'ar-SA',
  Nepali: 'ne-NP',
};

function pcmToWavUrl(b64: string, sampleRate = 24000): string {
  const bin = atob(b64);
  const raw = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) raw[i] = bin.charCodeAt(i);
  const pcm = fadePcm(raw, sampleRate);
  const header = new ArrayBuffer(44);
  const v = new DataView(header);
  const w = (o: number, s: string) => {
    for (let i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i));
  };
  w(0, 'RIFF');
  v.setUint32(4, 36 + pcm.length, true);
  w(8, 'WAVE');
  w(12, 'fmt ');
  v.setUint32(16, 16, true);
  v.setUint16(20, 1, true);
  v.setUint16(22, 1, true);
  v.setUint32(24, sampleRate, true);
  v.setUint32(28, sampleRate * 2, true);
  v.setUint16(32, 2, true);
  v.setUint16(34, 16, true);
  w(36, 'data');
  v.setUint32(40, pcm.length, true);
  return URL.createObjectURL(new Blob([header, pcm], { type: 'audio/wav' }));
}

export function premiumVoiceSupported(): boolean {
  const w = window as any;
  return Boolean(w.SpeechRecognition || w.webkitSpeechRecognition);
}

interface Options {
  language: LanguageOption;
  voiceName: string;
  volume: number;
  speechSpeed: number;
  buildSystemPrompt: () => string;
  /** his name as he set it (Settings → Your name): ROSE calls him by it */
  yourName?: string;
  getHistory: () => Array<{ role: 'user' | 'assistant'; text: string; at?: number }>;
  onAppend: (role: 'user' | 'assistant', text: string, action?: PhoneAction) => void;
  onCredits?: (voiceLeft: number | null, textLeft: number | null) => void;
}

/** Nov 30 7:15 PM (owner): "ফেসবুকে … খোঁজো / খুঁজে বের করো / আইডি / প্রোফাইল" (mic slips like "খুজো", "পল্ডা") */
/** Dec 7 2026 15:47 (owner: "আমার ভিডিওটা ছাড়ছি, কত ভিউ, কে কে কমেন্ট করেছে দেখো" → ROSE searched another person's
 *  Facebook ID): a question about HIS OWN Facebook post / video (views, comments, likes) always opens his latest post's
 *  comments on the phone, never a person search. YouTube / TikTok / Instagram stay with the model. LOCKED. */
export function wantsMyPostCheck(t: string): boolean {
  const s = t.toLowerCase();
  return /আমার|আমি|আমাদের|\bmy\b/.test(s) && /ভিডিও|পোস্ট|রিল|video|post|reel/.test(s) &&
    /কমেন্ট|comment|ভিউ|view|লাইক|like|রিয়েক্ট|রিঅ্যাক্ট|react|শেয়ার|share|অবস্থা|কেমন চল|কত জন|কতজন|কয়জন|কে কে/.test(s) &&
    !/ইউটিউব|youtube|টিকটক|tiktok|ইনস্টা|instagram/.test(s);
}
export function wantsFbPerson(t: string): boolean {
  const s = t.toLowerCase();
  if (wantsMyPostCheck(t)) return false;
  return /ফেসবুক|facebook|fb/.test(s) && /খোঁজ|খুঁজ|খুজ|খোজ|সার্চ|search|বের কর|আইডি|আইডিটা|প্রোফাইল|প্রোফাইলটা|profile/.test(s) && !/পোস্ট|post|কমেন্ট|comment|ভিডিও|video|রিল|reel|পেজ|page|গ্রুপ|group|মেসেজ|message|গান|song|music|মিউজিক|নাটক|ওয়াজ|রেসিপি|recipe|খবর|news/.test(s);
}
/** the name to search. "<X> নামে / নামের …" → X; else the words after "ফেসবুকে". Filler words (আমার, আইডিতে, যাইয়া,
 *  গিয়ে, তুই, দোস্ত, এই…) are dropped. Nov 30 8:25 PM: "আমার ফেসবুক আইডিতে যাইয়া স্টার পুলি ১২ই এই নামে আইডিডা সার্চ দাও" → "স্টার পুলি ১২ই". */
export function fbPersonName(t: string): string {
  const FILL = /^(এই|ওই|দোস্ত|দোস্তো|ভাই|আপু|রোজ|রোজা|rose|তুই|তুমি|আপনি|আমার|আমাকে|আমায়|ফেসবুক|ফেসবুকে|facebook|fb|আইডি|আইডিতে|আইডিটা|আইডিডা|আইডিডে|প্রোফাইল|প্রোফাইলে|প্রোফাইলটা|যাইয়া|যাইয়ে|গিয়ে|গিয়া|যাও|ঢুকে|ঢুইকা|একটা|একটি|নামে|নামের|নামটা|নাম|খোঁজো|খুঁজো|খুজো|খোজো|খুঁজে|সার্চ|search|দাও|দেও|করো|কর|দিয়ে|বের|তো|না|এ|ওখানে|ওইখানে)[,।!?]*$/i;
  const clean = (x: string) => x.split(/\s+/).filter((w) => w && !FILL.test(w)).join(' ').replace(/[,।!?]/g, ' ').replace(/\s+/g, ' ').trim();
  const m = t.match(/(.+?)\s+(নামে|নামের|নামটা|নামক)(?=\s|$|[,।!?])/);
  if (m) {
    // the name is the last few words right before "নামে"
    const before = m[1].replace(/^.*?(ফেসবুকে|ফেসবুক|facebook|fb)\s*/i, '');
    const c = clean(before);
    if (c) return c;
  }
  const after = t.replace(/^.*?(ফেসবুকে|ফেসবুক থেকে|ফেসবুক|facebook(?:\s*e)?|fb)\s*/i, '');
  const name = after.split(/\s+(?:এর|কে|আইডি|আইডিটা|প্রোফাইল|প্রোফাইলটা|খোঁজ\S*|খুঁজ\S*|খুজ\S*|খোজ\S*|সার্চ\S*|বের)(?:\s|$)/)[0];
  return clean(name);
}

/** Nov 30 7:05 PM (owner): one short line said BEFORE a phone job starts */
export function announceLine(a: PhoneAction): string {
  const x = a as { action: string; site?: string; app?: string; query?: string };
  if (x.action === 'web_search') {
    if (x.site === 'youtube_next') return 'ঠিক আছে, আরেকটা চালিয়ে দিচ্ছি।';
    if (x.site === 'youtube' || x.site === 'music') return 'ঠিক আছে, ইউটিউবে চালিয়ে দিচ্ছি।';
    if (x.site === 'fb_people') return `ঠিক আছে, ফেসবুকে ${x.query || 'তাকে'} খুঁজে দিচ্ছি।`;
    if (x.site === 'tiktok') return 'ঠিক আছে, টিকটকে খুঁজে দিচ্ছি।';
    if (x.site === 'instagram') return 'ঠিক আছে, ইনস্টাগ্রামে খুঁজে দিচ্ছি।';
    if (x.site === 'facebook') return 'ঠিক আছে, ফেসবুকে খুঁজে দিচ্ছি।';
    if (x.site === 'messenger') return 'ঠিক আছে, মেসেঞ্জারে খুঁজে দিচ্ছি।';
    return 'ঠিক আছে, খুঁজে দিচ্ছি।';
  }
  if (x.action === 'open_app' && x.app && !/screen|tap|scroll|read|item|latest post|comments/i.test(x.app)) return `ঠিক আছে, ${x.app} খুলছি।`;
  return 'ঠিক আছে, করে দিচ্ছি।';
}

/** Nov 30 (owner): "ইউটিউবে … গান চালাও / ছাড়ো / বাজাও / শোনাও" — a request to PLAY (mic slips like "চালো", "সারো" too) */
/** Nov 30 2026 (owner): in the ROSE Android app, hear him with Google's own speech recognizer (the same one Gboard's
 *  voice typing uses — clear even from far away) instead of recording audio for the server */
export function nativeSttOn(): boolean {
  try {
    const n = (window as unknown as { TiyaNative?: { sttStart?: unknown; sttAvailable?: () => boolean } }).TiyaNative;
    return typeof n?.sttStart === 'function' && n.sttAvailable?.() !== false && nativeSttUsable();
  } catch {
    return false;
  }
}

export { wantsDirections, directionsPlace } from '../lib/mapIntent';
import { wantsDirections, directionsPlace } from '../lib/mapIntent';
import { roseLocked } from '../lib/businessLock';

export function wantsYoutubePlay(t: string): boolean {
  const s = t.toLowerCase();
  const yt = /ইউটিউব|ইউটুব|এউটিউব|যুটুবে|ইউ টিউব|youtube|you tube/.test(s);
  const song = /গান|গানটা|সং|song|music|মিউজিক|ভিডিও|video/.test(s);
  const play = /চালাও|চালো|চালান|চালিয়ে|ছাড়ো|ছাড়|ছাড়ো|ছাড়|সারো|বাজাও|বাজা|শোনাও|শুনাও|শুনতে চাই|প্লে|play|দাও|দেও|লাগাও|আরেকটা|অন্যটা|পরের/.test(s);
  return (yt && (song || play)) || (song && /চালাও|ছাড়ো|ছাড়ো|বাজাও|শোনাও|শুনাও|প্লে|play|আরেকটা|অন্যটা|পরের/.test(s) && !/লিখে|লেখো|বানাও|কবিতা/.test(s));
}
/** what to search: a song in quotes in ROSE's reply, else his words without the command words, else a popular song */
export function playQuery(input: string, reply: string): string {
  const q = (reply.match(/["“'‘]([^"”'’]{2,60})["”'’]/) || [])[1];
  const artist = (reply.match(/([\u0980-\u09FFA-Za-z ]{2,30})(?:-এর|এর|ের)\s+(?:জনপ্রিয়\s+)?গান/) || [])[1];
  if (q) return `${q}${artist ? ` ${artist.replace(/ইউটিউবে|youtube|এ\s|তো|এই/gi, ' ').replace(/\s+/g, ' ').trim()}` : ''} song`.trim();
  const DROP = /^(রোজ|রওজ|rose|আই|তুমি|তোমার|আমাকে|আমার|পছন্দের?|একটা|একটি|ইউটিউবে?|ইউটুবে|এউটিউবে|যুটুবে|youtube|এ|এর|গান|গানটা|সং|চালাও|চালো|চালিয়ে|ছাড়ো|ছাড়ো|সারো|বাজাও|শোনাও|শুনাও|দাও|প্লে|play|প্লিজ|একটু|তো|না|ভালো|লাগে|আরেকটা|অন্যটা|পরের)[,।!?]*$/i;
  const own = input.split(/\s+/).filter((w) => w && !DROP.test(w)).join(' ').trim();
  return own.length >= 3 ? `${own} song` : 'জনপ্রিয় বাংলা গান';
}

/** A question about the world right now (news, prices, weather, scores), not a phone job */
export function wantsWebAnswer(t: string): boolean {
  const s = t.toLowerCase();
  const info = /খবর|সংবাদ|নিউজ|news|হেডলাইন|headline|আপডেট|update|সর্বশেষ|latest|আজকে কী হয়েছে|কী ঘটেছে|আবহাওয়া|weather|তাপমাত্রা|বৃষ্টি হবে|স্কোর|score|কে জিতেছে|ম্যাচ|দাম কত|এখনকার দাম|রেট কত|ডলারের দাম|সোনার দাম|শেয়ার বাজার|stock price|exchange rate|নির্বাচন|election|যুদ্ধ/.test(s);
  // "open YouTube news", "play the news video" stay phone jobs
  const phone = /খোলো|খুলো|ওপেন|open|চালাও|প্লে|play|ভিডিও|video|ইউটিউবে|ফেসবুকে|কল দাও|মেসেজ/.test(s);
  return info && !phone;
}

/** LOCKED (owner, Nov 29 11:45 AM): the whole reply cut into short sentences (each made into voice at the same time,
 * short = quick), so the backup voice never stops after the first sentence */
function splitAll(text: string): string[] {
  const bits = text.match(/[^।!?.,\n]+[।!?.,]*\s*/g) || [text];
  const out: string[] = [];
  for (const b of bits) {
    const t = b.trim();
    if (!t) continue;
    if (out.length && (out[out.length - 1].length < 25 || out[out.length - 1].length + t.length < 60)) out[out.length - 1] += ' ' + t;
    else out.push(t);
  }
  return out.length ? out : [text];
}



/** the end line of a reply job on a known video (LOCKED wording, owner Nov 28) */
function endLineFor(label: string, nm: string | null | undefined): string {
  const lbl = label.replace(/ আগে$/, ' আগের').replace(/(নভেম্বর|ডিসেম্বর|অক্টোবর|সেপ্টেম্বর|জানুয়ারি|ফেব্রুয়ারি|মার্চ|এপ্রিল|মে|জুন|জুলাই|আগস্ট)$/, '$1ের');
  return `${nm ? nm + ', ' : ''}${lbl} ভিডিওর সবগুলো কমেন্টের রিপ্লাই কমপ্লিট হয়েছে। এখন আমি কী করবো? তোমার আর কোনো কাজ আছে?`;
}

export function usePremiumVoice(opts: Options) {
  const [state, setState] = useState<VoiceState>('idle');
  const [errorText, setErrorText] = useState('');
  const optsRef = useRef(opts);
  optsRef.current = opts;
  const activeRef = useRef(false);
  const recRef = useRef<any>(null);
  const speakLineRef = useRef<((line: string) => Promise<void>) | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  // Nov 30 (owner): goes up each time he cuts in, so the rest of a long reply is not played after he spoke
  const cutRef = useRef(0);

  const micRef = useRef<QuietMic | null>(null);
  // LOCKED (owner, Nov 29 12:00 PM): every start/stop is a new "talk"; a microphone or answer from an older talk is
  // closed/dropped. Before, STOP then START quickly left the old mic open: it kept hearing him and answering
  // (two or three answers at once, two voices, talking after STOP).
  const talkRef = useRef(0);
  const stop = useCallback(() => {
    talkRef.current += 1;
    activeRef.current = false;
    stopPhoneSpeak();
    micRef.current?.close();
    micRef.current = null;
    try {
      recRef.current?.abort?.();
    } catch {
      /* ignore */
    }
    recRef.current = null;
    voiceCaptions.clearUserLive();
    voiceCaptions.finishTyping();
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }
    setState('idle');
  }, []);

  const fail = useCallback((msg: string, speakToChat = true) => {
    activeRef.current = false;
    setErrorText(msg);
    setState('error');
    if (speakToChat) optsRef.current.onAppend('assistant', msg);
  }, []);

  const micOnRef = useRef(false);
  // quiet mic open: just start waiting for his words (no phone beep); otherwise the speech recognizer
  const listen = useCallback(() => {
    if (!activeRef.current) return;
    if (micRef.current) {
      micRef.current.setListening(true);
      micOnRef.current = true;
      setState('listening');
      return;
    }
    listenSR();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const listenSR = useCallback(() => {
    if (!activeRef.current) return;
    // muted: do not start the recognizer, look again shortly
    if (isVoiceMuted()) {
      setState('listening');
      window.setTimeout(listenSR, 800);
      return;
    }
    // Android app: Google's recognizer on the phone (NativeStt.kt), events come back as 'rose-stt'
    if (nativeSttOn()) {
      const n = (window as any).TiyaNative;
      const token = { abort: () => { try { n.sttStop(); } catch { /* ignore */ } window.removeEventListener('rose-stt', onEv); } };
      function onEv(e: Event) {
        const d = ((e as CustomEvent).detail || {}) as { kind?: string; text?: string; code?: string };
        if (!activeRef.current || recRef.current !== token) { window.removeEventListener('rose-stt', onEv); return; }
        if (d.kind === 'partial') { if (d.text) { voiceCaptions.setUserLive(d.text); void import('../lib/jobInterrupt').then((j) => j.stopJobIfCalled(String(d.text))); } return; } // ROSE 47: "রোজ" / "থামো" stops a running phone job
        nativeSttResult(String(d.kind || ''), d.code); // Dec 1: too many failures → ROSE's own listening (nativeSttGuard.ts)
        if (!nativeSttUsable()) { window.removeEventListener('rose-stt', onEv); recRef.current = null; window.dispatchEvent(new CustomEvent('rose-stt-switch')); return; }
        window.removeEventListener('rose-stt', onEv);
        recRef.current = null;
        const text = (d.text || '').trim();
        if (d.kind === 'final' && text) {
          void import('../lib/jobInterrupt').then((j) => j.stopJobIfCalled(text)); // ROSE 47
          voiceCaptions.clearUserLive();
          setState('thinking');
          void answer(text);
        } else {
          voiceCaptions.clearUserLive();
          // nothing heard (silence / no match): listen again; no permission → slower retry
          window.setTimeout(listen, d.code === '9' ? 2000 : 250);
        }
      }
      recRef.current = token;
      window.addEventListener('rose-stt', onEv);
      setState('listening');
      try {
        n.sttStart(LANG_CODE[optsRef.current.language] || 'bn-BD');
      } catch {
        token.abort();
        recRef.current = null;
        window.setTimeout(listen, 800);
      }
      return;
    }
    const w = window as any;
    const SR = w.SpeechRecognition || w.webkitSpeechRecognition;
    if (!SR) {
      fail('এই ব্রাউজারে ভয়েস শোনা যাচ্ছে না। Chrome বা Edge ব্যবহার করুন, অথবা টাইপ করে লিখুন।');
      return;
    }
    const rec = new SR();
    recRef.current = rec;
    rec.lang = LANG_CODE[optsRef.current.language] || 'bn-BD';
    rec.interimResults = false;
    rec.continuous = false;
    rec.maxAlternatives = 1;
    let heard = '';
    rec.onresult = (e: any) => {
      heard = Array.from(e.results as ArrayLike<any>)
        .map((r: any) => r[0]?.transcript || '')
        .join(' ')
        .trim();
    };
    rec.onerror = (e: any) => {
      if (!activeRef.current) return;
      if (e?.error === 'not-allowed' || e?.error === 'service-not-allowed') {
        fail('মাইক্রোফোনের অনুমতি দেওয়া নেই। ব্রাউজারে মাইক চালু করে আবার চেষ্টা করুন।');
      }
    };
    rec.onend = () => {
      // stopped on purpose (an action result is coming): do not restart here
      if (!activeRef.current || recRef.current !== rec) return;
      if (!heard) {
        // nothing said: keep listening
        window.setTimeout(listen, 250);
        return;
      }
      void answer(heard);
    };
    setState('listening');
    try {
      rec.start();
    } catch {
      window.setTimeout(listen, 400);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fail]);

  // one turn: ask the server (with the phone-action tool), show the words, run the action, speak, listen again.
  // "note" turns carry an app result (e.g. the list of buttons on the screen) so ROSE can take the next step.
  const stepsRef = useRef(0);
  const fakeRef = useRef(0);
  /** Nov 30: a song just started on YouTube — its good result is not talked about (music plays), ROSE just listens */
  const mediaQuietRef = useRef(false);
  // Nov 30 7:25 PM: what the last quiet job was (a Facebook person search is followed by one question, not silence)
  const mediaSiteRef = useRef('');
  /** a phone step whose result never comes back must not leave ROSE silent and deaf: after 30 s she says so and listens */
  const watchRef = useRef<number | null>(null);
  const speakRef = useRef<((line: string) => Promise<void>) | null>(null);
  const clearWatch = () => {
    if (watchRef.current) window.clearTimeout(watchRef.current);
    watchRef.current = null;
  };
  const runTurn = useCallback(
    async (input: string, note: boolean, forceWeb = false): Promise<void> => {
      const o = optsRef.current;
      // LOCKED (Nov 29 12:00 PM): an answer that comes back after STOP (or after a new talk began) is never said
      const talkAtAsk = talkRef.current;
      setState('thinking');
      // Dec 3 2026 (owner): free-key users — ROSE's voice line opens while she thinks (ownKeyVoice.ts warmOwnTts)
      if (getReplyMode() !== 'text') warmOwnTts(o.voiceName);
      // Dec 3 2026 (owner: "কাল বলেছিলাম, ROSE বলল এইমাত্র"): talk from an earlier day is marked as such (dayMarks.ts)
      const history: PremiumChatMessage[] = withDayMarks(o.getHistory().slice(-24));
      // news, prices, weather, scores… are answered by the server's Google search and SAID by ROSE here;
      // the phone never opens Google or Chrome for them (that left her scrolling pages and saying nothing)
      // Dec 5 2026 (owner: "কাঁচপুরের ম্যাপটা চালু করো" said yes but nothing opened): a map / road ask opens Google Maps
      // live navigation at once, before any AI round (no waiting, no chance to only SAY it)
      const dirPlace = !note && !forceWeb && wantsDirections(input) ? directionsPlace(input) : '';
      const web = !dirPlace && (forceWeb || (!note && wantsWebAnswer(input)));
      // Dec 1 (owner OK): the 2-3 knowledge files that fit his words, picked by meaning (roseBrainFiles.ts); '' if slow
      // Dec 1 Phase 2 (owner OK): this user's own memory from the server, fetched at the same time (voiceMemory.ts)
      if (!note) rememberIfAsked(input);
      // Dec 1 1:13 PM (owner): "ইউটিউব খোলো" opens at once — no AI round trip for a plain open command (quickOpenApp.ts)
      // 🔒 Dec 2 2026 22:34 (owner): in the ROSE Windows app (or "পিসিতে…") a PC job runs FIRST, then ROSE says the real
      // result in her own words — she never says "opened" when nothing ran (pcRoute.ts)
      // Dec 6 2026 11:06 (owner): map (where am I, how long to go, traffic) and the weather where he is (lifeAnswer.ts)
      if (!note && isLifeAsk(input) && !pcFirstAsk(input)) {
        const said = await lifeAnswer(input);
        if (said) { await runTurn(`real map / weather data for "${input}" right now:\n${said}\nSay it in short, natural spoken Bangla with the real numbers; nothing invented.`, true); return; }
      }
      if (!note && !web) {
        // Dec 5 2026 (owner): voice message to a person — read back, his YES, then sent (voiceNote.ts)
        const vnSaid = await routeVoiceNote(input);
        if (vnSaid) { await runTurn(`voice message job "${input}" → ${vnSaid}. Say exactly this in one short line.`, true); return; }
        // Dec 5 2026 (owner): a long PC job (CV, letter, bill) — ROSE says at once that she is on it, then the result
        if (/পিসি|কম্পিউটার|ল্যাপটপ|\bpc\b/i.test(input) && isDocJob(input)) void speakLineRef.current?.('ঠিক আছে, লিখছি। একটু সময় লাগবে।');
        const pcSaid = await routePcMessage(input);
        if (pcSaid) { await runTurn(`pc job "${input}" was run on his computer → ${pcSaid}. Say this real result in one short line.`, true); return; }
      }
      // Dec 7 2026 (owner): "আমার পিক্সেল ঠিক আছে কিনা দেখো" → the shop's real Tracking & Pixels check (trackingCheck.ts)
      if (!note && !web && isTrackingAsk(input)) {
        const tr = await trackingAnswer().catch(() => null);
        if (tr) { postReviewText(tr); if (activeRef.current) await runTurn(`shop tracking check from his own shop data: ${tr}\nSay it in 3-5 short spoken Bangla sentences: what is done, what is missing and the next step. Nothing added.`, true); return; }
      }
      // Dec 4 2026 (owner): "আজকের আপডেট" → the real summary from his own data is read out (digestIntent.ts)
      if (!note && !web && detectDigestAsk(input)) {
        const said = await digestAnswer().catch(() => '');
        if (said) { await runTurn(`today's update from his own data: ${said}\nSay it in short, warm spoken Bangla, every item, nothing added.`, true); return; }
      }
      // Dec 6 2026 00:45 (owner: "অ্যাডের কী অবস্থা" by voice went to ARIN and never came back): the real ad report
      // is read out at once, the same as typed chat (adsIntent.ts)
      // Dec 6 2026 (owner): schedule a Page video by voice — written in the chat too, ROSE says the short part
      if (!note && !web && (getTiyaMode() === 'business' || o.buildSystemPrompt().includes('ADMIN: the owner has full access')) && (isScheduleAsk(input) || hasPendingSchedule())) {
        const said = await pageScheduleTurn(input).catch(() => null);
        if (said) {
          postReviewText(said);
          if (activeRef.current) await runTurn(`${said}\nSay the important part in 2-3 short spoken Bangla sentences (page, video, time; for a plan ask him to say হ্যাঁ). Do not read the hashtags. Say ONLY what the text says: never promise an update, a reminder or anything else.`, true);
          return;
        }
      }
      // Dec 6 2026 21:12 (owner): clean-up by voice — written in the chat too; deletes only after his "হ্যাঁ" (adminCleanup.ts)
      if (!note && !web && (isCleanupAsk(input) || hasPendingCleanup())) {
        const said = await cleanupTurn(input).catch(() => null);
        if (said) {
          postReviewText(said);
          if (activeRef.current) await runTurn(`${said}\nSay it in 2-4 short spoken Bangla sentences: what each team member found (with the numbers) and, if there is something to delete, ask him to say হ্যাঁ (or হ্যাঁ with a number). Say ONLY what the text says; never say something is deleted unless the text says ✅.`, true);
          return;
        }
      }
      // Dec 6 2026 (owner): "সব চেক করো / আজকের রিভিউ দাও" by voice → real orders + ads, ROSE's review method (dailyReview.ts)
      if (!note && !web && isReviewAsk(input) && (getTiyaMode() === 'business' || o.buildSystemPrompt().includes('ADMIN: the owner has full access'))) {
        const { ctx, text: written } = await reviewData().catch(() => ({ ctx: '', text: '' }));
        postReviewText(written); // always in writing too (voice may be off by now)
        if (written || ctx) { if (ctx && activeRef.current) await runTurn(`${ctx}\nSay this review now in short, warm spoken Bangla: the ⚠️ items first with their real numbers, 4-6 short sentences, then ask which to do first.`, true); return; }
      }
      const adsAsk = !note && !web ? detectAdsAsk(input) : null;
      if (adsAsk && !adsAsk.run && !adsAsk.job) {
        const said = await adsAnswer(adsAsk).catch(() => '');
        if (said) { await runTurn(`his ad report from Facebook right now: ${said}\nSay it in short, warm spoken Bangla with the real numbers and status, nothing added; do not hand it to the team.`, true); return; }
      }
      const quick = !note && !web ? (dirPlace ? { action: 'web_search', site: 'directions', query: dirPlace } : quickPhoneCommand(input)) : null;
      // Dec 1 3:29 PM: also "ব্যাকে আসো" and "গানটা পরিবর্তন করো" — same on Admin, Personal and Student (quickPhoneCommand)
      const [kb, mem, cam] = quick ? ['', '', ''] : await Promise.all([note || web ? Promise.resolve('') : pickBrainFiles(input), note ? Promise.resolve('') : memoryForTurn(input), note ? Promise.resolve('') : cameraNoteFor(input)]); // Dec 23 2026: camera for step voice (cameraLook.ts)
      const res = quick
        ? ({ ok: true, text: '', calls: [{ name: 'trigger_phone_action', args: quick }] } as unknown as Awaited<ReturnType<typeof premiumChat>>)
        : await premiumChat(
        [
          {
            role: 'system',
            content:
              o.buildSystemPrompt() +
              '\n\nVOICE MODE: reply in 1-3 short spoken sentences, no lists, no markdown, never write tool names or JSON in the words.' +
              '\nQUESTIONS ARE NOT PHONE TASKS: for news, facts, prices, weather or anything to look up, never open Google, Chrome or a browser on the phone and never scroll pages; answer him yourself in words.' +
              '\nPHONE ACTIONS: use the trigger_phone_action tool for every phone task (open an app, screen items, tap item <n>, scroll, type, ' +
              'read screen, comments, calls, messages). After a tool, the app sends the result as "[App result]"; read it and call the next ' +
              'step yourself until the task is done, one step at a time. Never say a step is done before its result says so.' +
              '\nORDER: first OPEN the app (open_app with app "Facebook", "YouTube"...; for his Facebook comments use app "open latest post comments"), ' +
              'then use "screen items" / "tap item <n>" inside it. Never use "read screen" or "screen items" while ROSE itself (com.myrosebd.rose) is on the screen.',
          },
          ...history,
          ...(web
            ? [{ role: 'system' as const, content: 'LIVE ANSWER: Google search results are available to you now. Answer his question yourself from them, in his language, in 3-5 short spoken sentences (for news: the 3-4 most important items, with the day; numbers spoken naturally). Do not open any app or website, do not tell him to check Google. If the search has nothing clear, say that briefly.' }]
            : []),
          // Nov 30 (owner): "what does ROSE give Personal / Student / Business" → the real list next to his words (canDoHint.ts)
          ...(!note && canDoHint(input) ? [{ role: 'system' as const, content: canDoHint(input) as string }] : []),
          ...(!note && placeHint(input) ? [{ role: 'system' as const, content: placeHint(input) }] : []), // 🔒 Jan 1 2027: which office, market, district, country
          // Dec 6 2026 (owner): ads how-to → the full connect + ads guide next to his words (adsHowHint.ts)
          ...(!note && adsHowHint(input, getTiyaMode() === 'business' || o.buildSystemPrompt().includes('ADMIN: the owner has full access')) ? [{ role: 'system' as const, content: adsHowHint(input, getTiyaMode() === 'business' || o.buildSystemPrompt().includes('ADMIN: the owner has full access')) as string }] : []),
          // the real clock right next to his words, so the model never makes up a time (Nov 28: said "রাত ১টা" at 11 AM)
          ...(kb ? [{ role: 'system' as const, content: kb }] : []),
          ...(mem ? [{ role: 'system' as const, content: mem }] : []),
          ...(cam ? [{ role: 'system' as const, content: cam }] : []),
          { role: 'system', content: localTimeLine() },
          // Nov 30 (owner): his language / dialect from Settings, right next to his words so it is never forgotten
          ...(lastLanguageLine() ? [{ role: 'system' as const, content: lastLanguageLine() }] : []),
          { role: 'user', content: note ? `[App result, not his words] ${input}` : input },
        ],
        web ? { forVoice: true, maxTokens: 500, live: true } : { forVoice: true, maxTokens: !note && wantsBoard(input) ? 900 : 300, tools: myTools([...(!note && wantsBoard(input) ? [buildBoardTool()] : []), phoneActionToolDeclaration(), buildSaveItemTool(), buildShopTool(), buildBillTool(), buildBusinessLookTool(), buildCustomerInboxTool(), buildShotTool(), buildPcTool(), buildPcAgentTool(), buildPhoneAgentTool(), buildSwitchSpeakerTool(), buildLookTool(), buildShowShopsTool(), buildMyTasksTool(), buildDeepThinkTool(), buildResearchTool(), buildManageAdsTool()]) },
      );
      if (!activeRef.current) return;
      if (typeof res.voiceLeft === 'number' || typeof res.textLeft === 'number') {
        o.onCredits?.(res.voiceLeft ?? null, res.textLeft ?? null);
      }
      if (!res.ok) {
        fail(res.message || 'উত্তর পাওয়া যায়নি।');
        return;
      }
      if (talkAtAsk !== talkRef.current || !activeRef.current) return;
      // Nov 30 (owner): "এটা আমারই পোস্ট / আমার ভিডিও / আমার পেজ" → the phone trusts him for 15 minutes and replies
      // (his Page's posts show the Page name, not his own, so the phone thought they were someone else's)
      if (/আমার(ই|ও)?\s*(নিজের\s*)?(পোস্ট|ভিডিও|ভিডিয়ো|পেজ|পেইজ|রিল)|এটা\s*আমার|my (own )?(post|video|page)/i.test(input)) {
        const nat = (window as unknown as { TiyaNative?: { run?: (s: string) => unknown } }).TiyaNative;
        try { void Promise.resolve(nat?.run?.(JSON.stringify({ action: 'open_app', app: 'post is mine' }))).catch(() => undefined); } catch { /* not the Android app */ }
      }
      // the action: a real tool call first, else a JSON written in the words
      let action: PhoneAction | null = null;
      for (const c of res.calls || []) {
        if (c.name === 'trigger_phone_action' && !action) action = validatePhoneAction(c.args);
      }
      // Dec 2 2026: save_item → save it, then ROSE says the result in her own words (same "[App result]" turn as phone steps)
      // Dec 2 2026 14:40 (owner): shop_control → read / run his shop website, then ROSE says the result
      { const cs = !note ? res.calls || [] : [], d = cs.find((c) => c.name === 'draw_board'); if (d && cs.length > 1) void runBoard(d.args as Record<string, unknown>); else { cs.forEach((c) => chartToo(input, c.name)); if (!note && !cs.length) void drawIfMissed(input, Date.now()).catch(() => null); } } // 🔒 Dec 28 2026: drawn beside another job (roseBoard.ts)
      const mindTalk = () => history.slice(-14).map((h) => `${h.role === 'user' ? 'HIM' : 'ROSE'}: ${String(h.content).slice(0, 500)}`).join('\n') + `\nHIM: ${input}`;
      const shopCall = !action && !note ? (res.calls || []).find((c) => c.name === 'take_screenshot' || c.name === 'shop_control' || c.name === 'customer_inbox' || c.name === 'make_bill' || c.name === 'pc_control' || c.name === 'pc_task' || c.name === 'phone_task') : undefined;
      if (shopCall) {
        // 🔒 Dec 24 2026 (owner): she says she heard him while the job runs (ackFirst.ts), then the result
        const heard = getReplyMode() === 'text' ? Promise.resolve() : Promise.resolve(speakRef.current?.(ackLine(shopCall.name, shopCall.args))).catch(() => undefined);
        const r = (shopCall.name === 'shop_control' && await mindFirst('shop_control', shopCall.args as Record<string, unknown>, input, mindTalk())) || (shopCall.name === 'take_screenshot' ? await runShotTool(shopCall.args) : shopCall.name === 'customer_inbox' ? await runCustomerInbox(shopCall.args) : shopCall.name === 'make_bill' ? await runBillTool(shopCall.args) : shopCall.name === 'phone_task' ? await runPhoneAgent(shopCall.args) : shopCall.name === 'pc_task' ? await runPcJob('pc_task', shopCall.args as any) : shopCall.name === 'pc_control' ? await runPcJob('pc_control', shopCall.args as any) : await runShopTool(shopCall.args));
        await heard;
        if (talkAtAsk !== talkRef.current || !activeRef.current) return;
        await runTurn(`${shopCall.name} result: ${JSON.stringify(r)}`, true);
        return;
      }
      // 🔒 Dec 10 2026 16:57 (owner): the AI decides who talks (switch_speaker) — no word lists
      const shCall = !note ? (res.calls || []).find((c) => c.name === 'show_shops') : undefined;
      if (shCall) {
        const r = runShowShops(shCall.args);
        if (talkAtAsk !== talkRef.current || !activeRef.current) return;
        await runTurn(`show_shops result: ${JSON.stringify(r)}`, true);
        return;
      }
      if (!note && res.calls?.length) toolRan();
      const blCall = !note ? (res.calls || []).find((c) => c.name === 'business_look') : undefined;
      if (blCall) { // 🔒 Dec 31 2026 (businessKnow.ts)
        const r = (await mindFirst('business_look', blCall.args as Record<string, unknown>, input, mindTalk())) || await runBusinessLook({ question: input, ...(blCall.args as Record<string, unknown>) });
        if (talkAtAsk !== talkRef.current || !activeRef.current) return;
        await runTurn(`business_look result: ${JSON.stringify(r).slice(0, 8000)}`, true);
        return;
      }
      const mtCall = !note ? (res.calls || []).find((c) => c.name === 'my_tasks') : undefined;
      if (mtCall) {
        const r = await runMyTasks(mtCall.args as Record<string, unknown>);
        if (talkAtAsk !== talkRef.current || !activeRef.current) return;
        await runTurn(`my_tasks result: ${JSON.stringify(r)}`, true);
        return;
      }
      const maCall = !note ? (res.calls || []).find((c) => c.name === 'manage_ads') : undefined;
      if (maCall) { // 🔒 Dec 28 2026 (manageAds.ts)
        const r = await runManageAds(maCall.args as Record<string, unknown>);
        if (talkAtAsk !== talkRef.current || !activeRef.current) return;
        await runTurn(`manage_ads result: ${JSON.stringify(r).slice(0, 5000)}`, true);
        return;
      }
      const rsCall = !note ? (res.calls || []).find((c) => c.name === 'look_in_sources') : undefined;
      if (rsCall) { // 🔒 Dec 28 2026 14:53 (roseResearch.ts)
        const heard = getReplyMode() === 'text' ? Promise.resolve() : Promise.resolve(speakRef.current?.('একটু খুঁজে দেখছি।')).catch(() => undefined);
        const { links: _l, ...r } = await runResearch(rsCall.args as Record<string, unknown>);
        await heard;
        if (talkAtAsk !== talkRef.current || !activeRef.current) return;
        await runTurn(`look_in_sources result: ${JSON.stringify(r)}`, true);
        return;
      }
      const thCall = !note ? (res.calls || []).find((c) => c.name === 'think_deeply') : undefined;
      if (thCall) { // 🔒 Dec 28 2026 13:57 (deepThink.ts): she says she is thinking, then the thought
        const heard = getReplyMode() === 'text' ? Promise.resolve() : Promise.resolve(speakRef.current?.('একটু ভেবে বলছি।')).catch(() => undefined);
        const r = await runDeepThink(thCall.args as Record<string, unknown>, history.slice(-14).map((h) => `${h.role === 'user' ? 'HIM' : 'ROSE'}: ${String(h.content).slice(0, 500)}`).join('\n') + `\nHIM: ${input}`);
        await heard;
        if (talkAtAsk !== talkRef.current || !activeRef.current) return;
        await runTurn(`think_deeply result: ${JSON.stringify(r)}`, true);
        return;
      }
      const bdCall = !note && (res.calls || []).length === 1 ? (res.calls || []).find((c) => c.name === 'draw_board') : undefined;
      if (bdCall) {
        const r = await runBoard(bdCall.args as Record<string, unknown>);
        if (talkAtAsk !== talkRef.current || !activeRef.current) return;
        await runTurn(`draw_board result: ${JSON.stringify(r)}`, true);
        return;
      }
      const lkCall = !note ? (res.calls || []).find((c) => c.name === 'change_look') : undefined;
      if (lkCall) {
        const r = runLookTool(lkCall.args);
        if (talkAtAsk !== talkRef.current || !activeRef.current) return;
        await runTurn(`change_look result: ${JSON.stringify(r)}`, true);
        return;
      }
      const swCall = !note ? (res.calls || []).find((c) => c.name === 'switch_speaker') : undefined;
      if (swCall) {
        const r = runSwitchSpeaker(swCall.args);
        if (talkAtAsk !== talkRef.current || !activeRef.current) return;
        await runTurn(`switch_speaker result: ${JSON.stringify(r)}`, true);
        return;
      }
      const saveCall = !action && !note ? (res.calls || []).find((c) => c.name === 'save_item') : undefined;
      if (saveCall) {
        const r = await runSaveItem(saveCall.args);
        if (talkAtAsk !== talkRef.current || !activeRef.current) return;
        // 🔒 Dec 28 2026 (owner): her own ready line, once — asking the AI to say it made "দুঃখিত, ঠিক বুঝিনি" (remindOnce.ts)
        await speakRef.current?.(savedLine(r));
        if (activeRef.current) listen();
        return;
      }
      const parsed = extractActionFromText(res.text || '');
      if (!action) action = parsed.action;
      // Dec 7 2026 13:45 (owner PC test: "এডমিন প্যানেল খুলো" — the PC tour had already opened it, then ROSE, only asked to
      // SAY the result, also sent her own link (the customer store / a wrong admin link) and a 2nd Chrome job ran): a turn
      // that only reports a job that already ran never starts another job. LOCKED.
      const sayOnly = note && /^(pc job "|real map \/ weather|voice message job|today's update|his ad report|shop tracking check)/.test(input);
      if (sayOnly) action = null;
      if (!note && !sayOnly && wantsMyPostCheck(input) && !(action && action.action === 'open_app' && /comments/i.test(String((action as { app?: string }).app || '')))) {
        action = { action: 'open_app', app: 'open latest post comments' } as PhoneAction; // never a person search (wantsMyPostCheck)
      }
      // Dec 1 2026 4:37 PM (owner: a free model sent "গান চালাও" to YouTube Music, which asked to sign in and played
      // nothing): songs always play on YouTube, unless he asked for YouTube Music / Spotify by name. LOCKED.
      if (action && action.action === 'web_search' && /^music$/i.test(String((action as { site?: string }).site || '')) && !/youtube ?music|ইউটিউব ?মিউজিক|spotify|স্পটিফাই/i.test(input)) (action as { site?: string }).site = 'youtube';
      // a question must never become "open Google": answer it from the server's web search and say it instead
      // Nov 30 (owner: "বলে চালাচ্ছি, কিন্তু ইউটিউবে যায় না"): a YouTube / music / Facebook-person / TikTok / Messenger
      // search is a PHONE job (AppFinder plays it) — only a Google / news / web search becomes a spoken web answer
      if (!note && !web && action && ((action.action === 'web_search' && !/^(youtube|youtube_next|music|fb_people|tiktok|instagram|messenger|facebook|maps|directions|demo|store)$/.test(String((action as { site?: string }).site || ''))) || (action.action === 'open_app' && /google|chrome|browser|ব্রাউজার|গুগল/i.test(String((action as { app?: string }).app || ''))))) {
        await runTurn(input, false, true);
        return;
      }
      // Dec 5 2026 (owner: "ভাষা ঠিক হয় না"): her whole reply also gets the dialect's word changes, so a শুদ্ধ word that
      // slipped in is said in the dialect (dialects/index.ts; nothing changes when no dialect is chosen)
      const reply = dialectize(cleanPetNames((parsed.cleanText || '').replace(/`[^`]*`/g, '').replace(/\{[\s\S]*\}\s*$/, '').trim()));
      // Nov 30 (owner): he asked to PLAY something on YouTube / a song, the model only SAID "চালিয়ে দিচ্ছি" and called
      // nothing → ROSE plays it herself: the song named in her reply ("…") or in his words, else a popular Bangla song
      if (!action && !note && wantsDirections(input, reply) && directionsPlace(input)) action = { action: 'web_search', site: 'directions', query: directionsPlace(input) } as PhoneAction;
      // Dec 4 2026 17:32 (owner): in the app ROSE opened, "এখানে … সার্চ করো" searches there (currentApp.ts)
      if (!action && !note) { const inApp = inAppSearch(input); if (inApp) action = inApp as PhoneAction; }
      if (!action && !note && wantsYoutubePlay(input)) action = { action: 'web_search', site: /আরেকটা|অন্যটা|পরের|ভালো লাগে না|next|another/i.test(input) ? 'youtube_next' : 'youtube', query: playQuery(input, reply) } as PhoneAction;
      // the model wrote the phone steps as words ("facebook খোলা হচ্ছে… screen items…") instead of calling the tool:
      // ask once more, telling it to really call the tool
      if (!action && !sayOnly && fakeRef.current < 1 && /খোলা হচ্ছে|screen items|tap item|scroll (down|up)|open latest post comments|reply all comments/i.test(res.text || '')) {
        fakeRef.current += 1;
        await runTurn('You wrote the phone steps as words, so nothing happened on the phone. Call the trigger_phone_action tool now for the first step only.', true);
        return;
      }
      if (!action && !note && !(res.calls || []).length) { const nt = await lookIfEmpty(input, reply, Date.now() - 1000); if (nt) { if (talkAtAsk !== talkRef.current || !activeRef.current) return; await runTurn(nt.replace(/^\[App result[^\]]*\]\s*/, ''), true); return; } } // 🔒 Dec 31 2026
      fakeRef.current = 0;
      // set the typing before the reply enters the chat, so it never flashes there whole first
      if (reply && !action) voiceCaptions.waitTyping(reply);
      // Nov 30 (owner): a song / YouTube change — ROSE SAYS her line first ("ঠিক আছে, গানটা পরিবর্তন করে দিচ্ছি"),
      // THEN the song changes; after it plays she stays quiet (no talking over the music) unless it failed
      // Nov 30 7:15 PM (owner): "ফেসবুকে <নাম> খোঁজো" — the model sometimes picked "screen items" on ROSE's own screen.
      // A Facebook-person request now ALWAYS becomes ROSE's own Facebook-person search, with the name in English letters.
      let forcedFb = false;
      if (!note && wantsFbPerson(input) && !(action && action.action === 'web_search' && /^(fb_people|facebook)$/.test(String((action as { site?: string }).site || '')))) {
        let nm = fbPersonName(input);
        const fromModel = String((action as { query?: string } | null)?.query || '').replace(/facebook|fb|profile|id/gi, ' ').replace(/\s+/g, ' ').trim();
        if (/[A-Za-z]{3}/.test(fromModel)) nm = fromModel;
        if (nm && /[\u0980-\u09FF]/.test(nm)) {
          const tr = await premiumChat([
            { role: 'system', content: 'Write this Bangladeshi person\'s name in English letters, the way it is usually written on Facebook (MD, Md., Khan, Akter…). Fix obvious mishearings of common names (ইমতিয়াস → Imtiaz). The text may have extra words or endings (-এর, -কে): keep only the name. It can also be a page or ID name with numbers (স্টার পুলি ১২ই → Star Poly 12) — keep the numbers. Reply with ONLY the name.' },
            { role: 'user', content: nm },
          ], { maxTokens: 30 }).catch(() => null);
          const en = String(tr?.text || '').replace(/["'।.]/g, '').trim();
          if (tr?.ok && /^[A-Za-z .]{3,60}$/.test(en)) nm = en;
          if (talkAtAsk !== talkRef.current || !activeRef.current) return;
        }
        if (nm) { action = { action: 'web_search', site: 'fb_people', query: nm } as PhoneAction; forcedFb = true; }
      }
      // Nov 30 7:05 PM (owner: "ইমতিয়াজের আইডি খোঁজো" opened Facebook and got stuck in its search box): a person on
      // Facebook is found by ROSE's own Facebook-person search (AppFinder), not by typing in Facebook's search screen
      // Dec 4 2026 16:18 (owner): "ফেসবুকে … সার্চ দাও" (a song, a video, a page) is a normal Facebook search now —
      // only a request about a PERSON (wantsFbPerson) becomes the Facebook-person search
      if (action && action.action === 'web_search' && String((action as { site?: string }).site || '') === 'facebook' && wantsFbPerson(input)) {
        const q = String((action as { query?: string }).query || '').replace(/facebook|fb|ফেসবুকে?|এর|আইডি|আইডিটা|id|প্রোফাইল|profile|খোঁজো|খুঁজো|খুজো|সার্চ/gi, ' ').replace(/\s+/g, ' ').trim();
        if (q) action = { ...(action as object), site: 'fb_people', query: q } as PhoneAction;
      }
      const media = !!action && !note && action.action === 'web_search' && /^(youtube|youtube_next|music|fb_people|tiktok|instagram|facebook|messenger)$/.test(String((action as { site?: string }).site || ''));
      // Nov 30 7:05 PM (owner): ROSE says what she is going to do FIRST ("ঠিক আছে, ফেসবুকে যাচ্ছি…"), then the phone
      // moves — never the other way round. Only the first step of his own request; later steps stay quiet.
      const first = !!action && !note && stepsRef.current === 0;
      const sayFirst = first ? (reply && !forcedFb && !/খোলা হচ্ছে|screen items|tap item|সম্ভব না|পারবো না|পারি না|নিজেরই করতে/i.test(reply) ? reply : announceLine(action as PhoneAction)) : '';
      if (first && sayFirst) {
        await speakLine(sayFirst);
        if (talkAtAsk !== talkRef.current || !activeRef.current) return;
        if (media) mediaQuietRef.current = true;
        mediaSiteRef.current = media ? String((action as { site?: string }).site || '') : '';
        o.onAppend('assistant', '', action || undefined);
      } else if (reply || action) {
        if (media) mediaQuietRef.current = true;
        o.onAppend('assistant', reply, action || undefined);
      }
      if (action) {
        stepsRef.current += 1;
        clearWatch();
        // a new step starts: an old stuck step's late answer must not drop this one's result (Nov 29, LOCKED)
        dropNextResultRef.current = false;
        watchRef.current = window.setTimeout(() => {
          watchRef.current = null;
          if (!activeRef.current) return;
          recipeRef.current = null;
          pendingRef.current = false;
          stepsRef.current = 0;
          const say = speakRef.current;
          // Nov 29 (LOCKED): words he said while it was stuck are answered right after
          if (say) void say('ফোনের কাজটা আটকে গেছে, আর এগোতে পারিনি। আবার বলুন, আমি শুনছি।').then(() => { if (activeRef.current) (resumeRef.current ? resumeRef.current() : listen()); });
          else listen();
        }, /reply all/i.test(JSON.stringify(action)) ? 930000 : /comments|go to post|post age|post date|post down|profiles|switch profile|facebook home/i.test(JSON.stringify(action)) ? 100000 : 35000);
      }
      // LOCKED (owner, Nov 29 9:20 AM): an empty answer to his own words never leaves ROSE silent ("তোমারটা" got nothing)
      if (!reply && !action && !note) {
        await speakRef.current?.(`${callNameOf(o.yourName) ? 'জি গো ' + callNameOf(o.yourName) + ', ' : 'জি, '}একটু খুলে বলবে কোনটা চাও?`);
        if (activeRef.current) listen();
        return;
      }
      if (!reply || action) {
        // a phone step is running: no voice for the in-between lines (much faster); the words stay in the
        // chat, and ROSE speaks once the job is done. Without an action: listen again.
        // LOCKED (owner, Nov 28 11:05 PM): ROSE keeps her ears open while the phone works, so his words are never lost
        if (activeRef.current) listen();
        return;
      }
      // LOCKED (owner, Nov 30): REPLY STYLE "শুধু লেখা" — the words are in the chat, no voice is made (replyMode.ts)
      if (getReplyMode() === 'text') {
        voiceCaptions.finishTyping();
        if (activeRef.current && !pendingRef.current) listen();
        return;
      }
      setState('speaking');
      // fastest: the voice is streamed and starts playing with its first piece (about 0.7 s after the server starts)
      const player = pcmStreamPlayer(soundOnPc() ? 0 : o.volume ?? 1, o.speechSpeed || 1);
      audioRef.current = player as unknown as HTMLAudioElement;
      // the reply types itself in the chat in step with her voice (voiceCaptions)
      voiceCaptions.waitTyping(reply);
      let typingOn = false;
      const streamed = Date.now() > streamBadUntil && (await player.canPlay())
        ? await premiumTtsStream(reply, o.voiceName, (c) => {
            player.push(c); pcHear(c);
            if (!typingOn) {
              typingOn = true;
              voiceCaptions.startTyping(reply, player.totalMs());
            } else voiceCaptions.setTotal(player.totalMs());
          })
        : { ok: false, got: 0 };
      if (!activeRef.current) {
        player.pause();
        return;
      }
      if (streamed.got > 0) {
        voiceCaptions.setTotal(player.totalMs());
        await player.end();
        voiceCaptions.finishTyping();
        audioRef.current = null;
        if (activeRef.current && !pendingRef.current) listen();
        return;
      }
      player.pause();
      audioRef.current = null;
      if (!streamed.got) streamBadUntil = Date.now() + 90000;
      // stream did not work: the first sentence is made into voice on its own (short = quick) while the rest is
      // made at the same time, then they play one after the other
      const cut0 = cutRef.current;
      const parts = splitAll(reply);
      const jobs = parts.map((p) => premiumTts(p, o.voiceName, Date.now() < streamBadUntil));
      const sayRest = async (from: number) => {
        if (cutRef.current !== cut0) return;
        // LOCKED (owner, Nov 29 11:45 AM): a later sentence late or failed → the phone's voice says ALL the rest at once
        const rest = parts.slice(from).join(' ');
        if (rest) await phoneSpeak(rest, LANG_CODE[o.language] || 'bn-BD', o.speechSpeed || 1, o.volume ?? 1);
      };
      const next = () => {
        audioRef.current = null;
        // an action is running: its result restarts the talk; otherwise listen for him
        if (activeRef.current && !pendingRef.current) listen();
      };
      let played = false;
      const play = async (i: number): Promise<void> => {
        if (!activeRef.current) return;
        // he cut in: the next sentences are not played (Nov 30)
        if (cutRef.current !== cut0) return;
        if (i >= jobs.length) {
          // LOCKED: no server sound at all → the phone's own voice says it (phoneVoice.ts); she is never silent
          if (!played) {
            voiceCaptions.startTyping(reply, Math.round((reply.length * 75) / Math.max(0.75, o.speechSpeed || 1)));
            await phoneSpeak(reply, LANG_CODE[o.language] || 'bn-BD', o.speechSpeed || 1, o.volume ?? 1);
          }
          voiceCaptions.finishTyping();
          next();
          return;
        }
        // the first part late (no Google voice now): the phone's voice says the whole reply at once; a later part gets
        // 4 s more (it was being made while the earlier ones played), else the phone's voice says the rest
        const tts = await inTime(jobs[i], i === 0 ? VOICE_WAIT_MS : 12000);
        if (!activeRef.current) return;
        if (!tts || !tts.ok || !tts.audio) {
          if (i === 0) voiceCaptions.startTyping(reply, Math.round((reply.length * 75) / Math.max(0.75, o.speechSpeed || 1)));
          await sayRest(i);
          voiceCaptions.finishTyping();
          next();
          return;
        }
        const url = pcmToWavUrl(tts.audio);
        const a = new Audio(url);
        audioRef.current = a;
        a.volume = Math.max(0, Math.min(1, o.volume ?? 1));
        a.playbackRate = Math.max(0.75, Math.min(1.35, o.speechSpeed || 1));
        if (i === 0) voiceCaptions.startTyping(reply, Math.round((reply.length * 70) / Math.max(0.75, o.speechSpeed || 1)));
        await new Promise<void>((done) => {
          a.onended = () => done();
          a.onerror = () => done();
          a.play().then(() => { played = true; }).catch(() => done());
        });
        URL.revokeObjectURL(url);
        await play(i + 1);
      };
      await play(0);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [fail],
  );

  /** A short line said aloud while a phone job runs (it does not start listening afterwards) */
  const speakLine = useCallback(async (line: string) => {
    // LOCKED (owner, Nov 29 10:10 AM): while a phone job ran the mic stayed open, so ROSE heard her OWN lines and they
    // came into the chat as his words (a second text under his), then a late extra answer. Now her ears close while
    // she says a line and open again just after, only if they were open before.
    const earsWere = micOnRef.current;
    if (earsWere) {
      micRef.current?.setListening(false);
      micOnRef.current = false;
    }
    try {
      await speakLineInner(line);
    } finally {
      if (earsWere && activeRef.current) {
        await new Promise((r) => window.setTimeout(r, 400));
        if (activeRef.current && !micOnRef.current) {
          micRef.current?.setListening(true);
          micOnRef.current = true;
        }
      }
    }
  }, []);
  speakLineRef.current = speakLine;

  const speakLineInner = async (raw: string) => {
    const o = optsRef.current;
    // Dec 1 2026 (owner: "শুরুতে শুদ্ধ ভাষা বলে"): her fixed lines too are in the dialect in use (roseFiles/dialects)
    const line = dialectize(raw);
    // LOCKED (owner, Nov 28): her words type themselves in the chat together with her voice, never all at once first
    // LOCKED (owner, Nov 30): REPLY STYLE "শুধু লেখা" — the line goes to the chat only, no voice (replyMode.ts)
    if (getReplyMode() === 'text') {
      o.onAppend('assistant', line);
      return;
    }
    voiceCaptions.waitTyping(line);
    o.onAppend('assistant', line);
    const rate = Math.max(0.75, Math.min(1.35, o.speechSpeed || 1));
    // fastest first (Nov 28: these lines came late): the streamed voice starts with its first piece, and the words
    // type along from that moment; the whole-file voice below is only the backup
    try {
      const player = pcmStreamPlayer(soundOnPc() ? 0 : o.volume ?? 1, o.speechSpeed || 1);
      if (await player.canPlay()) {
        audioRef.current = player as unknown as HTMLAudioElement;
        // Nov 28: a line she said before (or made ahead) plays at once
        const kept = await cachedTts(line, o.voiceName);
        if (kept) {
          for (const c of kept) { player.push(c); pcHear(c); }
          voiceCaptions.startTyping(line, player.totalMs());
          await player.end();
          audioRef.current = null;
          voiceCaptions.finishTyping();
          return;
        }
        let typingOn = false;
        const got: string[] = [];
        const st = Date.now() < streamBadUntil ? { ok: false, got: 0 } : await premiumTtsStream(line, o.voiceName, (c) => {
          got.push(c);
          player.push(c); pcHear(c);
          if (!typingOn) {
            typingOn = true;
            voiceCaptions.startTyping(line, player.totalMs());
          } else voiceCaptions.setTotal(player.totalMs());
        });
        if (!st.got) streamBadUntil = Math.max(streamBadUntil, Date.now() + 90000);
        if (st.got > 0) {
          if (st.ok) rememberTts(line, o.voiceName, got);
          voiceCaptions.setTotal(player.totalMs());
          await player.end();
          audioRef.current = null;
          voiceCaptions.finishTyping();
          return;
        }
        player.pause();
        audioRef.current = null;
      }
    } catch {
      /* the backup below */
    }
    if (!activeRef.current) {
      voiceCaptions.finishTyping();
      return;
    }
    try {
      const tts = await inTime(premiumTts(line, o.voiceName, Date.now() < streamBadUntil), VOICE_WAIT_MS);
      if (!activeRef.current) {
        voiceCaptions.finishTyping();
        return;
      }
      // LOCKED: no server sound (or later than 6 s) → the phone's own voice (phoneVoice.ts)
      if (!tts || !tts.ok || !tts.audio) {
        voiceCaptions.startTyping(line, Math.round((line.length * 75) / rate));
        await phoneSpeak(line, LANG_CODE[o.language] || 'bn-BD', o.speechSpeed || 1, o.volume ?? 1);
        voiceCaptions.finishTyping();
        return;
      }
      const url = pcmToWavUrl(tts.audio);
      const a = new Audio(url);
      a.volume = Math.max(0, Math.min(1, o.volume ?? 1));
      a.playbackRate = rate;
      audioRef.current = a;
      await new Promise<void>((done) => {
        a.onplaying = () => {
          const ms = Number.isFinite(a.duration) && a.duration > 0 ? (a.duration * 1000) / rate : (line.length * 70) / rate;
          voiceCaptions.startTyping(line, Math.round(ms));
        };
        a.onended = () => done();
        a.onerror = () => done();
        a.play().catch(() => done());
      });
      URL.revokeObjectURL(url);
    } catch {
      /* the job goes on without the voice */
    }
    voiceCaptions.finishTyping();
  };

  const pendingRef = useRef(false);
  // FIXED RECIPES: jobs that always go the same way run step by step inside the phone, without asking the AI
  // what to tap (fast and the same for every user). Facebook comment replies: open the newest post's comments,
  // then the phone answers every comment without his reply, live, one by one.
  const lastGoAt = useRef(0);
  const recipeRef = useRef<{ steps: string[]; at: number; doneLine?: string; age?: { min: number; reply: boolean; said: string }; next?: { reply: boolean }; label?: string; page?: { want: string }; feed?: boolean; zayan?: boolean; publish?: boolean } | null>(null);
  /** LOCKED (owner, Nov 29 6:00 PM): ROSE asked which kind of story (storyTeam.ts) */
  const storyAskRef = useRef(0);
  /** LOCKED (owner, Nov 29 5:40 PM): gallery video → Facebook, step by step (videoUpload.ts) */
  const uploadRef = useRef<{ stage: 'number' | 'place' | 'prepare' | 'ai' | 'confirm' | 'publish'; n: number; order: string; place: 'id' | 'page' | ''; ai: boolean; at: number; later?: boolean } | null>(null);
  /** ROSE asked "এটাতে ঢুকবো?" about the closest video: his yes opens it (reply = he asked for replies) */
  const pendingEnterRef = useRef<{ reply: boolean; at: number; label?: string } | null>(null);
  const pendingNumRef = useRef<{ reply: boolean; at: number } | null>(null);
  const pendingAgeRef = useRef<{ reply: boolean; at: number } | null>(null);
  /** when he last asked for replies on a video found by age/date: a later "ওটাতে ঢুকো" keeps that wish */
  const lastAgeReplyAt = useRef(0);
  /** ROSE could not find the exact day he named and is stepping down video by video */
  const ageAskAt = useRef(0);
  /** a phone step was running when he came back: its late answer is ignored */
  const dropNextResultRef = useRef(false);
  /** he only opened Facebook to look around (not his own videos): 'নিচে' then means the next post of the feed */
  const feedAt = useRef(0);
  /** his profile + Pages, as Facebook showed them (PageSwitch.kt) */
  /** the Page ROSE is in now (null = his own profile); ROSE then says 'পেজের', not 'প্রোফাইলের' */
  // LOCKED (owner, Nov 29 1:55 PM): which Facebook profile is logged in is kept on the phone (survives a restart);
  // undefined = not known yet → an "আইডিতে যাও" order switches to be sure, never works on the Page by mistake
  const activePageRef = useRef<string | null | undefined>((() => {
    try {
      const v = localStorage.getItem('rose_fb_active');
      return v === null ? undefined : v || null;
    } catch {
      return undefined;
    }
  })());
  const saveActivePage = () => {
    try {
      localStorage.setItem('rose_fb_active', activePageRef.current || '');
    } catch {
      /* only for now */
    }
  };
  /** ROSE just read the Pages and asked 'কোনটাতে ঢুকবো?' */
  const pageAskAt = useRef(0);
  const profilesRef = useRef<{ names: string[]; at: number }>(
    (() => {
      try {
        return JSON.parse(localStorage.getItem('rose_fb_profiles') || '') || { names: [], at: 0 };
      } catch {
        return { names: [], at: 0 };
      }
    })(),
  );
  const lastRecipeAt = useRef(0);
  // LOCKED (Nov 29 1:15 PM): ROSE offered "নিচের ভিডিওতে যেতে পারি" — a plain yes ("ঠিক আছে যাও", "হ্যাঁ") goes there and replies
  const offerNextAt = useRef(0);
  const lastPostNo = useRef(1);
  const runRecipeStep = useCallback(() => {
    const r = recipeRef.current;
    if (!r || r.at >= r.steps.length) return false;
    const app = r.steps[r.at];
    // LOCKED (Nov 29 1:35 PM): a new step of a job he just gave must never be thrown away by an OLD "drop the late answer"
    // mark (he came back to ROSE earlier): before, "৪ দিন আগের ভিডিও" was found and then ROSE went silent
    dropNextResultRef.current = false;
    // Nov 28 (timing): the line she will say at the end is made now, so it plays the moment the job ends
    if (app === 'reply all comments' && r.label) prefetchTts(endLineFor(r.label, callNameOf(optsRef.current.yourName)), optsRef.current.voiceName);
    r.at += 1;
    stepsRef.current += 1;
    setState('thinking');
    optsRef.current.onAppend('assistant', '', { action: 'open_app', app } as PhoneAction);
    // a fixed job's step gets the same never-stuck watch as any phone step, with enough time for it
    clearWatch();
    watchRef.current = window.setTimeout(() => {
      watchRef.current = null;
      if (!activeRef.current) return;
      recipeRef.current = null;
      pendingRef.current = false;
      void speakRef.current?.('ফোনের কাজটা আটকে গেছে, আর এগোতে পারিনি। আবার বলুন, আমি শুনছি।').then(() => { if (activeRef.current) resumeRef.current?.(); });
    }, /reply all/.test(app) ? 930000 : /switch profile|facebook home|list my profiles/.test(app) ? 40000 : /prepare video|publish video/.test(app) ? 200000 : /comments|go to post|post age|post date|post down/.test(app) ? 100000 : 35000);
    // LOCKED (owner, Nov 28 11:05 PM): she still hears him while the job runs (answer() keeps it short then)
    if (activeRef.current) window.setTimeout(() => listen(), 200);
    return true;
  }, [listen]);
  /** his words heard while a phone job ran: answered right after the job's last line */
  const laterRef = useRef('');
  const toldLaterRef = useRef(false);
  const answerRef = useRef<((h: string) => Promise<void>) | null>(null);
  const resumeRef = useRef<(() => void) | null>(null);
  const resumeAfterJob = () => {
    toldLaterRef.current = false;
    const q = laterRef.current;
    laterRef.current = '';
    if (!activeRef.current) return;
    if (q === PUBLISH_MARK) void publishRef.current?.();
    else if (q) void answerRef.current?.(q);
    else listen();
  };
  resumeRef.current = resumeAfterJob;
  const publishRef = useRef<(() => Promise<void>) | null>(null);

  const answer = useCallback(
    async (heard0: string) => {
      // LOCKED (Nov 29 5:35 PM): words the speech-to-text bends are put right first (sttFix.ts)
      // Nov 30 7:05 PM: subtitle times ("00:00:23 - 00:00:26") that the listener sometimes invents are taken out
      const heard1 = fixHeard(heard0.replace(/\d{1,2}:\d{2}:\d{2}([.,]\d+)?(\s*(-|–|-->)\s*\d{1,2}:\d{2}:\d{2}([.,]\d+)?)?/g, ' ').replace(/\s+/g, ' ').trim());
      // Dec 3 2026 (owner OK): while a waz / song plays on the PC she answers only when called by name (pcWake.ts)
      const heard = heard1 ? wakeFilter(heard1) : heard1;
      if (!heard || strayWhileBusy(heard)) { if (activeRef.current) listen(); return; } // Dec 6 2026: noise while a PC job runs
      micRef.current?.setListening(false);
      micOnRef.current = false;
      optsRef.current.onAppend('user', heard);
      // LOCKED (owner, Nov 28 11:05 PM): "নোয়াখালীর ভাষায় বলো" etc. is kept for every reply until he changes it
      const style = catchTalkStyle(heard);
      // a phone job is running (Facebook replies…): never start a second job; answer him short and keep working
      let goOn = false;
      if (watchRef.current !== null || pendingRef.current) {
        const nmB = callNameOf(optsRef.current.yourName);
        const tb = heard.toLowerCase();
        if (style) {
          await speakLine(`ঠিক আছে${nmB ? ' ' + nmB : ''}, এখন থেকে ${style} কথা বলবো।`);
        // LOCKED (Nov 29 5:45 PM): "থামো" only as a short order — "সিডিউল দিয়ে রাখো" in a long order is not a stop
        } else if (tb.trim().length <= 25 && !asksVideoUpload(tb) && /থামো|থামাও|থাম|বন্ধ করো|স্টপ|stop|কেটে দাও|রাখো/.test(tb)) {
          await speakLine(`${nmB ? nmB + ', ' : ''}এখনই থামাতে ভাসমান রোজ বলটায় একবার চাপ দাও, সাথে সাথে থেমে যাবে।`);
        } else if (heard.trim().length >= 4 && !recipeRef.current && (asksVideoUpload(tb) || uploadRef.current) || heard.trim().length >= 4 && !recipeRef.current && /খোল|খুল|দেখাও|যাও|চাপ|ঢোক|ঢুক|পাঠাও|কল দাও|কল করো|স্ক্রল|নিচে|উপরে|সরাও|রিপ্লাই|কমেন্ট|বের|থাম|open|show|scroll|tap|send|reply/i.test(tb)) {
          // LOCKED (owner, Nov 29 9:30 AM): a step-by-step phone job (not a native recipe like reply-all) gives way at once
          // to his new order: its late answer is dropped and his words are done NOW (before: "হাতের কাজটা শেষ করেই…"
          // and then the old job got stuck)
          dropNextResultRef.current = true;
          clearWatch();
          pendingRef.current = false;
          stepsRef.current = 0;
          laterRef.current = '';
          toldLaterRef.current = false;
          goOn = true;
        } else if (heard.trim().length >= 4 && /খোল|খুল|দেখাও|যাও|চাপ|ঢোক|ঢুক|পাঠাও|কল দাও|কল করো|স্ক্রল|নিচে|উপরে|সরাও|রিপ্লাই|কমেন্ট|open|show|scroll|tap|send|reply/i.test(tb)) {
          // another phone task: done right after this one
          laterRef.current = heard;
          if (!toldLaterRef.current) {
            toldLaterRef.current = true;
            await speakLine(`শুনেছি${nmB ? ' ' + nmB : ''}। হাতের কাজটা শেষ করেই এটা করছি।`);
          }
        } else if (heard.trim().length >= 2) {
          // LOCKED (owner, Nov 29 2026 8:50 AM): talk or a question while the phone works is answered NOW, short, with no
          // phone tool (before, every word waited for the job to end and the answers came very late)
          try {
            const o = optsRef.current;
            const hist: PremiumChatMessage[] = withDayMarks(o.getHistory().slice(-8));
            const r = await premiumChat(
              [
                { role: 'system', content: o.buildSystemPrompt() + '\n\nVOICE MODE, A PHONE JOB IS RUNNING: answer him at once in 1-2 short, warm spoken sentences. Do not start any phone task now; if he asks for one, say you will do it right after this job.' },
                ...hist,
                { role: 'system', content: localTimeLine() },
                { role: 'user', content: heard },
              ],
              { forVoice: true, maxTokens: 160 },
            );
            const line = r.ok ? String(r.text || '').replace(/\{[\s\S]*\}\s*$/, '').trim() : '';
            if (line && activeRef.current) await speakLine(line);
          } catch {
            /* the job goes on */
          }
        }
        if (!goOn) {
          if (activeRef.current) listen();
          return;
        }
      }
      // LOCKED (owner, Nov 30): "শুধু টাইপ করে বলো" / "শুধু মুখে বলো" / "দুটোই দাও" changes REPLY STYLE (replyMode.ts);
      // the latest order wins over the Settings button. The new style is used for this confirmation already.
      const rm0 = catchReplyMode(heard);
      // 🔒 Dec 10 2026: in voice talk "words only" needs a clear "শুধু / কেবল / only"
      const rm = rm0 === 'text' && !/শুধু|শুধুমাত্র|কেবল|only/i.test(heard) ? null : rm0;
      if (rm) {
        setReplyMode(rm);
        await speakLine(replyModeLine(rm, callNameOf(optsRef.current.yourName)));
        if (activeRef.current) listen();
        return;
      }
      // LOCKED (owner, Nov 29 7:55 AM): "কয়টা বাজে" in any district form -> the phone clock, never a phone job
      if (isTimeAsk(heard)) {
        await speakLine(timeLine(callNameOf(optsRef.current.yourName)));
        if (activeRef.current) listen();
        return;
      }
      stepsRef.current = 0;
      // time / date / day: the phone's own clock answers at once (quickAnswers.ts), never Google or the AI
      const qa = quickAnswer(heard) || nameCallAnswer(heard, callNameOf(optsRef.current.yourName));
      if (qa) {
        recipeRef.current = null;
        await speakLine(qa);
        if (activeRef.current) listen();
        return;
      }
      let t = heard.toLowerCase();
      // LOCKED (Nov 29 1:15 PM): noise heard as "00:00" / only digits or marks is not his words: listen again
      if (/^[\d\s:.,।!?-]*$/.test(t.trim())) {
        if (activeRef.current) listen();
        return;
      }
      // LOCKED (owner, Nov 29 2026 5:40 PM): GALLERY VIDEO → FACEBOOK (videoUpload.ts). Fixed steps, no AI guessing and no
      // tapping around: ROSE gives the video to ZAYAN, reads his caption, asks AI or natural, asks "পোস্ট করবো?", then
      // switches to the Page / ID he named and posts it as a Reel. Nothing is posted without his yes.
      {
        const up = uploadRef.current && Date.now() - uploadRef.current.at < 15 * 60 * 1000 ? uploadRef.current : null;
        const nmU = callNameOf(optsRef.current.yourName);
        const startZayan = async (u: NonNullable<typeof uploadRef.current>) => {
          u.stage = 'prepare';
          u.at = Date.now();
          recipeRef.current = { steps: [`prepare video ${u.n}`], at: 0, zayan: true };
          await speakLine(`${okWithName(nmU)}${u.n} নম্বর ভিডিওটা দেখার কাজটা জায়ানকে দিয়েছি। জায়ান ক্যাপশন আর হ্যাশট্যাগ বানাচ্ছে, একটু সময় লাগবে।`);
          if (!activeRef.current) return;
          runRecipeStep();
        };
        // LOCKED (owner, Nov 30): ROSE has NO video upload any more (removed). He posts videos by hand; Facebook tells ROSE
        // about the new post and MIRA answers its comments (PAGE INBOX). The old steps below are never started again.
        if (asksVideoUpload(t)) {
          uploadRef.current = null;
          recipeRef.current = null;
          await speakLine(`${nmU ? nmU + ', ' : ''}ভিডিও আপলোডের কাজ এখন আর আমার কাছে নেই। ভিডিওটা তুমি নিজে Facebook-এ পোস্ট করো, পোস্ট হলেই আমি জানতে পারবো আর মিরা কমেন্টের উত্তর দেবে।`);
          if (activeRef.current) listen();
          return;
        }
        if (up && up.stage === 'number') {
          const n = postNumber(t) ?? postNumber(t + ' নম্বর') ?? (NEWEST.test(t) ? 1 : null);
          if (n) {
            up.n = n;
            if (!up.place) {
              up.stage = 'place';
              up.at = Date.now();
              await speakLine(`${nmU ? nmU + ', ' : ''}ভিডিওটা কোথায় দেবো, তোমার আইডিতে, নাকি কোনো পেজে?`);
              if (activeRef.current) listen();
              return;
            }
            await startZayan(up);
            return;
          }
        }
        if (up && up.stage === 'place') {
          const pl = uploadPlace(t) || (matchProfile(t, profilesRef.current.names) ? 'page' : '');
          if (pl) {
            up.place = pl;
            up.order = `${up.order} ${t}`;
            await startZayan(up);
            return;
          }
        }
        if (up && up.stage === 'ai') {
          const a = aiAnswer(t);
          if (a) {
            up.ai = a === 'ai';
            up.stage = 'confirm';
            up.at = Date.now();
            const named = up.place === 'page' ? matchProfile(up.order, profilesRef.current.names) : null;
            const where = up.place === 'id' ? 'তোমার আইডিতে' : named ? `${plainName(named)} পেজে` : 'তোমার পেজে';
            // he asked for a set time: ROSE cannot schedule on Facebook yet, and says so honestly
            const laterNote = up.later ? 'Facebook-এ সময় ঠিক করে পোস্ট (Schedule) এখনো আমি করতে পারি না, তাই এখনই দেবো। ' : '';
            await speakLine(`${nmU ? nmU + ', ' : ''}ঠিক আছে, ${laterNote}${up.ai ? 'AI লেবেল দিয়ে' : 'AI লেবেল ছাড়া'} ${where} Reel হিসেবে পোস্ট করবো। এখন পোস্ট করবো?`);
            if (activeRef.current) listen();
            return;
          }
        }
        if (up && up.stage === 'confirm') {
          const yn = yesNo(t);
          if (yn === 'no') {
            uploadRef.current = null;
            await speakLine(`${nmU ? nmU + ', ' : ''}ঠিক আছে, পোস্ট করিনি। ক্যাপশন বদলাতে চাইলে বলো।`);
            if (activeRef.current) listen();
            return;
          }
          if (yn === 'yes') {
            up.stage = 'publish';
            up.at = Date.now();
            const known = profilesRef.current.names;
            const wantId = up.place === 'id';
            const named = !wantId && known.length ? matchProfile(up.order, known) : null;
            const target = wantId ? (known[0] || null) : named;
            const onPage = activePageRef.current; // null = his own ID, undefined = not known
            const there = wantId ? onPage === null : !!named && named !== known[0] && onPage === plainName(named);
            if (there) {
              await publishRef.current?.();
              return;
            }
            laterRef.current = PUBLISH_MARK;
            if (target) {
              recipeRef.current = { steps: [`switch profile ${plainName(target)}`], at: 0, page: { want: target } };
              await speakLine(`${okWithName(nmU)}আগে ${wantId ? 'তোমার আইডিতে' : plainName(target) + ' পেজে'} ঢুকছি, তারপর জায়ান ভিডিওটা পোস্ট করবে।`);
            } else {
              // the Page list is not known yet: read it, go into the one he named, then post
              recipeRef.current = { steps: ['list my profiles'], at: 0, page: { want: wantId ? 'আমার আইডিতে' : up.order } };
              await speakLine(`${okWithName(nmU)}আগে পেজটা খুঁজে ঢুকছি, তারপর জায়ান ভিডিওটা পোস্ট করবে।`);
            }
            if (!activeRef.current) return;
            runRecipeStep();
            return;
          }
        }
      }
      // LOCKED (owner, Nov 29 2026 6:00 PM): STORIES (storyTeam.ts) — ROSE asks the kind, MIRA writes, NAIRA checks, ROSE
      // says who did it and reads it slowly part by part, then asks if he wants another
      {
        const askedKind = Date.now() - storyAskRef.current < 3 * 60 * 1000;
        const k = storyKind(t);
        if (asksStory(t) || (askedKind && k)) {
          const nmS = callNameOf(optsRef.current.yourName);
          recipeRef.current = null;
          if (!k) {
            storyAskRef.current = Date.now();
            await speakLine(`${nmS ? 'জি ' + nmS + ', ' : 'জি, '}কোন ধরনের গল্প শুনবে? রোমান্টিক, মজার, ভূতের, ইসলামিক, অনুপ্রেরণার, নাকি ছোটদের?`);
            if (activeRef.current) listen();
            return;
          }
          storyAskRef.current = 0;
          const kind: StoryKind = k;
          await speakLine(`আচ্ছা${nmS ? ' ' + nmS : ''}, তোমার জন্য একটা ${KIND_BN[kind]} গল্প লেখার কাজটা মিরাকে দিয়েছি, আর নাইরা সেটা দেখে দেবে। একটু অপেক্ষা করো…`);
          if (!activeRef.current) return;
          setState('thinking');
          const st = await teamStory(kind, nmS).catch(() => null);
          if (!activeRef.current) return;
          if (!st || !st.parts.length) {
            await speakLine(`${nmS ? nmS + ', ' : ''}মিরা এবার গল্পটা লিখতে পারেনি। একটু পরে আবার বলবে?`);
            if (activeRef.current) listen();
            return;
          }
          await speakLine(`মিরা লিখেছে, নাইরা ${st.mended ? 'একটু ঠিকঠাক করে' : ''} দেখে দিয়েছে। গল্পের নাম, "${st.title}"। শোনো…`);
          for (const part of st.parts) {
            if (!activeRef.current) return;
            await speakLine(part);
          }
          if (!activeRef.current) return;
          await speakLine('গল্পটা কেমন লাগলো? আরেকটা শুনবে?');
          if (activeRef.current) listen();
          return;
        }
      }
      if (Date.now() - offerNextAt.current < 3 * 60 * 1000 && t.trim().length <= 30 &&
        /^(হ্যাঁ|হ্যা|হাঁ|হা|জি|ঠিক আছে|ঠিকাছে|তিকে|ঠিকে|ওকে|ok|okay|চলো|যাও|জাও|যা|জা)/.test(t.trim()) &&
        !/না\b|নাহ|থাম|থাক|বন্ধ|না না/.test(t) && postNumber(t) === null) {
        offerNextAt.current = 0;
        lastRecipeAt.current = Date.now();
        lastGoAt.current = Date.now();
        recipeRef.current = { steps: ['next post down'], at: 0, next: { reply: true } };
        await speakLine(okWithName(callNameOf(optsRef.current.yourName)) + 'নিচের ভিডিওতে গিয়ে রিপ্লাই দিচ্ছি।');
        if (!activeRef.current) return;
        runRecipeStep();
        return;
      }
      // Nov 28 (owner): "হোম স্ক্রিনে চলে আসো" = the phone's home screen; ROSE goes, says so, and stays (no AI, never back
      // into Facebook)
      if (asksPhoneHome(t)) {
        pendingEnterRef.current = null;
        feedAt.current = 0;
        lastGoAt.current = 0;
        const nmP = callNameOf(optsRef.current.yourName);
        recipeRef.current = { steps: [], at: 0, doneLine: `${nmP ? nmP + ', ' : ''}ফোনের হোম স্ক্রিনে চলে এসেছি। এখন কী করবো বলো?` };
        await speakLine(`${okWithName(nmP)}হোম স্ক্রিনে যাচ্ছি।`);
        if (!activeRef.current) return;
        setState('thinking');
        optsRef.current.onAppend('assistant', '', { action: 'go_home' } as PhoneAction);
        return;
      }
      // Nov 28 (owner): "তুমি তোমার হোমপেজে আসো" during a Facebook job = Facebook's Home (never the phone's home, never the AI)
      if (asksFacebookHome(t) && (Date.now() - lastGoAt.current < 30 * 60 * 1000 || Date.now() - pageAskAt.current < 10 * 60 * 1000 || pendingEnterRef.current)) {
        pendingEnterRef.current = null;
        pageAskAt.current = 0;
        const nmH = callNameOf(optsRef.current.yourName);
        recipeRef.current = { steps: ['facebook home'], at: 0, doneLine: `${nmH ? nmH + ', ' : ''}Facebook-এর হোমে চলে এসেছি। এখন কী করবো বলো?` };
        await speakLine(`${okWithName(nmH)}Facebook-এর হোমে যাচ্ছি।`);
        if (!activeRef.current) return;
        runRecipeStep();
        return;
      }
      // Nov 28 (owner, LOCKED): "ফেসবুকে ঢুকো" = open Facebook and say so — no scrolling, no other job
      if (asksOpenFacebookOnly(t)) {
        feedAt.current = Date.now();
        lastGoAt.current = 0;
        pendingEnterRef.current = null;
        const nmF = callNameOf(optsRef.current.yourName);
        recipeRef.current = { steps: ['facebook'], at: 0, doneLine: `${nmF ? nmF + ', ' : ''}দেখো, আমি Facebook-এ ঢুকেছি। এখন কী করবো বলো?` };
        await speakLine(`${okWithName(nmF)}Facebook-এ ঢুকছি।`);
        if (!activeRef.current) return;
        runRecipeStep();
        return;
      }
      // just browsing Facebook: "নিচে স্ক্রল করো" = one post down, and ROSE says whose post it is
      if (Date.now() - feedAt.current < 30 * 60 * 1000 && Date.now() - lastGoAt.current > 2 * 60 * 1000 && asksFeedScroll(t)) {
        feedAt.current = Date.now();
        recipeRef.current = { steps: ['feed next'], at: 0, feed: true };
        runRecipeStep();
        return;
      }
      // Nov 28: ROSE asked "কত নম্বর ভিডিও?" → his answer ("৫ নম্বর", "পাঁচ") finishes the first order
      const pn = pendingNumRef.current;
      pendingNumRef.current = null;
      if (pn && Date.now() - pn.at < 5 * 60 * 1000) {
        const k = postNumber(t) ?? postNumber(t + ' নম্বর');
        if (k) t = `${k} নম্বর ভিডিও ` + (pn.reply ? 'কমেন্টে রিপ্লাই দাও' : 'তে যাও');
      }
      // Nov 28 (owner): Pages under his account — list them, or go into one he names
      {
        const nm = callNameOf(optsRef.current.yourName);
        const known = Date.now() - profilesRef.current.at < 30 * 24 * 3600 * 1000 ? profilesRef.current.names : [];
        const wantPage = asksEnterPage(t) && /পেজ|পেইজ|page|আইডি|id|প্রোফাইল|profile|লগইন|login|সুইচ|switch/.test(t) && !/ভিডিও|বিডিও|পোস্ট|কমেন্ট|রিপ্লাই/.test(t);
        const named = known.length ? matchProfile(t, known) : null;
        const justAsked = Date.now() - pageAskAt.current < 5 * 60 * 1000;
        // LOCKED (owner, Nov 29 2026 9:55 AM): ID or PAGE, for every user. A video / post / comment order that says
        // "আইডি / প্রোফাইল" works on his own profile; "<page name> পেজ" works on that Page. If Facebook is logged in as the
        // other one, ROSE switches first, then does the same order by itself (laterRef).
        if (known.length && /ভিডিও|বিডিও|পোস্ট|কমেন্ট|রিপ্লাই/.test(t)) {
          const onPage = activePageRef.current; // null = his own ID
          const saysId = /আইডি|আইডির|আইডিতে|\bid\b|প্রোফাইল|profile/.test(t) && !/পেজ|পেইজ|page/.test(t);
          const pageNamed = /পেজ|পেইজ|page/.test(t) && named && named !== known[0] ? named : null;
          const target = pageNamed && onPage !== plainName(pageNamed) ? pageNamed : saysId && onPage !== null ? known[0] : null;
          if (target) {
            laterRef.current = t;
            recipeRef.current = { steps: [`switch profile ${plainName(target)}`], at: 0, page: { want: target } };
            await speakLine(`${okWithName(nm)}আগে ${target === known[0] ? 'তোমার আইডিতে' : plainName(target) + ' পেজে'} ঢুকছি, তারপর কাজটা করছি।`);
            if (!activeRef.current) return;
            runRecipeStep();
            return;
          }
        }
        // "বেরিয়ে হোমে আসো" while the Pages list is open
        if (justAsked && asksFacebookHome(t)) {
          pageAskAt.current = 0;
          recipeRef.current = { steps: ['facebook home'], at: 0, doneLine: `${nm ? nm + ', ' : ''}Facebook-এর হোমে চলে এসেছি। এখন কী করবো বলো?` };
          await speakLine(`${okWithName(nm)}বের হয়ে হোমে যাচ্ছি।`);
          if (!activeRef.current) return;
          runRecipeStep();
          return;
        }
        // right after "কোনটাতে ঢুকবো?" just the name is enough ("ইস্লম বোলছে")
        if (named && (asksEnterPage(t) || justAsked) && !/ভিডিও|বিডিও|পোস্ট|কমেন্ট|রিপ্লাই/.test(t)) {
          pageAskAt.current = 0;
          recipeRef.current = { steps: [`switch profile ${plainName(named)}`], at: 0, page: { want: named } };
          await speakLine(`${okWithName(nm)}${plainName(named)}-এ ঢুকছি। লগইন হতে একটু সময় লাগবে।`);
          if (!activeRef.current) return;
          runRecipeStep();
          return;
        }
        if (asksListPages(t) || (wantPage && !known.length)) {
          // he named a page before ROSE knew the list: read the list first, then go in
          recipeRef.current = { steps: ['list my profiles'], at: 0, page: { want: asksListPages(t) ? '' : t } };
          await speakLine(`${okWithName(nm)}${asksListPages(t) ? 'তোমার আইডির আন্ডারের পেজগুলো দেখছি।' : 'পেজটা খুঁজে ঢুকছি।'}`);
          if (!activeRef.current) return;
          runRecipeStep();
          return;
        }
      }
      // Nov 28 (owner): a video by its DATE ("১৯ নভেম্বর যেটা আছে ওটাতে ঢুকো") → find that date on his profile; he
      // named it himself, so on that date ROSE goes in (replies if he asked for replies now or before)
      const dt = /ইউটিউব|youtube|টিকটক|tiktok/.test(t) ? null : postDate(t);
      if (dt && (/ভিডিও|বিডিও|পোস্ট|video|post|ঢুক|ধুক|দুক|ডুক|ঢোক|যাও|জাও|খোলো|দেখো/.test(t) || pendingEnterRef.current)) {
        const peD = pendingEnterRef.current;
        pendingEnterRef.current = null;
        const reply = true; // owner: a video he names to enter = go in and finish its replies
        const said = dateWords(dt);
        lastRecipeAt.current = Date.now();
        recipeRef.current = { steps: [`find post date ${dt.day} ${dt.month}`], at: 0, age: { min: 0, reply, said: said + ' তারিখের' } };
        await speakLine(`${okWithName(callNameOf(optsRef.current.yourName))}${said} তারিখের ভিডিওতে যাচ্ছি।`);
        if (!activeRef.current) return;
        runRecipeStep();
        return;
      }
      // he said a number but it came through broken: ask, never go to a guessed (or the newest) video
      if (numberUnclear(t) && /ভিডিও|বিডিও|ভিডিয়ো|পোস্ট|পোষ্ট|video|post|ম্বা?র/.test(t)) {
        pendingNumRef.current = { reply: asksCommentReplies(t) || /রিপ্লাই|রিফ্লাই|reply|উত্তর/.test(t), at: Date.now() };
        await speakLine(`${callNameOf(optsRef.current.yourName) || ''}, কত নম্বর ভিডিও বললে, ঠিক বুঝিনি। নম্বরটা আরেকবার বলবে?`.replace(/^, /, ''));
        if (activeRef.current) listen();
        return;
      }
      // Nov 28 (owner): "না, নিচেরটায় যাও" after "এটাতে ঢুকবো?", or "নিচের ভিডিওতে যাও" while ROSE is on a video →
      // his next video below; ROSE says its date and asks again
      const peN = pendingEnterRef.current;
      const nearVideo = Date.now() - lastGoAt.current < 15 * 60 * 1000;
      if ((asksNextDown(t) || (!!peN && /নি[চছ]|পরের|next|below/.test(t))) && (peN || nearVideo) && postNumber(t) === null && postAgeMinutes(t) === null) {
        pendingEnterRef.current = null;
        const reply = asksCommentReplies(t) || /রিপ্লাই|রিফ্লাই|reply|উত্তর/.test(t);
        lastRecipeAt.current = Date.now();
        lastGoAt.current = Date.now();
        recipeRef.current = { steps: ['next post down'], at: 0, next: { reply } };
        await speakLine(okWithName(callNameOf(optsRef.current.yourName)) + (reply ? 'নিচের ভিডিওতে গিয়ে রিপ্লাই দিচ্ছি।' : 'নিচের ভিডিওতে যাচ্ছি।'));
        if (!activeRef.current) return;
        runRecipeStep();
        return;
      }
      if (peN && saysNo(t)) {
        // keep the question open: "নিচেরটায় যাও" right after still works
        pendingEnterRef.current = { ...peN, at: Date.now() };
        await speakLine(`ঠিক আছে${callNameOf(optsRef.current.yourName) ? ' ' + callNameOf(optsRef.current.yourName) : ''}, ঢুকছি না। নিচের ভিডিও দেখতে চাইলে বলো "নিচেরটায় যাও", নইলে বলো কী করবো।`);
        if (activeRef.current) listen();
        return;
      }
      // LOCKED (owner, Nov 28): his yes to "এটাতে ঢুকবো?" opens that video's comments (and replies if he asked)
      const pe = pendingEnterRef.current;
      pendingEnterRef.current = null;
      if (pe && Date.now() - pe.at < 5 * 60 * 1000 && saysYes(t)) {
        lastRecipeAt.current = Date.now();
        lastGoAt.current = Date.now();
        // owner (Nov 28 4:07 PM): "ঢুকো" = go in and finish all its replies, then tell him
        recipeRef.current = { steps: ['open comments here', 'reply all comments'], at: 0, label: pe.label };
        await speakLine(okWithName(callNameOf(optsRef.current.yourName)) + 'ঢুকে কমেন্টগুলোতে রিপ্লাই দিচ্ছি।');
        if (!activeRef.current) return;
        runRecipeStep();
        return;
      }
      // a time without a number he could be heard saying ("… দিন আগের ভিডিও"): ask, never send ROSE to a guessed video
      if (ageWithoutNumber(t)) {
        pendingAgeRef.current = { reply: asksCommentReplies(t) || /রিপ্লাই|রিফ্লাই|reply|উত্তর/.test(t), at: Date.now() };
        await speakLine(`${callNameOf(optsRef.current.yourName) || ''}, কত দিন বা কত ঘণ্টা আগের ভিডিও, সংখ্যাটা আরেকবার বলবে?`.replace(/^, /, ''));
        if (activeRef.current) listen();
        return;
      }
      // LOCKED (owner, Nov 28): ROSE stopped on a video (by number or by age) a little while ago and he now talks about
      // replies/comments without naming another video → that same video: its comments, then reply all
      if (Date.now() - lastGoAt.current < 15 * 60 * 1000 && postNumber(t) === null && postAgeMinutes(t) === null && asksReplyHere(t)) {
        lastRecipeAt.current = Date.now();
        lastGoAt.current = Date.now();
        recipeRef.current = { steps: ['open comments here', 'reply all comments'], at: 0 };
        await speakLine(okWithName(callNameOf(optsRef.current.yourName)) + 'এই ভিডিওর বাকি কমেন্টগুলো দেখে রিপ্লাই দিচ্ছি।');
        if (!activeRef.current) return;
        runRecipeStep();
        return;
      }
      // LOCKED (owner, Nov 28): "আমি ৩ ঘণ্টা আগে যে ভিডিও ছেড়েছি…" → the video of that age
      // Nov 28: ROSE asked "কত দিন আগের?" → his answer ("নয় দিন আগে") needs no word "ভিডিও"
      const pa = pendingAgeRef.current;
      pendingAgeRef.current = null;
      const askedAge = !!pa && Date.now() - pa.at < 5 * 60 * 1000;
      const ageMin = (askedAge || /ভিডিও|বিডিও|ভিডিয়ো|ভিডু|পোস্ট|পোষ্ট|video|post|রিল|reel/.test(t)) && !/ইউটিউব|youtube|টিকটক|tiktok|ইনস্টা|instagram/.test(t) ? postAgeMinutes(t) : null;
      if (ageMin !== null) {
        const nm = callNameOf(optsRef.current.yourName);
        const wantsReply = (askedAge && pa!.reply) || asksCommentReplies(t) || /রিপ্লাই|রিফ্লাই|reply|উত্তর/.test(t);
        // he hears back exactly the age ROSE understood ("হ্যাঁ, ৪ দিন আগের ভিডিওতে যাচ্ছি"), so a wrong hearing shows at once
        const said = ageWords(ageMin, t);
        lastRecipeAt.current = Date.now();
        recipeRef.current = { steps: [`find post age ${ageMin}`], at: 0, age: { min: ageMin, reply: wantsReply, said } };
        if (wantsReply) lastAgeReplyAt.current = Date.now();
        await speakLine(`হ্যাঁ ${nm || ''}, ${said} আগের ভিডিওতে যাচ্ছি।`.replace(' ,', ','));
        if (!activeRef.current) return;
        runRecipeStep();
        return;
      }
      // comment replies: any "reply to the comments" request (Facebook is the default, no need to say it), and a
      // correction right after one ("that's someone else's video", "wrong place", "my post") starts it again
      // from his own profile
      const otherApp = /ইউটিউব|youtube|ইনস্টা|instagram|টিকটক|tiktok|হোয়াটসঅ্যাপ|whatsapp|মেসেঞ্জার|messenger/.test(t);
      const asksReplies = asksCommentReplies(t);
      const corrects =
        Date.now() - lastRecipeAt.current < 5 * 60 * 1000 &&
        /আরেকজন|অন্যের|অন্য কার|ভুল|আমার (পোস্ট|ভিডিও|প্রোফাইল)|এটা না|ওটা না|wrong|someone else/.test(t);
      if (!otherApp && (asksReplies || corrects)) {
        lastRecipeAt.current = Date.now();
        // which post: "দুই নম্বর", "২য়", "দ্বিতীয়", "second", "post 2"… (newest when he names none)
        const nth = postNumber(t);
        if (nth) lastPostNo.current = nth;
        // right after "go to video N", "reply here" means that same video
        const afterGo = Date.now() - lastGoAt.current < 15 * 60 * 1000;
        const no = (corrects || afterGo) && !nth ? lastPostNo.current : nth || 1;
        if (!corrects || nth) lastPostNo.current = no;
        // after this job, "নিচে আরো আছে দেখো" means these same comments
        lastGoAt.current = Date.now();
        // several videos in one order ("৪ নম্বর … তারপর ৫ নম্বর"): one after the other, each fully done
        const many = postNumbersInOrder(t);
        recipeRef.current = {
          // right after he was taken to a video: the comments of THAT video on the screen, no walking back to the top
          steps: many.length > 1
            ? many.flatMap((k) => [`open post ${k} comments`, 'reply all comments'])
            : [afterGo && !nth ? 'open comments here' : no === 1 ? 'open latest post comments' : `open post ${no} comments`, 'reply all comments'],
          at: 0,
        };
        // LOCKED (owner, Nov 28): she says it FIRST, then the phone starts (not Facebook first, words later)
        await speakLine(
          greetFirst(t) + okWithName(callNameOf(optsRef.current.yourName)) +
            (many.length > 1
              ? `আগে ${many[0]} নম্বর ভিডিওর রিপ্লাই শেষ করবো, তারপর ${many.slice(1).join(', ')} নম্বর। সব শেষ হলে তোমাকে জানাবো।`
              : `${activePageRef.current ? `তোমার ${activePageRef.current} পেজের` : /পেজ|পেইজ|page/.test(t) ? 'তোমার পেজের' : 'তোমার প্রোফাইলের'} ${no === 1 ? 'সবচেয়ে নতুন (১ নম্বর) ভিডিওর' : `${no} নম্বর পোস্টের`} কমেন্টে রিপ্লাই দিচ্ছি।`),
        );
        runRecipeStep();
        return;
      }
      // "go to video N" only: walk there and stop, then ask him what to do (LOCKED)
      const goNo = !otherApp ? goToPostNumber(t) : null;
      if (goNo) {
        lastRecipeAt.current = Date.now();
        lastPostNo.current = goNo;
        lastGoAt.current = Date.now();
        const nm = callNameOf(optsRef.current.yourName);
        recipeRef.current = {
          steps: [`go to post ${goNo}`],
          at: 0,
          doneLine: `${nm ? nm + ', ' : ''}আমি তোমার ${goNo} নম্বর ভিডিওর কাছে আছি। এখন কী করবো বলো?`,
        };
        await speakLine(greetFirst(t) + okWithName(nm) + `তোমার ${goNo} নম্বর ভিডিওতে যাচ্ছি।`);
        if (!activeRef.current) return;
        runRecipeStep();
        return;
      }
      recipeRef.current = null;
      await runTurn(heard, false);
    },
    [runTurn, runRecipeStep, speakLine, listen],
  );
  answerRef.current = answer;
  // LOCKED (Nov 29 5:40 PM): the last step: post the video where he said (checked again first), as a Reel
  publishRef.current = async () => {
    const up = uploadRef.current;
    const nmP = callNameOf(optsRef.current.yourName);
    if (!up || up.stage !== 'publish') {
      if (activeRef.current) listen();
      return;
    }
    const known = profilesRef.current.names;
    const named = up.place === 'page' ? matchProfile(up.order, known) : null;
    const onPage = activePageRef.current;
    const right = up.place === 'id' ? onPage === null : !!named && named !== known[0] && onPage === plainName(named);
    if (!right) {
      uploadRef.current = null;
      await speakLine(`${nmP ? nmP + ', ' : ''}${up.place === 'id' ? 'তোমার আইডিতে' : 'তুমি যে পেজের কথা বললে সেটাতে'} ঢুকতে পারিনি, তাই ভিডিওটা পোস্ট করিনি। পেজের নামটা আরেকবার বলো।`);
      if (activeRef.current) listen();
      return;
    }
    recipeRef.current = { steps: [`publish video ${up.n} to facebook${up.ai ? ' ai' : ''}`], at: 0, publish: true };
    await speakLine(`${okWithName(nmP)}জায়ান এখন ${up.n} নম্বর ভিডিওটা ${up.place === 'id' ? 'তোমার আইডিতে' : plainName(named!) + ' পেজে'} পোস্ট করছে।`);
    if (!activeRef.current) return;
    runRecipeStep();
  };
  speakRef.current = speakLine;

  // Nov 28 (owner): he tapped the floating ball and came back to ROSE while she was working in Facebook → stop the
  // job, never pull him back, say why she stopped and ask what next
  useEffect(() => {
    const onBack = () => {
      if (!activeRef.current) return;
      // the phone was in the middle of a job (that is when the phone sends this): drop its late answer, always talk
      dropNextResultRef.current = true;
      clearWatch();
      recipeRef.current = null;
      pendingRef.current = false;
      const nm = callNameOf(optsRef.current.yourName);
      void speakLine(`${nm ? nm + ', ' : ''}তুমি আমাকে হোমে নিয়ে এলে কেন? আমি তো তোমার কথায় Facebook-এ কাজ করছিলাম। কাজটা থামিয়ে দিয়েছি। এখন কী করবো বলো?`).then(() => {
        if (activeRef.current) window.setTimeout(() => listen(), 300);
      });
    };
    window.addEventListener('rose-user-back', onBack);
    // also when ROSE's screen shows again between two steps of a job (no phone step running at that moment)
    const onVisible = () => {
      if (document.visibilityState !== 'visible' || !activeRef.current) return;
      if (recipeRef.current && watchRef.current === null) {
        recipeRef.current = null;
        const nm = callNameOf(optsRef.current.yourName);
        void speakLine(`${nm ? nm + ', ' : ''}তুমি আমাকে হোমে নিয়ে এলে, তাই Facebook-এর কাজটা থামিয়ে দিয়েছি। এখন কী করবো বলো?`).then(() => {
          if (activeRef.current) window.setTimeout(() => listen(), 300);
        });
      }
    };
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      window.removeEventListener('rose-user-back', onBack);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, [speakLine, listen]);

  /** The app ran a phone action: give ROSE the result so she can say it or take the next step (max 12 steps). */
  const feedback = useCallback(
    (text: string) => {
      clearWatch();
      if (!activeRef.current) return;
      // he came back to ROSE in the middle of a phone step: that step's late answer is dropped (no AI, no next step)
      if (dropNextResultRef.current) {
        dropNextResultRef.current = false;
        return;
      }
      if (mediaQuietRef.current) {
        mediaQuietRef.current = false;
        if (!/fail|error|খুঁজে পাইনি|পারিনি|could not|not found|নেই/i.test(text)) {
          pendingRef.current = false;
          stepsRef.current = 0;
          // Nov 30 7:25 PM (owner: "অনেক হৃদয় আছে, না বলে একটায় ঢুকে গেছে, তারপর চুপ"): after a Facebook person search
          // ROSE says what happened and asks which one, then listens
          if (mediaSiteRef.current === 'fb_people' || mediaSiteRef.current === 'messenger') {
            mediaSiteRef.current = '';
            void speakLine('খুঁজে দিয়েছি, নামের তালিকা পর্দায় আছে। কোনটা খুলবো বলুন — যেমন "প্রথমটা", "দুই নম্বরটা" বা পুরো নাম।').then(() => { if (activeRef.current) listen(); });
            return;
          }
          listen();
          return;
        }
      }
      if (stepsRef.current >= 12) {
        // too many steps: stop the job, tell him, and listen again (before, ROSE went silent here)
        pendingRef.current = false;
        recipeRef.current = null;
        stepsRef.current = 0;
        void speakLine('অনেকগুলো ধাপ হয়ে গেছে, কাজটা শেষ করতে পারিনি। কী করবো আবার বলুন।').then(() => {
          if (activeRef.current) listen();
        });
        return;
      }
      // a fixed recipe is running: a good result goes straight to the next step; at the end (or if a step
      // fails) ROSE reads the result and tells him in her own words
      const rc = recipeRef.current;
      if (rc) {
        const ok = /SUCCESS/.test(text) && !/খুঁজে পাইনি|পারিনি|could not/i.test(text);
        // LOCKED (Nov 29 5:40 PM): ZAYAN finished the caption → ROSE reads it and asks AI or natural
        if (rc.zayan) {
          recipeRef.current = null;
          const up = uploadRef.current;
          const nmZ = callNameOf(optsRef.current.yourName);
          if (ok && up) {
            const pk = packOf(text);
            up.stage = 'ai';
            up.at = Date.now();
            void speakLine(`${nmZ ? nmZ + ', ' : ''}জায়ান ভিডিওটা দেখে ক্যাপশন রেডি করেছে। ক্যাপশন: ${pk.caption}। হ্যাশট্যাগ দিয়েছে ${pk.hashtags.split(/\s+/).filter(Boolean).length}টা। এটা কি AI দিয়ে বানানো ভিডিও, নাকি ন্যাচারাল?`).then(() => {
              if (activeRef.current) window.setTimeout(resumeAfterJob, 300);
            });
          } else {
            uploadRef.current = null;
            const why = text.replace(/^Action result:\s*\w+\s*—\s*/, '').slice(0, 200);
            void speakLine(`${nmZ ? nmZ + ', ' : ''}জায়ান ভিডিওটা বুঝতে পারেনি: ${why}`).then(() => {
              if (activeRef.current) window.setTimeout(resumeAfterJob, 300);
            });
          }
          return;
        }
        if (rc.publish) {
          recipeRef.current = null;
          uploadRef.current = null;
          const nmQ = callNameOf(optsRef.current.yourName);
          const msg = text.replace(/^Action result:\s*\w+\s*—\s*/, '').split('পর্দায় আছে')[0].trim().slice(0, 220);
          void speakLine(ok
            ? `${nmQ ? nmQ + ', ' : ''}জায়ান ভিডিওটা পোস্ট করে দিয়েছে। Facebook-এ আপলোড শেষ হতে এক-দুই মিনিট লাগতে পারে। এখন কী করবো বলো?`
            : `${nmQ ? nmQ + ', ' : ''}পোস্টটা শেষ হয়নি। ${msg}`).then(() => {
            if (activeRef.current) window.setTimeout(resumeAfterJob, 300);
          });
          return;
        }
        if (ok && rc.feed) {
          recipeRef.current = null;
          feedAt.current = Date.now();
          const [owner, caption] = ((text.match(/FEED:\s*([^"\n]*)/) || [])[1] || '').split('|').map((x) => (x || '').trim());
          const nmF = callNameOf(optsRef.current.yourName);
          const who = owner ? `${plainName(owner)}-এর পোস্ট` : 'পরের পোস্ট';
          void speakLine(`${nmF ? nmF + ', ' : ''}${who}${caption ? `: ${caption.slice(0, 80)}` : ''}। আরো নিচে যাবো?`).then(() => {
            if (activeRef.current) window.setTimeout(resumeAfterJob, 300);
          });
          return;
        }
        // Nov 28 (owner): the video has no comments → stop, say it, wait ("নিচের ভিডিওতে যাও" works next)
        if (/NO_COMMENTS/.test(text)) {
          recipeRef.current = null;
          lastGoAt.current = Date.now();
          const nm = callNameOf(optsRef.current.yourName);
          offerNextAt.current = Date.now();
          void speakLine(`${nm ? nm + ', ' : ''}এই ভিডিওতে কোনো কমেন্ট নেই, তাই কিছু লিখিনি। এখন কী করবো? চাইলে নিচের ভিডিওতে যেতে পারি।`).then(() => {
            if (activeRef.current) window.setTimeout(resumeAfterJob, 300);
          });
          return;
        }
        if (ok && rc.at < rc.steps.length) {
          window.setTimeout(() => {
            if (activeRef.current) runRecipeStep();
          }, 400);
          return;
        }
        // Nov 28 (owner): his profile + Pages were read, or ROSE went into one
        if (rc.page) {
          const nm = callNameOf(optsRef.current.yourName);
          const list = (text.match(/PROFILES:\s*([^"\n]+)/) || [])[1];
          if (ok && list) {
            const raw = list.split('|').map((x) => x.trim()).filter((x) => x && !/^(P:)?(dismiss|close|back)$/i.test(x));
            const names = raw.map((x) => x.replace(/^P:/, ''));
            // his own ID = the one he had when ROSE first read the list (kept), else the first row that is not a Page;
            // the first row is where he is NOW (Facebook puts the ✓ one on top)
            let mainName = '';
            try {
              mainName = localStorage.getItem('rose_fb_main') || '';
            } catch {
              /* none kept */
            }
            const before = profilesRef.current.names[0];
            if (!mainName || !names.includes(mainName)) mainName = before && names.includes(before) ? before : raw.find((x) => !x.startsWith('P:')) || names[0];
            if (!/^p:/i.test(raw[names.indexOf(mainName)] || '')) {
              try {
                localStorage.setItem('rose_fb_main', mainName);
              } catch {
                /* only for now */
              }
            }
            const nowIn = names[0];
            activePageRef.current = nowIn && nowIn !== mainName ? plainName(nowIn) : null;
            saveActivePage();
            names.sort((a, b) => (a === mainName ? -1 : b === mainName ? 1 : 0));
            profilesRef.current = { names, at: Date.now() };
            try {
              localStorage.setItem('rose_fb_profiles', JSON.stringify(profilesRef.current));
            } catch {
              /* only kept for this visit */
            }
            const wanted = rc.page.want ? matchProfile(rc.page.want, names) : null;
            if (wanted) {
              recipeRef.current = { steps: [`switch profile ${plainName(wanted)}`], at: 0, page: { want: wanted } };
              window.setTimeout(() => {
                if (activeRef.current) runRecipeStep();
              }, 400);
              return;
            }
            recipeRef.current = null;
            const pages = names.slice(1).map(plainName);
            pageAskAt.current = Date.now();
            const where = activePageRef.current ? `তুমি এখন ${activePageRef.current} পেজে আছো। ` : '';
            const line = pages.length
              ? `${nm ? nm + ', ' : ''}${where}তোমার ${plainName(names[0])} আইডির আন্ডারে ${String(pages.length).replace(/\d/g, (d) => '০১২৩৪৫৬৭৮৯'[Number(d)])}টা পেজ আছে: ${pages.join(', ')}। কোনটাতে ঢুকবো?`
              : `${nm ? nm + ', ' : ''}তোমার ${plainName(names[0])} আইডির আন্ডারে কোনো পেজ দেখছি না।`;
            void speakLine(line).then(() => {
              if (activeRef.current) window.setTimeout(resumeAfterJob, 300);
            });
            return;
          }
          const sw = (text.match(/SWITCHED:\s*([^"\n]+)/) || [])[1];
          if (ok && sw) {
            recipeRef.current = null;
            const main = profilesRef.current.names[0];
            activePageRef.current = main && plainName(sw) === plainName(main) ? null : plainName(sw);
            saveActivePage();
            // Facebook needs a few seconds to open that page: wait without touching anything, then say it
            window.setTimeout(() => {
              if (!activeRef.current) return;
              void speakLine(`${nm ? nm + ', ' : ''}${plainName(sw)} ${activePageRef.current ? 'পেজে' : 'আইডিতে'} লগইন হয়েছে। ${laterRef.current ? 'এখন তোমার কাজটা করছি।' : 'এখন কী করবো বলো?'}`).then(() => {
                if (activeRef.current) window.setTimeout(resumeAfterJob, 300);
              });
            }, 7000);
            return;
          }
        }
        // Nov 28 (owner): ROSE went to the next video below → say its date (or age) and ask "এটাতে ঢুকবো?"
        if (ok && rc.next) {
          const nm = callNameOf(optsRef.current.yourName);
          const m = (text.match(/AGE_NEXT:\s*([^"\n]*)/) || [])[1] || '';
          const [agePart, datePart] = m.split('|').map((x) => (x || '').trim());
          lastGoAt.current = Date.now();
          // he already said "ওটাতে রিপ্লাই করো" with "নিচেরটায় যাও": go straight in and finish its replies
          if (rc.next.reply) {
            recipeRef.current = { steps: ['open comments here', 'reply all comments'], at: 0, label: datePart || agePart };
            window.setTimeout(() => {
              if (activeRef.current) runRecipeStep();
            }, 400);
            return;
          }
          pendingEnterRef.current = { reply: true, at: Date.now(), label: datePart || agePart };
          recipeRef.current = null;
          // owner (Nov 28 6:08 PM): only while ROSE is still looking for the day he named does she say the date of each
          // video; after a plain "নিচে যাও" she just says she is on the next video
          const looking = Date.now() - ageAskAt.current < 10 * 60 * 1000;
          const line = looking && datePart
            ? `${nm ? nm + ', ' : ''}নিচের ভিডিওতে এসেছি, এখানে তারিখ লেখা আছে ${datePart}। এটাতে ঢুকবো?`
            : `${nm ? nm + ', ' : ''}আমি নিচের ভিডিওতে এসেছি। এখানে কিছু করতে হবে? ঢুকবো?`;
          void speakLine(line).then(() => {
            if (activeRef.current) window.setTimeout(resumeAfterJob, 300);
          });
          return;
        }
        // the video found by its age: exact → go on (or ask what to do); closest → ask "এটাতে ঢুকবো?"
        if (ok && rc.age) {
          const nm = callNameOf(optsRef.current.yourName);
          const found = (text.match(/AGE_(EXACT|CLOSEST):\s*([^"\n]+?)(["\n]|$)/) || []) as string[];
          const exact = found[1] === 'EXACT';
          const [agePart, datePart] = (found[2] || '').split('|').map((x) => (x || '').trim());
          // Facebook wrote a date there (no days or weeks): say the date ("১৯ নভেম্বর") as he sees it
          const ageText = datePart ? `${datePart} তারিখে` : agePart;
          lastGoAt.current = Date.now();
          if (exact && rc.age.reply) {
            recipeRef.current = { steps: ['open comments here', 'reply all comments'], at: 0, label: datePart || agePart };
            window.setTimeout(() => {
              if (activeRef.current) runRecipeStep();
            }, 400);
            return;
          }
          recipeRef.current = null;
          let line: string;
          if (exact) {
            // his "ঢুকো" / "হ্যাঁ" next = go in and reply (never to the AI)
            pendingEnterRef.current = { reply: true, at: Date.now(), label: datePart || agePart };
            line = `${nm ? nm + ', ' : ''}তোমার ${ageText} পোস্ট করা ভিডিওর কাছে আছি। এখন কী করবো বলো?`;
          }
          else {
            pendingEnterRef.current = { reply: true, at: Date.now(), label: datePart || agePart };
            ageAskAt.current = Date.now(); // still looking for the day he named: the next videos say their dates
            line = datePart
              ? `${nm ? nm + ', ' : ''}ঠিক ${rc.age.said.endsWith('তারিখের') ? rc.age.said : rc.age.said + ' আগের'} লেখা কোনো ভিডিও নেই। এখানে দিন বা সপ্তাহ লেখা নেই, তারিখ লেখা আছে ${datePart}। এটাতে ঢুকবো?`
              : `${nm ? nm + ', ' : ''}ঠিক ${rc.age.said.endsWith('তারিখের') ? rc.age.said : rc.age.said + ' আগের'} কোনো ভিডিও পাইনি। সবচেয়ে কাছের ভিডিওটা ${ageText} পোস্ট করা। এটাতে ঢুকবো?`;
          }
          void speakLine(line).then(() => {
            if (activeRef.current) window.setTimeout(resumeAfterJob, 300);
          });
          return;
        }
        // a job with its own fixed last line ("go to video N"): say exactly that and listen
        if (ok && rc.doneLine) {
          recipeRef.current = null;
          void speakLine(rc.doneLine).then(() => {
            if (activeRef.current) window.setTimeout(resumeAfterJob, 300);
          });
          return;
        }
        // Nov 28: the reply job ended ("সব রিপ্লাই কমপ্লিট … Say to him by name: …"): ROSE says that line herself at
        // once. Before, it went through the AI first and he waited a long time after Facebook closed.
        if (ok && /সব রিপ্লাই কমপ্লিট/.test(text) && rc.at >= rc.steps.length) {
          recipeRef.current = null;
          const nm = callNameOf(optsRef.current.yourName);
          const n = (text.match(/([০-৯\d]+)টা কমেন্টে রিপ্লাই দিয়েছি/) || [])[1];
          const sayIt = (text.match(/Say to him by name:\s*([^"\n]+)/) || [])[1];
          if (rc.label) {
            void speakLine(endLineFor(rc.label, nm)).then(() => {
              if (activeRef.current) window.setTimeout(resumeAfterJob, 300);
            });
            return;
          }
          const line =
            `${nm ? nm + ', ' : ''}সব রিপ্লাই কমপ্লিট। ` +
            (n ? `${n}টা কমেন্টে রিপ্লাই দিয়েছি। ` : /বাকি ছিল না/.test(text) ? 'নতুন কোনো কমেন্ট বাকি ছিল না। ' : '') +
            (sayIt ? sayIt.trim() : 'এখন আর কী করবো বলো?');
          void speakLine(line).then(() => {
            if (activeRef.current) window.setTimeout(resumeAfterJob, 300);
          });
          return;
        }
        recipeRef.current = null;
        // a step of the fixed job failed: say what happened and stop — no guessing taps on other people's posts
        if (!ok) {
          const why = text.replace(/^.*?(FAILED|ERROR)[:\s-]*/i, '').split('\n')[0].slice(0, 160).trim();
          void speakLine(why || 'কাজটা শেষ করতে পারিনি।').then(() => {
            if (activeRef.current) window.setTimeout(resumeAfterJob, 300);
          });
          return;
        }
      }
      pendingRef.current = true;
      micRef.current?.setListening(false);
      micOnRef.current = false;
      try {
        recRef.current?.abort?.();
      } catch {
        /* ignore */
      }
      recRef.current = null;
      // let the screen settle a moment after the step, then continue
      const go = () => {
        if (!activeRef.current) return;
        // wait until ROSE finished speaking the last line
        if (audioRef.current && !audioRef.current.ended && !audioRef.current.paused) {
          window.setTimeout(go, 300);
          return;
        }
        pendingRef.current = false;
        void runTurn(text, true);
      };
      window.setTimeout(go, 350);
    },
    [runTurn, runRecipeStep, speakLine, listen],
  );

  /**
   * LOCKED (owner, Nov 28): if he starts talking while ROSE is speaking, she stops at once and listens to him.
   * The phone's echo cancelling keeps her own voice low in the mic; only a clearly louder voice for ~0.4 s counts.
   */
  const bargeRef = useRef(0);
  const echoRef = useRef({ since: 0, avg: 0 });
  const bargeIn = (lv: number) => {
    const a = audioRef.current as unknown as { paused?: boolean; ended?: boolean; pause?: () => void; dispatchEvent?: (e: Event) => boolean } | null;
    // Nov 30 (owner): inside Facebook / other apps ROSE often talks with the phone's own voice: cutting in works there too
    const playing = Boolean(a && !a.paused && !a.ended) || phoneSpeaking();
    if (!playing || !activeRef.current) {
      bargeRef.current = 0;
      echoRef.current = { since: 0, avg: 0 };
      return;
    }
    // Nov 28: her own voice coming back into the mic stopped her after a few words. Now ROSE learns how loud her own
    // voice sounds in the mic while she talks, ignores the first 0.8 s, and only a voice clearly louder than her own
    // (2.5×, and loud) for about half a second counts as him cutting in.
    const now = Date.now();
    if (!echoRef.current.since) echoRef.current = { since: now, avg: lv };
    echoRef.current.avg = echoRef.current.avg * 0.9 + lv * 0.1;
    if (now - echoRef.current.since < 800) return;
    // Nov 30 8:30 PM (owner: on another phone ROSE "কথা বলতেই থাকে" when he cuts in): phones with strong echo
    // cancelling make his voice quieter in the mic, so the bar is lower (0.35, 2.2× her own echo, ~0.4 s)
    if (lv > 0.35 && lv > echoRef.current.avg * 2.2) bargeRef.current += 1;
    else bargeRef.current = Math.max(0, bargeRef.current - 1);
    if (bargeRef.current < 5) return;
    bargeRef.current = 0;
    cutRef.current += 1;
    try {
      a?.pause?.();
      a?.dispatchEvent?.(new Event('ended'));
    } catch {
      /* ignore */
    }
    stopPhoneSpeak();
    voiceCaptions.finishTyping();
    audioRef.current = null;
    micRef.current?.setListening(true);
    micOnRef.current = true;
    setState('listening');
  };

  const start = useCallback(() => {
    if (activeRef.current) return;
    if (roseLocked()) return; // 🔒 Dec 14 2026: Business free month over (lib/businessLock.ts)
    if (micHeld()) return; // 🔒 Jan 1 2027: he talks from his phone (pcMode.ts)
    setErrorText('');
    warmBrainFiles(); // Dec 1: wake the knowledge server now, so the first answer is not slow
    void import('../lib/voiceTrace').then((m) => m.vtrace('step_voice_started', 'ROSE PREMIUM step voice (slow path)')); // 🔒 Dec 12 2026
    activeRef.current = true;
    talkRef.current += 1;
    const talk = talkRef.current;
    const mine = () => activeRef.current && talkRef.current === talk;
    // an old mic still open (should never be): close it first
    try {
      micRef.current?.close();
    } catch {
      /* ignore */
    }
    micRef.current = null;
    setState('connecting');
    // Android app: Google's recognizer hears him (no mic stream of our own, so the two never fight over the mic)
    if (nativeSttOn()) {
      listen();
      return;
    }
    // open the mic once for the whole talk; if the phone does not allow it, use the speech recognizer
    // his words show live while he talks; ROSE waits 1.2 s of quiet so she never cuts him off mid-sentence
    let finalAt = 0;
    void openQuietMic(async (wav) => {
      if (!mine()) return;
      finalAt = Date.now();
      micRef.current?.setListening(false);
      micOnRef.current = false;
      setState('thinking');
      // 🔒 Dec 6 2026 (owner OK): MY VOICE on → someone else's voice / the TV gets no reply (voiceLock.ts)
      // Dec 6 2026 (owner: "দেরিতে বলে"): the voice check and the listening-to-text run side by side, not one after another
      const ownP = voiceOnlyOn() ? isOwnerWav(wav) : Promise.resolve(true);
      const sttP = premiumStt(wav, optsRef.current.language);
      sttP.catch(() => undefined);
      if (!(await ownP)) { voiceCaptions.clearUserLive(); if (mine()) listen(); return; }
      const r = await sttP;
      voiceCaptions.clearUserLive();
      if (!mine()) return;
      // noise heard as "00:00" (only digits/marks) never becomes his words (LOCKED, Nov 29)
      if (r.ok && r.text && !/^[\d\s:.,।!?-]*$/.test(r.text.trim())) void answer(r.text);
      else listen();
    }, (lv) => { setMicLevel(micOnRef.current ? lv : 0); bargeIn(lv); }, true, {
      endMs: 1000,
      // LOCKED (owner, Nov 29 10:10 AM): his words show live while he talks (typing in the chat), then the same bubble
      // becomes his message — never twice
      // 🔒 Dec 3 2026 9:15 AM (owner): the live words while he talks cost an extra server call every 1.4 s — only on the
      // user's OWN free key now (no cost to ROSE); Premium (server) shows his words once, when he stops talking
      onPartial: SHOW_LIVE_WORDS && ownKeys() ? (wav) => {
        const asked = Date.now();
        void premiumStt(wav, optsRef.current.language, true).then((r) => {
          // a late partial must not come back after the final words
          if (mine() && r.ok && r.text && asked > finalAt) voiceCaptions.setUserLive(r.text);
        });
      } : undefined,
    })
      .then((mic) => {
        // STOP was pressed (or a newer talk started) while the mic was opening: this mic is closed at once
        if (!mine()) {
          mic.close();
          return;
        }
        micRef.current = mic;
        listen();
      })
      .catch(() => {
        if (mine()) listen();
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [listen]);

  // LOCKED (Nov 29 12:15 PM): STOP stops ROSE in every page; starting here stops any other page's voice
  const toggle = useCallback(() => {
    if (activeRef.current) {
      stop();
      sayVoiceStopAll();
    } else {
      sayVoiceStarted();
      start();
    }
  }, [start, stop]);

  // Dec 1: the phone's recognizer gave up → the same talk goes on with ROSE's own listening (open the mic once)
  useEffect(() => {
    const sw = () => { if (activeRef.current) { stop(); window.setTimeout(() => start(), 300); } };
    window.addEventListener('rose-stt-switch', sw);
    return () => window.removeEventListener('rose-stt-switch', sw);
  }, [start, stop]);

  useEffect(() => onOtherVoice(() => {
    if (activeRef.current) stop();
  }), [stop]);
  useEffect(() => {
    const closing = () => stop();
    window.addEventListener('rose-page-closing', closing);
    return () => window.removeEventListener('rose-page-closing', closing);
  }, [stop]);

  useEffect(() => () => stop(), [stop]);

  /** LOCKED (Nov 29 5:35 PM): a typed upload order (or his typed answer during one) runs the same fixed steps as by voice */
  const uploadActive = useCallback(() => !!uploadRef.current && Date.now() - uploadRef.current.at < 15 * 60 * 1000, []);
  const typed = useCallback((text: string) => {
    if (activeRef.current) {
      void answerRef.current?.(text);
      return;
    }
    start();
    const t0 = Date.now();
    const go = () => {
      if (!activeRef.current) return;
      if (micRef.current || nativeSttOn() || Date.now() - t0 > 3000) void answerRef.current?.(text);
      else window.setTimeout(go, 150);
    };
    window.setTimeout(go, 150);
  }, [start]);

  return { state, errorText, toggle, stop, start, feedback, typed, uploadActive };
}
