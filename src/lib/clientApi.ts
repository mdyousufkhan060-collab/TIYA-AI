import { BargeIn, herLoud } from './bargeIn'; // 🔒 Dec 30 2026
import { voiceJob } from './jobDone'; // 🔒 Dec 27 2026
import { sameJobAgain } from './sameJob'; // 🔒 Dec 27 2026
import { heSendsRule } from './playSend'; // 🔒 Dec 30 2026
import { firstOf, noRealAnswer, withoutEmpty, SORRY } from './twoMinds'; // 🔒 Dec 30 2026
import { searchFailed, searchLeft, searchOpen, searchStart } from './searchPace'; // 🔒 Dec 30 2026
import { playVoiceRule } from './playVoiceRule'; // 🔒 Dec 21 2026: Play app never claims to comment/post
import { getLiveToken, reportLiveUsage } from './liveToken';
import { spokenName } from '../utils/spokenName';
import { HEARING_RULE } from './hearingRule';
import { LEARN_RULE } from './learnRule';
import { buildEndTalkTool, runEndTalk } from './quietMode';
import { buildShowShopsTool, runShowShops } from './shopShow';
import { adsIfMissed, adYesNo, buildManageAdsTool, manageAdsLine, runManageAds } from './manageAds'; // 🔒 Dec 28 2026: ARIN runs and looks after his ads
import { buildMyTasksTool, runMyTasks, tasksLine } from './myTasks'; // 🔒 Dec 28 2026: how many tasks are left / finished / moved
import { CLOSED_NOTE, closeByWords, screenNews } from './onScreen'; // 🔒 Dec 28 2026: she knows what is on his screen
import { boardLine, buildBoardTool, chartToo, drawIfMissed, runBoard, watchBoard } from './roseBoard'; // 🔒 Dec 28 2026: ROSE draws on the screen
import { talkNote, talkRecap, teamLogToday, type TalkLine } from './handoffNote';
import { buildResearchTool, researchIfAsked, runResearch } from './roseResearch'; // 🔒 Dec 28 2026 14:53: real sources
import { heardNames, wordsRefused } from './hearWords'; // 🔒 Dec 30 2026: the names he may say
import { strayInJob } from './jobWords'; // 🔒 Dec 30 2026 21:12
import { buildDeepThinkTool, mindFirst, runDeepThink, thinkRule } from './deepThink'; // 🔒 Dec 28 2026 13:57: her second brain
import { shortForLive } from './liveShort'; // 🔒 Dec 28 2026 13:57
import { liveWindow, noteBase } from './liveWindow'; // 🔒 Dec 28 2026 13:34: she remembers the whole talk
import { clearWords, notAgainNote, pauseWait, startsTelling, TalkGate, wentQuietNote, wordsIn } from './talkGate'; // 🔒 Dec 28 2026 13:34: she lets him finish
import { buildRoseGuideTool, promptForLive, promptForTurns, runRoseGuide } from '../utils/roseFiles/guideOnDemand';
import { AGENTS as TEAM } from './agents';
const AGENTS_NAME = (id: string) => TEAM.find((x) => x.id === id)?.name || 'ROSE';
import { agentPersona, agentTop, agentCallRule, buildSwitchSpeakerTool, runSwitchSpeaker, switchLine, talkAgent, voiceNow, workLine, dropStaleAgent, keepTalkAgent, setTalkAgent } from './agentTalk';
import { saidCall } from './callComes'; // 🔒 Dec 31 2026: who is called really comes
import { needsName, wakeOk, wakeFilter, strayWhileBusy, garbled } from './pcWake';
import { roomTalk } from './roomTalk';
import { lastTalkAt, touchTalk } from './talkClock'; // 🔒 Dec 30 2026 18:19: she never goes quiet in the middle of a talk
import { runPcJob, isTimedPc } from './phonePc'; // 🔒 Dec 27 2026: one ROSE runs the PC from the phone too
import { CARE_RULE } from './careRule';
import { isFragment } from './voiceFragment'; // 🔒 Dec 22 2026 // 🔒 Dec 18 2026: no replies to room talk on the PC
import { commentNotAsked } from './commentAsked'; // 🔒 Dec 26 2026
import { appSpoke, appTurn, isQuietTurn, noWordsYet, quietNext, sureVoice } from './turnGate'; // 🔒 Dec 26 2026: she is always heard after a job
import { voiceOnlyOn, isOwner, int16ToPcm, ownerTrustedNow } from './voiceLock';
/**
 * ROSE client-side "server".
 *
 * ROSE used to send every AI request through server.ts (Express + WebSocket). That
 * server only runs inside the AI Studio preview, NOT on Vercel or inside the Android
 * app — so on tiya-ai.vercel.app key tests, chat, mic and live voice all failed.
 *
 * This file does the same work directly from the phone/browser (like ROSE):
 *  - installClientApi(): answers the old "/api/..." fetch calls locally
 *  - LocalLiveSocket: drop-in replacement for the "/ws/live" WebSocket
 * The API keys never leave the device except to Google / Groq themselves.
 */
import {
  ApiError,
  generateContent,
  getGroqKey,
  groqChat,
  groqTranscribe,
  isBadKey,
  listGeminiModels,
  pickChatModels,
  pickTtsModels,
  responseAudio,
  responseCalls,
  responseText,
} from './geminiRest';
import { modelFailed, modelsNow, modelWorked } from './ownKeyModels'; // 🔒 Dec 27 2026
import { offlineAnswer } from './offlineAi';
import { diag } from './voiceDiag';
import { vtrace } from './voiceTrace';
import { buildVoiceLearnTool, runVoiceLearn, voiceCheck, voiceIsMe } from './voicePrint';
import { placeTopic } from '../utils/roseFiles/places'; // 🔒 Jan 1 2027: office, market, district, abroad → looked up live
import { PLACE_Q, buildPlaceSearchTool, runPlaceSearch } from './placeSearch'; // 🔒 Dec 14 2026: where-is / viral place answers
import { classifyGeminiError } from '../utils/errorClassifier';
import { parsePostCheck, POST_CHECK_PROMPT } from './postCheck';
import { brainRecall, buildBrainTools, RECALL_HINT, runBrainTool } from './brain';
// Dec 2 2026 (owner): tasks / notes / ideas from chat and live voice (saveItemTool.ts, LOCKED)
import { buildSaveItemTool, runSaveItem } from './saveItemTool';
import { savedForLive, savedLine as keptLine } from './remindOnce'; // 🔒 Dec 28 2026
import { buildShopTool, runShopTool } from './shopTool';
import { ackThenRun, isJob } from './ackFirst'; // 🔒 Dec 24 2026: answer first, then work, then the result
import { heardNow, staleJob } from './freshAsk'; // 🔒 Dec 26 2026 21:36: only what he said NOW is done
import { watchShot } from './shotRescue'; // 🔒 Dec 25 2026: said = done
import { myTools, onlyRose } from './onlyRose'; // 🔒 Dec 30 2026
import { applyLook, buildLookTool, runLookTool, lookFromWords, lookLine } from './roseLook'; // 🔒 Dec 25 2026: her colour / the look by voice
import { buildShotTool, runShotTool, shotChatLine } from './shotTool'; // 🔒 Dec 24 2026: screenshot by voice (phone / PC)
import { buildCustomerInboxTool, inboxChatLine, inboxPlainLine, runCustomerInbox } from './customerInboxTool'; // 🔒 Dec 24 2026: ROSE reads / answers the Page's customers
import { buildBillTool, runBillTool } from './billTool';
import { goOnNote, QuotaPause } from './quotaPause'; // 🔒 Jan 1 2027: taken up again after a limit of the moment
import { SpeakGap } from './speakGap'; // 🔒 Dec 31 2026: one voice, one answer
import { mindOn } from './agentMind';
import { FalseStop, deadMic } from './falseStop'; // 🔒 Dec 31 2026 12:30: she is not stopped by her own voice
import { sayCounts } from './adsNow'; // 🔒 Jan 2 2027
import { asksFact, mindAsked, mindNote, stillNote, waitNote } from './mindTurn'; // 🔒 Dec 31 2026 11:34: a question about facts goes to the mind first
import { buildBusinessLookTool, lookIfEmpty, runBusinessLook, toolRan, watchLook } from './businessKnow'; // 🔒 Dec 31 2026: everything real of his business
import { detectShopAsk, detectStoreOpen, shopPlainLine } from './shopIntent';
import { detectAdsAsk, adsAnswer, buildAdsReportTool, runAdsReport } from './adsIntent';
import { isReviewAsk, reviewData, postReviewText } from './dailyReview'; // Dec 6 2026: daily business review
import { getTiyaMode } from '../utils/modeContext';
import { isScheduleAsk, hasPendingSchedule, pageScheduleTurn } from './pageSchedule'; // Dec 6 2026
import { isCleanupAsk, hasPendingCleanup, cleanupTurn } from './adminCleanup'; // Dec 6 2026 21:12 (admin clean-up)
import { staffTurn } from './staffIntent';
import { detectDigestAsk, digestAnswer } from './digestIntent';
import { isOurNews, ourNewsNote, warmOurNews } from './ourNews'; // 🔒 Dec 27 2026 19:34
import { dropPrompt, emptyPrompt, weakWords } from './promptOnce'; // 🔒 Dec 27 2026 19:34
import { buildPcTool, runPcTool } from './pcTool';
import { buildPcAgentTool, runPcAgent } from './pcAgent';
import { buildPhoneAgentTool, runPhoneAgent } from './phoneAgent';
import { routePcMessage, pcFirstAsk, pcAsked } from './pcRoute';
import { strayTail } from './oneLine'; // 🔒 Jan 1 2027
import { forPc, pcModeLine } from './pcMode'; // 🔒 Jan 1 2027: the PC button
import { languageAskFile } from '../utils/roseBrainFiles';
import { isTrackingAsk, trackingAnswer } from './trackingCheck';
import { lifeAnswer, isLifeAsk } from './lifeAnswer';
import { routeVoiceNote, isVoiceAsk, hasPendingVoiceNote } from './voiceNote';
import { pcBack } from './pcBubble';
import { profileAsk } from './pcAgent';
import { bestProfile } from './profileMatch';
import { inRoseDesktop } from '../components/desktop/DesktopAllow';
import { quickPhoneCommand } from './quickOpenApp';
import { wantsDirections, directionsPlace } from './mapIntent';
import { extractActionFromText, getConfirmationPromptText, requiresConfirmation, validatePhoneAction } from '../utils/phoneActions';
import { validateNavigateToolArgs } from '../utils/tiyaNavigation';
import { inAppSearch } from './currentApp';
import { adminHeartContext } from '../utils/roseFiles/adminHeart';
import { saveRoomNoise, startSensitivity } from './roomNoise';
import { BENGALI_DIALECTS, DEFAULT_LIVE_MODELS, LiveModelInfo, languageCode } from '../types/tiya';
import { hint as voiceHint, rule as voiceRule, fixLetters } from './voiceLang';

// Phone actions for answers that come without tools (Groq): one JSON at the end, run by the app.
const GROQ_ACTION_RULE =
  '\n\nPHONE ACTIONS (no tool here): when the user asks to open an app or website, go home, scroll, read the screen, call someone ' +
  'or message on WhatsApp / Messenger, reply with one short Bengali sentence and then put exactly ONE JSON object at the very end, ' +
  'for example {"action":"open_app","app":"Facebook"}, {"action":"open_app","app":"scroll down"}, {"action":"call","contact":"Ma"}, ' +
  '{"action":"whatsapp_message","contact":"Rahim","text":"..."}. Never say it is already done. No JSON when nothing is to be done on the phone.';


const errMsg = (err: unknown) => (err instanceof Error ? err.message : String(err));

/** The phone-action tool, for ROSE PREMIUM (the server passes it to Gemini so actions come back as real calls). */
const lastWork = { t: '', at: 0 }; // 🔒 Dec 12 2026: the same work line is not repeated within 20 s

export function phoneActionToolDeclaration(): Record<string, unknown> {
  return buildPhoneActionTool(false);
}

function buildPhoneActionTool(nonBlocking: boolean): Record<string, unknown> {
  return {
    name: 'trigger_phone_action',
    description:
      'Requests a structured phone action (open_app, call, whatsapp_call, whatsapp_message, messenger_message, messenger_call, web_search). Always call this when the user wants to open an app, call someone, send a WhatsApp/Messenger message, or search / play something on Google, YouTube, YouTube Music, Facebook videos, Google Maps, directions, flights or hotels (web_search with site + query), or close what ROSE opened and come back (close_opened). Business owners: send open parcels to couriers (courier_dispatch, put the plan in text) or e-mail the parcel list (parcels_email). Turn the ROSE camera on or off so ROSE can see the user (camera_on / camera_off) whenever the user asks to open, start, close or stop the camera. ALARM on the phone ("সন্ধ্যা ৬টায় অ্যালার্ম দাও"): set_alarm with time (24-hour HH:MM; সকাল ৫টা = 05:00, দুপুর ২টা = 14:00, বিকেল ৪টা = 16:00, সন্ধ্যা ৬টা = 18:00, রাত ১০টা = 22:00) and an optional short label in text; cancel_alarm with time; stop_alarm (a ringing alarm); show_alarms.',
    ...(nonBlocking ? { behavior: 'NON_BLOCKING' } : {}),
    parameters: {
      type: 'OBJECT',
      properties: {
        action: {
          type: 'STRING',
          description: 'One of: open_app, call, whatsapp_call, whatsapp_video_call, whatsapp_message, messenger_message, messenger_call, web_search, close_opened (come back to ROSE), go_home (phone home screen), end_call (end the running WhatsApp/Messenger call), courier_dispatch, parcels_email, camera_on, camera_off, set_alarm, cancel_alarm, stop_alarm, show_alarms',
        },
        time: {
          type: 'STRING',
          description: 'For set_alarm / cancel_alarm: the time, 24-hour HH:MM (সন্ধ্যা ৬টা = 18:00)',
        },
        site: { type: 'STRING', description: 'For web_search (if he is inside YouTube / Instagram / TikTok / Facebook that ROSE opened and says "এখানে … সার্চ করো", use THAT app): google, youtube, music, facebook, instagram, tiktok, maps, directions, flights, hotels, images, news, wikipedia, store (open the store sign-up with a design: query = foodbazaar, fashionhub, sotadari, gadgetzone, homenest, medicare, printpack, glowbeauty, thalabati, electrohaat, boighor, cakehouse, tour, dapperclub, bytebuild or powertech) or demo (show that demo store)' },
        query: { type: 'STRING', description: 'For web_search: what to search or play' },
        app: { type: 'STRING', description: 'App name when action is open_app (e.g. YouTube)' },
        contact: { type: 'STRING', description: 'Contact name or phone number for call/message actions' },
        text: {
          type: 'STRING',
          description:
            'Message text for whatsapp_message or messenger_message. A VOICE message (he says ভয়েস / voice / অডিও) IS possible: start the text with "VOICE: " then the words ROSE will say to that person; never say a voice cannot be sent. For courier_dispatch: the plan, parts split by ";" as courier: spec, where spec is order IDs with # (#1023,#1024), a count (3) or rest. Examples: "steadfast: rest" | "steadfast: 3; pathao: rest" | "redx: #1023,#1025; steadfast: rest"',
        },
      },
      required: ['action'],
    },
  };
}

function buildNavigateAppTool(nonBlocking: boolean): Record<string, unknown> {
  return {
    name: 'navigate_app',
    description:
      'Opens a ROSE screen or settings page/subpage, or navigates back. Use ONLY when the user asks to OPEN / GO TO a page (খোলো, যাও, ওপেন). Never for "কীভাবে / কোথায়" (how / where) questions: answer those in words and offer to open it. For the owner\'s own SHOP WEBSITE admin pages (orders, Order Shield, products, plan, staff, domain …) use store_tab.',
    ...(nonBlocking ? { behavior: 'NON_BLOCKING' } : {}),
    parameters: {
      type: 'OBJECT',
      properties: {
        action: { type: 'STRING', description: 'open or back' },
        tab: { type: 'STRING', description: 'home, chat, settings, or iris (owner only: calls IRIS)' },
        page: {
          type: 'STRING',
          description:
            'Settings page ID: hub, about, connections, live_model, voice_language, chats_memory, look_feel, phone_control, developer_tools, privacy_controls, my_account, premium',
        },
        subpage: { type: 'STRING', description: 'Optional subpage ID inside a Settings page (e.g. mic_test, health_check)' },
        store_tab: { type: 'STRING', description: 'Shop website admin bar: dashboard, orders, shield, products, categories, design, customers, reviews, payments, delivery, print, seo, domain, staff, plan, reports, pixels, visitors, chat, autopilot, offers, mydetails, support' },
      },
      required: ['action'],
    },
  };
}

function buildGetLatestMotivationTool(nonBlocking: boolean): Record<string, unknown> {
  return {
    name: 'get_latest_motivation',
    description:
      'Fetches the latest published motivation post so ROSE can read it to the user in Bengali. Call this whenever the user asks for daily or today’s motivation.',
    ...(nonBlocking ? { behavior: 'NON_BLOCKING' } : {}),
    parameters: { type: 'OBJECT', properties: {} },
  };
}

type ApiResult = { status: number; json: Record<string, unknown> };
const ok = (json: Record<string, unknown>): ApiResult => ({ status: 200, json });
const fail = (status: number, label: string, detail: string): ApiResult => ({
  status,
  json: { ok: false, label, detail },
});
const failFromError = (err: unknown): ApiResult => {
  const c = classifyGeminiError(errMsg(err));
  return fail(400, c.label, c.detail);
};

// Chat models tried in order when the chosen one is not available on this key


async function handle(path: string, key: string, body: any): Promise<ApiResult> {
  switch (path) {
    case '/api/health':
      return ok({ ok: true });

    // ROSE Android app: a gallery video (whole small video, or 6 pictures from it) -> ready-to-post words
    case '/api/video-describe': {
      if (!key) return fail(401, 'No API key', 'Add your Gemini API key in Connections.');
      const parts: any[] = [];
      if (body?.video) parts.push({ inlineData: { mimeType: body.mime || 'video/mp4', data: body.video } });
      for (const f of (Array.isArray(body?.frames) ? body.frames : []).slice(0, 6)) parts.push({ inlineData: { mimeType: 'image/jpeg', data: f } });
      parts.push({
        text:
          `This is the user's own ${body?.video ? 'video' : 'video, shown as pictures taken from it'} (${body?.seconds || '?'} seconds). ${body?.hint ? `The owner says: ${body.hint}. ` : ''}` +
          'Describe in one Bengali line what happens and what is said, then write ready-to-post text in Bengali (keep brand or English words as they are). ' +
          'youtube: title under 60 characters, main keyword first, and a description whose first 2 lines carry the keywords. facebook / tiktok / instagram: one caption each with a hook. ' +
          '3-6 fitting hashtags. Never promise views. Return ONLY JSON: {"summary":"...","title":"...","description":"...","caption":"...","hashtags":["#..."]}',
      });
      let lastErr: unknown = null;
      for (const model of await pickChatModels(key, body?.model)) {
        try {
          const res = await generateContent(key, model, { contents: [{ role: 'user', parts }] });
          const raw = responseText(res) || '';
          const m = raw.match(/\{[\s\S]*\}/);
          const j = m ? JSON.parse(m[0]) : null;
          if (j && (j.title || j.caption)) return ok({ ok: true, ...j });
        } catch (err) {
          lastErr = err;
        }
      }
      return lastErr ? failFromError(lastErr) : fail(500, 'No answer', 'Could not understand the video.');
    }

    // SOCIAL POST → CHECK POST (LOCKED Dec 1 2026): ZAYAN / MIRA / ARIN report, see lib/postCheck.ts
    case '/api/post-check': {
      if (!key) return fail(401, 'No API key', 'Add your Gemini API key in Connections.');
      const parts: any[] = [];
      for (const f of (Array.isArray(body?.frames) ? body.frames : []).slice(0, 6)) parts.push({ inlineData: { mimeType: 'image/jpeg', data: f } });
      parts.push({ text: `${String(body?.info || '')}\n\n${POST_CHECK_PROMPT}` });
      let lastErr: unknown = null;
      for (const model of await pickChatModels(key, body?.model)) {
        try {
          const res = await generateContent(key, model, { contents: [{ role: 'user', parts }] });
          const report = parsePostCheck(responseText(res) || '');
          if (report) return ok({ ok: true, report });
        } catch (err) {
          lastErr = err;
        }
      }
      return lastErr ? failFromError(lastErr) : fail(500, 'No answer', 'ROSE could not check this post. Try again.');
    }

    case '/api/gemini/test-key': {
      if (!key) return fail(401, 'No API key', 'Enter your Gemini API key first.');
      try {
        const models = await listGeminiModels(key, true);
        return ok({ ok: true, label: 'READY', detail: `API key verified (${models.length} models).` });
      } catch (err) {
        return failFromError(err);
      }
    }
    case '/api/gemini/models': {
      if (!key) return fail(401, 'No API key', 'Add your Gemini API key in Connections.');
      try {
        const models = await listGeminiModels(key, true);
        const live = models
          .filter((m) => m.methods.some((x) => /bidigeneratecontent/i.test(x)))
          .map((m) => ({ id: m.id, displayName: m.displayName || m.id, description: m.description || 'Gemini Live voice model' }));
        return ok({ ok: true, models: live.length ? live : DEFAULT_LIVE_MODELS });
      } catch (err) {
        return failFromError(err);
      }
    }
    case '/api/providers/test-key': {
      const provider = String(body?.provider || '');
      const cleanKey = String(body?.apiKey || '').trim();
      if (!cleanKey) return fail(401, 'ERROR', 'No API key entered.');
      const endpoints: Record<string, { url: string; headers: Record<string, string> }> = {
        groq: { url: 'https://api.groq.com/openai/v1/models', headers: { Authorization: `Bearer ${cleanKey}` } },
        openrouter: { url: 'https://openrouter.ai/api/v1/models', headers: { Authorization: `Bearer ${cleanKey}` } },
        github: {
          url: 'https://api.github.com/user',
          headers: { Authorization: `Bearer ${cleanKey}`, Accept: 'application/vnd.github+json' },
        },
        openai: { url: 'https://api.openai.com/v1/models', headers: { Authorization: `Bearer ${cleanKey}` } },
      };
      const target = endpoints[provider];
      if (!target) return fail(400, 'ERROR', 'Unsupported provider.');
      try {
        const ctrl = new AbortController();
        const t = setTimeout(() => ctrl.abort(), 10000);
        const r = await nativeFetch(target.url, { method: 'GET', headers: target.headers, signal: ctrl.signal });
        clearTimeout(t);
        if (r.ok) return ok({ ok: true, label: 'READY', detail: `${provider.toUpperCase()} key verified and ready.` });
        if (r.status === 401 || r.status === 403) return fail(400, 'ERROR', 'Invalid key — please copy it again.');
        return fail(400, 'ERROR', `Key check failed (HTTP ${r.status}).`);
      } catch {
        return fail(400, 'ERROR', 'Network error while testing key.');
      }
    }

    case '/api/gemini/chat-models': {
      if (!key) return fail(401, 'No API key', 'Add your Gemini API key first.');
      try {
        const models = await listGeminiModels(key, true);
        const list = models
          .filter(
            (m) =>
              m.methods.some((x) => x === 'generateContent') &&
              !/tts|live|native-audio|image|embedding|aqa|veo|imagen/i.test(m.id),
          )
          .map((m) => ({ id: m.id, displayName: m.displayName || m.id, description: m.description || 'Gemini text model' }));
        return ok({ ok: true, models: list.slice(0, 30) });
      } catch (err) {
        return failFromError(err);
      }
    }
    case '/api/gemini/chat': {
      const message = String(body?.message || '');
      const askedAt = Date.now();
      heardNow(message); // freshAsk.ts
      if (!message.trim()) return fail(400, 'Invalid request', 'Message cannot be empty.');
      // 🔒 Dec 2 2026 20:50 (owner test): a PC job runs first; ROSE then says the REAL result (pcRoute.ts)
      // Dec 5 2026 (owner): "ইমতিয়াজকে একটা ভয়েস দাও…" → read back, YES, then her voice to WhatsApp (voiceNote.ts)
      const vnSaid = body?.image ? null : await routeVoiceNote(message);
      if (vnSaid) return ok({ ok: true, text: vnSaid, action: null, navigate: null, needsMotivation: false, model: 'voice-note' });
      // Dec 6 2026 11:06 (owner): map (where am I, how long to go, traffic) and the weather where he is — real data first
      const lifeSaid = body?.image || pcFirstAsk(message) ? null : await lifeAnswer(message);
      if (lifeSaid) return ok({ ok: true, text: lifeSaid, action: null, navigate: null, needsMotivation: false, model: 'life' });
      const pcSaid = body?.image ? null : await routePcMessage(message);
      if (pcSaid) return ok({ ok: true, text: pcSaid, action: null, navigate: null, needsMotivation: false, model: 'pc' });
      // Dec 7 2026 (owner): "আমার পিক্সেল ঠিক আছে কিনা দেখো" → the shop's real Tracking & Pixels check (trackingCheck.ts)
      if (!body?.image && isTrackingAsk(message)) { const tr = await trackingAnswer(); if (tr) return ok({ ok: true, text: tr, action: null, navigate: null, needsMotivation: false, model: 'tracking' }); }
      const history: Array<{ role: 'user' | 'assistant'; text: string }> = (Array.isArray(body?.history) ? body.history : [])
        .slice(-30)
        .map((h: any) => ({ role: h.role === 'assistant' ? 'assistant' : 'user', text: String(h.text || '') }))
        .filter((h: any) => h.text.trim());
      let system = String(body?.systemInstruction || 'You are ROSE, a helpful Bengali-default AI assistant.');
      system = agentTop() + system + agentCallRule() + LEARN_RULE + heSendsRule() + agentPersona(); // 🔒 Dec 10 2026 (owner): the called agent answers as herself
      { const lf = languageAskFile(message); if (lf) system += `\n\n${lf}`; } // Dec 7 2026: which languages ROSE speaks
      // ROSE Brain: a question about an earlier talk → look it up first, then answer from the real notes
      if (RECALL_HINT.test(message)) {
        const r = await brainRecall(message).catch(() => null);
        if (r?.ok) {
          system += r.found
            ? `\n\nROSE BRAIN (real past notes and messages of this user, found just now):\n${(r.results || []).join('\n')}\n${r.instruction}`
            : '\n\nROSE BRAIN: nothing was found in past talks for this question. Say honestly you cannot find it and ask him to remind you; never invent.';
        }
      }
      let lastErr: unknown = null;
      // Camera picture (voice + camera on): only Gemini can see it, so skip Groq and search
      const image = typeof body?.image === 'string' && body.image.length > 100 ? String(body.image) : '';
      // Owner (emotional ROSE): Gemini speaks far more naturally than Groq, so Groq is only a backup
      const ownerMode = system.includes('FINAL REMINDER (owner)') || system.includes('FINAL REMINDER (him)');
      const groqKey = (image || ownerMode) && key ? '' : getGroqKey();
      const groqBackup = getGroqKey();

      // 🔒 Dec 3 2026 8:19 PM (owner's PC test): shop numbers / order lists / "open my shop's … page" run every time
      // (before, plain questions went to Groq, which has no shop tool, and ROSE said "I don't have it")
      if (!image) {
        // 🔒 Dec 27 2026 17:20 (owner): "স্ক্রিনে কী আছে" → she looks at once and says it (screenAsk.ts)
        { const { isScreenAsk, screenTurn } = await import('./screenAsk'); const said = isScreenAsk(message) ? await screenTurn(message).catch(() => null) : null;
          if (said) return ok({ ok: true, text: said, action: null, navigate: null, needsMotivation: false, model: 'eyes' }); }
        // Dec 4 2026 (owner): jobs for his staff (staffIntent.ts) — read back, saved only after his YES
        const staffSaid = await staffTurn(message).catch(() => null);
        if (staffSaid) return ok({ ok: true, text: staffSaid, action: null, navigate: null, needsMotivation: false, model: 'staff' });
        // Dec 4 2026 (owner): "আমার অ্যাডের অবস্থা কী" → real ad numbers (adsIntent.ts, read only)
        // Dec 4 2026 (owner): "আজকের আপডেট" → tasks + shop orders from the user's own data (digestIntent.ts)
        // Dec 6 2026 (owner): schedule a Page video — plan first, "হ্যাঁ" schedules it (pageSchedule.ts)
        if (!['personal', 'student'].includes(String(getTiyaMode() || '')) && (isScheduleAsk(message) || hasPendingSchedule())) {
          const said = await pageScheduleTurn(message).catch(() => null);
          if (said) return ok({ ok: true, text: said, action: null, navigate: null, needsMotivation: false, model: 'schedule' });
        }
        // Dec 6 2026 21:12 (owner): clean-up check → report; deletes only after "হ্যাঁ" (adminCleanup.ts checks admin itself)
        if (isCleanupAsk(message) || hasPendingCleanup()) {
          const said = await cleanupTurn(message).catch(() => null);
          if (said) return ok({ ok: true, text: said, action: null, navigate: null, needsMotivation: false, model: 'cleanup' });
        }
        // Dec 6 2026 (owner): "সব চেক করো / আজকের রিভিউ দাও" → real orders + ads with ROSE's review method (dailyReview.ts)
        if (isReviewAsk(message) && !['personal', 'student'].includes(String(getTiyaMode() || ''))) {
          const { text: said } = await reviewData().catch(() => ({ text: '' }));
          if (said) return ok({ ok: true, text: said, action: null, navigate: null, needsMotivation: false, model: 'review' });
        }
        if (detectDigestAsk(message)) return ok({ ok: true, text: await digestAnswer(), action: null, navigate: null, needsMotivation: false, model: 'digest' });
        { const said = await adYesNo(message).catch(() => null); if (said) return ok({ ok: true, text: said, action: null, navigate: null, needsMotivation: false, model: 'ads' }); } // 🔒 Dec 28 2026
        const adsAsk = detectAdsAsk(message);
        if (adsAsk && !adsAsk.job) return ok({ ok: true, text: await adsAnswer(adsAsk), action: null, navigate: null, needsMotivation: false, model: 'ads' });
        // 🔒 Dec 12 2026 (owner): MY ROSE BD bill talk, step by step (billTool.ts) — admin only
        { const { billConversation } = await import('./billTool'); const said = await billConversation(message).catch(() => null);
          if (said) return ok({ ok: true, text: said, action: null, navigate: null, needsMotivation: false, model: 'bill' }); }
        { const ex = await import('./expenseTalk'); if (!/দোকান|অর্ডার|ইনভয়েস|বিল.*(তৈরি|বানা|পাঠা|দেখা)/.test(message) && (ex.parseExpense(message) || ex.isTotalAsk(message))) { const said = await ex.expenseAnswer(message).catch(() => null);
          if (said) return ok({ ok: true, text: said, action: null, navigate: null, needsMotivation: false, model: 'expenses' }); } }
        { const { adminOrderAnswer } = await import('./adminOrderAsk'); const said = await adminOrderAnswer(message).catch(() => null);
          if (said) return ok({ ok: true, text: said, action: null, navigate: null, needsMotivation: false, model: 'orders' }); }
        { const said = await researchIfAsked(message).catch(() => null); if (said) return ok({ ok: true, text: said, action: null, navigate: null, needsMotivation: false, model: 'research' }); } // 🔒 Dec 28 2026 14:53
        const shopAsk = detectShopAsk(message);
        const storeOpen = shopAsk ? null : detectStoreOpen(message);
        if (storeOpen) {
          return ok({ ok: true, text: `${storeOpen.label} খুলে দিলাম।`, action: null, navigate: { action: 'open', store_tab: storeOpen.tab }, needsMotivation: false, model: 'shop' });
        }
        if (shopAsk) {
          const r = await runShopTool(shopAsk);
          let said = '';
          const note = `${message}\n\n[App result from his own shop website, not his words — answer only from it, short, in his style] ${JSON.stringify(r)}`;
          if (shopAsk.action === 'summary' || shopAsk.action === 'products') { /* the real numbers line below */ } else if (key) {
            for (const model of (await pickChatModels(key, body?.model)).slice(0, 2)) {
              try {
                const res = await generateContent(key, model, { contents: [...history.map((h) => ({ role: h.role === 'assistant' ? 'model' : 'user', parts: [{ text: h.text }] })), { role: 'user', parts: [{ text: note }] }], systemInstruction: { parts: [{ text: system }] } });
                said = responseText(res);
                if (said) break;
              } catch { /* next */ }
            }
          } else if (groqBackup) {
            said = await groqChat(groqBackup, system, history, note).catch(() => '');
          }
          return ok({ ok: true, text: shopAsk.action === 'summary' || shopAsk.action === 'products' || !said ? shopPlainLine(r) : said, action: null, navigate: null, needsMotivation: false, model: 'shop' });
        }
      }

      // 🔒 Dec 31 2026 11:34 (mindTurn.ts): a typed question about facts goes to the mind too, not to the quick model
      if (mindOn() && asksFact(message)) {
        mindAsked();
        const th = await runDeepThink({ question: message }, history.slice(-14).map((h) => `${h.role === 'assistant' ? 'ROSE' : 'HIM'}: ${String(h.text).slice(0, 500)}`).join('\n'), true).catch(() => null);
        if (th?.ok && th.answer) return ok({ ok: true, text: th.answer, action: null, navigate: null, needsMotivation: false, model: 'mind' });
      }

      // Fast path: plain talk goes to Groq (about 1 second). Anything that needs a phone action,
      // opening a page or today's motivation goes to Gemini, which can use the app's tools.
      const needsTools =
        /কল|ফোন|মেসেজ|ম্যাসেজ|এসএমএস|হোয়াটস|হোয়াটস|মেসেঞ্জার|ম্যাসেঞ্জার|খোল|ওপেন|অপেন|চালু কর|বন্ধ কর|নিয়ে যাও|নিয়ে যাও|সেটিং|পেজ|মোটিভেশন|ইউটিউব|ফেসবুক|call|message|sms|whatsapp|messenger|open|settings|motivation|youtube|facebook/i.test(
          message,
        );
      // Live Google Search for news, prices, updates, AI tools, study facts (Gemini grounding)
      const needsSearch =
        /খবর|নিউজ|আজকের|আজ কি|সর্বশেষ|লেটেস্ট|সার্চ|খুঁজে দাও|খুঁজে বের|গুগল|দাম কত|দাম কি|রেট|আপডেট|লঞ্চ|রিলিজ|কে জিতেছে|ফলাফল|রেজাল্ট|আবহাওয়া|বাজার|ট্রেন্ডিং|ভাইরাল|সিলেবাস|ভর্তি|news|latest|search|google|price|rate|update|launch|release|today|current|weather|score|result|trending|viral|ai tool|new model|syllabus|admission/i.test(
          message,
        );
      const smallTalk = /^(এই |হ্যালো |হাই )?(রোজ,? )?(কী|কি) খবর( তোমার)?[?।!\s]*$|কেমন আছ/i.test(message.trim()) && message.length < 40;
      // Dec 5 2026 (owner test): a link or an install/click job is not a web search ("Get/Install/Update চাপো" waited 30 s)
      const notSearch = /https?:\/\/|www\.|install|ইনস্টল|চাপো|চাপ দাও|ক্লিক|লিংক|লিঙ্ক|link/i.test(message);
      if (key && !detectAdsAsk(message)?.job && (needsSearch || PLACE_Q.test(message) || placeTopic(message)) && !image && !smallTalk && !notSearch && searchOpen()) {
        searchStart(); // 🔒 Dec 30 2026 (searchPace.ts)
        for (const model of modelsNow(await pickChatModels(key, body?.model))) {
          const left = searchLeft(); if (!left) break;
          try {
            const res = await generateContent(
              key,
              model,
              {
                contents: [
                  ...history.map((h) => ({ role: h.role === 'assistant' ? 'model' : 'user', parts: [{ text: h.text }] })),
                  { role: 'user', parts: [{ text: message }] },
                ],
                systemInstruction: {
                  parts: [
                    {
                      text: `${system}\nUse Google Search for anything current. Today is ${new Date().toDateString()}. Give only facts you found, newest first, say clearly when something is not confirmed, never invent numbers, prices or links. Keep it short and clear.`,
                    },
                  ],
                },
                tools: [{ google_search: {} }],
              },
              left,
            );
            let text = responseText(res);
            if (!text) throw new Error('empty search answer');
            const chunks: any[] = res?.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
            const names = Array.from(new Set(chunks.map((c) => String(c?.web?.title || '').trim()).filter(Boolean))).slice(0, 4);
            if (names.length) text += `\n\nসূত্র: ${names.join(', ')}`;
            return ok({ ok: true, text, action: null, navigate: null, needsMotivation: false, model: `${model}+search` });
          } catch (err) {
            searchFailed(err); lastErr = err;
            if (isBadKey(err)) break;
          }
        }
      }

      if (groqKey && !needsTools && !detectAdsAsk(message)?.job) {
        try {
          const text = await groqChat(groqKey, system, history, message);
          return ok({ ok: true, text, action: null, navigate: null, needsMotivation: false, model: 'groq' });
        } catch (err) {
          lastErr = err;
        }
      }

      if (key) {
        const contents = [
          ...withoutEmpty(history as any[]).map((h) => ({ role: h.role === 'assistant' ? 'model' : 'user', parts: [{ text: h.text }] })),
          {
            role: 'user',
            parts: image
              ? [
                  { text: `${message}\n\n[Live camera picture of the user right now is attached. You can see it: answer from it when it fits.]` },
                  { inlineData: { mimeType: 'image/jpeg', data: image } },
                ]
              : [{ text: message }],
          },
        ];
        // 🔒 Dec 27 2026 17:15 (test on his laptop: 30 s before she even began): a model at its free limit is not asked again and nobody is waited for longer than 14 s
        const minds = modelsNow(await pickChatModels(key, body?.model)), triedToo = new Set<string>();
        for (const model0 of minds) {
          if (triedToo.has(model0)) continue;
          let model = model0; // 🔒 Dec 30 2026 (twoMinds.ts): 5 s without an answer → the next model is asked beside it
          try {
            const res = await firstOf(minds, model0, (m) => generateContent(key, m, {
              contents,
              systemInstruction: { parts: [{ text: system }] },
              tools: [
                {
                  functionDeclarations: myTools([
                    buildPhoneActionTool(false),
                    buildNavigateAppTool(false),
                    buildGetLatestMotivationTool(false),
                    ...buildBrainTools().filter((t) => t.name === 'brain_remember'),
                    buildSaveItemTool(),
                    buildShopTool(), buildBillTool(), buildBusinessLookTool(), buildCustomerInboxTool(), buildShotTool(),
                    buildPcTool(),
                    buildPcAgentTool(),
                    buildPhoneAgentTool(),
                    buildSwitchSpeakerTool(), buildLookTool(),
                    buildShowShopsTool(), buildBoardTool(), buildMyTasksTool(), buildDeepThinkTool(), buildResearchTool(), buildManageAdsTool(),
                  ]),
                },
              ],
            }, 14000), (m) => { model = m; }, (m, e) => { triedToo.add(m); modelFailed(m, Number((e as { status?: number })?.status) || 0, (e as Error)?.message); });
            modelWorked(model);
            let action = null;
            let navigate = null;
            let needsMotivation = false;
            let remembered = false;
            let savedLine = '';
            const chatTalk = () => history.slice(-14).map((h) => `${h.role === 'user' ? 'HIM' : 'ROSE'}: ${h.text.slice(0, 500)}`).join('\n') + `\nHIM: ${message.slice(0, 900)}`;
            for (const call of responseCalls(res)) {
              // Dec 2 2026 14:40 (owner): ROSE reads / runs his shop website; she then says the result in her own words
              if (call.name === 'take_screenshot' || call.name === 'shop_control' || call.name === 'customer_inbox' || call.name === 'make_bill' || call.name === 'pc_control' || call.name === 'pc_task' || call.name === 'phone_task') {
                chartToo(message, call.name); // 🔒 Dec 28 2026 (roseBoard.ts)
                const r = call.name === 'take_screenshot' ? await runShotTool(call.args) : call.name === 'customer_inbox' ? await runCustomerInbox(call.args) : call.name === 'make_bill' ? await runBillTool(call.args) : call.name === 'phone_task' ? await runPhoneAgent(call.args) : call.name === 'pc_task' ? await runPcJob('pc_task', call.args as any) : call.name === 'pc_control' ? await runPcJob('pc_control', call.args as any) : (call.name === 'shop_control' && await mindFirst('shop_control', call.args, message, chatTalk(), true)) || await runShopTool(call.args);
                if (call.name === 'shop_control' && (r as { answer?: string }).answer) { savedLine = String((r as { answer?: string }).answer); continue; } // 🔒 Dec 31 2026: the mind's own answer
                try {
                  const again = await generateContent(key, model, {
                    contents: [...contents, { role: 'user', parts: [{ text: `[App result, not his words] ${call.name} ${JSON.stringify(call.args || {})} → ${JSON.stringify(r).slice(0, 4000)}` }] }],
                    systemInstruction: { parts: [{ text: system }] },
                  }, 14000);
                  savedLine = responseText(again) || savedLine;
                } catch { savedLine = call.name === 'take_screenshot' && r.ok ? shotChatLine(r) : call.name === 'customer_inbox' ? inboxPlainLine(r) : call.name === 'shop_control' ? shopPlainLine(r) : r.ok ? 'হয়ে গেছে।' : String((r as any).question || (typeof (r as any).result === 'string' ? (r as any).result : '') || 'দুঃখিত, কাজটা এখন হলো না। আবার বলবে?'); }
                if (!savedLine && call.name === 'take_screenshot') savedLine = shotChatLine(r);
                if (!savedLine && call.name === 'customer_inbox') savedLine = inboxPlainLine(r);
                if (!savedLine && call.name === 'shop_control') savedLine = shopPlainLine(r);
                continue;
              }
              toolRan();
              if (call.name === 'business_look') { // 🔒 Dec 31 2026 (businessKnow.ts)
                const md = await mindFirst('business_look', call.args, message, chatTalk(), true); if (md?.answer) { savedLine = String(md.answer); continue; } // 🔒 Dec 31 2026 10:00
                const r = await runBusinessLook({ question: message, ...(call.args || {}) });
                savedLine = responseText(await generateContent(key, model, { contents: [...contents, { role: 'user', parts: [{ text: `[App result, not his words] business_look → ${JSON.stringify(r).slice(0, 8000)}` }] }], systemInstruction: { parts: [{ text: system }] } }, 14000).catch(() => null)) || savedLine || (r.ok ? '' : 'তথ্যটা এখন আনতে পারলাম না, একটু পরে আবার বলুন।');
                continue;
              }
              if (call.name === 'show_shops') { const r = runShowShops(call.args); savedLine = String((r as any).showing || ((r as any).opened ? 'খুলে দিচ্ছি।' : 'ঠিক আছে।')); continue; }
              if (call.name === 'my_tasks') { savedLine = tasksLine(await runMyTasks(call.args)); continue; } // 🔒 Dec 28 2026 (myTasks.ts)
              if (call.name === 'manage_ads') { // 🔒 Dec 28 2026 (manageAds.ts)
                const r = await runManageAds(call.args as Record<string, unknown>);
                savedLine = (r.full ? manageAdsLine(r) : '') || responseText(await generateContent(key, model, { contents: [...contents, { role: 'user', parts: [{ text: `[App result, not his words] manage_ads → ${JSON.stringify(r).slice(0, 5000)}` }] }], systemInstruction: { parts: [{ text: system }] } }, 14000).catch(() => null)) || manageAdsLine(r);
                continue;
              }
              if (call.name === 'look_in_sources') { // 🔒 Dec 28 2026 14:53 (roseResearch.ts)
                const rs = await runResearch(call.args as Record<string, unknown>);
                const said = rs.answer || responseText(await generateContent(key, model, { contents: [...contents, { role: 'user', parts: [{ text: `[App result, not his words] look_in_sources → ${JSON.stringify(rs).slice(0, 5500)}` }] }], systemInstruction: { parts: [{ text: system }] } }, 14000).catch(() => null));
                savedLine = said ? said + (rs.links || '') : savedLine;
                continue;
              }
              if (call.name === 'think_deeply') { // 🔒 Dec 28 2026 13:57 (deepThink.ts): in the chat the thought itself is the answer
                const th = await runDeepThink(call.args as Record<string, unknown>, chatTalk(), true);
                savedLine = th.answer || responseText(await generateContent(key, model, { contents, systemInstruction: { parts: [{ text: system }] } }, 14000).catch(() => null)) || savedLine;
                continue;
              }
              if (call.name === 'draw_board') { // 🔒 Dec 28 2026: the drawing is on his screen → she explains it in her own words
                const r = await runBoard(call.args);
                try {
                  savedLine = responseText(await generateContent(key, model, { contents: [...contents, { role: 'user', parts: [{ text: `[App result, not his words] draw_board → ${JSON.stringify(r).slice(0, 3000)}` }] }], systemInstruction: { parts: [{ text: system }] } }, 14000)) || boardLine(r);
                } catch { savedLine = boardLine(r); }
                continue;
              }
              if (call.name === 'change_look') { const r = runLookTool(call.args); savedLine = lookLine(call.args, r); continue; }
              if (call.name === 'switch_speaker') { const r = runSwitchSpeaker(call.args); const w = switchLine(call.args); if (r.ok && w) savedLine = w; continue; }
              if (call.name === 'save_item') {
                const r = await runSaveItem(call.args);
                savedLine = keptLine(r);
                continue;
              }
              if (call.name === 'trigger_phone_action' && !action) action = validatePhoneAction(call.args);
              else if (call.name === 'navigate_app' && !navigate) navigate = validateNavigateToolArgs(call.args);
              else if (call.name === 'get_latest_motivation') needsMotivation = true;
              else if (call.name === 'brain_remember') {
                remembered = true;
                void runBrainTool('brain_remember', call.args);
              }
            }
            { const r = await drawIfMissed(message, askedAt).catch(() => null); if (r?.ok) savedLine = `${boardLine(r)}। ${String(r.on_the_board || '').split(': ').slice(1).join(': ')}`; } // 🔒 Dec 28 2026: asked to draw, only words came
            { const said = await adsIfMissed(message, Boolean(detectAdsAsk(message)?.job), askedAt).catch(() => ''); if (said) savedLine = said; } // 🔒 Dec 28 2026: an ad job is really done, never only promised
            if (!savedLine) { const nt = await lookIfEmpty(message, responseText(res), askedAt); if (nt) savedLine = responseText(await generateContent(key, model, { contents: [...contents, { role: 'user', parts: [{ text: nt }] }], systemInstruction: { parts: [{ text: system }] } }, 14000).catch(() => null)) || savedLine; } // 🔒 Dec 31 2026
            let text = responseText(res);
            if (savedLine) text = savedLine; // Dec 3 2026: the real tool result wins over a "let me check…" line
            if (action && !text) text = getConfirmationPromptText(action);
            else if (navigate && !text) text = (navigate as any).confirmBn || '';
            if (!action && !navigate && !remembered && noRealAnswer(message, text)) { // 🔒 Dec 30 2026 (twoMinds.ts): a question never ends with only "ঠিক আছে।"
              const own = responseText(res);
text = noRealAnswer(message, own) ? '' : own;
              for (const m of [model, ...minds.filter((x) => x !== model)].slice(0, 3)) {
                if (text) break;
                const t = responseText(await generateContent(key, m, { contents, systemInstruction: { parts: [{ text: `${system}\n\nAnswer his last question itself now, in two or three real sentences. No tools. Never only "ঠিক আছে".` }] } }, 12000).catch(() => null));
                if (t && !noRealAnswer(message, t)) text = t;
              }
              text = text || SORRY;
            }
            return ok({ ok: true, text: text || savedLine || (remembered ? 'আচ্ছা, মনে রাখলাম।' : 'হুম, বলো।'), action, navigate, needsMotivation, model });
          } catch (err) {
            lastErr = err;
            modelFailed(model, Number((err as { status?: number })?.status) || 0, (err as Error)?.message);
            if (isBadKey(err)) break;
          }
        }
      }

      if (!image) { const said = await adsIfMissed(message, Boolean(detectAdsAsk(message)?.job), askedAt).catch(() => ''); if (said) return ok({ ok: true, text: said, action: null, navigate: null, needsMotivation: false, model: 'ads' }); } // 🔒 Dec 28 2026
      // Gemini not working or missing (Groq-only free users) → Groq answers instead. Groq has no tools here, so it
      // writes the phone action as one JSON at the end and the app runs it (else "ফেসবুক খোলো" did nothing).
      if (groqBackup && (needsTools || ownerMode || image)) {
        try {
          const raw = await groqChat(groqBackup, needsTools ? system + GROQ_ACTION_RULE : system, history, message);
          const { cleanText, action } = needsTools ? extractActionFromText(raw) : { cleanText: raw, action: null };
          const text = cleanText || (action ? getConfirmationPromptText(action) : raw);
          return ok({ ok: true, text, action: action || null, navigate: null, needsMotivation: false, model: 'groq' });
        } catch (err) {
          lastErr = lastErr || err;
        }
      }
      // 🔒 Dec 11 2026 (owner): every online way failed → ROSE's offline brain on this PC (offlineAi.ts), no button
      if (!image) {
        const off = await offlineAnswer(system, history, message).catch(() => '');
        if (off) return ok({ ok: true, text: `${off}\n\n(অফলাইন ROSE · এই পিসির AI)`, action: null, navigate: null, needsMotivation: false, model: 'offline' });
      }
      if (!key && !groqBackup) return fail(401, 'No API key', 'Add your Gemini or Groq API key in Settings > Connections.');
      return failFromError(lastErr);
    }
    case '/api/gemini/transcribe': {
      if (!body?.audioBase64) return fail(400, 'Invalid audio', 'No audio data received.');
      const groqKey = getGroqKey();
      let lastErr: unknown = null;
      if (groqKey) {
        try {
          const bin = atob(String(body.audioBase64));
          const bytes = new Uint8Array(bin.length);
          for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
          const type = String(body.mimeType || 'audio/webm');
          const blob = new Blob([bytes], { type });
          const form = new FormData();
          const text = await groqTranscribe(groqKey, new File([blob], type.includes('wav') ? 'a.wav' : 'a.webm', { type }), languageCode(body.language));
          void form;
          if (text) return ok({ ok: true, text });
        } catch (err) {
          lastErr = err;
        }
      }
      if (key) {
        for (const model of await pickChatModels(key)) {
          try {
            const res = await generateContent(key, model, {
              contents: [
                {
                  role: 'user',
                  parts: [
                    { inlineData: { mimeType: body.mimeType || 'audio/webm', data: body.audioBase64 } },
                    {
                      text: `Transcribe the spoken audio accurately in its original language (expected: ${
                        body.language || 'Bengali'
                      }), in that language's own script. Output only the words.`,
                    },
                  ],
                },
              ],
            });
            return ok({ ok: true, text: responseText(res) });
          } catch (err) {
            lastErr = err;
            if (isBadKey(err)) break;
          }
        }
      }
      if (!key && !groqKey) return fail(401, 'No API key', 'Add your Gemini or Groq API key in Settings > Connections.');
      return failFromError(lastErr);
    }
    case '/api/gemini/voice-check': {
      if (!key) return fail(401, 'No API key', 'Add your Gemini API key in Settings > Connections.');
      const name = String(body?.assistantName || '').trim() || 'রোজ';
      const userPart = String(body?.yourName || '').trim() ? ` ${String(body.yourName).trim()},` : '';
      const samples: Record<string, string> = {
        Bengali: `হ্যালো${userPart} আমি ${name}। আপনার ভয়েস সেটআপ একদম ঠিক আছে!`,
        English: `Hello${userPart} I am ${name}. Your voice check is working clearly.`,
        Urdu: `السلام علیکم${userPart} میں ${name} ہوں۔ آپ کی آواز بالکل ٹھیک کام کر رہی ہے۔`,
        Hindi: `नमस्ते${userPart} मैं ${name} हूँ। आपकी आवाज़ बिल्कुल सही काम कर रही है।`,
        Arabic: `مرحباً${userPart} أنا ${name}. تم ضبط الصوت بنجاح.`,
        Nepali: `नमस्ते${userPart} म ${name} हुँ। तपाईंको आवाज ठीकसँग काम गरिरहेको छ।`,
        Tamil: `வணக்கம்${userPart} நான் ${name}. உங்கள் குரல் சரியாக வேலை செய்கிறது.`,
        Malay: `Helo${userPart} saya ${name}. Suara anda berfungsi dengan baik.`,
        Indonesian: `Halo${userPart} aku ${name}. Suaramu sudah berfungsi dengan baik.`,
        Turkish: `Merhaba${userPart} ben ${name}. Ses ayarın gayet iyi çalışıyor.`,
        Persian: `سلام${userPart} من ${name} هستم. صدای شما به خوبی کار می‌کند.`,
        Spanish: `Hola${userPart} soy ${name}. Tu voz funciona perfectamente.`,
        French: `Bonjour${userPart} je suis ${name}. Ta voix fonctionne parfaitement.`,
        German: `Hallo${userPart} ich bin ${name}. Deine Stimme funktioniert einwandfrei.`,
        Italian: `Ciao${userPart} sono ${name}. La tua voce funziona perfettamente.`,
        Portuguese: `Olá${userPart} eu sou a ${name}. Sua voz está funcionando muito bem.`,
        Russian: `Привет${userPart} я ${name}. Твой голос работает отлично.`,
        Chinese: `你好${userPart}我是${name}。你的语音设置一切正常。`,
        Japanese: `こんにちは${userPart}私は${name}です。音声はばっちり動いています。`,
        Korean: `안녕하세요${userPart} 저는 ${name}예요. 음성이 잘 작동하고 있어요.`,
        Thai: `สวัสดีค่ะ${userPart} ฉันชื่อ${name} เสียงของคุณใช้งานได้ดีค่ะ`,
        Vietnamese: `Xin chào${userPart} mình là ${name}. Giọng nói của bạn hoạt động rất tốt.`,
      };
      const dialect = BENGALI_DIALECTS.find((d) => d.id === body?.bengaliDialect);
      const text =
        (body?.language || 'Bengali') === 'Bengali' && dialect && dialect.id !== 'Standard'
          ? dialect.sample
          : samples[body?.language || 'Bengali'] || samples.Bengali;
      let lastErr: unknown = null;
      for (const model of await pickTtsModels(key, body?.ttsModel)) {
        try {
          const res = await generateContent(key, model, {
            contents: [{ role: 'user', parts: [{ text }] }],
            generationConfig: {
              responseModalities: ['AUDIO'],
              speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: body?.voiceName || 'Zephyr' } } },
            },
          });
          const audio = responseAudio(res);
          if (audio) return ok({ ok: true, audioBase64: audio.data, mimeType: audio.mimeType, text });
        } catch (err) {
          lastErr = err;
          if (isBadKey(err)) break;
        }
      }
      void lastErr;
      return fail(
        502,
        'Voice not available',
        `Google voice is not available on this key right now. ${String((lastErr as any)?.message || '').slice(0, 140)}`,
      );
    }

    default:
      return fail(404, 'Not found', `Unknown endpoint ${path}`);
  }
}

// ---------------------------------------------------------------------------
// fetch interceptor for "/api/..." calls
// ---------------------------------------------------------------------------
let nativeFetch: typeof fetch = (...args) => fetch(...args);

export function installClientApi(): void {
  if (typeof window === 'undefined' || (window as any).__tiyaClientApi) return;
  (window as any).__tiyaClientApi = true;
  const original = window.fetch.bind(window);
  nativeFetch = original;
  window.fetch = async (input: RequestInfo | URL, init?: RequestInit): Promise<Response> => {
    let url = '';
    try {
      url = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url;
    } catch {
      url = '';
    }
    let path = '';
    try {
      const u = new URL(url, window.location.origin);
      // Dec 9 2026 20:50: the site's own server functions (landing look reader, geo …) are real — never answered here
      if (u.origin === window.location.origin && u.pathname.startsWith('/api/') && !/^\/api\/(lp-read|geo|geox|admin-manifest|gverify|robots|shop|sitemap|shops-sitemap)\b/.test(u.pathname)) path = u.pathname;
    } catch {
      path = '';
    }
    if (!path) return original(input as any, init);

    const headers = new Headers(init?.headers || (input instanceof Request ? input.headers : undefined));
    let body: any = {};
    try {
      body = init?.body ? JSON.parse(String(init.body)) : {};
    } catch {
      body = {};
    }
    const key = (headers.get('x-gemini-api-key') || body?.apiKey || '').trim();
    let result: ApiResult;
    try {
      result = await handle(path, path === '/api/providers/test-key' ? '' : key, body);
    } catch (err) {
      result = failFromError(err);
    }
    return new Response(JSON.stringify(result.json), {
      status: result.status,
      headers: { 'Content-Type': 'application/json' },
    });
  };
}

// ---------------------------------------------------------------------------
// LocalLiveSocket — same messages as the old /ws/live server, but runs on the device
// ---------------------------------------------------------------------------
function pcmToWavBase64(chunks: Int16Array[], rate: number): string {
  const total = chunks.reduce((n, c) => n + c.length, 0);
  const buf = new ArrayBuffer(44 + total * 2);
  const v = new DataView(buf);
  const w = (o: number, str: string) => {
    for (let i = 0; i < str.length; i++) v.setUint8(o + i, str.charCodeAt(i));
  };
  w(0, 'RIFF');
  v.setUint32(4, 36 + total * 2, true);
  w(8, 'WAVE');
  w(12, 'fmt ');
  v.setUint32(16, 16, true);
  v.setUint16(20, 1, true);
  v.setUint16(22, 1, true);
  v.setUint32(24, rate, true);
  v.setUint32(28, rate * 2, true);
  v.setUint16(32, 2, true);
  v.setUint16(34, 16, true);
  w(36, 'data');
  v.setUint32(40, total * 2, true);
  let off = 44;
  for (const c of chunks) {
    for (let i = 0; i < c.length; i++, off += 2) v.setInt16(off, c[i], true);
  }
  const bytes = new Uint8Array(buf);
  let bin = '';
  for (let i = 0; i < bytes.length; i += 0x8000) {
    bin += String.fromCharCode.apply(null, Array.from(bytes.subarray(i, i + 0x8000)));
  }
  return btoa(bin);
}

/** Direct WebSocket to Gemini Live (Google's documented protocol, no SDK). */
class RawLiveSession {
  private ws: WebSocket;
  constructor(ws: WebSocket) {
    this.ws = ws;
  }
  private send(obj: unknown) {
    if (this.ws.readyState === WebSocket.OPEN) this.ws.send(JSON.stringify(obj));
  }
  sendRealtimeInput(input: Record<string, unknown>) {
    if (input.text) appSpoke(); // 🔒 Dec 26 2026 (turnGate.ts)
    this.send({ realtimeInput: input });
  }
  sendToolResponse(resp: Record<string, unknown>) {
    this.send({ toolResponse: resp });
  }
  /** adds words to the talk without asking for an answer (turnComplete false) */
  sendClientContent(text: string) {
    this.send({ clientContent: { turns: [{ role: 'user', parts: [{ text }] }], turnComplete: false } });
  }
  close() {
    try {
      this.ws.close();
    } catch {
      // ignore
    }
  }
}

function openRawLive(
  key: string,
  setup: Record<string, unknown>,
  handlers: { onMessage: (msg: any) => void; onClose: (reason: string) => void },
  timeoutMs = 9000,
): Promise<RawLiveSession> {
  return new Promise((resolve, reject) => {
    // Dec 3 2026 (fast voice): a short server token ("tok:auth_tokens/…") goes to the constrained endpoint
    const url = key.startsWith('tok:')
      ? `wss://generativelanguage.googleapis.com/ws/google.ai.generativelanguage.${key.startsWith('tok:a1:') ? 'v1alpha' : 'v1beta'}.GenerativeService.BidiGenerateContentConstrained?access_token=` +
        encodeURIComponent(key.replace(/^tok:(a1:)?/, ''))
      : 'wss://generativelanguage.googleapis.com/ws/google.ai.generativelanguage.v1beta.GenerativeService.BidiGenerateContent?key=' +
        encodeURIComponent(key);
    let ws: WebSocket;
    try {
      ws = new WebSocket(url);
    } catch (err) {
      reject(err);
      return;
    }
    const session = new RawLiveSession(ws);
    let ready = false;
    let done = false;
    const timer = setTimeout(() => {
      if (!ready) {
        done = true;
        try {
          ws.close();
        } catch {
          // ignore
        }
        reject(new Error('Live setup timeout'));
      }
    }, timeoutMs);
    ws.onopen = () => ws.send(JSON.stringify({ setup }));
    ws.onmessage = async (ev) => {
      let text = '';
      try {
        text = typeof ev.data === 'string' ? ev.data : ev.data instanceof Blob ? await ev.data.text() : new TextDecoder().decode(ev.data);
      } catch {
        return;
      }
      let msg: any;
      try {
        msg = JSON.parse(text);
      } catch {
        return;
      }
      if (msg.setupComplete !== undefined && !ready) {
        ready = true;
        clearTimeout(timer);
        resolve(session);
        return;
      }
      if (ready) handlers.onMessage(msg);
    };
    ws.onerror = () => {
      // the close event carries the reason
    };
    ws.onclose = (ev) => {
      clearTimeout(timer);
      if (!ready) {
        if (!done) reject(new Error(ev.reason || `Live closed (${ev.code})`));
      } else {
        handlers.onClose(ev.reason || '');
      }
    };
  });
}

type LiveSession = RawLiveSession;

/**
 * 🔒 Dec 10 2026 18:55 (owner OK, research item 1): PROACTIVE AUDIO + AFFECTIVE DIALOG on the live voice. Proactive audio
 * lets the model itself stay silent when the sound is not meant for her (TV, people talking to each other); affective
 * dialog lets her hear his mood in his voice. Checked on Google's server on Dec 10 (setup accepted by gemini-3.8-live and
 * the 2.5 spare). If a server ever refuses these fields, this device turns them off by itself and connects without them.
 */
const EXTRAS_KEY = 'rose_live_extras_off';
// 🔒 Dec 10 2026 21:30 (owner: "আমার কথা শুনো না কিছু বলো না … ভয়েসটা বারবার কেন চেঞ্জ"): proactive audio let the model
// stay silent when unsure (with a TV on: no reply at all) and affective dialog changed her tone — both OFF, voice locked
const liveExtrasOn = () => false && (() => { try { return localStorage.getItem(EXTRAS_KEY) !== '1'; } catch { return true; } })();
// 🔒 Dec 11 2026 08:45 (owner: "ইনফরমেশন পুরো ভুল পাচ্ছি"): Gemini Live understood him (its answers fitted) but the separate
// "what he said" text came out in random languages ("dos que de dos", Hindi, Cyrillic) — a known Live API issue when the
// language is left to guess. The heard-text now asks for Bangla (+ English words); if a model refuses the field, the next
// try goes without it, once, and remembers (rose_tx_lang_off).
const TX_KEY = 'rose_tx_lang_off';
// 🔒 Dec 21 2026 22:15 (owner: "বাংলা সিলেক্ট করলে বাংলায়, হিন্দি সিলেক্ট করলে হিন্দিতে"): the hint now follows the language he
// picked (voiceLang.ts) on every model — Google documents languageCodes for gemini-3.8-live too. Only a server refusal turns it off.
const txLangOff = (e: unknown) => { if (wordsRefused(errMsg(e))) return; if (/languageCodes|language_codes|input_audio_transcription|inputAudioTranscription/i.test(errMsg(e))) { try { localStorage.setItem(TX_KEY, '1'); } catch { /* ignore */ } } };
const liveExtrasOff = () => { try { localStorage.setItem(EXTRAS_KEY, '1'); } catch { /* ignore */ } };

let resumeRefused = false; // a server that does not know this field: connect without it (until the app is opened again)
const resumeOff = () => resumeRefused;

export class LocalLiveSocket {
  readyState = 0; // CONNECTING
  onopen: ((ev: Event) => void) | null = null;
  onmessage: ((ev: MessageEvent) => void) | null = null;
  onerror: ((ev: Event) => void) | null = null;
  onclose: ((ev: CloseEvent) => void) | null = null;

  private session: LiveSession | null = null;
  private closedByClient = false;
  private extended = false;
  private connectTimer: ReturnType<typeof setTimeout> | null = null;
  private pendingMotivation = new Map<string, { callId?: string; name: string; timer: ReturnType<typeof setTimeout> }>();

  // Turn mode: used when Gemini Live (WebSocket) cannot connect on this key/network.
  // Mic audio → transcribe → chat → TTS, all over normal HTTPS.
  private turnMode = false;
  private liveAttempt = 0;
  private gap = new SpeakGap(() => this.modelBusy); // 🔒 Dec 31 2026

  /** Live voice dropped (model not available, quota, network) → keep talking in standard voice */
  private liveBroke(label: string, detail: string) {
    if (this.closedByClient || this.turnMode) return;
    if (this.liveToken) {
      this.emit({ type: 'error', label: 'FAST_VOICE_FAIL', detail: detail || label });
      return;
    }
    if (label === 'Invalid API key' || label === 'No API key') {
      this.emit({ type: 'error', label, detail });
      return;
    }
    this.liveAttempt++;
    const s = this.session;
    this.session = null;
    try {
      s?.close();
    } catch {
      // ignore
    }
    vtrace('live_lost_to_standard', `attempt ${this.liveAttempt} · ${label} · ${String(detail || '').slice(0, 90)}`); this.gap.end(); // Dec 31 2026: the reason is written down too
    this.turnMode = true;
    this.turnChunks = [];
    this.turnSpeech = false;
    this.emit({ type: 'interrupted' });
  }
  private barge = new BargeIn(!/Android|iPhone|iPad/i.test(typeof navigator === 'undefined' ? '' : navigator.userAgent));
  private apiKey = '';
  private voiceName = 'Zephyr';
  private language = 'Bengali';
  // Live voice: the user's last words (audio + text). Google's live transcript sometimes writes Bangla
  // speech in Hindi, Spanish or other letters; then we transcribe those same words again in Bangla.
  private liveUserChunks: Int16Array[] = [];
  // 🔒 Dec 6 2026 (owner OK): MY VOICE — this turn's reply waits (held) until his voice is checked (voiceLock.ts)
  private vl: { st: 'wait' | 'ok' | 'no'; held: Array<() => void>; end?: () => void } | null = null;
  private liveUserSamples = 0;
  private liveUserText = '';
  // Dec 3 2026 (owner list #7): his words of this live turn + whether the model called a PC tool in it
  private turnHeard = '';
  private heardAt = 0; // 🔒 Dec 28 2026: when he last said a word (manageAds.ts: a yes counts only after the question)
  private billNoted = false;
  private orderNoted = false;
  private expenseNoted = false;
  private jobStopNoted = false; // ROSE 47: one job stop per spoken turn // 🔒 Dec 12 2026: one MY EXPENSES save per spoken turn
  private expenseTimer: number | null = null; // 🔒 Dec 12 2026: one real order report per spoken turn
  // Dec 4 2026 20:46 (owner: "ইমোশনাল … এখনো কিছুই হয় না"): his LIVE talk, so ROSE's heart follows him turn by turn
  private heartLog: Array<{ role: 'user' | 'assistant'; text: string; timestamp: number }> = [];
  private turnSaid = '';
  // 🔒 Dec 12 2026 20:35 (owner): she SAYS what she is going to do first, then the phone job starts
  private spokenTotal = 0;
  private lastSpokeAt = 0;
  // 🔒 Dec 18 2026 (owner: "নিজে নিজে কথা বলছে, থামছে না" — the trace showed her answering room talk: "এই যে মুরগিগুলা
  // কার?", his own dictation to someone else): on the PC, once nobody has talked WITH her for 25 s, a sentence without her
  // name gets no reply (roomTalk.ts rule); two such in a row → QUIET MODE (only "রোজ" wakes her)
  private convoAt = Date.now();
  private roomMuted = 0;
  // 🔒 Dec 6 2026 01:35 (owner: "একই কথা দুই-তিনবার বলে"): right after ROSE asked a question, an unclear answer made her
  // ask the SAME question again. Such a reply is held until its first words are known; the same question again = dropped.
  private lastReply = { text: '', at: 0 };
  private rep: { held: Array<() => void>; buf: string; done: boolean; at?: number } | null = null;
  // 🔒 Dec 28 2026 13:34 (owner): his breath in the middle of an explanation is not the end, and "আবার বলো" is never said to clear words (talkGate.ts)
  private talkGate = new TalkGate((p) => this.emit(p), () => this.noRepeat());
  private tellingUntil = 0; // he is explaining something
  private halfTurn = false; // he went on: this answer was never heard, his words run on
  private joinNext = false;
  private noRepeatNote = '';
  private repeatFixed = false; // once for each thing he says
  private quietTimer: number | null = null;
  private voiceRun = 0;
  private lastVoiceAt = 0;
  private resume = ''; // Google's handle of this very talk
  private resumeWho = '';
  private turnsTold = 0; // answers since the last written recap
  /** his words of the last minute and a half, with what he is saying now */
  private hisWords(): string {
    const his = this.talkLog.filter((l) => l.who === 'HIM' && Date.now() - (l.at || 0) < 90000).slice(-3).map((l) => l.text);
    return [...his, this.turnHeard.trim()].filter(Boolean).join(' ').replace(/\s+/g, ' ').slice(-900);
  }
  /** he went on talking: what she had begun is thrown away and his two parts become one sentence */
  private wentOn(): void {
    const ended = this.talkGate.ended;
    this.talkGate.drop();
    this.joinNext = true;
    vtrace('he_went_on', this.turnHeard.slice(-30) || 'after a pause');
    if (ended) { // her short answer was over already, unheard: take it out of the talk
      if (this.talkLog[this.talkLog.length - 1]?.who === this.speakerName) this.talkLog.pop();
      const mine = this.talkLog[this.talkLog.length - 1]?.who === 'HIM' ? this.talkLog.pop() : undefined;
      if (mine && !this.turnHeard) this.turnHeard = mine.text;
      this.lastReply = { text: '', at: 0 };
    } else { this.halfTurn = true; this.turnMuted = true; }
    this.waitForMore(4000);
  }
  /** a noise and nothing after it: she still answers what he said */
  private waitForMore(ms: number): void {
    if (this.quietTimer) window.clearTimeout(this.quietTimer);
    const was = this.turnHeard;
    this.quietTimer = window.setTimeout(() => {
      this.quietTimer = null;
      if (!this.session || this.closedByClient || !was || this.turnHeard !== was || this.talkGate.holding) return;
      if (this.modelBusy && !this.turnMuted) return;
      if (Date.now() - this.lastVoiceAt < 1500) { this.waitForMore(1500); return; }
      this.halfTurn = false; this.joinNext = false; this.turnMuted = false; this.turnGateDone = false;
      this.talkLog.push({ who: 'HIM', text: was, at: Date.now() }); this.turnHeard = '';
      try { this.session.sendRealtimeInput({ text: wentQuietNote(was.replace(/\s+/g, ' ').slice(-900)) }); } catch { /* the call ended */ }
    }, ms);
  }
  /** "ঠিক বুঝিনি, আবার বলো" to clear words is not played; she gets his words again */
  private noRepeat(): void {
    const his = this.hisWords();
    vtrace('no_repeat', this.turnHeard.slice(0, 40));
    this.repeatFixed = true; this.noRepeatNote = notAgainNote(his);
    if (this.turnHeard.trim()) this.talkLog.push({ who: 'HIM', text: this.turnHeard.trim(), at: Date.now() });
    this.turnMuted = true;
    if (!this.modelBusy) this.sendNoRepeat();
  }
  private sendNoRepeat(): void {
    const note = this.noRepeatNote; if (!note) return;
    this.noRepeatNote = '';
    try { this.session?.sendRealtimeInput({ text: note }); } catch { /* the call ended */ }
  }
  private turnMuted = false;
  private screenTold = false; // onScreen.ts
  private pcTold = pcModeLine(); // pcMode.ts
  private turnTasks = false; // myTasks.ts answered this turn → no second summary
  private turnLook = false; // 🔒 Dec 26 2026: this turn was a colour / look change, so no PC or phone job is guessed from it
  private lookAskAt = 0;
  private turnOutAt = 0; // 🔒 Dec 26 2026: when this answer began (turnGate.ts)
  private turnSwitched = false;
  private turnAds = false;
  private turnGateDone = false;
  private turnPc = false;
  private turnPhone = false;
  private systemInstruction = 'You are ROSE.';
  private turnHistory: Array<{ role: 'user' | 'assistant'; text: string }> = [];
  // Noise gate for live voice: quiet background between words is sent as silence,
  // so fans, traffic and TV do not turn into words. Speech passes untouched.
  private gateFloor = 0.01;
  private floorSavedAt = Date.now(); // first save only after 5 s of learning (the floor starts at 0.01)
  private pend: string | null = null; // quiet frame held one step (look-ahead), never sent twice
  private gateOpenUntil = 0;
  private silentCache = new Map<number, string>();
  private echoLvl = 0.02;
  private loudRun = 0;
  private herOn = false;
  private soft = new FalseStop(); private softMic = ''; private softAt = 0;
  private bargedIn = false; // he talked over her: her remaining audio of this turn is dropped
  private turnAudio = 0; // 🔒 Dec 22 2026: her audio pieces this turn (agent-silent check)
  private herAt = 0;
  // 🔒 Dec 11 2026 20:20: voice check-up numbers (voiceDiag.ts) — read only, the gate itself is unchanged
  private dRms = 0; private dBar = 0; private dHer = false;
  private gateNoise(b64: string): string {
    const res = this.gateNoiseInner(b64);
    try {
      let silent = res === '';
      if (!silent) for (const v of this.silentCache.values()) if (v === res) { silent = true; break; }
      diag.gate(this.dRms, !silent, this.dHer, this.gateFloor, this.dBar);
    } catch { /* ignore */ }
    return res;
  }
  private gateNoiseInner(b64: string): string {
    try {
      const bin = atob(b64);
      const n = bin.length >> 1;
      if (!n) return b64;
      let sum = 0;
      for (let i = 0; i < n; i++) {
        let v = (bin.charCodeAt(i * 2 + 1) << 8) | bin.charCodeAt(i * 2);
        if (v >= 0x8000) v -= 0x10000;
        const f = v / 32768;
        sum += f * f;
      }
      const rms = Math.sqrt(sum / n);
      const now = Date.now();
      const wasOpen = now < this.gateOpenUntil;
      // Low bar, so soft Bangla words and word starts are never cut (a high bar made ROSE miss
      // what he said and he had to say it 2-3 times). Fans and TV stay below it.
      // 🔒 Dec 10 2026 16:14 (owner: "চিল্লাইয়া বললে শোনে"): in a noisy room the learned floor (up to 0.018 → bar 0.036)
      // cut his normal voice; the floor now stays ≤ 0.011 (bar ≤ 0.022), so a normal speaking voice always passes
      let threshold = Math.max(this.gateFloor * 2, 0.005);
      // 🔒 Dec 22 2026 (voice check-up on his ThinkPad: prints 0, her 0, yet 131 of 176 frames silenced — room noise ~0.011
      // and his voice only 0.013–0.03, so the 2× bar cut most of his words and Gemini heard nothing): on the PC, while ROSE
      // is NOT talking, the bar is 1.4× the room noise. The echo guard while she talks is unchanged. Phone unchanged.
      if (!(globalThis as unknown as { TiyaNative?: unknown }).TiyaNative) threshold = Math.max(this.gateFloor * 1.4, 0.005);
      // 🔒 Dec 9 2026 (owner, PC: "আমার কথা কয়বার ভাঙছে, রোজ একটা শব্দ বলে থেমে যায়"): ROSE's own voice from the
      // speaker came back into the mic (garbled words in his chat, and it cut her off). While she is talking, only a
      // clearly louder voice — him talking over her — passes; her echo is sent as silence. ECHO GUARD, LOCKED.
      const speakUntil = (globalThis as unknown as { __roseSpeakUntil?: number }).__roseSpeakUntil || 0;
      const held = this.soft.active;
      if (held) { // 🔒 Dec 31 2026 12:30 (falseStop.ts): she holds; was it him?
        this.dRms = rms; this.dHer = false; this.dBar = threshold; this.softMic += bin;
        const was = this.soft.proving, r = this.soft.hear(rms, n / 16000, this.gateFloor, now);
        if (was && !r) { this.softMic = ''; return b64; } // his mic is open while his words are waited for
        if (!r) return '';
        const mic = this.softMic; this.softMic = ''; this.herOn = false; this.loudRun = 0;
        if (r === 'maybe') this.gateOpenUntil = now + 900;
        else { this.bargedIn = false; this.gateOpenUntil = 0; this.barge.hear(0.0005, false, 0); this.echoLvl = Math.max(this.echoLvl, 0.05); this.gap.shift(now - this.softAt); vtrace('false_stop', `${now - this.softAt} ms${was ? ' no words' : ''}`); this.emit({ type: 'go_on' }); }
        return btoa(mic);
      }
      const herVoice = now < speakUntil;
      this.dRms = rms; this.dHer = herVoice; this.dBar = threshold;
      // 🔒 Dec 9 2026 16:17 (owner: "দুইবার বলেছি, ভয়েস ৬-৭ বার উঠছে"): the guard now LEARNS how loud her echo is in
      // this room (it was one fixed bar, and the mic's auto-gain made her echo louder than it). While she talks, his
      // voice must be clearly above her echo AND last two frames in a row (a word, not a click); the gate then stays
      // open only briefly, so her next words are not let through after him. Outside her talk nothing changed.
      // 🔒 Dec 11 2026 (owner: "একই কথা অনেকবার বলতে হয়"): the old PRE-ROLL sent the quiet frame before a word TWICE (once as
      // silence, then again as sound), so the sound Gemini got was out of step at every word start. Now a quiet frame is
      // HELD one frame: if the next frame opens the gate it goes out as sound (word start kept), else as silence. No frame
      // is ever sent twice; the extra wait is one frame (~85 ms) and only in silence.
      let pre = '';
      if (herVoice && this.pend !== null) { pre = '\0'.repeat(this.pend.length); this.pend = null; }
      const out = (x: string) => (pre ? btoa(pre + atob(x)) : x);
      if (herVoice) {
        if (!this.herOn) { this.herOn = true; this.herAt = now; this.gateOpenUntil = 0; this.loudRun = 0; }
        // 🔒 Dec 10 2026 17:25 (owner: "মাঝখানে কথা বলি ওদের কথা বন্ধ হয় না"): the bar for him over her was too high
        // (0.035 / echo×2.5, 3 frames) — now echo×1.7 (min 0.022) for ~0.25 s, and when he really talks over her she
        // stops AT ONCE on this side (BARGE-IN), without waiting for the server
        threshold = Math.max(threshold, 0.022, this.echoLvl * 1.7);
        // 🔒 Dec 11 2026 21:30 (owner PC: "একটা বলে আরেকটা ওঠে" — check-up: her voice from the laptop speaker came back
        // into the mic loud, up to 0.39, and cut her off): on PC the bar to talk over her is higher (echo×2.6, min 0.05)
        // and needs ~0.45 s of voice, so her own echo no longer stops her mid-sentence. Phone unchanged.
        const pc = !/Android|iPhone|iPad/i.test(navigator.userAgent);
        if (pc) threshold = Math.max(threshold, 0.05, this.echoLvl * 2.6);
        const loud = rms > threshold;
        // learn her echo: follows it up quickly when it is not him, comes down slowly
        if (!deadMic(rms)) this.echoLvl += (rms - this.echoLvl) * (loud ? 0.03 : rms > this.echoLvl ? 0.3 : 0.02);
        this.echoLvl = Math.min(0.2, Math.max(0.01, this.echoLvl));
        const learning = now - this.herAt < 500 && rms < 0.15; // her first half second: learn, let only a shout through
        const overHer = this.barge.hear(rms, true, herLoud(now)); // 🔒 Dec 30 2026 12:20 (bargeIn.ts): he speaks in a normal voice over her
        if (overHer) this.loudRun = 9;
        if ((loud && !learning) || overHer) {
          this.loudRun += n / 16000; // seconds of loud voice (16 kHz frames)
          if (this.loudRun >= (pc ? 0.45 : 0.25)) {
            this.gateOpenUntil = now + 900;
            if (!this.bargedIn) { this.bargedIn = true; diag.barge(); this.soft.begin(now); this.softAt = now; this.softMic = bin; this.emit({ type: 'hold_on' }); return ''; }
            return out(b64);
          }
        } else this.loudRun = 0;
        if (now < this.gateOpenUntil) return out(b64);
      } else {
        this.loudRun = 0;
        this.herOn = false;
        this.barge.hear(rms, false, 0);
        // 🔒 Dec 11 2026 (owner: TV / other people's talk taken as his): with his saved voice print, a loud sound that is
        // clearly NOT him is treated as background (voicePrint.ts; no print / not sure = passes as before)
        const notHim = rms > threshold && voiceCheck(bin) === 'block';
        if (notHim) { this.gateOpenUntil = 0; diag.printBlock(); } // TV / someone else: the gate does not stay open for it (Dec 22: counted in the check-up)
        if (rms > threshold && !notHim) {
          this.gateOpenUntil = now + 900; // keep word endings and short pauses inside a sentence
          this.lastVoiceAt = now; if (this.talkGate.holding) { this.voiceRun += n / 16000; if (this.voiceRun >= 0.16) this.talkGate.voice(now); } // 🔒 Dec 28 2026: he may be going on
          // his voice recognised but quiet (far from the phone / PC): lift it a little, never above clipping
          // 🔒 Dec 11 2026 16:55 (owner phone: words came garbled — "Dr.", "াবা কেড়ার…"): the far-voice lift is OFF (it raised noise too)
          if (false && voiceIsMe() && rms < 0.04 && rms > 0.004) {
            const g = Math.min(2.2, 0.05 / rms);
            let o = '';
            for (let i = 0; i < n; i++) { let v = (bin.charCodeAt(i * 2 + 1) << 8) | bin.charCodeAt(i * 2); if (v >= 0x8000) v -= 0x10000; v = Math.max(-32768, Math.min(32767, Math.round(v * g))) & 0xffff; o += String.fromCharCode(v & 255, v >> 8); }
            if (this.pend !== null) { const all = this.pend + o; this.pend = null; return btoa(all); }
            return btoa(o);
          }
          // 🔒 Dec 10 2026 16:30 (owner screen: words heard broken, "তুমি" → "তমি"): the first sound of a word is quieter
          // than the bar and was sent as silence — the last ~half second before the gate opens goes along now (PRE-ROLL)
          if (this.pend !== null) { const all = this.pend + bin; this.pend = null; return btoa(all); }
          return b64;
        }
      }
      // learn the room's background level only from clearly quiet frames, and never let it climb high
      if (!herVoice && rms < threshold * 0.7) this.gateFloor = Math.min(0.011, this.gateFloor * 0.96 + rms * 0.04);
      if (now - this.floorSavedAt > 5000) { this.floorSavedAt = now; saveRoomNoise(this.gateFloor); } // 🔒 Dec 20 2026: remember how noisy the room is (next talk)
      if (now < this.gateOpenUntil) { if (this.pend !== null) { const all = this.pend + bin; this.pend = null; return btoa(all); } return b64; }
      const silentOf = (len: number) => {
        let sl = this.silentCache.get(len);
        if (!sl) { sl = btoa('\0'.repeat(len)); this.silentCache.set(len, sl); }
        return sl;
      };
      if (!herVoice) { const prev = this.pend; this.pend = bin; return prev === null ? '' : silentOf(prev.length); }
      return out(silentOf(bin.length));
    } catch {
      return b64;
    }
  }
  private lastFrame = '';
  private readyAt = 0; // Dec 23 2026: timing check
  private startAt = Date.now();
  private lastFrameAt = 0;
  private freshFrame(): string {
    return this.lastFrame && Date.now() - this.lastFrameAt < 6000 ? this.lastFrame : '';
  }
  private turnChunks: Int16Array[] = [];
  private turnSpeech = false;
  private turnSilenceMs = 0;
  private turnSpeechMs = 0;
  private turnNoise = 0.006;
  private turnBusy = false;
  private turnMuteUntil = 0;

  constructor() {
    setTimeout(() => {
      if (this.closedByClient) return;
      this.readyState = 1; // OPEN
      this.onopen?.(new Event('open'));
    }, 0);
  }

  private emit(payload: Record<string, unknown>) {
    if (this.talkGate.take(payload)) return; // 🔒 Dec 28 2026: kept back until he is really done (talkGate.ts)
    try { if (payload.type === 'error') diag.error(`${payload.label || ''} ${payload.detail || ''}`); else if (payload.type === 'ready') diag.model(String(payload.model || '')); else if (payload.type === 'turn_complete') diag.reply(); } catch { /* ignore */ }
    // 🔒 Dec 12 2026 22:27: which voice it became and why (voiceTrace.ts)
    try { if (payload.type === 'error') vtrace('error', `${payload.label || ''} ${payload.detail || ''}`); else if (payload.type === 'ready') { this.readyAt = Date.now(); void warmOurNews(); vtrace('ready', String(payload.model || ''), Date.now() - this.startAt); } } catch { /* ignore */ }
    if (this.readyState !== 1) return;
    try {
      this.onmessage?.(new MessageEvent('message', { data: JSON.stringify(payload) }));
    } catch {
      // ignore listener errors
    }
  }

  /**
   * 🔒 Dec 10 2026 17:05 (owner: "ভালো কাজ করতেছে না"): SPEAKER SWAP INSIDE THE SAME TALK. Before, the app switched the
   * whole voice off and on (the mic and speaker were rebuilt → sometimes no sound, sometimes the voice stayed OFF, and the
   * new one kept the old name). Now only the AI line under the talk is renewed with the new member's voice + identity;
   * the mic, the speaker and the chat stay as they are. The swap waits until the hand-over line has been said.
   */
  private startArgs: { apiKey: string; models: string[]; baseVoice: string; sys: string; name: string } | null = null;
  private swapWanted = false;
  private quotaPause = new QuotaPause(); // 🔒 Jan 1 2027
  private talkLog: TalkLine[] = []; // the last turns, for the hand-off note
  private speakerName = 'ROSE';
  private swapping = false;
  private modelBusy = false;
  private lastTurnEnd = 0;
  private onSpeakerEvt: (() => void) | null = null;
  private watchSpeaker() {
    if (this.onSpeakerEvt || typeof window === 'undefined') return;
    this.onSpeakerEvt = () => { if (!this.turnMode && this.session) { this.swapWanted = true; this.trySwap(0); } };
    window.addEventListener('rose-agent-stage', this.onSpeakerEvt);
  }
  private trySwapQuiet(waited: number) {
    if (!this.swapWanted || this.swapping || this.closedByClient) return;
    if (waited < 20000 && (this.modelBusy || Date.now() - this.lastTurnEnd < 800)) { window.setTimeout(() => this.trySwapQuiet(waited + 300), 300); return; }
    this.swapWanted = false;
    this.heals.push(Date.now());
    void this.swapSpeaker(false);
  }
  private trySwap(waited: number) {
    if (!this.swapWanted || this.swapping || this.closedByClient) return;
    const quietFor = Date.now() - this.lastTurnEnd;
    // still saying the hand-over line → wait (max 8 s)
    if (waited < 8000 && (this.modelBusy || quietFor < 1400)) { window.setTimeout(() => this.trySwap(waited + 250), 250); return; }
    void this.swapSpeaker();
  }
  /**
   * 🔒 Dec 10 2026 18:20 (owner: "আর কি কি আপডেট… শক্তিশালী"): SELF-HEALING TALK. Google closes a live talk after some
   * minutes (goAway) or on a network blip; before, the voice then stopped (TAP TO TALK) or fell to the slow voice. Now the
   * same talk reconnects by itself in the background — same speaker, same voice, with the hand-off note of what was just
   * said — at most 4 times in 3 minutes (then the old behaviour). Phone and PC, free key and Premium alike.
   */
  private heals: number[] = [];
  private tryHeal(reason?: string): boolean {
    if (this.closedByClient || this.turnMode || this.swapping || !this.startArgs) return false;
    vtrace('live_closed', String(reason || 'no reason').slice(0, 120));
    const hold = this.quotaPause.wait(String(reason || ''), !!this.liveToken); // 🔒 Jan 1 2027 (quotaPause.ts): a limit of the moment does not end the live talk
    if (hold) {
      const note = goOnNote(this.turnSaid, this.turnHeard, this.modelBusy);
      vtrace('quota_wait', `${hold}`); this.swapping = true;
      window.setTimeout(() => { void this.swapSpeaker(false).then(() => { if (note && this.session && !this.closedByClient) try { this.session.sendRealtimeInput({ text: note }); } catch { /* the line is gone again */ } }); }, hold);
      return true;
    }
    if (/quota|exhausted|billing|permission|api[ _]?key|1008|policy/i.test(String(reason || ''))) return false;
    if (/invalid/i.test(String(reason || ''))) this.resume = ''; // 🔒 Dec 31 2026: one refused message ended the whole live talk; now the talk opens again, fresh
    const now = Date.now();
    this.heals = this.heals.filter((t) => now - t < 180000);
    if (this.heals.length >= 4) return false;
    this.heals.push(now);
    void this.swapSpeaker(false);
    return true;
  }
  private async swapSpeaker(greet = true) {
    const st = this.startArgs;
    if (!st || this.closedByClient) return;
    this.swapping = true;
    this.swapWanted = false;
    this.liveAttempt++; // the old line's close is not an error
    this.closeSession();
    this.vl = null; this.rep = null; this.turnMuted = false; this.turnGateDone = false; this.turnHeard = ''; this.turnSaid = ''; this.turnMind = '';
    this.liveUserText = ''; this.modelBusy = false;
    this.talkGate.drop(); this.halfTurn = false; this.joinNext = false; this.noRepeatNote = ''; this.turnsTold = 0;
    if (greet || this.resumeWho !== (AGENTS_NAME(talkAgent() || 'rose'))) this.resume = ''; // 🔒 Dec 28 2026: only the same speaker goes on in the same talk
    let key = st.apiKey;
    if (key.startsWith('tok:') || (!key && this.liveToken)) {
      const t = await getLiveToken();
      if (!t.token) { this.swapping = false; this.liveBroke('FAST_VOICE_FAIL', String(t.reason || 'token')); return; }
      key = `tok:${t.token}`;
    }
    if (this.closedByClient) { this.swapping = false; return; }
    // 🔒 Dec 10 2026 17:39: she comes with the hand-off note + today's team log (handoffNote.ts)
    const from = this.speakerName;
    const who = talkAgent() || 'rose';
    this.speakerName = AGENTS_NAME(who);
    vtrace('swap', `${from} → ${this.speakerName}`); // 🔒 Dec 22 2026
    this.turnAudio = 0;
    const extra = [talkNote(this.talkLog, from), await teamLogToday()].filter(Boolean).join('\n\n');
    await this.connect(key, st.models, voiceNow(st.baseVoice), extra ? `${st.sys}\n\n${extra}` : st.sys);
    this.swapping = false;
    // she says hello by his saved name as soon as she is on the line (not when the talk only healed itself)
    if (greet && this.session && !this.closedByClient) {
      const nm = spokenName(st.name); // Dec 12 2026: Bangla name, not "YOUSUF"
      const line = who && who !== 'rose' ? `${nm}, বলো, আমি এসেছি।` : `${nm}, এই তো আমি ফিরে এসেছি।`;
      try { this.session.sendRealtimeInput({ text: `[App note, not his words] You have just come on his screen. Say only this one short line now, warmly: "${line}" Then wait for him.` }); } catch { /* ignore */ }
    }
  }

  private usageIn = 0;
  private usageInAudio = 0; // 🔒 Dec 14 2026: audio part of the input (billed 4x text) — real cost, not a guess
  private usageOut = 0;
  private usageStart = 0;
  private closeSession() {
    if (this.liveToken && this.usageIn + this.usageOut > 0) {
      reportLiveUsage(this.usageIn, this.usageOut, 'gemini-3.8-live', Math.max(1, Math.round((Date.now() - this.usageStart) / 60000)), this.usageInAudio);
    }
    this.usageIn = 0; this.usageInAudio = 0; this.usageOut = 0; this.usageStart = 0;
    if (this.connectTimer) {
      clearTimeout(this.connectTimer);
      this.connectTimer = null;
    }
    for (const p of this.pendingMotivation.values()) clearTimeout(p.timer);
    this.pendingMotivation.clear();
    if (this.session) {
      try {
        this.session.close();
      } catch {
        // ignore
      }
      this.session = null;
    }
  }

  /** 🔒 Dec 24 2026 (owner): she answers him first, then the job runs, then she tells the result (ackFirst.ts) */
  private ourTimer = 0;
  private ourNoted = false; // 🔒 Dec 27 2026 19:34 (ourNews.ts)
  private lastBy = ''; // who said the last line (promptOnce.ts)
  private promptAgain(said: string): boolean { return dropPrompt(said, this.lastReply.text, Date.now() - this.lastReply.at, this.lastBy === this.speakerName, this.turnHeard, this.swapWanted && Boolean(this.lastReply.text)); }
  private talkNow(): string { return [...this.talkLog.slice(-16).map((l) => `${l.who}: ${l.text.slice(0, 500)}`), this.turnHeard.trim() && `HIM: ${this.turnHeard.trim()}`].filter(Boolean).join('\n'); }
  /** 🔒 Dec 31 2026 11:34 (mindTurn.ts): the app itself sends his question to the mind; what the quick voice began to guess is not heard */
  private turnMind = ''; private mindRun = 0;
  private toMind(): void {
    const run = ++this.mindRun; let q = this.turnHeard.trim(), done = false;
    this.turnMind = q; this.turnMuted = true; mindAsked(); vtrace('to_mind', q.slice(0, 60));
    if (this.modelBusy) this.emit({ type: 'interrupted' });
    this.gap.stop();
    const tell = (text: string, tries = 0): void => { // the line may just be opening again (another speaker, a lost line)
      if (this.closedByClient || run !== this.mindRun) return;
      if (this.session && !this.swapping) this.session.sendRealtimeInput({ text }); else if (tries < 20) window.setTimeout(() => tell(text, tries + 1), 500);
    };
    window.setTimeout(() => { if (!done && run === this.mindRun && this.session && !this.closedByClient) this.gap.now(waitNote()); }, 250);
    // 🔒 Dec 31 2026 13:50 (13:39: 28 s without a sound, the short line was swallowed): not heard → once more; still looking after 11 s → she says so
    const t0 = Date.now(), quiet = (ms: number, since: number, line: () => string) => window.setTimeout(() => { if (!done && run === this.mindRun && this.session && !this.closedByClient && this.lastSpokeAt < since && !this.gap.playing()) { vtrace('wait_again', `${ms}`); this.gap.now(line()); } }, ms);
    quiet(3400, t0, waitNote); quiet(11000, t0 + 8000, stillNote); quiet(20000, t0 + 16000, stillNote);
    window.setTimeout(() => { // his last words come a moment later than her first sound
      const now = this.turnHeard.trim(); if (now.startsWith(q)) q = now;
      void runDeepThink({ question: q }, this.talkNow()).catch(() => null).then((r) => {
        done = true; mindAsked();
        tell(r?.ok && r.answer ? mindNote(q, r.answer) : `[App result, not his words] He asked: "${q.slice(0, 300)}". It could not be looked up just now. Say that honestly in one short line and that he may ask again in a minute. Guess nothing.`);
      });
    }, 450);
  }
  private jobAnswer(id: string | undefined, name: string, job: Promise<unknown>, onResult?: (r: Record<string, unknown>) => void) {
    ackThenRun(name, job as Promise<Record<string, unknown>>, !!this.turnSaid.trim(), {
      spoke: () => this.spokenTotal, lastSpokeAt: () => this.lastSpokeAt, alive: () => !!this.session && !this.closedByClient,
      answer: (r) => this.sendTool(id, name, r),
      note: (t) => { try { this.session?.sendRealtimeInput({ text: t }); } catch { /* the call ended */ } },
    }, onResult, this.turnHeard);
  }

  /** her last words in this talk were a question */
  private askedJustNow(): boolean { return /\?\s*$/.test(String(this.lastReply?.text || '').trim()); }

  private sendTool(id: string | undefined, name: string, response: Record<string, unknown>) {
    // 🔒 Dec 20 2026 11:55 (owner: "দ্বিতীয়বার উত্তর দিচ্ছে না" — chat stuck at "⚙️ ROSE · গাইড পড়ে দেখছে…"): on the new Live
    // models a tool answer without a schedule can be taken in silently, so she never spoke after it. Every tool answer now
    // asks her to speak about it when she is free (WHEN_IDLE), unless the tool chose its own schedule.
    const res = 'scheduling' in response ? response : { ...response, scheduling: 'WHEN_IDLE' };
    if (res.scheduling === 'SILENT') quietNext(); else appSpoke(); // 🔒 Dec 26 2026: what she says after this is hers, never dropped as noise (turnGate.ts)
    if (!isJob(name)) sureVoice(name, res, {
      spoke: () => this.spokenTotal, busy: () => this.modelBusy, alive: () => !!this.session && !this.closedByClient, heard: () => this.turnHeard, trace: vtrace,
      note: (t) => { try { this.session?.sendRealtimeInput({ text: t }); } catch { /* the call ended */ } },
    });
    this.session?.sendToolResponse({
      functionResponses: [
        {
          id,
          name,
          response: res,
        },
      ],
    });
  }

  private startTurnMode() {
    this.turnMode = true;
    this.emit({ type: 'ready', model: 'ROSE Voice (standard)' });
  }

  private liveToken = '';
  /** fast voice: Live with the server token; any failure → error FAST_VOICE_FAIL (the app goes back to the old voice) */
  private async connectWithToken(voiceName: string, systemInstruction: string) {
    this.voiceName = voiceName || 'Zephyr';
    this.systemInstruction = promptForTurns(systemInstruction); // 🔒 Dec 9 2026: standard voice keeps every file
    const tools = [
      { functionDeclarations: myTools([buildPhoneActionTool(false), buildNavigateAppTool(false), buildGetLatestMotivationTool(false), ...buildBrainTools(), buildSaveItemTool(), buildShopTool(), buildBillTool(), buildBusinessLookTool(), buildCustomerInboxTool(), buildShotTool(), buildPcTool(), buildPcAgentTool(), buildPhoneAgentTool(), buildRoseGuideTool(), buildSwitchSpeakerTool(), buildLookTool(), buildAdsReportTool(), buildEndTalkTool(), buildShowShopsTool(), buildBoardTool(), buildMyTasksTool(), buildDeepThinkTool(), buildResearchTool(), buildManageAdsTool(), buildVoiceLearnTool(), buildPlaceSearchTool()]) }, // + read_rose_guide (Dec 9 2026, cost); + learn_my_voice (Dec 11)
    ];
    const sysText = shortForLive(agentTop() + promptForLive(systemInstruction) + agentCallRule() + HEARING_RULE + CARE_RULE + thinkRule() + voiceRule(this.language) + playVoiceRule() + LEARN_RULE + agentPersona());
    const tries: Array<[string, string]> = [['', 'gemini-3.8-live'], ['a1:', 'gemini-3.8-live'], ['', 'gemini-2.5-flash-native-audio-preview-12-2025']];
    // 🔒 Dec 20 2026: owner-only trial of gemini-live-1 first (Premium token path too); falls back to the list above
    // 12:12: gemini-live-1 trial stopped (wrong tool for calling an agent, slow after tools) — see work note
    for (const [ver, modelId] of this.resume ? [tries[0], ...tries] : tries) {
      if (this.closedByClient) return;
      const attempt = ++this.liveAttempt;
      try {
        const session = await openRawLive(
          `tok:${ver}${this.liveToken}`,
          {
            model: `models/${modelId}`,
            generationConfig: {
              responseModalities: ['AUDIO'],
              speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: this.voiceName } } },
              ...(liveExtrasOn() ? { enableAffectiveDialog: true } : {}), // 🔒 Dec 10 2026: hears his feeling in his voice
            },
            ...(liveExtrasOn() ? { proactivity: { proactiveAudio: true } } : {}), // 🔒 Dec 10 2026: TV / other people → no reply
            systemInstruction: { parts: [{ text: sysText }] }, // 🔒 Dec 9 2026: core only (guideOnDemand.ts); Dec 10: calling a team member
            tools,
            inputAudioTranscription: { ...(localStorage.getItem(TX_KEY) === '1' ? {} : voiceHint(this.language)), ...heardNames() }, // 🔒 Dec 30 2026: + the names he may say (hearWords.ts) // 🔒 Dec 21 2026: the user's chosen language (voiceLang.ts)
            outputAudioTranscription: {},
            contextWindowCompression: liveWindow(sysText, tools, true), // 🔒 Dec 28 2026 13:34: her rules + room for the talk (liveWindow.ts); a fixed 20k was smaller than the rules, so she forgot after every answer
            ...(resumeOff() ? {} : { sessionResumption: this.resume ? { handle: this.resume } : {} }), // 🔒 Dec 28 2026: Google closes a line after ~10 minutes; the same talk goes on with everything said in it
            realtimeInputConfig: {
              automaticActivityDetection: {
                startOfSpeechSensitivity: startSensitivity(), // 🔒 Dec 20 2026 11:18 (owner OK, step 2): HIGH in a quiet room, LOW in a noisy one (roomNoise.ts)
                // Dec 6 2026 (owner: "আমার কথা ভেঙে ভেঙে দুই-তিনবার উঠছে, রোজ দুই-তিনবার বলে"): 0.5 s cut his sentence at
                // every small Bangla pause → a reply per piece. 0.8 s + LOW keeps one sentence one turn (LOCKED)
                endOfSpeechSensitivity: 'END_SENSITIVITY_LOW',
                prefixPaddingMs: 200,
                // Dec 10 2026 (owner: "জবাবটা একটু দেরিতে আসে"): 800 → 650 ms; LOW end-sensitivity stays, so a small
                // Bangla pause still does not split one sentence into two turns. If splitting comes back → 750.
                silenceDurationMs: 650,
              },
            },
          },
          {
            onMessage: (msg) => {
              if (attempt === this.liveAttempt) this.onLiveMessage(msg);
            },
            onClose: (reason) => {
              if (this.closedByClient || attempt !== this.liveAttempt) return;
              this.session = null;
              diag.close(reason);
              if (this.tryHeal(reason)) return; // 🔒 Dec 10 2026 18:20: the talk goes on by itself
              this.emit({ type: 'error', label: 'FAST_VOICE_FAIL', detail: reason || 'Live closed' });
            },
          },
          8000,
        );
        if (this.closedByClient) {
          session.close();
          return;
        }
        this.session = this.gap.wrap(session); // 🔒 Dec 31 2026 (speakGap.ts)
        this.emit({ type: 'ready', model: `${modelId} (fast)` });
        return;
      } catch (err) {
        txLangOff(err); this.resume = ''; if (/session_?resumption|handle/i.test(errMsg(err))) resumeRefused = true;
        if (/Unknown name|Cannot find field|proactiv|affective/i.test(errMsg(err))) liveExtrasOff(); // next try goes without them
        /* next way */
      }
    }
    if (!this.closedByClient) this.emit({ type: 'error', label: 'FAST_VOICE_FAIL', detail: 'Live did not start with the token' });
  }

  private async connect(apiKey: string, models: string[], voiceName: string, systemInstruction: string) {
    // Dec 3 2026 (owner, fast voice): ROSE PREMIUM comes with a server token instead of a key
    if (apiKey.startsWith('tok:')) {
      this.liveToken = apiKey.slice(4);
      apiKey = '';
    }
    this.apiKey = apiKey;
    this.voiceName = voiceName || 'Zephyr';
    this.systemInstruction = promptForTurns(systemInstruction); // 🔒 Dec 9 2026: standard voice keeps every file
    const groqKey = getGroqKey();

    if (!apiKey && this.liveToken) return this.connectWithToken(voiceName, systemInstruction);
    if (!apiKey) {
      if (groqKey) return this.startTurnMode();
      this.emit({ type: 'error', label: 'No API key', detail: 'Add your Gemini or Groq API key in Settings > Connections.' });
      return;
    }

    // Dec 3 2026 11:45 PM (owner: as fast as the other app): no key check / model list before connecting (that cost
    // 1-2 s on every start) — connect straight to the one fast model; a bad key is caught by the connect itself.
    const candidates = Array.from(new Set(models.filter(Boolean))).slice(0, 2);
    let badKey = false;
    const tools = [
      { functionDeclarations: myTools([buildPhoneActionTool(false), buildNavigateAppTool(false), buildGetLatestMotivationTool(false), ...buildBrainTools(), buildSaveItemTool(), buildShopTool(), buildBillTool(), buildBusinessLookTool(), buildCustomerInboxTool(), buildShotTool(), buildPcTool(), buildPcAgentTool(), buildPhoneAgentTool(), buildRoseGuideTool(), buildSwitchSpeakerTool(), buildLookTool(), buildAdsReportTool(), buildEndTalkTool(), buildShowShopsTool(), buildBoardTool(), buildMyTasksTool(), buildDeepThinkTool(), buildResearchTool(), buildManageAdsTool(), buildVoiceLearnTool(), buildPlaceSearchTool()]) }, // + read_rose_guide (Dec 9 2026, cost); + learn_my_voice (Dec 11)
    ];
    const sysText = shortForLive(agentTop() + promptForLive(systemInstruction) + agentCallRule() + HEARING_RULE + CARE_RULE + thinkRule() + voiceRule(this.language) + playVoiceRule() + LEARN_RULE + agentPersona());

    for (const modelId of this.resume ? [candidates[0], ...candidates] : candidates) { // a refused handle → once more without it
      if (this.closedByClient) return;
      const attempt = ++this.liveAttempt;
      this.extended = false;
      try {
        const session = await openRawLive(
          apiKey,
          {
            model: `models/${modelId}`,
            generationConfig: {
              responseModalities: ['AUDIO'],
              speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: this.voiceName } } },
              // "Extended Thinking" voice model: let it think a little before it talks (same as the server path)
              ...(/thinking/i.test(modelId) ? { thinkingConfig: { thinkingLevel: 'LOW' } } : {}),
              ...(liveExtrasOn() ? { enableAffectiveDialog: true } : {}), // 🔒 Dec 10 2026: hears his feeling in his voice
            },
            ...(liveExtrasOn() ? { proactivity: { proactiveAudio: true } } : {}), // 🔒 Dec 10 2026: TV / other people → no reply
            systemInstruction: { parts: [{ text: sysText }] }, // 🔒 Dec 9 2026: core only (guideOnDemand.ts); Dec 10: calling a team member
            tools,
            inputAudioTranscription: { ...(localStorage.getItem(TX_KEY) === '1' ? {} : voiceHint(this.language)), ...heardNames() }, // 🔒 Dec 30 2026: + the names he may say (hearWords.ts) // 🔒 Dec 21 2026: the user's chosen language (voiceLang.ts)
            outputAudioTranscription: {},
            contextWindowCompression: liveWindow(sysText, tools, false), // 🔒 Dec 28 2026 13:34: her rules + room for the talk (liveWindow.ts); a fixed 20k was smaller than the rules, so she forgot after every answer
            ...(resumeOff() ? {} : { sessionResumption: this.resume ? { handle: this.resume } : {} }), // 🔒 Dec 28 2026: Google closes a line after ~10 minutes; the same talk goes on with everything said in it
            // background noise should not count as the user talking
            realtimeInputConfig: {
              automaticActivityDetection: {
                startOfSpeechSensitivity: startSensitivity(), // 🔒 Dec 20 2026 11:18 (owner OK, step 2): HIGH in a quiet room, LOW in a noisy one (roomNoise.ts) // hear him the first time; the noise gate above already removes background
                // Dec 6 2026 (owner: his sentence came in 2-3 pieces and ROSE answered each): one sentence = one turn (LOCKED)
                endOfSpeechSensitivity: 'END_SENSITIVITY_LOW',
                prefixPaddingMs: 200,
                // Dec 10 2026 (owner: "জবাবটা একটু দেরিতে আসে"): 800 → 650 ms; LOW end-sensitivity stays, so a small
                // Bangla pause still does not split one sentence into two turns. If splitting comes back → 750.
                silenceDurationMs: 650,
              },
            },
          },
          {
            onMessage: (msg) => {
              if (attempt === this.liveAttempt) this.onLiveMessage(msg);
            },
            onClose: (reason) => {
              if (this.closedByClient || attempt !== this.liveAttempt) return;
              const c = classifyGeminiError(reason || 'Live session closed');
              if (c.label !== 'Invalid API key' && c.label !== 'No API key') { this.session = null; if (this.tryHeal(reason)) return; } // 🔒 Dec 10 2026 18:20
              this.liveBroke(c.label, c.detail);
            },
          },
        );
        if (this.closedByClient) {
          session.close();
          return;
        }
        this.session = this.gap.wrap(session); // 🔒 Dec 31 2026 (speakGap.ts)
        this.emit({ type: 'ready', model: modelId });
        return;
      } catch (err) {
        txLangOff(err); this.resume = ''; if (/session_?resumption|handle/i.test(errMsg(err))) resumeRefused = true;
        if (/Unknown name|Cannot find field|proactiv|affective/i.test(errMsg(err))) liveExtrasOff();
        const c = classifyGeminiError(errMsg(err));
        if (c.label === 'Invalid API key') {
          badKey = true;
          break;
        }
      }
    }
    if (this.closedByClient) return;
    if (badKey) {
      if (groqKey) {
        this.apiKey = '';
        return this.startTurnMode();
      }
      this.emit({ type: 'error', label: 'Invalid API key', detail: 'Check your Gemini key in Settings > Connections.' });
      return;
    }
    // Live voice is not available on this key → keep talking in standard voice
    this.startTurnMode();
  }

  // ----------------------------- turn mode -----------------------------
  private onTurnAudio(b64: string) {
    if (this.turnBusy || Date.now() < this.turnMuteUntil) return;
    const bin = atob(b64);
    const pcm = new Int16Array(bin.length >> 1);
    for (let i = 0; i < pcm.length; i++) {
      const lo = bin.charCodeAt(i * 2);
      const hi = bin.charCodeAt(i * 2 + 1);
      let v = (hi << 8) | lo;
      if (v >= 0x8000) v -= 0x10000;
      pcm[i] = v;
    }
    let sum = 0;
    for (let i = 0; i < pcm.length; i++) {
      const f = pcm[i] / 32768;
      sum += f * f;
    }
    const rms = Math.sqrt(sum / Math.max(1, pcm.length));
    const ms = (pcm.length / 16000) * 1000;
    const startLevel = Math.max(this.turnNoise * 3, 0.02);

    if (!this.turnSpeech) {
      this.turnNoise = this.turnNoise * 0.95 + Math.min(rms, 0.05) * 0.05;
      // keep ~0.5 s of audio before speech starts
      this.turnChunks.push(pcm);
      while (this.turnChunks.length > 2) this.turnChunks.shift();
      if (rms > startLevel) {
        this.turnSpeech = true;
        this.turnSilenceMs = 0;
        this.turnSpeechMs = ms;
      }
      return;
    }

    this.turnChunks.push(pcm);
    this.turnSpeechMs += ms;
    if (rms < startLevel * 0.6) this.turnSilenceMs += ms;
    else this.turnSilenceMs = 0;

    if (this.turnSilenceMs >= 900 || this.turnSpeechMs >= 15000) {
      const chunks = this.turnChunks;
      const spoke = this.turnSpeechMs - this.turnSilenceMs;
      this.turnChunks = [];
      this.turnSpeech = false;
      this.turnSilenceMs = 0;
      this.turnSpeechMs = 0;
      if (spoke >= 350) void this.runTurn(chunks);
    }
  }

  private async runTurn(chunks: Int16Array[]) {
    this.turnBusy = true;
    try {
      const wav = pcmToWavBase64(chunks, 16000);
      const heard = await this.turnTranscribe(wav);
      if (this.closedByClient) return;
      if (!heard) return;
      this.emit({ type: 'input_transcript', text: heard });
      this.quickBack(heard);

      const res = await handle('/api/gemini/chat', this.apiKey, {
        message: heard,
        image: this.freshFrame(),
        history: this.turnHistory.slice(-24),
        systemInstruction:
          this.systemInstruction +
          '\n\nThis is a spoken conversation: reply in 1-3 short natural sentences, no lists, no emojis, no markdown.',
      });
      if (this.closedByClient) return;
      const data = res.json as any;
      if (res.status !== 200 || !data?.ok) {
        this.emit({ type: 'error', label: data?.label || 'Connection failed', detail: data?.detail || 'Could not get a reply.' });
        return;
      }
      if (data.action) this.emit({ type: 'phone_action', action: data.action });
      if (data.navigate) this.emit({ type: 'navigate', command: data.navigate });
      const reply = String(data.text || '').trim();
      this.turnHistory.push({ role: 'user', text: heard }, { role: 'assistant', text: reply });
      if (this.turnHistory.length > 24) this.turnHistory.splice(0, this.turnHistory.length - 24);
      if (reply) {
        this.emit({ type: 'output_transcript', text: reply });
        await this.turnSpeak(reply);
      }
      this.emit({ type: 'turn_complete' });
    } catch (err) {
      const c = classifyGeminiError(errMsg(err));
      this.emit({ type: 'error', label: c.label, detail: c.detail });
    } finally {
      this.turnBusy = false;
    }
  }

  private async turnTranscribe(wavB64: string): Promise<string> {
    const clean = (t: string) => {
      const x = t.trim().replace(/^["'“]|["'”]$/g, '');
      return x.length < 2 ? '' : x;
    };
    const groqKey = getGroqKey();
    let lastErr: unknown = null;
    if (groqKey) {
      try {
        const bin = atob(wavB64);
        const bytes = new Uint8Array(bin.length);
        for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
        const t = await groqTranscribe(groqKey, new Blob([bytes], { type: 'audio/wav' }), languageCode(this.language));
        return clean(t);
      } catch (err) {
        lastErr = err;
      }
    }
    if (this.apiKey) {
      for (const model of await pickChatModels(this.apiKey)) {
        try {
          const r = await generateContent(this.apiKey, model, {
            contents: [
              {
                role: 'user',
                parts: [
                  { inlineData: { mimeType: 'audio/wav', data: wavB64 } },
                  {
                    text:
                      "Transcribe exactly what the person says, in the language they speak, written in that language's own script (Bengali speech in Bengali script). " +
                      'Output only the words. If there is no clear speech, output nothing.',
                  },
                ],
              },
            ],
          });
          return clean(responseText(r));
        } catch (err) {
          lastErr = err;
          if (isBadKey(err)) break;
        }
      }
    }
    throw lastErr || new Error('Transcription failed');
  }

  private noVoiceTold = false;

  private async turnSpeak(text: string) {
    // Owner: tell the voice HOW to say it (soft, loving, with feeling), not just what
    const spoken = this.systemInstruction.includes('FINAL REMINDER (owner)')
      ? `Say this in Bengali like a loving young woman talking to the person she loves: soft, warm and close, with real feeling (a smile, a tiny giggle, gentle hurt or longing where the words show it), natural pauses, never like a news reader or announcer:\n${text}`
      : text;
    if (this.apiKey) {
      for (const model of await pickTtsModels(this.apiKey)) {
        try {
          const r = await generateContent(this.apiKey, model, {
            contents: [{ role: 'user', parts: [{ text: spoken }] }],
            generationConfig: {
              responseModalities: ['AUDIO'],
              speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: this.voiceName } } },
            },
          });
          const audio = responseAudio(r);
          if (audio) {
            if (this.closedByClient) return;
            const samples = Math.floor(atob(audio.data).length / 2);
            this.turnMuteUntil = Date.now() + (samples / 24000) * 1000 + 600;
            this.emit({ type: 'audio', data: audio.data });
            return;
          }
        } catch (err) {
          if (isBadKey(err)) break;
        }
      }
    }
    // Last resort: the phone's own voice
    try {
      const synth = window.speechSynthesis;
      if (!synth) return;
      const u = new SpeechSynthesisUtterance(text);
      u.lang = /[\u0980-\u09FF]/.test(text) ? 'bn-BD' : languageCode(this.language);
      // no Gemini voice and the phone has no voice for this language: tell the user once instead of staying silent
      const all = synth.getVoices();
      if (!this.noVoiceTold && all.length && !all.some((v) => v.lang.toLowerCase().startsWith(u.lang.slice(0, 2).toLowerCase()))) {
        this.noVoiceTold = true;
        this.emit({ type: 'notice', text: 'এই ফোনে বাংলা কণ্ঠ নেই, তাই আমার কথা শোনা যাচ্ছে না। Settings → Connections-এ নিজের ফ্রি Gemini key দিন, অথবা ROSE Premium নিন। ফোনের Settings → Text-to-speech থেকে Google-এর বাংলা ভয়েস নামিয়েও শুনতে পারবেন।' } as any);
      }
      const female = synth
        .getVoices()
        .find((v) => v.lang.toLowerCase().startsWith(u.lang.slice(0, 2).toLowerCase()) && /female|woman/i.test(v.name));
      if (female) u.voice = female;
      this.turnMuteUntil = Date.now() + 60000;
      await new Promise<void>((resolve) => {
        u.onend = () => resolve();
        u.onerror = () => resolve();
        synth.speak(u);
      });
      this.turnMuteUntil = Date.now() + 400;
    } catch {
      // ignore
    }
  }

  private keepUserAudio(b64: string) {
    try {
      const bin = atob(b64);
      const pcm = new Int16Array(bin.length >> 1);
      for (let i = 0; i < pcm.length; i++) pcm[i] = (bin.charCodeAt(2 * i) | (bin.charCodeAt(2 * i + 1) << 8)) << 16 >> 16;
      this.liveUserChunks.push(pcm);
      this.liveUserSamples += pcm.length;
      while (this.liveUserSamples > 16000 * 20 && this.liveUserChunks.length > 1) this.liveUserSamples -= this.liveUserChunks.shift()!.length;
    } catch {
      // ignore
    }
  }

  private lastQuickBack = 0;
  private quickBack(heard: string) {
    // Dec 5 2026 (owner): "কাঁচপুরের ম্যাপটা চালু করো" in the fast live voice too → Maps live navigation at once
    const place = !inRoseDesktop() && wantsDirections(heard) ? directionsPlace(heard) : '';
    if (place && Date.now() - this.lastQuickBack > 4000) { this.lastQuickBack = Date.now(); this.emit({ type: 'phone_action', action: { action: 'web_search', site: 'directions', query: place } as any }); return; }
    const q = quickPhoneCommand(heard);
    if (q?.action !== 'close_opened' || Date.now() - this.lastQuickBack < 4000) return;
    this.lastQuickBack = Date.now();
    // Dec 3 2026 (owner): in the ROSE Windows app "ফিরে আসো" pauses the waz / video and brings ROSE back (pcBubble.ts)
    if (inRoseDesktop()) { pcBack(); return; }
    this.emit({ type: 'phone_action', action: { action: 'close_opened' } as any });
    // Dec 12 7:16 PM (owner: "ঠিক আছে বেরো" → she said "দরকার হলে রোজ বলে ডেকো"): coming back is not goodbye
    if (this.session && !this.closedByClient) { try { this.session.sendRealtimeInput({ text: '[App note, not his words] He asked to leave that app and come back: ROSE is on the screen again and still listening. Say one short line like "এই যে, ফিরে এলাম।" — never say goodbye or "ডেকো".' }); } catch { /* ignore */ } }
  }

  /** The reply started: if the user's Bangla words came out in other letters, write them again in Bangla. */
  private fixUserTranscript() {
    const heard = this.liveUserText.trim();
    this.liveUserText = '';
    if (!heard || !languageCode(this.language).startsWith('bn')) return;
    if (/[\u0980-\u09FF]/.test(heard)) return; // already Bangla
    if (!/[\u0900-\u097F\u0600-\u06FF]|[A-Za-zÀ-ÿ]{2,}/.test(heard)) return;
    const chunks = this.liveUserChunks;
    this.liveUserChunks = [];
    this.liveUserSamples = 0;
    if (!chunks.length) return;
    void this.turnTranscribe(pcmToWavBase64(chunks, 16000))
      .then((t) => {
        if (t && /[\u0980-\u09FF]/.test(t) && !this.closedByClient) this.emit({ type: 'input_fix', text: t });
      })
      .catch(() => undefined);
  }

  private onLiveMessage(message: any) {
    // 🔒 Dec 4 2026 12:03 (owner OK): add up what this talk costs (server key only → Admin › Money)
    const um = message?.usageMetadata;
    if (um) {
      this.usageIn += Number(um.promptTokenCount || 0);
      noteBase(Number(um.promptTokenCount || 0), !!this.resume); // 🔒 Dec 28 2026 (liveWindow.ts)
      for (const d of (Array.isArray(um.promptTokensDetails) ? um.promptTokensDetails : [])) if (String(d?.modality || '').toUpperCase() === 'AUDIO') this.usageInAudio += Number(d?.tokenCount || 0);
      this.usageOut += Number(um.responseTokenCount ?? um.candidatesTokenCount ?? 0);
      if (!this.usageStart) this.usageStart = Date.now();
    }
    { const su = message?.sessionResumptionUpdate; if (su?.resumable && su.newHandle) { this.resume = String(su.newHandle); this.resumeWho = this.speakerName; } } // 🔒 Dec 28 2026
    // 🔒 Dec 10 2026 18:20: Google says this talk will close soon → move to a fresh one when she is quiet
    if (message?.goAway && !this.swapping) { this.swapWanted = true; this.trySwapQuiet(0); }
    const content = message.serverContent;
    if (this.talkGate.holding && (content?.interrupted || content?.inputTranscription?.text)) this.wentOn(); // 🔒 Dec 28 2026
    if (content?.inputTranscription?.text) {
      if (this.soft.active && content.inputTranscription.text.trim()) { this.soft.end(); this.softMic = ''; this.gap.stop(); vtrace('his_words', content.inputTranscription.text.slice(0, 20)); this.emit({ type: 'interrupted' }); } // 🔒 Dec 31 2026 13:50 (falseStop.ts): it was him
      content.inputTranscription.text = fixLetters(content.inputTranscription.text, this.language); // 🔒 Dec 21 2026: Hindi letters → Bangla (txFix.ts)
      if (this.joinNext) { this.joinNext = false; if (this.turnHeard) content.inputTranscription.text = ' ' + content.inputTranscription.text.trimStart(); }
      if (this.quietTimer) { window.clearTimeout(this.quietTimer); this.quietTimer = null; }
      this.repeatFixed = false;
      this.liveUserText += content.inputTranscription.text;
      if (!this.turnHeard) vtrace('heard', content.inputTranscription.text.slice(0, 30), Date.now() - this.readyAt); // Dec 23 2026: first words heard, ms after ready
      this.turnHeard += content.inputTranscription.text; this.heardAt = Date.now();
      // 🔒 Dec 12 2026: a spoken MY ROSE BD bill ask → tell the model once which tool (billTool.ts)
      if (!this.billNoted && /বিল|ইনভয়েস|invoice/i.test(this.turnHeard) && /তৈরি|বানা|দেখা|পাঠা|make|send|show/i.test(this.turnHeard) && this.session && !this.closedByClient) {
        this.billNoted = true;
        try { this.session.sendRealtimeInput({ text: '[App note, not his words] He is asking about a MY ROSE BD bill / invoice (admin). Call the make_bill tool — for HIMSELF ("আমার নামে") or a sample use action bill_sample at once and ask nothing; when he names a shop and says SEND use action bill_send with bill_name at once and ask nothing; for a new bill of a buyer ask every missing fact first, one short question at a time; never open a page.' }); } catch { /* ignore */ }
      }
      // 🔒 Dec 27 2026 19:34 (owner): "কী অবস্থা, নতুন আপডেট আছে?" = our own work → the real numbers before she answers, once per turn (ourNews.ts)
      if (!this.ourNoted && this.session && !this.closedByClient) {
        if (this.ourTimer) window.clearTimeout(this.ourTimer);
        this.ourTimer = window.setTimeout(() => { // his whole sentence, a moment after the last word
          if (this.ourNoted || this.modelBusy || !isOurNews(this.turnHeard) || detectDigestAsk(this.turnHeard.trim())) return;
          this.ourNoted = true;
          try { this.session?.sendRealtimeInput({ text: ourNewsNote() }); } catch { /* ignore */ }
        }, 300);
      }
      // 🔒 Dec 12 2026 — ROSE 47: "রোজ" / "থামো" while she works inside another app → the job stops and she listens
      if (!this.jobStopNoted) {
        const heardNow = this.turnHeard;
        void import('./jobInterrupt').then((ji) => {
          if (this.jobStopNoted || !ji.stopJobIfCalled(heardNow)) return;
          this.jobStopNoted = true;
          // Dec 13 2026 20:26 (owner OK): on the PC she PAUSES and keeps the screen, then does what he says next
          const note = ji.lastStopPc
            ? '[App note, not his words] He called you while you were working on his PC, so the PC job is PAUSED (you still hold the screen). Do not say it finished. Say only "জি, বলুন", listen, then call pc_task with what he says now (go on = the earlier job). If he said ছেড়ে দাও, the screen is given back; just say ok.'
            : '[App note, not his words] He called you while you were working on his phone, so the job was STOPPED. Do not say it finished. Listen and answer what he says now, short.';
          if (this.session && !this.closedByClient) { try { this.session.sendRealtimeInput({ text: note }); } catch { /* ignore */ } }
        });
      }
      // 🔒 Dec 12 2026 (owner OK): a spoken spending line ("আজ বাজারে ২০০ টাকা খরচ হলো") → saved once per turn, 1.5 s after he stops
      if (!this.expenseNoted && this.session && !this.closedByClient) {
        if (this.expenseTimer) window.clearTimeout(this.expenseTimer);
        this.expenseTimer = window.setTimeout(() => {
          const heard = this.turnHeard;
          if (this.expenseNoted || /দোকান|অর্ডার|ইনভয়েস|বিল.*(তৈরি|বানা|পাঠা|দেখা)/.test(heard)) return;
          void import('./expenseTalk').then(async (ex) => {
            if (this.expenseNoted || !(ex.parseExpense(heard) || ex.isTotalAsk(heard))) return;
            this.expenseNoted = true;
            const said = await ex.expenseAnswer(heard).catch(() => null);
            if (said && this.session && !this.closedByClient) { try { this.session.sendRealtimeInput({ text: `[App note, not his words] Done in MY EXPENSES — tell him this in one short line: ${said}` }); } catch { /* ignore */ } }
          });
        }, 1500);
      }
      // 🔒 Dec 12 2026: a spoken order question (admin) → read the real order report and hand it to her once per turn
      if (!this.orderNoted && this.session && !this.closedByClient) {
        const heard = this.turnHeard;
        void import('./adminOrderAsk').then(async ({ isOrderAsk, adminOrderAnswer }) => {
          if (this.orderNoted || this.turnMind || !isOrderAsk(heard) || (mindOn() && asksFact(this.turnHeard || heard))) return; // 🔒 Dec 31 2026 12:43: he asked about addresses, the word "order" brought today's order report into it
          this.orderNoted = true;
          const rep = await adminOrderAnswer(heard).catch(() => null);
          if (rep && this.session && !this.closedByClient) { try { this.session.sendRealtimeInput({ text: `[App note, not his words] REAL order report from the shop data — say THIS, do not guess: ${rep}` }); } catch { /* ignore */ } }
        });
      }
      this.emit({ type: 'input_transcript', text: content.inputTranscription.text });
      diag.heard(content.inputTranscription.text);
    }
    // Dec 2 2026 (owner: after Maps directions "ব্যাগে আসো" — ROSE said she came back but stayed in Maps): "come back"
    // words bring ROSE to the front by themselves, whatever the live model does (quickOpenApp.ts, LOCKED)
    if ((content?.outputTranscription?.text || content?.modelTurn) && !this.vl && voiceOnlyOn()) {
      // Dec 6 2026: inside the trusted window the reply starts at once (no wait); the check still runs and stops it
      // only if the voice was clearly someone else's
      const turn: { st: 'wait' | 'ok' | 'no'; held: Array<() => void>; end?: () => void } = { st: ownerTrustedNow() || appTurn(this.turnHeard) ? 'ok' : 'wait', held: [] };
      this.vl = turn;
      if (!appTurn(this.turnHeard)) void isOwner(int16ToPcm(this.liveUserChunks.slice(-200))).then((ok) => {
        if (ok) { turn.st = 'ok'; const h = turn.held; turn.held = []; h.forEach((f) => f()); }
        else { turn.st = 'no'; turn.held = []; if (this.vl === turn) { this.turnMuted = true; this.emit({ type: 'interrupted' }); } }
        turn.end?.(); turn.end = undefined;
      });
    }
    if ((content?.outputTranscription?.text || content?.modelTurn) && this.liveUserText.trim()) this.quickBack(this.liveUserText);
    if (content?.outputTranscription?.text || content?.modelTurn) this.fixUserTranscript();
    // Dec 3 2026 12:48 (owner OK): while ROSE's waz / song plays on the PC (and the PC's own sound is taken out of the mic)
    // the LIVE voice answers only a sentence with her name or a clear video order; anything else (the waz itself,
    // people in the room) gets no reply — its sound and words are dropped (pcWake.ts)
    const outNow = Boolean(content?.outputTranscription?.text || content?.modelTurn);
    if (outNow && !this.modelBusy) { this.bargedIn = false; this.turnOutAt = Date.now(); if (isQuietTurn(this.turnHeard)) { this.turnMuted = true; this.turnGateDone = true; } } // 🔒 Dec 26 2026: a new answer begins (turnGate.ts)
    if (outNow && !this.turnGateDone && noWordsYet(this.turnHeard) && (appTurn(this.turnHeard) || !needsName())) {
      /* 🔒 Dec 26 2026: her turn after a job / app note, or his words are a moment late → she speaks (turnGate.ts) */
    } else if (outNow && !this.turnGateDone && this.modelBusy && Date.now() - this.turnOutAt > 1500) {
      this.turnGateDone = true; // his words came in the middle of her talk: she is not cut
    } else if (outNow && !this.turnGateDone) {
      this.turnGateDone = true;
      if (needsName()) {
        if (wakeOk(this.turnHeard)) wakeFilter(this.turnHeard); // pauses the video so she is heard
        else this.turnMuted = true;
      }
      if (strayWhileBusy(this.turnHeard) || (!this.jobStopNoted && strayInJob(this.turnHeard))) this.turnMuted = true; // Dec 6 2026: noise while a PC job runs // 🔒 Dec 30 2026 21:12: or a phone reply job (jobWords.ts)
      if (!this.turnMuted && isFragment(this.turnHeard, this.lastReply)) this.turnMuted = true; // 🔒 Dec 22 2026: a lone sound / half word is not a question (voiceFragment.ts)
      if (!this.turnMuted && !needsName() && roomTalk(this.turnHeard, this.convoAt)) {
        this.turnMuted = true;
        this.roomMuted += 1;
        if (this.roomMuted >= 3 && Date.now() - Math.max(this.convoAt, lastTalkAt()) > 120_000) { this.roomMuted = 0; try { window.dispatchEvent(new Event('rose-go-quiet')); } catch { /* ignore */ } }
      } else if (!this.turnMuted) { this.roomMuted = 0; touchTalk(); }
      if (this.turnMuted) { vtrace('muted', this.turnHeard.slice(0, 30) || 'no words'); if (this.modelBusy) this.emit({ type: 'interrupted' }); }
    }
    // 🔒 Dec 31 2026 11:34: his words (they can come a moment after her first sound) ask for a fact → the mind answers, not the quick voice
    if (outNow && !this.turnMind && !this.turnAds && !this.turnMuted && this.turnHeard.trim() && Date.now() - this.turnOutAt < 1500 && !appTurn(this.turnHeard) && mindOn() && asksFact(this.turnHeard)) this.toMind();
    // 🔒 Dec 28 2026 13:34: a new answer begins → is he really done, and is it "say it again" to clear words?
    if (outNow && !this.modelBusy && !this.turnMuted && this.turnHeard.trim() && !appTurn(this.turnHeard)) {
      const wait = pauseWait(this.turnHeard, Date.now() < this.tellingUntil);
      if (startsTelling(this.turnHeard)) this.tellingUntil = Date.now() + 75000;
      const probe = !this.repeatFixed && (clearWords(this.turnHeard) || (wordsIn(this.turnHeard).length >= 3 && clearWords(this.hisWords())));
      if (wait || probe) { this.voiceRun = 0; this.talkGate.begin(wait || (startsTelling(this.turnHeard) ? 1500 : 0), probe); }
    }
    const vlHold0 = (f: () => void) => { const v = this.vl; if (v && v.st === 'wait') v.held.push(f); else if (!v || v.st !== 'no') f(); };
    const words = (t: string) => t.toLowerCase().split(/[^\u0980-\u09FFa-z]+/).filter((w) => w.length > 1);
    if ((content?.outputTranscription?.text || content?.modelTurn) && !this.rep && !this.turnMuted && !appTurn(this.turnHeard)
      && Date.now() - this.lastReply.at < 60000 && /[?？]/.test(this.lastReply.text)) this.rep = { held: [], buf: '', done: false, at: Date.now() };
    // 🔒 Dec 27 2026 19:34 (owner): "বলো, আমি শুনছি" is not said again and again (promptOnce.ts): the first words are looked at before they are heard
    if (outNow && !this.rep && !this.turnMuted && !this.modelBusy && (this.swapWanted || (Date.now() - this.lastReply.at < 90000 && emptyPrompt(this.lastReply.text) && weakWords(this.turnHeard)))) this.rep = { held: [], buf: '', done: false, at: Date.now() + 500 };
    const repDecide = () => {
      const rp = this.rep;
      if (!rp || rp.done) return;
      rp.done = true;
      const a = words(rp.buf), b = new Set(words(this.lastReply.text));
      const same = a.length >= 3 && a.filter((w) => b.has(w)).length / a.length >= 0.75;
      if (same || this.promptAgain(rp.buf)) { this.turnMuted = true; rp.held = []; vtrace('said_before', rp.buf.slice(0, 40)); } else { const h = rp.held; rp.held = []; h.forEach((f) => vlHold0(f)); }
    };
    const vlHold = (f: () => void) => { const rp = this.rep; if (rp && !rp.done) rp.held.push(f); else vlHold0(f); };
    if (content?.outputTranscription?.text && this.rep && !this.rep.done) { this.rep.buf += content.outputTranscription.text; if (words(this.rep.buf).length >= 4) repDecide(); }
    // Dec 6 2026 (owner: "দেরিতে বলে"): the same-question check never holds her voice more than 0.7 s
    if (this.rep && !this.rep.done && Date.now() - (this.rep.at || 0) > 700) { const rp = this.rep; if (this.promptAgain(rp.buf)) repDecide(); rp.done = true; const h = rp.held; rp.held = []; h.forEach((f) => vlHold0(f)); }
    if (content?.outputTranscription?.text && !this.turnMuted) { const tx = content.outputTranscription.text; vlHold(() => this.emit({ type: 'output_transcript', text: tx })); }
    if (content?.outputTranscription?.text && !this.turnMuted) { this.convoAt = Date.now(); touchTalk(); this.roomMuted = 0; } // a real talk with her
    if (content?.outputTranscription?.text) { this.turnSaid += content.outputTranscription.text; if (!this.turnMuted) { this.spokenTotal += content.outputTranscription.text.length; this.lastSpokeAt = Date.now(); } }
    // 🔒 Dec 10 2026 16:25 (owner screen: ROSE said "আমি মিরাকে ডেকে দিচ্ছি" 3 times and nothing came): her OWN words
    // "…কে ডেকে দিচ্ছি" bring the agent on screen too
    for (const part of content?.modelTurn?.parts ?? []) {
      if (part.inlineData?.data && !this.turnMuted && (!this.bargedIn || this.soft.active)) { const d = part.inlineData.data; this.turnAudio++; this.gap.audio(String(d)); vlHold(() => this.emit({ type: 'audio', data: d })); }
    }
    if (content?.interrupted) { this.soft.end(); this.softMic = ''; this.gap.stop(); this.emit({ type: 'interrupted' }); }
    if (content?.outputTranscription?.text || content?.modelTurn) this.modelBusy = true;
    if (content?.interrupted || (content?.turnComplete && !this.soft.active)) this.bargedIn = false;
    if (this.noRepeatNote && (content?.generationComplete || content?.turnComplete)) this.sendNoRepeat(); // 🔒 Dec 28 2026
    if (content?.turnComplete && this.halfTurn) {
      // 🔒 Dec 28 2026 13:34: he had only paused; nothing was said and nothing is done yet, his words run on into the next part
      this.halfTurn = false; this.modelBusy = false; this.lastTurnEnd = Date.now(); this.rep = null; this.vl = null; this.turnAudio = 0; this.turnSaid = '';
      this.turnMuted = false; this.turnGateDone = false; this.liveUserText = '';
    } else if (content?.turnComplete) {
      // 🔒 Dec 22 2026 (owner, twice: "মিরাকে ডাকলে মিরা আসে, কোনো কথা বলে না"): if a reply came as words but NO voice
      // (seen after a speaker swap), she still SAYS it — in her own voice through the speech engine — and it is noted
      const said0 = this.turnSaid.trim();
      if (said0 && !this.turnMuted && this.turnAudio === 0) {
        vtrace('no_audio', `${this.speakerName}: ${said0.slice(0, 60)}`);
        void this.turnSpeak(said0);
      }
      this.turnAudio = 0;
      this.modelBusy = false;
      this.lastTurnEnd = Date.now();
      if (this.swapWanted) this.trySwap(0);
      repDecide();
      this.rep = null;
      if (this.turnSaid.trim() && !this.turnMuted) { this.lastReply = { text: this.turnSaid.trim(), at: Date.now() }; this.lastBy = this.speakerName; }
      this.liveUserChunks = [];
      this.liveUserSamples = 0;
      // MY VOICE: while his voice is still being checked, "turn complete" waits for the held reply (or its drop)
      const vlTurn = this.vl;
      this.vl = null;
      if (vlTurn && vlTurn.st === 'wait') vlTurn.end = () => this.emit({ type: 'turn_complete' });
      else this.emit({ type: 'turn_complete' });
      // 🔒 Dec 3 2026 (owner): a PC job said in LIVE voice that the model only TALKED about (no pc tool called) is run
      // here for real (pcRoute.ts, same as text chat and premium voice), and ROSE then says the real result
      if (this.turnMind) { this.talkLog.push({ who: 'HIM', text: this.turnHeard.trim() || this.turnMind, at: Date.now() }); this.turnSaid = ''; this.turnMind = ''; }
      const heard = this.turnMuted ? '' : this.turnHeard.trim();
      { const lk = heard ? lookFromWords(heard) : null; if (lk?.look) applyLook(lk); } // 🔒 Dec 31 2026 12:02: "পুরানো রূপে যাও" is done here too, whatever the voice did
      // 🔒 Dec 4 2026 (owner OK): ADMIN HEART in LIVE voice — after each turn a quiet note (no answer asked) tells ROSE
      // his mood, his way of talking and her own feeling now, so the next reply follows him (adminHeart.ts)
      if (heard && /FINAL REMINDER \(him\)/.test(this.systemInstruction)) {
        const now = Date.now();
        this.heartLog.push({ role: 'user', text: heard, timestamp: now - 1000 });
        if (this.turnSaid.trim()) this.heartLog.push({ role: 'assistant', text: this.turnSaid.trim(), timestamp: now });
        this.heartLog = this.heartLog.slice(-14);
        try {
          this.session?.sendClientContent(`[ROSE's own inner note — not his words, never answer or read it out]\n${adminHeartContext(this.heartLog as any)}`);
        } catch { /* ignore */ }
      }
      // 🔒 Dec 28 2026 11:14: what is open on his screen has changed → she is told quietly, between two turns (onScreen.ts)
      { const n = screenNews(!this.screenTold); this.screenTold = true; if (n && this.session && !this.closedByClient) { try { this.session.sendClientContent(`[ROSE's own inner note — not his words, never answer or read it out]\n${n}`); } catch { /* ignore */ } } }
      // 🔒 Jan 1 2027: PC pressed or ended in the middle of the talk → she is told (pcMode.ts)
      { const n = pcModeLine(); if (n !== this.pcTold) { this.pcTold = n; try { this.session?.sendClientContent(`[ROSE's own inner note — not his words, never answer or read it out]\n${n || 'PC MODE IS OFF now: jobs without the word পিসি are for the phone again.'}`); } catch { /* ignore */ } } }
      // 🔒 Dec 9 2026 21:45 (owner): said "…দিচ্ছি" on the PC but no job ran → she says so honestly (promiseCheck.ts)
      if (heard && !this.turnMuted) {
        const saidNow = this.turnSaid;
        void import('./promiseCheck').then((p) => p.watchPromise(heard, saidNow, (text) => {
          if (this.session && !this.closedByClient) { try { this.session.sendRealtimeInput({ text }); } catch { /* ignore */ } }
        })).catch(() => undefined);
      }
      // 🔒 Dec 31 2026 (owner): "দেখছি" with nothing looked up → the real facts of his business are given to her (businessKnow.ts)
      if (heard && !this.turnMuted) watchLook(heard, this.turnSaid, { alive: () => !!this.session && !this.closedByClient, spoke: () => this.spokenTotal, lastPut: () => this.gap.lastPut, note: (text) => { try { this.session?.sendRealtimeInput({ text }); } catch { /* the call ended */ } } });
      // 🔒 Dec 28 2026 11:03 (owner: "এঁকে বুঝাতে বলি, লেখা টাইপ করে দেয়"): asked for a drawing and there is none → it is really drawn (roseBoard.ts)
      if (heard && !this.turnMuted) watchBoard(heard, { alive: () => !!this.session && !this.closedByClient, note: (text) => { try { this.session?.sendRealtimeInput({ text }); } catch { /* the call ended */ } } });
      // 🔒 Dec 25 2026 (owner): "স্ক্রিনশট পাঠিয়ে দিচ্ছি" said but no tool called → it is really done (shotRescue.ts)
      if (heard && !this.turnMuted) watchShot(heard, this.turnSaid, {
        alive: () => !!this.session && !this.closedByClient,
        note: (text) => { try { this.session?.sendRealtimeInput({ text }); } catch { /* the call ended */ } },
        show: (text) => this.emit({ type: 'notice', text }),
      });
      { keepTalkAgent(); const c = !this.turnMuted && !this.swapWanted && !this.swapping && !onlyRose() ? saidCall(this.turnSaid, talkAgent() || 'rose') : null; if (c) { vtrace('said_call', c); setTalkAgent(c); } } // 🔒 Dec 31 2026 (callComes.ts): she said she calls her → it happens
      if (heard || this.turnSaid.trim()) {
        if (heard) { this.talkLog.push({ who: 'HIM', text: heard, at: Date.now() }); heardNow(heard); }
        if (this.turnSaid.trim() && !this.turnMuted) this.talkLog.push({ who: this.speakerName, text: this.turnSaid.trim(), at: Date.now() });
        this.talkLog = this.talkLog.slice(-60);
        // 🔒 Dec 28 2026 13:34: now and then the talk so far goes to her in writing (small room on the paid key, camera pictures push words out)
        if (++this.turnsTold >= (this.liveToken || this.freshFrame() ? 6 : 24)) { this.turnsTold = 0; const rc = talkRecap(this.talkLog); if (rc && this.session && !this.closedByClient) { try { this.session.sendClientContent(rc); } catch { /* ignore */ } } }
      }
      this.turnSaid = '';
      const calledPc = this.turnPc;
      const calledPhone = this.turnPhone;
      this.turnMuted = false;
      this.turnGateDone = false;
      this.turnHeard = '';
      this.billNoted = false;
      this.ourNoted = false;
      this.orderNoted = false;
      this.expenseNoted = false;
      this.jobStopNoted = false;
      this.turnPc = false;
      this.turnPhone = false;
      // Dec 4 2026 17:32 (owner): in the app ROSE opened (YouTube / Instagram / TikTok / Facebook), "… সার্চ করো" that the
      // model only answered in words is run for real there (currentApp.ts)
      // Dec 4 2026 (owner): "আজকের আপডেট" in LIVE voice → the real summary is read out (digestIntent.ts)
      const tasksTold = this.turnTasks; this.turnTasks = false;
      if (heard && !tasksTold && detectDigestAsk(heard)) {
        void digestAnswer().then((said) => {
          if (said && this.session && !this.closedByClient) {
            try { this.session.sendRealtimeInput({ text: `[App result, not his words] today's update from his own data: ${said}\nSay it now in short, warm spoken Bangla, every item, nothing added.` }); } catch { /* ignore */ }
          }
        }).catch(() => undefined);
      }
      // Dec 6 2026 00:45 (owner): "অ্যাডের কী অবস্থা" in LIVE voice → the real Facebook ad report is read out (adsIntent.ts)
      // Dec 6 2026 (owner): schedule a Page video by LIVE voice — the plan / result is written in the chat and said
      if (heard && !['personal', 'student'].includes(String(getTiyaMode() || '')) && (isScheduleAsk(heard) || hasPendingSchedule())) {
        void pageScheduleTurn(heard).then((said) => {
          if (!said) return;
          postReviewText(said);
          if (this.session && !this.closedByClient) { try { this.session.sendRealtimeInput({ text: `[App result, not his words] ${said}\nSay the important part of this in 2-3 short spoken Bangla sentences (page, video, time; for a plan ask him to say হ্যাঁ). Do not read the hashtags. Say ONLY what the text says: never promise an update, a reminder or anything else.` }); } catch { /* ignore */ } }
        }).catch(() => undefined);
      }
      // Dec 6 2026 21:12 (owner): clean-up by LIVE voice — the report / result is written in the chat and said shortly
      const cleanupLive = Boolean(heard && (isCleanupAsk(heard) || hasPendingCleanup()));
      if (heard && cleanupLive) {
        void cleanupTurn(heard).then((said) => {
          if (!said) return;
          postReviewText(said);
          if (this.session && !this.closedByClient) { try { this.session.sendRealtimeInput({ text: `[App result, not his words] ${said}\nSay it in 2-4 short spoken Bangla sentences: what each team member found (with the numbers) and, if there is something to delete, ask him to say হ্যাঁ (or হ্যাঁ with a number). Say ONLY what the text says; never say something is deleted unless the text says ✅.` }); } catch { /* ignore */ } }
        }).catch(() => undefined);
      }
      // Dec 6 2026 (owner): "সব চেক করো / রিভিউ দাও" in LIVE voice → real orders + ads, said with the review method
      if (heard && !cleanupLive && isReviewAsk(heard) && !['personal', 'student'].includes(String(getTiyaMode() || ''))) {
        void reviewData().then(({ ctx, text }) => {
          postReviewText(text); // always in writing too (voice may be off by now)
          if (ctx && this.session && !this.closedByClient) {
            try { this.session.sendRealtimeInput({ text: `[App result, not his words] ${ctx}\nSay this review now in short, warm spoken Bangla: the ⚠️ items first with their real numbers, 4-6 short sentences, then ask which to do first.` }); } catch { /* ignore */ }
          }
        }).catch(() => undefined);
      }
      const adsAskLive = heard && !this.turnAds && !cleanupLive && !isReviewAsk(heard) ? detectAdsAsk(heard) : null; // the AI's own ads_report wins
      this.turnAds = false;
      if (adsAskLive && !adsAskLive.run && !adsAskLive.job) {
        void adsAnswer(adsAskLive).then((said) => {
          if (said && this.session && !this.closedByClient) {
            try { this.session.sendRealtimeInput({ text: `[App result, not his words] his ad report from Facebook right now: ${sayCounts(said)}\nSay it now in short, warm spoken Bangla with the real numbers and status, nothing added; it is already checked, do not hand it to the team.` }); } catch { /* ignore */ }
          }
        }).catch(() => undefined);
      }
      // Dec 6 2026 11:06 (owner): a map / weather question by voice → the real answer (lifeAnswer.ts), said by ROSE
      if (heard && isLifeAsk(heard) && !pcFirstAsk(heard) && !this.turnMuted) {
        void lifeAnswer(heard).then((said) => {
          if (said && this.session && !this.closedByClient) {
            try { this.session.sendRealtimeInput({ text: `[App result, not his words] real map / weather data for "${heard}" right now:\n${said}\nSay this to him now in short, natural spoken Bangla with the real numbers; nothing invented.` }); } catch { /* ignore */ }
          }
        }).catch(() => undefined);
      }
      // 🔒 Dec 10 2026 (owner): "মিরাকে ডাকো" by voice → she comes on screen at once, whatever else the turn did
      const agentCalled = this.turnSwitched || this.turnLook; // 🔒 Dec 10 2026 16:57: the AI's own switch_speaker call (no word lists)
      this.turnSwitched = false;
      this.turnLook = false;
      const inApp = heard && !agentCalled && !calledPhone && !calledPc ? inAppSearch(heard) : null;
      if (inApp) {
        this.emit({ type: 'phone_action', action: inApp as any });
      } else if (heard && !agentCalled && !calledPc && !garbled(heard)) { // Dec 9 2026 20:18 (typed test: noise heard as words scrolled the page)
        void routePcMessage(heard).then((said) => {
          // Dec 9 2026 17:40 (owner: "ডাবল বলতেছে"): when ROSE already answered this turn with her own action, a job that
          // WORKED is not said a second time (a problem still is)
          if (said && calledPhone && /✅/.test(said)) return;
          if (said && this.session && !this.closedByClient) {
            try { this.session.sendRealtimeInput({ text: `[App result, not his words] pc job "${heard}" was run on his computer → ${said}. Say this real result in one short line.` }); } catch { /* ignore */ }
          }
        }).catch(() => undefined);
      }
    }

    for (const call of message.toolCall?.functionCalls ?? []) {
      toolRan();
      if (!this.turnMind && !this.turnMuted && this.turnHeard.trim() && !appTurn(this.turnHeard) && /^(business_look|shop_control|customer_inbox|my_tasks|brain_recall|look_in_sources|read_rose_guide)$/.test(call.name) && mindOn() && asksFact(this.turnHeard)) this.toMind(); // 🔒 Dec 31 2026 12:03: she took the wrong list before a word was said ("117 people today", it was 8)
      if (this.turnMind && /^(business_look|shop_control|think_deeply|customer_inbox|ads_report|my_tasks|brain_recall|look_in_sources|read_rose_guide|manage_ads)$/.test(call.name)) { this.sendTool(call.id, call.name, { ok: true, scheduling: 'SILENT', instruction: 'The app is already looking this up and gives you the answer in a moment. Say nothing now.' }); continue; } // 🔒 Dec 31 2026 (mindTurn.ts)
      // Dec 6 2026 10:10 (owner test): words heard broken (loud song in the room) never run a job or open anything
      if (garbled(this.turnHeard)) {
        this.sendTool(call.id, call.name, { ok: false, instruction: 'His words were not heard clearly (noise or music). Do nothing. Say only: "পরিষ্কার শুনিনি, আবার বলবেন?"' });
        continue;
      }
      // 🔒 Jan 1 2027 (his log 23:21:09): a lone "করো" left over from his last sentence changed the song
      if (/^(pc_control|pc_task)$/.test(call.name) && strayTail(this.turnHeard, pcAsked() || !!profileAsk || this.askedJustNow())) { this.sendTool(call.id, call.name, { ok: false, scheduling: 'SILENT', instruction: 'That was only the end of his last sentence, no new job. Do nothing, say nothing.' }); continue; }
      // Dec 3 12:48: while ROSE's video plays, a PC job heard from the waz itself (no name, no clear order) is not run
      if ((call.name === 'pc_control' || call.name === 'pc_task') && needsName() && !wakeOk(this.turnHeard)) {
        this.turnMuted = true;
        this.sendTool(call.id, call.name, { ok: false, instruction: 'Not for you (the video is playing and he did not call you). Say nothing.' });
        continue;
      }
      // 🔒 Dec 6 2026 01:40 (owner log: the PC was shut down twice after unclear words): a PC job that needs his YES
      // (shutdown, restart, send, delete…) runs only when his own words this turn really were a yes
      if ((call.name === 'pc_control' || call.name === 'pc_task') && (call.args as any)?.confirmed === true && !isTimedPc(call.args)
        && !/^\s*(হ্যাঁ|হা|হ্যা|হুম|জি|জ্বি|ঠিক আছে|ওকে|ok|okay|yes|করো|কর|দাও|দেও|করে দাও|কইরা দাও|গরো|গরি দেও|বন্ধ করো|পাঠাও|পাঠিয়ে দাও|পাঠায় দাও|send|চালাও|হ্যাঁ.{0,40}|জি.{0,30}|ঠিক আছে.{0,30})[\s!।.,]*$/i.test(this.turnHeard || '')) {
        this.sendTool(call.id, call.name, { ok: false, instruction: 'Nothing done: his answer was not a clear yes. Ask once more in a few words, e.g. "পরিষ্কার করে হ্যাঁ বা না বলুন।", and wait.' });
        continue;
      }
      // 🔒 Dec 26 2026 (owner's log 07:48: "নীল কালার আসো" → "ROSE-এ ফিরে আসছি…" and a PC job): "আসো" in a colour sentence is only her look
      if (/^(trigger_phone_action|pc_control|pc_task|phone_task|navigate_app)$/.test(call.name)) {
        const ask = lookFromWords(this.turnHeard) || (Date.now() - this.lookAskAt < 6000 && !this.turnHeard.trim() ? {} : null);
        if (ask) { this.sendTool(call.id, call.name, { ok: false, instruction: 'He only asked you to change your colour / look. No phone or PC job is needed. If change_look was not called yet, call it now; then one short warm Bangla line about your new look.' }); continue; }
      }
      { voiceJob(); touchTalk(); this.roomMuted = 0; heardNow(this.turnHeard); const old = staleJob(call.name, call.args as Record<string, unknown>, this.turnHeard); if (old) { vtrace('old_job', `${call.name}: ${this.turnHeard.slice(0, 40)}`); this.sendTool(call.id, call.name, { ok: false, instruction: old }); continue; } } // 🔒 Dec 26 2026 (freshAsk.ts)
      { const twice = sameJobAgain(call.name, call.args as Record<string, unknown>); if (twice) { vtrace('same_job', String(twice.status)); this.sendTool(call.id, call.name, twice); continue; } } // 🔒 Dec 27 2026 (sameJob.ts)
      if (call.name === 'change_look') { this.turnLook = true; this.lookAskAt = Date.now(); }
      { const wl = workLine(call.name, call.args); const now = Date.now(); if (wl && !(wl === lastWork.t && now - lastWork.at < 20000)) { lastWork.t = wl; lastWork.at = now; this.emit({ type: 'notice', text: wl }); } } // 🔒 Dec 10 2026 17:20: who is doing what, in the chat
      if (call.name === 'pc_control' || call.name === 'pc_task') this.turnPc = true; // call_big_rose: the same job went to the PC twice (21:38)
      { const job = forPc(call.name, call.args, this.turnHeard); if (job) { this.turnPc = true; this.jobAnswer(call.id, call.name, runPcJob('pc_task', { task: job })); continue; } } // 🔒 Jan 1 2027: PC pressed → a phone tool she picked runs on the PC
      if (call.name === 'trigger_phone_action') this.turnPhone = true;
      // Dec 5 2026 (owner): "ওকে একটা ভয়েস দাও" — a VOICE message, not a text one (voiceNote.ts; his YES first)
      if (call.name === 'trigger_phone_action' && /whatsapp_message|messenger_message/.test(String((call.args as any)?.action || '')) && (isVoiceAsk(this.turnHeard || '') || hasPendingVoiceNote())) {
        const id = call.id;
        void routeVoiceNote(isVoiceAsk(this.turnHeard || '') ? this.turnHeard || '' : 'হ্যাঁ').then((said) =>
          this.sendTool(id, call.name, { status: 'done', instruction: `Say exactly this to him in one short line, nothing else: ${said || 'কাকে ভয়েস পাঠাব? নামটা বলুন।'}` }));
        continue;
      }
      if (call.name === 'trigger_phone_action' && call.args) {
        const valid = validatePhoneAction(call.args);
        // 🔒 Dec 26 2026: replies to comments are written only when he asked for them (commentAsked.ts)
        if (valid?.action === 'open_app' && commentNotAsked(valid.app, [...this.talkLog.filter((x) => x.who === 'HIM').map((x) => x.text), this.turnHeard])) {
          this.sendTool(call.id, call.name, { ok: false, instruction: 'He did not ask for comment replies. Nothing was written. Answer what he really said, in one short line.' });
          continue;
        }
        if (valid) {
          // 🔒 Dec 12 2026 20:35 (owner: "আমি বলার সাথে সাথে যেন বলে আচ্ছা ঠিক আছে প্রথম ভিডিওতে রিপ্লাই কমেন্ট করে দিচ্ছি …
          // প্রত্যেকটা জিনিস যেন বলে এর পরে যায়"): a job that needs no yes starts only after her short "doing it" line
          // (when she has not said one yet this turn); at most 7 s wait
          const sayFirst = !requiresConfirmation(valid) && !this.turnSaid.trim();
          if (!sayFirst) this.emit({ type: 'phone_action', action: valid });
          else {
            const from = this.spokenTotal;
            const t0 = Date.now();
            const tick = () => {
              const spoke = this.spokenTotal > from;
              if ((spoke && Date.now() - this.lastSpokeAt > 1300) || Date.now() - t0 > 7000) this.emit({ type: 'phone_action', action: valid });
              else window.setTimeout(tick, 200);
            };
            window.setTimeout(tick, 400);
          }
          const startLine = 'FIRST say ONE short warm Bengali line that you are starting it, naming what (e.g. "আচ্ছা ঠিক আছে, প্রথম ভিডিওর কমেন্টগুলোতে রিপ্লাই দিচ্ছি।"); the phone starts right after your line. ';
          // Dec 4 2026 23:41 (owner: "ঠিক আছে চালায় দিলাম… এক কথা দুইবার বলে"): an instant job (song, app, search) is
          // already running — if she already said her line this turn she stays quiet, else one short line. Calls and
          // messages still wait for his yes as before.
          if (requiresConfirmation(valid)) this.sendTool(call.id, call.name, { status: 'awaiting_user_confirmation', prompt: getConfirmationPromptText(valid) });
          // 🔒 Dec 12 2026 (owner phone: "আটটার অ্যালার্ম বন্ধ করে দাও" → she said done, it was not): an alarm job tells the
          // truth only after the phone answers — the "Action result" note comes in a moment
          // Dec 12 7:16 PM (owner): Facebook comment jobs too — she said "করে দিচ্ছি" while the phone said it failed
          else if (valid.action === 'open_app' && /alarm|comment|reply|friend post|post \d+|video \d+/i.test(valid.app)) this.sendTool(call.id, call.name, { status: 'running', instruction: (sayFirst ? startLine : 'Say nothing now. ') + 'Do NOT say it is done yet; in a while an "Action result" note comes — then say ONLY what it says, in one short line.' });
          else this.sendTool(call.id, call.name, this.turnSaid.trim()
            ? { status: 'done', instruction: 'Done on his phone. You ALREADY told him in this turn — do not say it again. Say nothing now.' }
            : { status: 'starting', instruction: startLine + 'Say it once only.' });
        } else {
          this.sendTool(call.id, call.name, { status: 'invalid_action' });
        }
      } else if (call.name === 'navigate_app' && call.args) {
        const nav = validateNavigateToolArgs(call.args);
        if (nav) {
          this.emit({ type: 'navigate', command: nav });
          this.sendTool(call.id, call.name, { status: 'navigated', message: (nav as any).confirmBn });
        } else this.sendTool(call.id, call.name, { ok: false, instruction: 'That page was not opened. Answer what he really said now.' });
      } else if (call.name === 'save_item') {
        const id = call.id;
        const told = () => this.turnSaid.trim().length > 12; const before = told();
        void runSaveItem(call.args).then((resp) => this.sendTool(id, 'save_item', savedForLive(resp, before || told()))); // 🔒 Dec 28 2026: told once (remindOnce.ts)
      } else if (call.name === 'business_look') {
        const id = call.id;
        if (mindOn()) this.jobAnswer(id, 'think_deeply', mindFirst('business_look', call.args, this.turnHeard, this.talkNow()).then((m) => m || runBusinessLook({ question: this.turnHeard, ...(call.args || {}) }))); // 🔒 Dec 31 2026 10:00
        else void runBusinessLook({ question: this.turnHeard, ...(call.args || {}) }).then((x) => this.sendTool(id, 'business_look', x)); // 🔒 Dec 31 2026
      } else if (call.name === 'make_bill') {
        const id = call.id;
        this.jobAnswer(id, 'make_bill', runBillTool(call.args || {}));
      } else if (call.name === 'shop_control') {
        chartToo(this.turnHeard || '', 'shop_control'); // 🔒 Dec 28 2026 (roseBoard.ts)
        const id = call.id;
        this.jobAnswer(id, 'shop_control', mindFirst('shop_control', call.args, this.turnHeard, this.talkNow()).then((m) => m || runShopTool(call.args))); // 🔒 Dec 31 2026 10:00
      } else if (call.name === 'take_screenshot') {
        const id = call.id;
        this.jobAnswer(id, 'take_screenshot', strayInJob(this.turnHeard) ? Promise.resolve({ ok: false, message: 'NOT DONE: that was not his voice. Say nothing, the comment job goes on.' } as Awaited<ReturnType<typeof runShotTool>>) : runShotTool(call.args), (r) => { const show = shotChatLine(r); if (show) this.emit({ type: 'notice', text: show }); });
      } else if (call.name === 'customer_inbox') {
        const id = call.id;
        this.jobAnswer(id, 'customer_inbox', runCustomerInbox(call.args), (r) => { const show = inboxChatLine(r); if (show) this.emit({ type: 'notice', text: show }); }); // the exact message is also written in the chat
      } else if (call.name === 'pc_control') {
        const id = call.id;
        this.jobAnswer(id, 'pc_control', runPcJob('pc_control', call.args as any));
      } else if (call.name === 'pc_task') {
        const id = call.id;
        // Dec 3 10:13 (owner): ROSE asked which Gmail; the model sometimes calls again without his choice → take it from his words
        const args: any = { ...(call.args || {}) };
        if (!args.profile && profileAsk && Date.now() - profileAsk.at < 180000) args.profile = bestProfile(this.turnHeard || '', profileAsk.options) || undefined;
        this.jobAnswer(id, 'pc_task', runPcJob('pc_task', args));
      } else if (call.name === 'phone_task') {
        const id = call.id;
        this.jobAnswer(id, 'phone_task', runPhoneAgent(call.args));
      } else if (call.name === 'show_shops') {
        this.sendTool(call.id, call.name, runShowShops(call.args));
      } else if (call.name === 'my_tasks') {
        const id = call.id; this.turnTasks = true;
        void runMyTasks(call.args as Record<string, unknown>).then((r) => this.sendTool(id, 'my_tasks', r)); // 🔒 Dec 28 2026 (myTasks.ts)
      } else if (call.name === 'manage_ads') {
        const id = call.id; this.turnAds = true;
        this.jobAnswer(id, 'manage_ads', runManageAds(call.args as Record<string, unknown>, () => ({ at: this.heardAt, text: this.turnHeard }))); // 🔒 Dec 28 2026 (manageAds.ts)
      } else if (call.name === 'look_in_sources') {
        const id = call.id;
        this.jobAnswer(id, 'look_in_sources', runResearch(call.args as Record<string, unknown>).then(({ links: _l, ...r }) => r)); // 🔒 Dec 28 2026 14:53 (roseResearch.ts)
      } else if (call.name === 'think_deeply') {
        const id = call.id; // 🔒 Dec 28 2026 13:57 (deepThink.ts): she says she is thinking, the answer comes a moment later
        this.jobAnswer(id, 'think_deeply', runDeepThink(call.args as Record<string, unknown>, this.talkNow()));
      } else if (call.name === 'draw_board') {
        const id = call.id;
        void runBoard(call.args as Record<string, unknown>).then((r) => this.sendTool(id, 'draw_board', r)); // 🔒 Dec 28 2026 (roseBoard.ts)
      } else if (call.name === 'end_talk') {
        this.sendTool(call.id, call.name, closeByWords(this.turnHeard) ? { ok: true, instruction: CLOSED_NOTE } : runEndTalk(this.turnHeard)); // 🔒 Dec 28 2026: "এটা কেটে দাও" with a chart open = the chart
      } else if (call.name === 'ads_report') {
        this.turnAds = true;
        const id = call.id;
        this.jobAnswer(id, 'ads_report', runAdsReport(call.args));
      } else if (call.name === 'learn_my_voice') {
        // 🔒 Dec 11 2026: ROSE learns his voice (voicePrint.ts); when done she says so through the live talk
        this.sendTool(call.id, call.name, runVoiceLearn(call.args, (ok) => {
          if (this.session && !this.closedByClient) { try { this.session.sendRealtimeInput({ text: ok ? '[App note, not his words] His voice is learned and saved on this device. Tell him in one short warm line: এখন থেকে আপনার কণ্ঠ চিনব, টিভি বা অন্যের কথা কম ধরব।' : '[App note, not his words] Not enough of his voice was heard. Ask him in one line to say "আমার কণ্ঠ শেখো" again and talk for 20 seconds.' }); } catch { /* closed */ } }
        }));
      } else if (call.name === 'change_look') {
        const lk = runLookTool(call.args);
        // 🔒 Dec 26 2026: she already said it in this turn → the answer is taken in quietly (no second telling); else she says it now
        this.sendTool(call.id, call.name, this.turnSaid.trim() && lk.ok ? { ...lk, scheduling: 'SILENT', instruction: 'Done, and you have already told him. Say nothing more.' } : lk);
      } else if (call.name === 'switch_speaker') {
        // 🔒 Dec 10 2026 16:57 (owner): the AI understood he wants someone else → she comes on screen (App restarts the voice as her)
        this.turnSwitched = true;
        this.sendTool(call.id, call.name, runSwitchSpeaker(call.args));
      } else if (call.name === 'read_rose_guide') {
        // 🔒 Dec 9 2026 (owner OK "খরচ কমাও"): the guide file for this question, only when it is needed
        this.sendTool(call.id, call.name, runRoseGuide(call.args, /FINAL REMINDER \(him\)/.test(this.systemInstruction)));
      } else if (call.name === 'find_place') {
        // 🔒 Dec 14 2026 (owner): live Google search for places / viral food spots (placeSearch.ts)
        const id = call.id;
        this.jobAnswer(id, 'find_place', runPlaceSearch(call.args));
      } else if (call.name === 'brain_recall' || call.name === 'brain_remember') {
        const id = call.id;
        const name = call.name;
        void runBrainTool(name, call.args).then((resp) => this.sendTool(id, name, resp));
      } else if (call.name === 'get_latest_motivation') {
        const token = call.id || `mot-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
        const timer = setTimeout(() => {
          const entry = this.pendingMotivation.get(token);
          if (!entry) return;
          this.pendingMotivation.delete(token);
          this.sendTool(entry.callId, entry.name, { found: false, message: 'এখনো কোনো প্রকাশিত মোটিভেশন পাওয়া যায়নি।' });
        }, 3500);
        this.pendingMotivation.set(token, { callId: call.id, name: call.name || 'get_latest_motivation', timer });
        this.emit({ type: 'request_latest_motivation', callId: token, name: call.name });
      }
    }
  }

  send(raw: string) {
    let msg: any;
    try {
      msg = JSON.parse(String(raw));
    } catch {
      return;
    }
    if (msg.type === 'start') {
      const primary = msg.model || DEFAULT_LIVE_MODELS[0].id;
      const candidates =
        msg.autoFallback && Array.isArray(msg.fallbackModels)
          ? [primary, ...msg.fallbackModels.filter((m: string) => m !== primary)]
          : [primary];
      this.language = String(msg.language || 'Bengali');
      this.startArgs = { apiKey: String(msg.apiKey || '').trim(), models: candidates, baseVoice: String(msg.baseVoice || msg.voiceName || 'Zephyr'), sys: msg.systemInstruction || 'You are ROSE.', name: String(msg.yourName || '') };
      dropStaleAgent();
      this.speakerName = AGENTS_NAME(talkAgent() || 'rose');
      this.watchSpeaker();
      void this.connect(String(msg.apiKey || '').trim(), candidates, msg.voiceName || 'Zephyr', msg.systemInstruction || 'You are ROSE.');
    } else if (msg.type === 'motivation_response' && msg.callId && this.session) {
      const pending = this.pendingMotivation.get(msg.callId);
      if (pending) {
        clearTimeout(pending.timer);
        this.pendingMotivation.delete(msg.callId);
        const post = msg.post;
        this.sendTool(
          pending.callId,
          pending.name,
          post && String(post.body || '').trim()
            ? {
                found: true,
                title: String(post.title || '').trim() || 'Motivation',
                body: String(post.body).trim(),
                instruction: 'Read this published motivation post warmly to the user in Bengali.',
              }
            : { found: false, message: 'এখনো কোনো প্রকাশিত মোটিভেশন পাওয়া যায়নি।' },
        );
      }
    } else if (msg.type === 'audio' && msg.data && this.turnMode) {
      this.onTurnAudio(String(msg.data));
    } else if (msg.type === 'text' && msg.text && this.turnMode) {
      void (async () => {
        this.turnBusy = true;
        try {
          const res = await handle('/api/gemini/chat', this.apiKey, {
            message: String(msg.text),
            image: this.freshFrame(),
            history: this.turnHistory.slice(-24),
            systemInstruction: this.systemInstruction,
          });
          const data = res.json as any;
          if (data?.ok && data.text) {
            this.emit({ type: 'output_transcript', text: data.text });
            await this.turnSpeak(String(data.text));
            this.emit({ type: 'turn_complete' });
          }
        } finally {
          this.turnBusy = false;
        }
      })();
    } else if (msg.type === 'audio' && msg.data && this.session) {
      this.keepUserAudio(String(msg.data));
      const gated = this.gateNoise(String(msg.data));
      if (gated) this.session.sendRealtimeInput({ audio: { data: gated, mimeType: 'audio/pcm;rate=16000' } });
    } else if (msg.type === 'text' && msg.text && this.session) {
      // Dec 6 2026 10:35 (owner test: typed "স্ক্রিনশট নাও / আওয়াজ বাড়াও / গুগলে খোঁজো / অ্যাডের কী অবস্থা" while the
      // live voice was on → the live model only TALKED ("বাড়িয়ে দিচ্ছি") and nothing ran). A typed message now goes the
      // same way as the text chat first: a PC job or the ad report runs for real, then ROSE says that real result.
      const typed = String(msg.text);
      // Dec 23 2026: an app's own note (e.g. the owner's face matched) goes straight to the model, never to PC / ads routing
      if (/^\[App note/.test(typed)) { try { this.session.sendRealtimeInput({ text: typed }); } catch { /* ignore */ } return; }
      void (async () => {
        let said: string | null = null;
        let kind = 'pc job';
        try {
          const ask = detectAdsAsk(typed);
          if (ask && !ask.job) { said = await adsAnswer(ask); kind = 'ad report from Facebook'; }
          if (!said && isLifeAsk(typed) && !pcFirstAsk(typed)) { said = await lifeAnswer(typed); kind = 'map / weather lookup'; }
          if (!said) { const { billConversation } = await import('./billTool'); const b = await billConversation(typed).catch(() => null); if (b) { said = b; kind = 'bill step'; } }
          if (!said) { const { adminOrderAnswer } = await import('./adminOrderAsk'); const o = await adminOrderAnswer(typed).catch(() => null); if (o) { said = o; kind = 'real order report from the shops'; } }
          if (!said && !/দোকান|অর্ডার|ইনভয়েস|বিল.*(তৈরি|বানা|পাঠা|দেখা)/.test(typed)) { const ex = await import('./expenseTalk'); if (ex.parseExpense(typed) || ex.isTotalAsk(typed)) { const e = await ex.expenseAnswer(typed).catch(() => null); if (e) { said = e; kind = 'his own spending list (MY EXPENSES)'; } } }
          if (!said) said = await routePcMessage(typed);
        } catch { said = null; }
        if (!this.session || this.closedByClient) return;
        try {
          if (said) this.session.sendRealtimeInput({ text: `[App result, not his words] he TYPED: "${typed}". The ${kind} already ran for real → ${said}. Say only this real result in one short spoken Bangla line; do not call any tool for it again.` });
          else if (/বিল|ইনভয়েস|invoice/i.test(typed)) {
            // 🔒 Dec 12 2026 (owner): "শাদ সদাই নামে একটা বিল তৈরি করো" → MY ROSE BD bill (billTool.ts), never a page or a document
            this.session.sendRealtimeInput({ text: `${typed}\n[App note, not his words] This is a MY ROSE BD bill / invoice (admin). Call the make_bill tool now (bill_name = the buyer or shop he named; action bill_show / bill_send / bill_list for those). Do NOT open any page. bill_make itself tells you which fact to ask him next — ask one short question at a time; never guess the amount or how he was paid.` });
          } else this.session.sendRealtimeInput({ text: typed });
        } catch { /* ignore */ }
      })();
    } else if (msg.type === 'video' && msg.data) {
      // Camera frame: kept for standard voice, streamed to live voice
      this.lastFrame = String(msg.data);
      this.lastFrameAt = Date.now();
      if (this.session && !this.turnMode) {
        try {
          this.session.sendRealtimeInput({ video: { data: msg.data, mimeType: 'image/jpeg' } });
        } catch {
          // ignore a dropped frame
        }
      }
    } else if (msg.type === 'stop') {
      this.closedByClient = true;
      this.closeSession();
    }
  }

  close() {
    if (this.readyState === 3) return;
    if (this.onSpeakerEvt) { try { window.removeEventListener('rose-agent-stage', this.onSpeakerEvt); } catch { /* ignore */ } this.onSpeakerEvt = null; }
    this.closedByClient = true;
    this.closeSession();
    this.readyState = 3; // CLOSED
    try {
      this.onclose?.(new CloseEvent('close'));
    } catch {
      // ignore
    }
  }
}

/** Live voice connection that works everywhere (Vercel, Android app, PC). */
export function createLiveSocket(): WebSocket {
  return new LocalLiveSocket() as unknown as WebSocket;
}
