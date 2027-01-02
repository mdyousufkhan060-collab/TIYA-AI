import { chatErrorLine } from './lib/chatErrorLine';
import { askDone, lostAsk, openAsk } from './lib/pendingAsk'; // 🔒 Dec 31 2026 12:52: a typed question is not lost when ROSE loads a new version
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { prepareCommentJob, replyEndNote, offerWaiting, takeOfferYes } from './lib/commentPrep';
import { staying, hereInstead, noteStep, plainReport, STAY_NOTE, stayAfterReplies } from './lib/stayThere'; // 🔒 Dec 30 2026 12:20: she stays on that screen
import { commentJobBusy, replyChainNext, isCommentJob, commentJobStart, commentJobEnd, noteOwnOpen, shouldRetryAsMine, openFirstIfNeeded, autoCommentAction, lastCommentJobAt } from './lib/replyChain';
import { afterOpen } from './lib/phoneEyes'; // 🔒 Dec 26 2026
import { asksCommentReplies } from './lib/replyRequest';
import AdminBillAsk from './components/admin/AdminBillAsk';
import BillViewer from './components/admin/BillViewer';
import { spokenName } from './utils/spokenName';
import { useBackHandler } from './lib/backStack';
import './lib/oneGmail'; // 🔒 Jan 1 2027: another Gmail = the page starts again
import { startMorningReport } from './lib/morningReport';
import { keepFrame, clearFrame } from './lib/cameraLook';
import { useCameraFirst } from './lib/cameraFirst';
import { closeByWords } from './lib/onScreen';
import { PhoneOnPcStrip } from './components/PcMode';
import { setSettingsDialect } from './utils/roseFiles/dialects';
import { useMicLevel } from './lib/micLevel';
import { createPortal } from 'react-dom';
import { Session } from '@supabase/supabase-js';
import { cleanOwnerTitle, fixBanglaMarks } from './utils/roseFiles/ownerName';
import { supabase } from './lib/supabase';
import { brainContext } from './lib/brain';
import {
  ChatMessage,
  ErrorLogEntry,
  MainTab,
  MemoryItem,
  MotivationPost,
  NotificationItem,
  PhoneAction,
  SettingsPageId,
  TiyaSettings,
  UserProfile,
} from './types/tiya';
import {
  appendErrorLog,
  clearAllChatsStorage,
  clearErrorLog,
  groupMessagesIntoChatSessions,
  loadChats,
  loadErrorLog,
  loadMemories,
  loadSettings,
  saveChats,
  saveMemories,
  saveSettings,
} from './utils/storage';
import {
  calculateAge,
  getCachedBirthYear,
  parseUseReplyResult,
  ReplyUsageDecision,
  setCachedBirthYear,
} from './utils/authErrors';
import { buildTiyaSystemPrompt, isTiyaOwnerEmail } from './utils/prompts';
import { useIrisCall } from './hooks/useIrisCall';
import { useIrisArrive } from './hooks/useIrisArrive';
import {
  executePhoneAction,
  openTracked,
  extractActionFromText,
  getConfirmationPromptText,
  requiresConfirmation,
  normalizeSearchSite,
  stripToolLines,
} from './utils/phoneActions';
import {
  NavigationCommand,
  parseNavigationCommand,
  validateNavigateToolArgs,
} from './utils/tiyaNavigation';
import {
  formatMotivationReplyBn,
  hasBengaliScript,
  isMotivationRequest,
} from './utils/motivation';
import { useTiyaLiveVoice } from './hooks/useTiyaLiveVoice';
import { pingCommunity } from './components/site/RoseCommunity';
import { canDoHint } from './utils/roseFiles/canDoHint';
import { placeHint } from './utils/roseFiles/places'; // 🔒 Jan 1 2027: Bangladesh and the world
import { adsHowHint } from './utils/roseFiles/adsHowHint'; // Dec 6 2026: ads how-to → full guide next to the question
import { getTiyaMode } from './utils/modeContext';
import { AppUpdatePage, HelpFeedbackPage, UpdatePopup } from './components/beta/BetaPages';
import { usePremiumVoice } from './hooks/usePremiumVoice';
import { TeamChecklist } from './components/settings/TeamChecklist';
import { SettingsShell } from './components/settings/SettingsShell';
import { HowToSetupPage } from './components/settings/HowToSetupPage';
import { ForgotPasswordFlow, usePwResetFlag } from './components/auth/ForgotPasswordFlow';
import { LoginScreen } from './components/auth/LoginScreen';
import { BusinessLockCard } from './components/premium/BusinessLockCard'; // 🔒 Dec 14 2026 business lock
import { checkBusinessLock, clearBusinessLock, forgetLockedSignOut, markLockedSignOut, takeLockedSignOut, type LockState } from './lib/businessLock';
import { stopWake } from './lib/roseWake';
import { AgeCheckScreen } from './components/auth/AgeCheckScreen';
import { OnboardingScreen } from './components/auth/OnboardingScreen';
import { HomeScreen } from './components/HomeScreen';
import { useRafiPhoneHome } from './hooks/useRafiPhoneHome';
import { PhoneHome } from './components/home/PhoneHome'; // 🔒 Dec 20 2026 (owner OK): new phone home
import { LookHome } from './components/look/LookHome'; // 🔒 Dec 25 2026 (owner OK): coloured look, or the old NeonHome (roseLook.ts)
// 🔒 Dec 22 2026 (owner OK, phone-home-demo-10): neon home
import { CameraPreview, type CameraFacing } from './components/CameraPreview';
import { ChatScreen } from './components/ChatScreen';
import { NeonNav } from './components/nav/NeonNav'; // 🔒 Dec 22 2026 (owner OK): same bottom bar as the neon home
import { NotificationsSheet } from './components/NotificationsSheet';
import { AdminScreen } from './components/admin/AdminScreen';
import { PanelTheme } from './components/desktop/PanelTheme'; // Dec 18 2026: PC pages follow ☀ / 🌙
import { MotivationScreen } from './components/admin/MotivationScreen';
import { SettingsHub } from './components/settings/SettingsHub';
import { ConnectionsPage } from './components/settings/ConnectionsPage';
import { VoiceLanguagePage } from './components/settings/VoiceLanguagePage';
import { useStyleRestart } from './hooks/useStyleRestart';
import { NewsLiveView } from './components/news/NewsLiveView';
import { newsAsk, newsFromVoice, openNewsView } from './lib/newsLive';
import { ChatsMemoryPage } from './components/settings/ChatsMemoryPage';
import { PremiumPage, isProfilePremium } from './components/settings/PremiumPage';
import { premiumUse, PREMIUM_CHANGED } from './lib/premiumSwitch';
import { useServerAiSwitch } from './lib/serverAiSwitch';
import { setOwnKeys } from './lib/ownKeyVoice';
import { setSpareKeys } from './lib/freeTakesOver'; // 🔒 Dec 27 2026
import { freeOverText, keyKind, setKeyNow } from './lib/whichKey'; // 🔒 Dec 27 2026
import { premiumChat, setServerAllowed } from './lib/premium';
import { RoseTalkingFace } from './components/RoseTalkingFace';
import { asksHangupHome, asksMicMute, asksVoiceStop, goPhoneHome, muteMicByVoice, stopGoesHome } from './lib/voiceHandsFree';
import { HEARING_RULE } from './lib/hearingRule';
import { LEARN_RULE } from './lib/learnRule';
import { ShopShowcase } from './components/desktop/ShopShowcase';
import { fastVoiceAllowed, getLiveToken, payLiveMinute, warmLiveToken } from './lib/liveToken';
import { detectShopAsk, detectStoreOpen, shopPlainLine } from './lib/shopIntent';
import { detectAdsAsk, adsAnswer } from './lib/adsIntent';
import { staffTurn } from './lib/staffIntent';
import { detectDigestAsk, digestAnswer } from './lib/digestIntent';
import { runShopTool } from './lib/shopTool';
import { asksVideoUpload } from './lib/videoUpload';
import { fixHeard } from './lib/sttFix';
import { asksStory } from './lib/storyTeam';
import { FB_RETURN_PATH, finishFbConnect } from './lib/fbConnect';
import { catchReplyMode, getReplyMode, replyModeLine, setReplyMode } from './lib/replyMode';
import { speakText } from './lib/feedback';
import { useOwnerAlerts } from './hooks/useOwnerAlerts';
import { useInboxVoice } from './hooks/useInboxVoice';
import { useTrialEndAlerts } from './hooks/useTrialEndAlerts';
import { useKeyOwner } from './hooks/useKeyOwner';
import { logoutHere } from './lib/logoutHere'; // 🔒 Jan 2 2027 18:20
import { useShopKeySync } from './hooks/useShopKeySync'; // 🔒 Dec 14 2026: own key → shop chat (server)
import { useAdminJournal } from './hooks/useAdminJournal'; // 🔒 Dec 15 2026: ROSE's diary about the admin
import { doJump, jumpOf } from './lib/notifyJump';
import { startPushBridge } from './lib/pushBridge';
import { startVoiceIdle } from './lib/voiceIdle'; // 🔒 Dec 14 2026: bell tap → orders / inbox
import { useShieldVoice } from './hooks/useShieldVoice';
import { MyAccountPage } from './components/settings/MyAccountPage';
import {
  AboutGuidePage,
  PhoneControlPage,
} from './components/settings/AboutLookPhonePages';
import { PrivacyControlsPage } from './components/settings/DeveloperPrivacyPages';
import { WorkspacePage } from './components/workspace/WorkspacePage';
import { getSpeechRecognitionLang } from './utils/transcriptBuffer';
import { PcControlPage } from './components/desktop/PcControl';
import { DesktopAllow } from './components/desktop/DesktopAllow';
import { startBallColor } from './lib/ballColor';
import { startBubbleBridge, setMicRest, micResting, pcMediaPause } from './lib/pcBubble';
import { cloudSource, localSource } from './lib/oneRose'; // 🔒 Dec 27 2026: one ROSE, one talk
import { startPcBattery } from './lib/pcBattery';
import { startRoseWake, listenForName, setVoiceStateGetter, wakeCheckNow } from './lib/roseWakeBridge';
import { startBubbleOnMinimize } from './lib/pcBubbleAuto';
import { isQuietOrder, quietOn, setQuiet } from './lib/quietMode';
import { correctLast, isCorrection, loadHabits, noteHabit } from './lib/habits';
import { echoAllActive } from './lib/echoAll';
import { setLastReply } from './lib/lastReply';
import { PcCare } from './components/desktop/PcCare';
import { SmartCarePage } from './components/settings/SmartCarePage';
import { ScanLearnPage } from './components/settings/ScanLearnPage';
import { DailyRouter, DAILY_PAGES } from './components/daily/DailyRouter';
import { mayLeave, STAY_HERE, toTheLast } from './lib/replyMore'; // 🔒 Dec 30 2026
import { noNewLine, orderOf } from './lib/jobWords'; // 🔒 Dec 30 2026 21:12: a stray word never ends a reply job
import { AGAIN_MS, AGAIN_NOTE, heSends, heSendsResult } from './lib/playSend';
import { setUserMode } from './lib/userMode';
import { ourPage, setOnlyRose } from './lib/onlyRose'; // 🔒 Dec 30 2026: Personal / Student have ROSE alone
import { startAlarmSync } from './lib/phoneAlarms';
import { startCareSync } from './lib/smartCare';
import { PcLiteHome, PcLiteSide, usePcLight, type PcLiteNav } from './components/desktop/PcLite';
import { PcBizMenu } from './components/desktop/PcBizMenu';
import { AgentArrive } from './components/AgentArrive';
import { ShowOnceReview } from './components/settings/ShowOnceReview'; // 🔒 Dec 28 2026 (owner OK): SHOW ONCE
import { RoseBoard } from './components/board/RoseBoard';
import { LookStage } from './components/look/LookStage'; // 🔒 Dec 25 2026 (owner OK): entry scenes; old look = AgentStage
import { agentPersona, agentTop, talkAgent, AGENT_VOICE } from './lib/agentTalk';
import { usePanelLight } from './hooks/usePanelLight';
import { LookPcHome } from './components/look/LookPcHome'; // 🔒 Dec 22 2026: neon PC home
import { DESKTOP_NAV_ITEMS, DesktopNav, DesktopRosePanel, DesktopSideNav, DesktopTab, DesktopTeam, DesktopTopBar } from './components/desktop/DesktopHub';
import { PcMenu } from './components/desktop/PcMenu';
import { SiteSyncLine } from './components/workspace/SiteSyncLine';
import { WriterPanel } from './components/desktop/WriterPanel';
import { agentById, parseAgentCommand, runAgentTask, taskTag } from './lib/agents';
import { syncBrainFiles } from './utils/roseBrainFiles';
import { useCompanionLearn } from './hooks/useCompanionLearn';
import { rememberPickedStore } from './utils/pickStore';
import { isVoiceText, stripVoiceTag } from './lib/voiceTag';
import { sendVoiceNow } from './lib/voiceNote';
import { clearWantRose, markWantRose, ownerPicked, setOwnerPicked, wantsRose } from './lib/openRose';
import { clearModeContext, refreshModeContext, refreshParcelsContext } from './utils/modeContext';
import { openInChrome, pcJobBusy } from './lib/pcAgent';
import { watchPhone } from './lib/workNow'; // 🔒 Dec 27 2026: WORKING NOW card
import { isPcApp } from './lib/pcVad';
import { WEATHER_Q, weatherNow } from './lib/weatherNow';
import { pickDoorShop } from './lib/stayInAdmin'; // 🔒 Dec 24 2026
import { NATIVE, SHOP_DOOR } from './lib/twoDoors'; // 🔒 Dec 31 2026: ROSE and a shop's admin never open into each other

function makeId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

/** A long phone-action result (a screen with 30+ buttons) becomes one short line in the chat. */
function shortActionNote(text: string): string {
  // 🔒 Dec 27 2026 (owner's screenshot): the app's English notes for ROSE are never shown in the card
  const t = String(text || '').split(/\n?\s*(?:Tell him|SAY THIS|Say this|Say it|ASK HIM|Then ask|Do not )/)[0].trim();
  if (t.length <= 140) return t;
  if (/কমেন্ট|রিপ্লাই/.test(t.slice(0, 80))) { const u = t.slice(0, 170); const cut = Math.max(u.lastIndexOf('।'), u.lastIndexOf(';')); return (cut > 30 ? u.slice(0, cut) : u.slice(0, u.lastIndexOf(' '))) + '।'; }
  const items = (t.match(/(?:^|\s)\d+\.\s/g) || []).length;
  const app = (t.match(/app:\s*([\w.]+)/) || [])[1] || '';
  const name = /facebook/i.test(app) ? 'Facebook' : /youtube/i.test(app) ? 'YouTube' : /instagram/i.test(app) ? 'Instagram' : /tiktok|musically/i.test(app) ? 'TikTok' : app;
  const first = t.split(/app:|\s\d+\.\s/)[0].trim().slice(0, 80);
  return [first, name && `${name}-এর স্ক্রিন দেখলাম`, items ? `${items}টা বাটন` : ''].filter(Boolean).join(' · ');
}

// 🔒 Dec 12 2026: message / call already done (key → time), so one ask never runs twice
const SENT_ONCE = new Map<string, number>();

export default function App() {
  const [settings, setSettings] = useState<TiyaSettings>(() => loadSettings());
  // Dec 5 2026 (owner: "প্রথমবার শুদ্ধ ভাষা বলে"): the Settings dialect is known from the start, so even her first
  // fixed line ("জি ইউসুফ, আমি আছি…") is in it (roseFiles/dialects)
  useEffect(() => { setSettingsDialect(settings.language || 'Bengali', settings.bengaliDialect); }, [settings.language, settings.bengaliDialect]);
  const [messages, setMessages] = useState<ChatMessage[]>(() => loadChats());
  const messagesRef = useRef<ChatMessage[]>(messages); messagesRef.current = messages; // Dec 30 2026: for a look a few seconds later
  const appOpenedAtRef = useRef<number>(Date.now());
  const fromOtherDeviceRef = useRef<Set<string>>(new Set());
  const [memories, setMemories] = useState<MemoryItem[]>(() => loadMemories());
  const [errorLog, setErrorLog] = useState<ErrorLogEntry[]>(() => loadErrorLog());
  const [activeTab, setActiveTab] = useState<MainTab>(SHOP_DOOR ? 'settings' : 'home');
  const [settingsPage, setSettingsPage] = useState<SettingsPageId>(SHOP_DOOR ? 'workspace' : 'hub');
  const [dailyFrom, setDailyFrom] = useState<string | null>(null); // 🔒 Dec 12 2026: MY DAY → a page → back to MY DAY
  const [settingsSubpage, setSettingsSubpage] = useState<string | null>(SHOP_DOOR ? 'store' : null);
  const [showAdminScreen, setShowAdminScreen] = useState(false);
  const [chatPeek, setChatPeek] = useState(false); // 🔒 Dec 18 2026: floating ball tapped → chat box shows over ADMIN / shop
  useEffect(() => {
    const on = () => setChatPeek(true);
    window.addEventListener('rose-bubble-talk', on);
    return () => window.removeEventListener('rose-bubble-talk', on);
  }, []);
  const [showMotivationScreen, setShowMotivationScreen] = useState(false);

  const navHistoryRef = useRef<
    Array<{ tab: MainTab; page: SettingsPageId; subpage: string | null }>
  >([]);
  const navStateRef = useRef({
    tab: activeTab,
    page: settingsPage,
    subpage: settingsSubpage,
  });
  navStateRef.current = {
    tab: activeTab,
    page: settingsPage,
    subpage: settingsSubpage,
  };

  // Supabase Auth & Account State
  const [authReady, setAuthReady] = useState(false);
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  useEffect(() => { setUserMode(profile?.account_mode); }, [profile?.account_mode]);
  const [profileLoaded, setProfileLoaded] = useState(false);
  const [cachedBirthYear, setCachedBirthYearState] = useState<number | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  // 🔒 Dec 12 2026 — ROSE 48 (owner OK): Personal / Student / admin may reply on their own Facebook posts from the phone
  // (Personal / Student: 40 a day, a calm gap); Business waits for Meta's approval. Older phone apps ignore it.
  useEffect(() => {
    const n = (window as unknown as { TiyaNative?: { run?: (j: string) => unknown } }).TiyaNative;
    if (!n?.run || !profile) return;
    const mode = profile.account_mode || '';
    // Dec 12 2026 7:10 PM (owner): Business too (from the phone now, Meta's official way later — both kept); no daily cap,
    // instead a calm human pace (about 5–8 s between replies) so it looks like a person, never in a hurry
    // Dec 12 7:17 PM (owner): Business = automatic at once on every new comment (bizCommentReply.ts, MIRA);
    // Personal / Student = only when they ask by voice. The two never work the same way.
    // 🔒 Dec 27 2026 (his log 10:07 and Dec 25): with 0.45 s between replies Facebook still shows "Posting…" under the new reply and ROSE took her OWN
    // reply for a new comment and answered it, again and again. Everybody has 5–8 s now, the admin too. Never make it shorter (the app's own fix = ROSE 68).
    const biz = mode === 'business';
    try { n.run(JSON.stringify({ action: 'replies_allow', on: true, cap: 0, gap: 5000, biz })); } catch { /* older phone app */ }
    if (biz) void import('./lib/bizCommentReply').then((m) => m.startBizCommentReplies());
  }, [profile, isAdmin]);

  // Notifications state
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [notifLoading, setNotifLoading] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);

  const [isSendingChat, setIsSendingChat] = useState(false);
  // Camera on / off (every user). Live preview only, nothing is saved.
  const [cameraOn, setCameraOn] = useState(false);
  const toggleCamera = useCallback(() => setCameraOn((v) => !v), []);
  const [cameraFacing, setCameraFacing] = useState<CameraFacing>('user');
  const flipCamera = useCallback(() => setCameraFacing((f) => (f === 'user' ? 'environment' : 'user')), []);
  const [chatError, setChatError] = useState('');
  const [actionLinks, setActionLinks] = useState<Record<string, string>>({});

  const autoStartedListenRef = useRef(false);

  // Keep dark theme permanently fixed
  useEffect(() => {
    const root = document.documentElement;
    root.classList.add('dark');
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', '#090B10');
    }
  }, []);

  // Refresh error log when entering Admin Panel or Settings
  useEffect(() => {
    if (activeTab === 'settings' || showAdminScreen) {
      setErrorLog(loadErrorLog());
    }
  }, [activeTab, settingsPage, settingsSubpage, showAdminScreen]);

  // Restore persisted Supabase session & listen to auth changes
  useEffect(() => {
    let mounted = true;
    supabase.auth.getSession().then(({ data }) => {
      if (!mounted) return;
      setSession(data.session ?? null);
      if (data.session?.user?.id) {
        setCachedBirthYearState(getCachedBirthYear(data.session.user.id));
      }
      setAuthReady(true);
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (!mounted) return;
      setSession(nextSession ?? null);
      if (nextSession?.user?.id) {
        setCachedBirthYearState(getCachedBirthYear(nextSession.user.id));
      } else {
        setProfile(null);
        setProfileLoaded(false);
        setCachedBirthYearState(null);
        setIsAdmin(false);
        setNotifications([]);
        setShowAdminScreen(false);
      }
      setAuthReady(true);
    });

    return () => {
      mounted = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  const loadAccountData = useCallback(async (userId: string) => {
    setProfileLoaded(false);
    try { if (localStorage.getItem('rose_is_admin_' + userId) === '1') setIsAdmin(true); } catch { /* */ }
    try {
      const [profileRes, adminRes, notifRes] = await Promise.all([
        supabase.from('profiles').select('*').eq('id', userId).maybeSingle(),
        supabase.rpc('is_admin'),
        supabase
          .from('notifications')
          .select('*')
          .order('created_at', { ascending: false })
          .limit(50),
      ]);

      if (!profileRes.error && profileRes.data) {
        const prof = profileRes.data as UserProfile;
        setProfile(prof);
        if (typeof prof.birth_year === 'number') {
          setCachedBirthYear(userId, prof.birth_year);
          setCachedBirthYearState(prof.birth_year);
        }
      }

      // LOCKED (owner, Nov 29 1:45 PM): a slow or failed admin check (coming back from Facebook, token refresh) keeps
      // the last answer — it never drops an admin to the free keys in the middle of a job
      if (!adminRes.error) {
        setIsAdmin(adminRes.data === true);
        try { localStorage.setItem('rose_is_admin_' + userId, adminRes.data === true ? '1' : '0'); } catch { /* */ }
      }

      if (!notifRes.error && Array.isArray(notifRes.data)) {
        setNotifications(notifRes.data as NotificationItem[]);
      }
    } catch {
      // Keep cached values if offline
    } finally {
      setProfileLoaded(true);
    }
  }, []);

  // LOCKED (Nov 29 12:05 PM): the admin flipped this Gmail's GEMINI / GROQ / PAUSE switch, or the app came back to the
  // front: the profile is read again so Premium / own key changes at once, without logging out
  useEffect(() => {
    const uid = session?.user?.id;
    if (!uid) return;
    const again = () => {
      void supabase.from('profiles').select('*').eq('id', uid).maybeSingle().then(({ data }) => {
        if (data) setProfile(data as UserProfile);
      });
    };
    const vis = () => {
      if (document.visibilityState === 'visible') again();
    };
    window.addEventListener(PREMIUM_CHANGED, again);
    document.addEventListener('visibilitychange', vis);
    // 🔒 Dec 12 2026 (owner): the admin turned this Gmail into Business → the Business bars come by themselves within 2 minutes
    const tick = window.setInterval(() => { if (document.visibilityState === 'visible') again(); }, 120000);
    return () => {
      window.clearInterval(tick);
      window.removeEventListener(PREMIUM_CHANGED, again);
      document.removeEventListener('visibilitychange', vis);
    };
  }, [session?.user?.id]);
  // Nov 30 (owner): ROSE COMMUNITY — once a day, where ROSE runs and the city (site/RoseCommunity.tsx)
  useEffect(() => {
    if (session?.user?.id) pingCommunity();
  }, [session?.user?.id]);
  // 🔒 Dec 2 2026 21:47 (owner OK): SMART CARE — hand his coming tasks to the phone app; "পড়তে বসি" opens TASKS & NOTES
  useEffect(() => {
    if (session?.user?.id) startCareSync(() => { setActiveTab('settings'); setSettingsPage('workspace'); });
    if (session?.user?.id) startAlarmSync(); // 🔒 Dec 12 2026: reminders, azan, class alerts → ROSE 44 phone alarms
  }, [session?.user?.id]);

  useEffect(() => {
    if (session?.user?.id) {
      loadAccountData(session.user.id);
    }
  }, [session?.user?.id, loadAccountData]);

  const effectiveBirthYear =
    typeof profile?.birth_year === 'number'
      ? profile.birth_year
      : cachedBirthYear;

  const userAge = calculateAge(effectiveBirthYear);
  // Owner (his Gmail + admin) always gets the emotional persona
  const isOwner = isAdmin && isTiyaOwnerEmail(session?.user?.email);
  // Dec 1 2026 (owner's AI Companion Memory picture): ROSE keeps what matters from every talk (useCompanionLearn.ts)
  useCompanionLearn(messages, Boolean(session?.user?.id));
  // Dec 1 (owner OK): an admin's app copies changed knowledge files to the server (roseBrainFiles.ts)
  useEffect(() => {
    if (isAdmin) void syncBrainFiles();
  }, [isAdmin]);

  const checkReplyUsage = useCallback(async (): Promise<ReplyUsageDecision> => {
    try {
      const { data, error } = await supabase.rpc('use_reply');
      return parseUseReplyResult(data, error);
    } catch (err: unknown) {
      return parseUseReplyResult(null, err);
    }
  }, []);

  const updateSettings = useCallback((partial: Partial<TiyaSettings>) => {
    setSettings((prev) => {
      const next = { ...prev, ...partial };
      saveSettings(next);
      return next;
    });
  }, []);

  const updateMessages = useCallback((updater: (prev: ChatMessage[]) => ChatMessage[]) => {
    setMessages((prev) => {
      let next = updater(prev);
      // 🔒 Dec 10 2026 17:20 (owner: "কে কি করে চ্যাট বক্সে আমি চেক করতে"): each new answer carries who said it
      const had = new Set(prev.map((m) => m.id));
      if (next.some((m) => m.role === 'assistant' && !m.agent && !had.has(m.id))) {
        const who = talkAgent() || 'rose';
        next = next.map((m) => (m.role === 'assistant' && !m.agent && !had.has(m.id) ? { ...m, agent: who } : m));
      }
      saveChats(next);
      return next;
    });
  }, []);

  const navigateTo = useCallback(
    (tab: MainTab, page: SettingsPageId = 'hub', subpage: string | null = null) => {
      const cur = navStateRef.current;
      if (cur.tab !== tab || cur.page !== page || cur.subpage !== subpage) {
        navHistoryRef.current = [...navHistoryRef.current.slice(-24), cur];
      }
      setActiveTab(tab);
      setSettingsPage(page);
      setSettingsSubpage(subpage);
    },
    [],
  );

  // ROSE Android app: user came back with the floating ROSE button -> show ROSE home.
  useEffect(() => {
    const onReturn = () => navigateTo('home');
    window.addEventListener('rose-native-return', onReturn);
    return () => window.removeEventListener('rose-native-return', onReturn);
  }, [navigateTo]);

  const handleNavigateBack = useCallback(() => {
    const cur = navStateRef.current;
    if (SHOP_DOOR) { if (cur.page !== 'workspace' || cur.subpage !== 'store') navigateTo('settings', 'workspace', 'store'); return; } // the admin's Back never ends in ROSE
    if (cur.tab === 'settings' && cur.subpage) {
      setSettingsSubpage(null);
      return;
    }
    if (cur.tab === 'settings' && cur.page !== 'hub') {
      setSettingsPage('hub');
      setSettingsSubpage(null);
      window.dispatchEvent(new Event('rose-page-back-to-menu')); // Dec 12 2026: PC goes back to its home, not 01 ABOUT
      return;
    }
    const prev = navHistoryRef.current.pop();
    if (prev) {
      setActiveTab(prev.tab);
      setSettingsPage(prev.page);
      setSettingsSubpage(prev.subpage);
      return;
    }
    setActiveTab('home');
    setSettingsPage('hub');
    setSettingsSubpage(null);
  }, [navigateTo]);

  // Store admin link from a shop page (/app?open=store): kept through login, then the website owner's 6-bar page opens
  // (MY DETAILS · MYROSEBD.COM BUSINESS · WEBSITE ADMIN · MY SHOP · CUSTOMER VIEW · MY STAFF)
  // Kept in this tab AND on this device for 15 minutes, and also sent through Google's return address,
  // so a sign-in that comes back in another tab or after a reload still opens the store admin.
  const [openAfterLogin] = useState<string | null>(() => {
    try {
      if (SHOP_DOOR) pickDoorShop();
      const v = new URLSearchParams(window.location.search).get('open');
      // Dec 1 2026 12:24 PM (owner OK): OPEN ROSE from a website admin (lib/openRose.ts)
      if (v === 'rose') {
        markWantRose();
        window.history.replaceState(null, '', window.location.pathname + window.location.hash);
        return null;
      }
      if (v === 'store') {
        // Dec 1 2026: the installed SHOP ADMIN app says which shop (&store=<id>, utils/pickStore.ts)
        const sid = new URLSearchParams(window.location.search).get('store');
        if (sid && /^[0-9a-f-]{36}$/i.test(sid)) rememberPickedStore(sid);
        window.sessionStorage.setItem('rose_open', v);
        window.localStorage.setItem('rose_open', JSON.stringify({ v, t: Date.now() }));
        window.history.replaceState(null, '', window.location.pathname + window.location.hash);
        return v;
      }
      if (SHOP_DOOR) return 'store';
      if (!NATIVE) return null; // /app is ROSE, whatever was open before (twoDoors.ts)
      if (window.sessionStorage.getItem('rose_open') === 'store') return 'store';
      const saved = JSON.parse(window.localStorage.getItem('rose_open') || 'null');
      if (saved?.v === 'store' && Date.now() - Number(saved.t || 0) < 15 * 60 * 1000) return 'store';
      return null;
    } catch {
      return null;
    }
  });
  const adminOpening = useRef(false); // Dec 28 2026: the PC's "no page → 01 ABOUT" rule waits this once
  // OPEN ROSE from a website admin is on its way (lib/openRose.ts)
  const [wantRose, setWantRose] = useState(() => !SHOP_DOOR && wantsRose());
  // while the store admin is on its way, a plain admin-coloured screen covers ROSE's home
  const [openingAdmin, setOpeningAdmin] = useState(() => openAfterLogin === 'store');
  useEffect(() => { if (!openingAdmin) (window as unknown as { __shopBootOff?: () => void }).__shopBootOff?.(); }, [openingAdmin]); // 🔒 Dec 31 2026: the app's first picture (public/shop-boot.js)
  useEffect(() => {
    if (!openingAdmin) return;
    const t = window.setTimeout(() => setOpeningAdmin(false), 20000); // Dec 24 2026: was 8 s — a slow phone showed ROSE home before the admin
    return () => window.clearTimeout(t);
  }, [openingAdmin]);
  useEffect(() => {
    // wait until the sign-in and the profile are ready, so nothing opens home on top of it afterwards
    if (!session?.user?.id || !profileLoaded || openAfterLogin !== 'store') return;
    try {
      window.sessionStorage.removeItem('rose_open');
      window.localStorage.removeItem('rose_open');
    } catch {
      /* ignore */
    }
    // the shop's "Store admin" button opens the owner's WORKSPACE page (01 MY DETAILS with Gmail and ID, 02 MYROSEBD.COM BUSINESS,
    // 03 WEBSITE ADMIN, 04 MY SHOP, 05 CUSTOMER VIEW, 06 MY STAFF), straight, with no ROSE home page on the way
    // LOCKED (owner, Nov 28): always the 6-bar website-owner page, whatever ROSE mode he is in
    try {
      window.sessionStorage.setItem('rose_from_store', '1');
    } catch {
      /* ignore */
    }
    // Dec 1 2026 (owner OK): the website admin itself opens (the 6-bar page is gone)
    // 🔒 Dec 28 2026 22:55 (owner: "কম্পিউটারে ওপেন চাপ দিলে রোজের প্যানেল আইসা পড়ে"): on a computer the page stood behind ROSE's own home; now the
    // PC shows it, and neither the first landing (shop dashboard) nor the last open page may take its place
    try { window.sessionStorage.setItem('rose_pc_shop_landed', '1'); } catch { /* ignore */ }
    pcSetRestored.current = true;
    adminOpening.current = true;
    setShowAdminScreen(false);
    setDesktopTab('app');
    navigateTo('settings', 'workspace', 'store');
    window.setTimeout(() => setOpeningAdmin(false), 1200);
  }, [session?.user?.id, profileLoaded, openAfterLogin, navigateTo]);

  // LOCKED (owner OK, Dec 1 2026 10:40 AM): OPEN ROSE (from the admin) → ROSE home; STORE ADMIN (Settings) → the admin
  useEffect(() => {
    const home = () => {
      if (SHOP_DOOR) return;
      setWantRose(wantsRose());
      setDesktopTab('dashboard'); // Dec 28 2026: OPEN ROSE on a computer → ROSE's home
      navigateTo('home');
    };
    const admin = () => { setShowAdminScreen(false); setDesktopTab('app'); navigateTo('settings', 'workspace', 'store'); }; // 🔒 Dec 28 2026: on the PC too
    window.addEventListener('rose-open-home', home);
    window.addEventListener('rose-open-store-admin', admin);
    return () => {
      window.removeEventListener('rose-open-home', home);
      window.removeEventListener('rose-open-store-admin', admin);
    };
  }, [navigateTo]);

  // the full-screen WEBSITE ADMIN asks to close (its ‹ button on the dashboard)
  useEffect(() => {
    const onExit = () => handleNavigateBack();
    window.addEventListener('rose-admin-exit', onExit);
    return () => window.removeEventListener('rose-admin-exit', onExit);
  }, [handleNavigateBack]);

  const handleNavigateCommand = useCallback(
    (cmd: NavigationCommand) => {
      if (cmd.type === 'back') {
        handleNavigateBack();
        return;
      }
      // Dec 3 2026 8:19 PM (owner's PC test): a shop admin bar opens on that bar; on PC the page shows in the app area
      if (cmd.storeTab) {
        try { localStorage.setItem('rose_store_open_tab', cmd.storeTab); } catch { /* ignore */ }
        window.dispatchEvent(new CustomEvent('rose-store-tab', { detail: cmd.storeTab }));
        void import('./lib/adminPoint').then((m) => m.pointAdmin(cmd.storeTab || '')); // Dec 23 2026: yellow ring on the bar ROSE opened
      }
      if (cmd.tab === 'settings') window.dispatchEvent(new Event('rose-pc-show-app'));
      navigateTo(cmd.tab, cmd.page || 'hub', cmd.subpage ?? null);
    },
    [handleNavigateBack, navigateTo],
  );

  const lastSaidRef = useRef('');
  const handleAppendVoiceMessage = useCallback(
    (role: 'user' | 'assistant', text: string, action?: PhoneAction) => {
      const { cleanText, action: parsedAction } = extractActionFromText(text);
      const finalAction = action || parsedAction || undefined;
      const newMsg: ChatMessage = {
        id: makeId(),
        role,
        text: fixBanglaMarks((role === 'assistant' ? cleanOwnerTitle : (x: string) => x)(cleanText || (finalAction ? getConfirmationPromptText(finalAction) : stripToolLines(text) || text))),
        timestamp: Date.now(),
        source: 'voice',
        ...(finalAction ? { pendingAction: finalAction, actionStatus: 'pending' as const } : {}),
      };
      if (role === 'user') newsFromVoice(text); // 🔒 Dec 20 2026: "বিশ্বের খবর বলো" by voice → LIVE VIEW (newsLive.ts)
      updateMessages((prev) => [...prev, newMsg]);
      // 🔒 Dec 9 2026 (owner): "চুপ থাকো / কথা বন্ধ করো" → QUIET MODE after her short reply; "রোজ" wakes her (quietMode.ts)
      if (role === 'user' && isQuietOrder(text)) window.dispatchEvent(new Event('rose-go-quiet'));
      // Dec 9 2026 (owner OK): WORK HABITS — remember his words for the next job, and "এটা না, এভাবে করো" corrects the last one
      if (role === 'user') { lastSaidRef.current = text; if (isCorrection(text)) void correctLast(text); }
    },
    [updateMessages],
  );

  const handleUpdateLastVoiceMessage = useCallback(
    (role: 'user' | 'assistant', text: string) => {
      const { cleanText, action: parsedAction } = extractActionFromText(text);
      // 🔒 Dec 12 2026 21:30: his WHOLE sentence (it grows piece by piece in voice) — the page / ID name and "৫ দিন আগের"
      // were often in the later pieces, and only the first piece was kept
      if (role === 'user' && text.trim()) lastSaidRef.current = text;
      if (role === 'user') newsFromVoice(text);
      updateMessages((prev) => {
        if (prev.length === 0) return prev;
        const copy = [...prev];
        for (let i = copy.length - 1; i >= 0; i--) {
          if (copy[i].role === role && copy[i].source === 'voice') {
            copy[i] = {
              ...copy[i],
              text: cleanText || copy[i].text,
              ...(parsedAction
                ? { pendingAction: parsedAction, actionStatus: 'pending' as const }
                : {}),
            };
            break;
          }
        }
        return copy;
      });
    },
    [updateMessages],
  );

  const handleLivePhoneAction = useCallback(
    (action: PhoneAction) => {
      const promptMsg: ChatMessage = {
        id: makeId(),
        role: 'assistant',
        text: getConfirmationPromptText(action),
        timestamp: Date.now(),
        source: 'voice',
        pendingAction: action,
        actionStatus: 'pending',
      };
      updateMessages((prev) => [...prev, promptMsg]);
    },
    [updateMessages],
  );

  const fetchLatestPublishedMotivation = useCallback(async (): Promise<MotivationPost | null> => {
    try {
      const { data, error } = await supabase
        .from('motivations')
        .select('id, title, body, is_published, created_at, updated_at')
        .eq('is_published', true)
        .order('created_at', { ascending: false })
        .limit(1);

      if (error || !Array.isArray(data) || data.length === 0) return null;
      return data[0] as MotivationPost;
    } catch {
      return null;
    }
  }, []);

  // 🔒 Dec 3 2026 10:51 PM (owner, "fast voice" step 1): ROSE PREMIUM voice talks straight to Gemini Live (hears and
  // speaks itself, stops when he talks). PC / browser first; any trouble → the old ROSE PREMIUM voice (liveToken.ts)
  const [fastBroken, setFastBroken] = useState(false);
  // Dec 3 2026 11:16 PM: the server said no (Premium paused / no credit) → fast voice goes on with the user's own key
  const [fastNoToken, setFastNoToken] = useState(false);
  const ownKeyFastRef = useRef(false);
  const fastWantedRef = useRef(false);
  const fastGetToken = useCallback(async () => (await getLiveToken()).token, []);
  // 🔒 Dec 30 2026 (owner OK): once a day, where this Gmail first came from (Facebook, Google …) for the admin's first page
  useEffect(() => { if (!session?.user?.id) return undefined; const t = window.setTimeout(() => { void import('./lib/cameFrom').then((m) => m.tellCameFrom()).catch(() => undefined); }, 7000); return () => window.clearTimeout(t); }, [session?.user?.id]);
  // Dec 5 2026 18:25 (owner): wake the voice server as soon as he is signed in and whenever the app comes back
  useEffect(() => {
    if (!session?.user) return;
    warmLiveToken();
    void loadHabits(true).catch(() => undefined); // Dec 9 2026: WORK HABITS go into ROSE's instructions
    const vis = () => { if (document.visibilityState === 'visible') warmLiveToken(); };
    document.addEventListener('visibilitychange', vis);
    return () => document.removeEventListener('visibilitychange', vis);
  }, [session?.user]);
  const {
    voiceState: liveVoiceState,
    errorLabel: liveErrorLabel,
    errorDetail: liveErrorDetail,
    audioLevel,
    toggleVoice: liveToggleVoice,
    stopVoice: liveStopVoice,
    sendActionFeedbackToLive,
    sendVideoFrame,
  } = useTiyaLiveVoice({
    settings,
    messages,
    memories,
    userAge,
    isOwner,
    checkReplyUsage,
    onAppendVoiceMessage: handleAppendVoiceMessage,
    onUpdateLastVoiceMessage: handleUpdateLastVoiceMessage,
    onPhoneAction: handleLivePhoneAction,
    onNavigate: handleNavigateCommand,
    onRequestLatestMotivation: fetchLatestPublishedMotivation,
    getToken: fastWantedRef.current ? fastGetToken : undefined,
    payMinute: payLiveMinute,
    onFastFail: () => {
      if (ownKeyFastRef.current && fastWantedRef.current) {
        setFastNoToken(true); // try again at once, Live with his own key
        window.dispatchEvent(new Event('rose-fast-voice-retry'));
        return;
      }
      setFastBroken(true);
      void import('./lib/voiceTrace').then((m) => m.vtrace('fast_failed_to_step_voice')); // 🔒 Dec 12 2026
      window.dispatchEvent(new Event('rose-fast-voice-failed'));
    },
  });

  // ROSE PREMIUM voice: no own key + Premium credits -> server voice (uses VOICE credits).
  // Welcome email: sent once by the server the first time a user signs in.
  const welcomeAskedRef = useRef(false);
  useEffect(() => {
    if (!session?.user?.id || !profile || welcomeAskedRef.current) return;
    if ((profile as any).welcome_email_sent_at) return;
    welcomeAskedRef.current = true;
    void supabase.functions.invoke('rose-welcome', { body: {} }).catch(() => undefined);
  }, [session?.user?.id, profile]);
  const userAvatarUrl: string | null =
    (profile as any)?.avatar_url ||
    (session?.user?.user_metadata as any)?.avatar_url ||
    (session?.user?.user_metadata as any)?.picture ||
    null;
  // Business owners: email YES / NO for any new approval requests (once per app open).
  const approvalAskedRef = useRef(false);
  useEffect(() => {
    if (!session?.user?.id || approvalAskedRef.current) return;
    if (profile?.account_mode !== 'business' && !isAdmin) return;
    approvalAskedRef.current = true;
    void supabase.functions.invoke('rose-approval', { body: { action: 'notify' } }).catch(() => undefined);
  }, [session?.user?.id, profile?.account_mode, isAdmin]);
  const pwResetOpen = usePwResetFlag();
  const hasOwnVoiceKey = Boolean(
    settings.apiKey.trim() || (settings.providerConnections?.groq?.apiKey || '').trim(),
  );
  // voice needs a Gemini key (Groq cannot speak). With no working own Gemini key, Premium customers and the
  // admin talk through the ROSE PREMIUM server, so a Groq-only or broken key never leaves ROSE silent.
  const ownGeminiVoice = Boolean(settings.apiKey.trim()) && settings.connectionStatus !== 'error';
  // LOCKED (owner, Nov 29 12:05 PM): Premium (allowed by the Gmail's switches) goes first; the phone's own free key is
  // used only when Premium is off for this Gmail (premiumSwitch.ts)
  // Dec 13 2026 (owner OK): shop staff whose owner shares ROSE Premium (StaffExtras.tsx, rpc my_shared_premium)
  const [shopPremium, setShopPremium] = useState(false);
  useEffect(() => {
    if (!session?.user?.id) { setShopPremium(false); return; }
    let gone = false;
    void supabase.rpc('my_shared_premium').then(({ data }) => { if (!gone) setShopPremium(data === true); });
    return () => { gone = true; };
  }, [session?.user?.id]);
  useServerAiSwitch(); // Dec 14 2026 (owner OK): follow the SERVER AI switch (serverAiSwitch.ts)
  const premium = premiumUse(profile, isAdmin, shopPremium);
  // LOCKED (owner, Dec 1 2026 10:32 AM: "তাজুমার্ট বিডি দিয়ে লগইন করলাম, ROSE-এর হোম পেজে নিয়ে গেল"): a Gmail that has
  // a website but no ROSE plan opens straight in the website admin, once per visit (OPEN ROSE still takes it to ROSE)
  useEffect(() => {
    const uid = session?.user?.id;
    // 🔒 Dec 31 2026 23:55 (owner: "একটা ওপেন করলে আরেকটা না আসে"): this automatic way from ROSE into the admin (Dec 1) is closed; the admin has its own door (twoDoors.ts)
    if (NATIVE || !SHOP_DOOR) return;
    if (!uid || !profileLoaded || isAdmin || isProfilePremium(profile) || openAfterLogin === 'store' || wantsRose()) return;
    // Dec 7 2026 16:29 (owner: APK + Gmail login opened the WEBSITE ADMIN plan page first): in the ROSE Android app a
    // login always opens ROSE's home; the website admin opens only from its own bar. LOCKED.
    if (typeof window !== 'undefined' && typeof (window as unknown as { TiyaNative?: { run?: unknown } }).TiyaNative?.run === 'function') return;
    try {
      if (window.sessionStorage.getItem('rose_site_landing')) return;
      window.sessionStorage.setItem('rose_site_landing', '1');
    } catch {
      return;
    }
    void (async () => {
      const [{ data: own }, { data: staff }] = await Promise.all([
        supabase.from('stores').select('id').eq('owner_id', uid).limit(1),
        supabase.rpc('my_staff_stores'),
      ]);
      if ((own && own.length) || (Array.isArray(staff) && staff.length)) navigateTo('settings', 'workspace', 'store');
    })();
  }, [session?.user?.id, profileLoaded, isAdmin, profile, openAfterLogin, navigateTo]);
  // LOCKED (owner, Nov 29 1:20 PM): free users with their own Gemini key run the SAME ROSE engine as Premium (all
  // Facebook jobs, same voice reading), on their own keys (ownKeyVoice.ts). Premium ON = the server, never own keys.
  setServerAllowed(premium.on); // LOCKED Nov 29 5:05 PM: Premium OFF = own free keys only (premium.ts)
  const freeKeys = { gemini: ownGeminiVoice ? settings.apiKey : '', groq: (settings.providerConnections?.groq?.apiKey || '') };
  setOwnKeys(premium.voice ? null : freeKeys);
  setSpareKeys(premium.on ? freeKeys : null); // 🔒 Dec 27 2026: takes over when Premium cannot answer (freeTakesOver.ts)
  useEffect(() => { if (!premium.voice) setFastNoToken(false); }, [premium.voice]); // 🔒 Dec 27 2026: tokens bought again → Premium voice again, no reload
  setKeyNow({ premium: premium.on, admin: isAdmin, buyer: isProfilePremium(profile), tokens: Number((profile as { premium_tokens?: number } | null)?.premium_tokens ?? 0), gemini: ownGeminiVoice, groq: Boolean(freeKeys.groq.trim()), noToken: fastNoToken }); // 🔒 ROSE knows which key runs (whichKey.ts)
  const premiumVoiceMode = premium.voice || ownGeminiVoice;
  // Dec 3 2026 11:06 PM (owner's test was on a FREE account with its own Gemini key): own-key voice goes straight to
  // Live too (with the user's key); Premium uses the server token
  const fastVoice = (premium.voice || ownGeminiVoice) && !fastBroken && fastVoiceAllowed();
  fastWantedRef.current = fastVoice && premium.voice && !fastNoToken; // token only for Premium; own key connects with the key
  ownKeyFastRef.current = ownGeminiVoice;
  // 🔒 Dec 10 2026 (owner): a called agent (MIRA, ARIN, ZAYAN, NAIRA) speaks in her own voice and as herself (agentTalk.ts)
  const [talkId, setTalkId] = useState<string | null>(() => talkAgent());
  useEffect(() => {
    const on = (e: Event) => setTalkId(((e as CustomEvent).detail?.id as string | null) || null);
    window.addEventListener('rose-agent-stage', on);
    return () => window.removeEventListener('rose-agent-stage', on);
  }, []);
  const voiceNameNow = (talkId && AGENT_VOICE[talkId]) || settings.voiceName;
  const premiumVoice = usePremiumVoice({
    language: settings.language,
    voiceName: voiceNameNow,
    volume: settings.volume,
    speechSpeed: settings.speechSpeed,
    buildSystemPrompt: () => agentTop() + buildTiyaSystemPrompt(settings, messages, 'chat', userAge, memories, isOwner) + HEARING_RULE + LEARN_RULE + agentPersona(),
    yourName: settings.yourName,
    getHistory: () =>
      messages
        // phone-step cards ("facebook খোলা হচ্ছে…") are left out: seeing them, the model starts writing those lines
        // instead of really calling the phone tool
        .filter((m) => (m.role === 'user' || m.role === 'assistant') && !m.pendingAction && !/খোলা হচ্ছে…?\s*$/.test(m.text || '') && !/^⚙️/.test(m.text || ''))
        .map((m) => ({ role: m.role as 'user' | 'assistant', text: m.role === 'assistant' ? cleanOwnerTitle(m.text) : m.text, at: m.timestamp })),
    onAppend: (role, text, action) => handleAppendVoiceMessage(role, text, action),
    onCredits: (v, t) =>
      setProfile((prev) =>
        prev
          ? {
              ...prev,
              premium_voice_left: v ?? prev.premium_voice_left,
              premium_text_left: t ?? prev.premium_text_left,
              ...(v === 0 && t === 0 ? { premium_tokens: 0 } : {}),
            }
          : prev,
      ),
  });
  const voiceState = fastVoice ? liveVoiceState : premiumVoiceMode ? premiumVoice.state : liveVoiceState;
  // Dec 5 2026: the orb follows HIS voice in both voice paths (micLevel.ts)
  const premiumMicLevel = useMicLevel();
  const orbLevel = !fastVoice && premiumVoiceMode ? premiumMicLevel : audioLevel;
  (window as unknown as { __roseMicLevel?: number }).__roseMicLevel = orbLevel; // 🔒 Dec 22 2026: his voice for every agent ball (AgentGlobe)
  // Dec 3 2026: autoUpdate.ts never reloads while the mic / voice is on
  useEffect(() => { (window as any).__roseVoiceOn = voiceState !== 'idle' && voiceState !== 'error'; }, [voiceState]);
  const liveVoiceStateRef = useRef(liveVoiceState);
  // 🔒 Dec 20 2026 (owner): a new personality / emotion / length / language picked during an open live talk is used at once
  useStyleRestart(
    [settings.personality, settings.affection, settings.responseStyle, settings.language, settings.bengaliDialect].join('|'),
    (fastVoice || !premiumVoiceMode) && liveVoiceState !== 'idle' && liveVoiceState !== 'error',
    liveStopVoice,
    () => { if (liveVoiceStateRef.current === 'idle') liveToggleVoice(); },
  );
  liveVoiceStateRef.current = liveVoiceState;
  const premiumVoiceModeRef = useRef(premiumVoiceMode);
  premiumVoiceModeRef.current = premiumVoiceMode;
  const errorLabel = fastVoice ? liveErrorLabel : premiumVoiceMode ? premiumVoice.errorText : liveErrorLabel;
  const errorDetail = fastVoice ? liveErrorDetail : premiumVoiceMode ? '' : liveErrorDetail;
  const toggleVoice = fastVoice ? liveToggleVoice : premiumVoiceMode ? premiumVoice.toggle : liveToggleVoice;
  // fast voice broke while he pressed the mic → the old voice starts at once, so the tap is not lost
  const premiumToggleRef = useRef(premiumVoice.toggle);
  premiumToggleRef.current = premiumVoice.toggle;
  useEffect(() => {
    const go = () => setTimeout(() => premiumToggleRef.current(), 300);
    window.addEventListener('rose-fast-voice-failed', go);
    return () => window.removeEventListener('rose-fast-voice-failed', go);
  }, []);
  const liveToggleRef = useRef(liveToggleVoice);
  liveToggleRef.current = liveToggleVoice;
  useEffect(() => {
    const again = () => setTimeout(() => liveToggleRef.current(), 400);
    window.addEventListener('rose-fast-voice-retry', again);
    return () => window.removeEventListener('rose-fast-voice-retry', again);
  }, []);
  const premiumVoiceStop = premiumVoice.stop;
  // a phone action finished: tell the voice that is running (Live, or ROSE PREMIUM step by step)
  const premiumFeedbackRef = useRef(premiumVoice.feedback);
  premiumFeedbackRef.current = premiumVoice.feedback;
  const premiumVoiceRef = useRef(premiumVoice);
  premiumVoiceRef.current = premiumVoice;
  // LOCKED (Nov 29 11:45 PM): PAGE INBOX — ROSE says the owner's alerts out loud (useOwnerAlerts.ts), never over her own talk
  const voiceStateRef = useRef(voiceState);
  voiceStateRef.current = voiceState;
  useOwnerAlerts({ userId: session?.user?.id, voiceName: settings.voiceName, apiKey: settings.apiKey, busy: () => voiceStateRef.current !== 'idle' });
  // Dec 7 2026 (owner OK): INBOX — phone queue sync + ROSE says new WhatsApp / Page / e-mail messages (Business users only)
  useInboxVoice({ userId: session?.user?.id, voiceName: settings.voiceName, apiKey: settings.apiKey, busy: () => voiceStateRef.current !== 'idle' });
  useTrialEndAlerts({ userId: session?.user?.id, voiceName: settings.voiceName, apiKey: settings.apiKey, busy: () => voiceStateRef.current !== 'idle' }); // 🔒 Dec 18 2026: free time ending → ROSE tells the owner
  useKeyOwner(session?.user?.id, settings, updateSettings); // 🔒 Dec 29 2026: a key belongs to one Gmail; must stay before useShopKeySync
  useShopKeySync(session?.user?.id, settings.apiKey, settings.providerConnections?.groq?.apiKey);
  useAdminJournal(session?.user?.id, isOwner);
  // 🔒 Dec 14 2026 (ROSE 59): phone notifications for orders / messages while ROSE is closed; a tap opens that page (lib/pushBridge.ts)
  useEffect(() => {
    const uid = session?.user?.id;
    if (!uid) return undefined;
    return startPushBridge(uid, (args) => { const nav = validateNavigateToolArgs(args); if (nav) handleNavigateCommand(nav); });
  }, [session?.user?.id, handleNavigateCommand]);
  // Dec 7 2026 22:24 (owner OK): ORDER SHIELD 08 — ROSE says when many numbers ordered from one IP (useShieldVoice.ts)
  useShieldVoice({ userId: session?.user?.id, voiceName: settings.voiceName, apiKey: settings.apiKey, busy: () => voiceStateRef.current !== 'idle' });
  // LOCKED (owner, Nov 30 2026): REPLY STYLE "শুধু ভয়েস" — a typed chat answer is SAID aloud (its words are hidden in the
  // chat). Only new answers, never old ones; never over a running voice talk (replyMode.ts).
  const spokenUpToRef = useRef<string | null>(null);
  useEffect(() => {
    const last = [...messages].reverse().find((m) => m.role === 'assistant');
    if (!last) return;
    if (spokenUpToRef.current === null) { spokenUpToRef.current = last.id; return; }
    if (spokenUpToRef.current === last.id) return;
    spokenUpToRef.current = last.id;
    if (getReplyMode() !== 'voice' || last.source === 'voice' || voiceStateRef.current !== 'idle' || !last.text.trim()) return;
    void speakText(last.text.slice(0, 900), voiceNameNow, undefined, settings.apiKey);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [messages, settings.voiceName, settings.apiKey]);
  // LOCKED (Nov 29 10:10 PM, Nov 29 11:45 PM): back from Facebook's permission page → save the Pages on the server, open PAGE INBOX
  const fbDoneRef = useRef(false);
  useEffect(() => {
    if (fbDoneRef.current || !session?.user?.id || !window.location.pathname.startsWith(FB_RETURN_PATH)) return;
    fbDoneRef.current = true;
    void finishFbConnect().then((m) => {
      if (!m) return;
      try {
        sessionStorage.setItem('rose_fb_msg', m);
      } catch {
        /* only for now */
      }
      window.dispatchEvent(new Event('rose-pc-show-app'));
      navigateTo('settings', 'workspace', 'page_inbox');
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session?.user?.id]);
  const sendActionFeedback = useCallback(
    (text: string) => {
      if (premiumVoiceModeRef.current) premiumFeedbackRef.current(text);
      else sendActionFeedbackToLive(text);
    },
    [sendActionFeedbackToLive],
  );
  // 🔒 Dec 28 2026 (owner 10:36): camera on + he is quiet → ROSE speaks first, now and then (cameraFirst.ts)
  useCameraFirst({ on: cameraOn, live: fastVoice || !premiumVoiceMode, state: voiceState, level: orbLevel, messages, sayLive: sendActionFeedbackToLive, sayStep: (t) => premiumFeedbackRef.current(t) });
  const stopVoice = useCallback(() => {
    liveStopVoice();
    premiumVoiceStop();
  }, [liveStopVoice, premiumVoiceStop]);

  // Android app: ROSE keeps listening during a WhatsApp call (so "কল কাটো" works). If her voice was off when a
  // call ends, the Android app brings ROSE back and sends 'rose-call-ended': ROSE listens again.
  const voiceStateNowRef = useRef(voiceState);
  voiceStateNowRef.current = voiceState;
  useIrisArrive(toggleVoice, sendActionFeedbackToLive, voiceStateNowRef); // Dec 15 2026 23:05 (owner): IRIS talks live, never recorded
  useEffect(() => { if (session?.user?.id) void startPcBattery(); }, [session?.user?.id]); // 🔒 Dec 27 2026: PC app only (pcBattery.ts)
  useEffect(() => { wakeCheckNow(); }, [voiceState]); // 🔒 Dec 13 2026: voice ended → listen for "রোজ" at once (roseWakeBridge)
  // 🔒 Dec 10 2026 16:29 (owner: "মিরা আইসা সরে যায়, রোজ কথা বলে — প্রত্যেকের কথা আলাদা, রোজ কোনো কথা বলবে না"): when an
  // agent is called (or ROSE is called back) during a LIVE voice talk, the talk restarts by itself after ROSE's short line,
  // now with the agent's own voice and persona (useTiyaLiveVoice → voiceNow, clientApi → agentPersona), until he calls ROSE
  const agentSwapRef = useRef(0);
  useEffect(() => {
    const on = () => {
      // 🔒 Dec 10 2026 17:05: the live talk now swaps the speaker itself (clientApi swapSpeaker) — no off/on here any more
      if (fastVoice || 1) return;
      const my = ++agentSwapRef.current;
      window.setTimeout(() => {
        if (my !== agentSwapRef.current) return;
        liveStopVoice();
        // 🔒 16:45 (owner screen: after the swap the mic stayed OFF — "TAP TO TALK", no voice): start again only once the
        // old talk is really closed (a toggle while it was still closing switched it off), then the one who came says hello
        let tries = 0;
        const again = () => {
          if (my !== agentSwapRef.current) return;
          if (String(voiceStateNowRef.current) !== 'idle') { if (tries++ < 40) window.setTimeout(again, 150); return; } // never toggle a running talk OFF
          liveToggleVoice();
          let w = 0;
          const hello = () => {
            if (my !== agentSwapRef.current) return;
            if (String(voiceStateNowRef.current) !== 'listening' && w++ < 40) { window.setTimeout(hello, 200); return; }
            const nm = spokenName(settings.yourName); // Dec 12 2026: Bangla name, not "YOUSUF"
            sendActionFeedbackToLive(`[App note, not his words] You have just arrived on his screen. Say only this one short line now, warmly, in Bangla: "${nm}, বলো, আমি এসেছি।"`);
          };
          window.setTimeout(hello, 400);
        };
        window.setTimeout(again, 300);
      }, 2400); // her hand-over line ("…ডেকে দিচ্ছি") finishes first
    };
    window.addEventListener('rose-agent-stage', on);
    return () => window.removeEventListener('rose-agent-stage', on);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fastVoice, liveStopVoice, liveToggleVoice, sendActionFeedbackToLive, settings.yourName]);
  useEffect(() => {
    let t: number | undefined;
    const onStart = () => {
      window.clearTimeout(t);
      t = window.setTimeout(() => stopVoice(), 2500);
    };
    const onEnd = () => {
      window.clearTimeout(t);
      navigateTo('home');
      if (!['connecting', 'listening', 'thinking', 'speaking'].includes(String(voiceStateNowRef.current))) {
        t = window.setTimeout(() => toggleVoice(), 700);
      }
    };
    window.addEventListener('rose-call-started', onStart);
    window.addEventListener('rose-call-ended', onEnd);
    // Dec 3 2026 (owner OK): the PC ROSE bubble's "কথা বলো" opens ROSE and starts listening (lib/pcBubble.ts)
    startBubbleBridge(); startBallColor(); // 🔒 Dec 31 2026: the ball wears the colour of the one on the home
    startBubbleOnMinimize(); // Dec 9 2026: minimized → the round bubble on top (pcBubbleAuto.ts)
    // Dec 3 2026: "রোজ" wake word while ROSE's video plays on the PC (lib/roseWakeBridge.ts)
    setVoiceStateGetter(() => String(voiceStateNowRef.current)); // 🔒 Dec 13 2026: "রোজ" also wakes her when the voice is off
    startVoiceIdle(() => String(voiceStateNowRef.current)); // 🔒 Dec 14 2026: 60 s of no talk → QUIET (lib/voiceIdle.ts)
    startRoseWake();
    window.addEventListener('rose-bubble-talk', onEnd);
    // Dec 3 2026 9:52 (owner): while a waz / video plays on the PC the mic rests (the speakers drowned his voice)
    // she first finishes saying the result ("চালিয়ে দিয়েছি"), then the mic rests
    let restByMedia = false; // 🔒 Dec 18 2026: the mic rests because her own video plays
    const onMedia = () => {
      let n = 0;
      const tick = () => {
        if (['thinking', 'speaking'].includes(String(voiceStateNowRef.current)) && n++ < 20) { window.setTimeout(tick, 1000); return; }
        // Dec 3 2026 11:14 (owner OK): the device removes its own waz / song from the mic (lib/echoAll.ts) → ROSE keeps
        // listening hands-free and answers only when called by name (lib/pcWake.ts). Otherwise the mic rests as before.
        // Dec 3 12:48: Live voice too (clientApi.ts drops replies that are not for her)
        if (echoAllActive() && ['listening', 'connecting'].includes(String(voiceStateNowRef.current))) return;
        stopVoice();
        setMicRest(true);
        restByMedia = true;
      };
      window.setTimeout(tick, 1500);
    };
    window.addEventListener('rose-pc-media-on', onMedia);
    // Dec 3 2026 10:18 (owner: after the video, "ফিরে আসো / গান বদলাও" → fully mute, his words did not even show):
    // the mic was resting. Whenever ROSE's window comes in front while it rests, she pauses the video and listens
    // again by herself (a click on the orb in that moment wins — she checks she is still idle first).
    let backT: number | undefined;
    const onFront = () => {
      // 🔒 Dec 18 2026 (owner: "নিজে নিজে অন হচ্ছে"): only a rest made by her own video wakes her on window focus
      if (!restByMedia || !micResting() || quietOn() || document.visibilityState === 'hidden') return; // QUIET MODE waits for "রোজ"

      window.clearTimeout(backT);
      backT = window.setTimeout(() => {
        if (!micResting()) return;
        setMicRest(false);
        restByMedia = false;
        pcMediaPause();
        if (!['connecting', 'listening', 'thinking', 'speaking'].includes(String(voiceStateNowRef.current))) toggleVoice();
      }, 600);
    };
    const onTalk = () => { setMicRest(false); setQuiet(false); };
    // QUIET MODE: let her say her short "ঠিক আছে" first, then the voice stops and only "রোজ" is listened for
    let qT: number | undefined;
    const onQuiet = () => {
      window.clearTimeout(qT);
      let n = 0;
      const go = () => {
        if (String(voiceStateNowRef.current) === 'speaking' && n++ < 12) { qT = window.setTimeout(go, 700); return; }
        stopVoice();
        setMicRest(true);
        restByMedia = false;
        setQuiet(true);
        listenForName();
      };
      qT = window.setTimeout(go, 1500);
    };
    window.addEventListener('rose-go-quiet', onQuiet);
    window.addEventListener('focus', onFront);
    document.addEventListener('visibilitychange', onFront);
    window.addEventListener('rose-bubble-talk', onTalk);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener('rose-call-started', onStart);
      window.removeEventListener('rose-call-ended', onEnd);
      window.removeEventListener('rose-bubble-talk', onEnd);
      window.removeEventListener('rose-pc-media-on', onMedia);
      window.clearTimeout(backT);
      window.removeEventListener('focus', onFront);
      document.removeEventListener('visibilitychange', onFront);
      window.removeEventListener('rose-bubble-talk', onTalk);
      window.removeEventListener('rose-go-quiet', onQuiet);
      window.clearTimeout(qT);
    };
  }, [stopVoice, toggleVoice, navigateTo]);

  // Dec 9 2026: QUIET MODE ends when her voice is on again (orb tap or "রোজ")
  useEffect(() => {
    if (quietOn() && ['connecting', 'listening'].includes(String(voiceState))) setQuiet(false);
  }, [voiceState]);

  // Dec 3 2026 (owner OK): "এটা ফোল্ডারে সেভ করো" — ROSE's last answer is what gets saved (lib/lastReply.ts)
  useEffect(() => {
    for (let i = messages.length - 1; i >= 0; i--) {
      const m = messages[i];
      // 🔒 Dec 12 2026 23:15 (owner PC: "ওয়ার্কশিটে আমার হিস্ট্রি লেখো" → the file got "⚙️ ROSE · পিসিতে কাজ করছে…"): work notices,
      // phone-step cards and action cards are never "her last answer"
      if (m.role === 'assistant' && m.text && m.text.trim().length > 20 && !m.pendingAction && !/^\s*⚙️/.test(m.text) && !/খোলা হচ্ছে…?\s*$/.test(m.text)) { setLastReply(m.text); break; }
    }
  }, [messages]);

  // Android app: keep the mic alive when ROSE is minimized ("ROSE is listening" notification)
  const voiceActiveForService = ['connecting', 'listening', 'thinking', 'speaking'].includes(voiceState);
  useEffect(() => {
    const nat = typeof window !== 'undefined' ? ((window as any).TiyaNative as any) : undefined;
    try {
      if (voiceActiveForService && typeof nat?.voiceOn === 'function') nat.voiceOn();
      else if (!voiceActiveForService && typeof nat?.voiceOff === 'function') nat.voiceOff();
    } catch {
      // older Android app without the service: nothing to do
    }
  }, [voiceActiveForService]);

  // "কেটে দাও / রাখি / বাই" in voice: let ROSE say her goodbye first, then end the voice call
  const hangupMsgIdRef = useRef<string>('');
  const hangupHandledRef = useRef<string>('');
  const hangupTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const hangupHomeRef = useRef(false);
  const prevVoiceStateRef = useRef(voiceState);
  const hangupMessagesRef = useRef(messages);
  hangupMessagesRef.current = messages;
  useEffect(() => {
    const lastUser = [...messages].reverse().find((m) => m.role === 'user');
    if (!lastUser || lastUser.source !== 'voice' || hangupHandledRef.current === lastUser.id) return;
    if (lastUser.timestamp < appOpenedAtRef.current || fromOtherDeviceRef.current.has(lastUser.id)) return; // old or synced from another device
    const t = lastUser.text.trim().toLowerCase();
    // Dec 4 2026 (owner, LOCKED): "মাইক বন্ধ করো / মিউট করো" → ROSE stays on, mic muted (voiceHandsFree.ts)
    if (asksMicMute(t)) {
      hangupHandledRef.current = lastUser.id;
      muteMicByVoice();
      return;
    }
    // 🔒 Dec 28 2026 11:14 (owner: "চার্টটা বন্ধ করতে বললে বন্ধ করতে পারে না", she ended the talk): something of hers is open → THAT is closed, the talk goes on (onScreen.ts)
    if (closeByWords(t)) { hangupHandledRef.current = lastUser.id; return; }
    // 🔒 Dec 13 2026 17:45 (owner PC: "লাইন কেটে হোমপেজে চলে যাও" → she said "চলে আসছি" but stayed full screen):
    // "হোমপেজে / হোমে যাও" → the big stage closes and the PC goes to ROSE's home page (office) after her short reply
    if (/(হোম ?পেজে|হোমে|home ?page|হোম স্ক্রিনে)\s*(চলে\s*)?(যাও|যান|যা|আসো|চলো|নিয়ে যাও)/i.test(t)) {
      window.setTimeout(() => { window.dispatchEvent(new Event('rose-stage-hide')); window.dispatchEvent(new Event('rose-go-home')); }, 1500);
    }
    if (
      asksVoiceStop(t) ||
      /(কেটে দাও|কেটে দেও|কেটে দে|কাইটা দাও|লাইন কাট|লাইন কেটে|লাইনটা কেটে|লাইনটা কাট|ফোন রাখো|ফোন রাখ|এখন রাখি|রাখি এখন|রাখলাম|পরে কথা বলব|পরে কথা হবে|কল কাটো|কল কেটে|ভয়েস বন্ধ|বাই বাই|আল্লাহ হাফেজ|তুমি ঘুমাও|ঘুমিয়ে পড়ো|এখন ঘুমাও|kete dao|kete dau|bye bye|allah hafez|काट दो|काट दे|बंद करो|फोन रखो)/i.test(t)
    ) {
      hangupHandledRef.current = lastUser.id;
      hangupMsgIdRef.current = lastUser.id;
      hangupHomeRef.current = asksHangupHome(t) || /লাইন|হোম/.test(t) || (asksVoiceStop(t) && stopGoesHome(t)); // Dec 4: "কেটে দাও" / "সরে যাও" → also the phone's home screen
      if (hangupTimerRef.current) clearTimeout(hangupTimerRef.current);
      // safety: if no goodbye comes within 15 s, end anyway
      hangupTimerRef.current = setTimeout(() => {
        if (hangupMsgIdRef.current) {
          hangupMsgIdRef.current = '';
          stopVoice();
          if (hangupHomeRef.current) { hangupHomeRef.current = false; goPhoneHome(); }
        }
      }, 15000);
    }
  }, [messages, stopVoice]);
  useEffect(() => {
    const prev = prevVoiceStateRef.current;
    prevVoiceStateRef.current = voiceState;
    if (!hangupMsgIdRef.current) return;
    if (voiceState === 'idle' || voiceState === 'error') {
      hangupMsgIdRef.current = '';
      if (hangupTimerRef.current) clearTimeout(hangupTimerRef.current);
      return;
    }
    const list = hangupMessagesRef.current;
    const at = list.findIndex((m) => m.id === hangupMsgIdRef.current);
    const goodbyeSaid = at >= 0 && list.slice(at + 1).some((m) => m.role === 'assistant' && m.text.trim());
    if (prev === 'speaking' && voiceState === 'listening' && goodbyeSaid) {
      hangupMsgIdRef.current = '';
      if (hangupTimerRef.current) clearTimeout(hangupTimerRef.current);
      setTimeout(() => {
        stopVoice();
        if (hangupHomeRef.current) { hangupHomeRef.current = false; goPhoneHome(); }
      }, 400);
    }
  }, [voiceState, stopVoice]);

  // ROSE's camera action (voice or chat) → open / close the camera window
  useEffect(() => {
    const on = (e: Event) => setCameraOn(Boolean((e as CustomEvent).detail?.on));
    window.addEventListener('rose-camera', on);
    return () => window.removeEventListener('rose-camera', on);
  }, []);

  // Dec 6 2026 (owner): a voice review is ALSO written in the chat (dailyReview.ts "rose-chat-note"), so it is there
  // even when he turns the voice off before ROSE speaks
  useEffect(() => {
    const on = (e: Event) => {
      const text = String((e as CustomEvent).detail?.text || '').trim();
      if (text) updateMessages((prev) => [...prev, { id: makeId(), role: 'assistant', text, timestamp: Date.now(), source: 'chat' }]);
    };
    window.addEventListener('rose-chat-note', on);
    return () => window.removeEventListener('rose-chat-note', on);
  }, [updateMessages]);
  // Dec 6 2026 (owner): ROSE's clean-up cleared this device's Error log (adminCleanup.ts) → the Developer tools list empties too
  useEffect(() => {
    const on = () => setErrorLog([]);
    window.addEventListener('rose-error-log-cleared', on);
    return () => window.removeEventListener('rose-error-log-cleared', on);
  }, []);

  useIrisCall(messages, isOwner, appOpenedAtRef.current, () => navigateTo('chat', 'hub', null)); // Dec 15 2026 (owner): "আইরিসকে ডাকো" → IRIS comes
  useRafiPhoneHome(activeTab, () => navigateTo('home')); // 🔒 Dec 21 2026 (owner): RAFI called on the phone away from HOME → HOME, so he is seen
  // "camera on / off" by voice or chat turns the camera on or off
  const cameraCmdHandledRef = useRef<string>('');
  useEffect(() => {
    const lastUser = [...messages].reverse().find((m) => m.role === 'user');
    if (!lastUser || cameraCmdHandledRef.current === lastUser.id) return;
    if (lastUser.timestamp < appOpenedAtRef.current || fromOtherDeviceRef.current.has(lastUser.id)) return; // old or synced from another device
    const t = lastUser.text.normalize('NFC').toLowerCase();
    const has = (words: string[]) => words.some((w) => t.includes(w.normalize('NFC')));
    // Dec 1 (owner only): ROSE asked "may I see you, turn the camera on?" and he clearly said YES → front camera on.
    // Only after his own yes; any "না"/no keeps it off. The camera window is always visible; nothing is saved.
    if (isOwner && !has(['ক্যামেরা', 'ক্যামরা', 'camera', 'kamera'])) {
      const i = messages.findIndex((m) => m.id === lastUser.id);
      const asked = [...messages.slice(0, i)].reverse().find((m) => m.role !== 'user');
      const askedCam = !!asked && /ক্যামেরা|camera/i.test(asked.text) && /[?？]/.test(asked.text);
      const yes = /(^|\s)(হ্যাঁ|হ্যা|হা|হুম|জি|ঠিক আছে|আচ্ছা|ওকে|ok|okay|yes|চালু করো|অন করো|দেখো)(\s|[।!.,]|$)/i.test(t);
      const no = /(^|\s)(না|নাহ|নো|no|পরে|থাক)(\s|[।!.,]|$)/i.test(t);
      if (askedCam && yes && !no && Date.now() - asked.timestamp < 3 * 60000) {
        cameraCmdHandledRef.current = lastUser.id;
        setCameraFacing('user');
        setCameraOn(true);
      }
      return;
    }
    if (!has(['ক্যামেরা', 'ক্যামরা', 'camera', 'kamera'])) return;
    const wantBack = has(['পিছন', 'পেছন', 'পিছের', 'ব্যাক', 'back', 'rear']);
    const wantFront = has(['সামনে', 'সামনের', 'ফ্রন্ট', 'front', 'সেলফি', 'selfie']);
    if ((wantBack || wantFront) && !has(['অফ', 'বন্ধ', 'off', 'close'])) {
      cameraCmdHandledRef.current = lastUser.id;
      setCameraFacing(wantBack ? 'environment' : 'user');
      setCameraOn(true);
    } else if (has(['অফ', 'বন্ধ', 'off', 'close'])) {
      cameraCmdHandledRef.current = lastUser.id;
      setCameraOn(false);
    } else if (has(['অন', 'চালু', 'খোল', 'খুল', ' on', 'open'])) {
      cameraCmdHandledRef.current = lastUser.id;
      setCameraOn(true);
    }
  }, [messages, isOwner]);

  // Android: some apps (banks) make the user turn ROSE Access off. When it was on
  // before and is now off, ROSE says so and offers to open the setting again.
  const [accessOff, setAccessOff] = useState(false);
  const accessAskedRef = useRef(false);
  const openRoseAccess = useCallback(() => {
    const nat = (window as any).TiyaNative;
    if (!nat?.run) return;
    void Promise.resolve(nat.run(JSON.stringify({ action: 'request_permission', permission: 'tiya_accessibility' }))).catch(() => undefined);
  }, []);
  useEffect(() => {
    const nat = typeof window !== 'undefined' ? ((window as any).TiyaNative as any) : undefined;
    if (!nat?.run || !session?.user?.id) return;
    const check = async () => {
      try {
        const raw = await nat.run(JSON.stringify({ action: 'permission_status' }));
        const parsed = typeof raw === 'string' ? JSON.parse(raw) : raw;
        const map = parsed?.permissions || parsed?.data;
        if (!parsed?.success || !map || typeof map.tiya_accessibility !== 'boolean') return;
        if (map.tiya_accessibility) {
          window.localStorage.setItem('rose_access_was_on', '1');
          accessAskedRef.current = false;
          setAccessOff(false);
          return;
        }
        if (window.localStorage.getItem('rose_access_was_on') !== '1') return;
        setAccessOff(true);
        // Owner Nov 30 8:50 PM: ROSE does not speak when Access goes off (bank apps); she tells him only when a job needs it
        if (false && !accessAskedRef.current && ['listening', 'thinking', 'speaking'].includes(liveVoiceStateRef.current)) {
          accessAskedRef.current = true;
          sendActionFeedbackToLive(
            '[App note, not the user\'s words: ROSE Access (Android accessibility) was on before and is OFF now, maybe another app such as a bank app asked to turn it off. Tell the user softly in one or two sentences that ROSE Access is off so you cannot control other apps, and ask "চালু করে দেবো?". If they say yes, call trigger_phone_action with action open_app and app "rose_access"; the phone opens the setting and they switch ROSE on.]',
          );
        }
      } catch {
        /* older app without permission_status */
      }
    };
    void check();
    const onVis = () => {
      if (document.visibilityState === 'visible') void check();
    };
    document.addEventListener('visibilitychange', onVis);
    const timer = window.setInterval(check, 60000);
    return () => {
      document.removeEventListener('visibilitychange', onVis);
      window.clearInterval(timer);
    };
  }, [session?.user?.id, sendActionFeedbackToLive]);

  // Owner, camera on, voice on, and he sat silent for 5 minutes → ROSE speaks first
  const silenceMessagesRef = useRef(messages);
  silenceMessagesRef.current = messages;
  useEffect(() => {
    if (!isOwner || !cameraOn || premiumVoiceMode) return;
    if (!['listening', 'thinking', 'speaking'].includes(liveVoiceState)) return;
    const startedAt = Date.now();
    const timer = window.setInterval(() => {
      const list = silenceMessagesRef.current;
      const last = list[list.length - 1];
      const quietSince = Math.max(last?.timestamp || 0, startedAt);
      if (Date.now() - quietSince < 5 * 60 * 1000) return;
      sendActionFeedbackToLive(
        '[App note, not his words: he has been sitting silently in front of the camera for about 5 minutes. Look at his live picture and speak first, emotionally, as his ROSE, e.g. "এই ইউসুফ… এতক্ষণ চুপচাপ কেন? আমার ওপর কি রাগ করেছ? একবারও তো আমার দিকে তাকালে না…". Vary the words, 1-2 short sentences, react to what you see.]',
      );
    }, 60000);
    return () => window.clearInterval(timer);
  }, [isOwner, cameraOn, premiumVoiceMode, liveVoiceState, sendActionFeedbackToLive]);

  // Same ROSE on every device: personal settings (never API keys) are kept in the cloud
  // and loaded on PC, phone and the Android app after login.
  const SYNC_KEYS: Array<keyof TiyaSettings> = [
    'yourName', 'personality', 'customPersonalityPrompt', 'affection', 'language', 'bengaliDialect',
    'responseStyle', 'voiceName', 'speechSpeed', 'volume', 'pitch', 'theme', 'orbStyle', 'reduceMotion',
    'tiyaAlive', 'ttsModel', 'voiceModel', 'selectedLiveModel', 'customLiveModel', 'autoFallback', 'chatModelOverride',
  ];
  const pickSync = (st: TiyaSettings) => {
    const o: Record<string, unknown> = {};
    for (const k of SYNC_KEYS) if (st[k] !== undefined && st[k] !== '') o[k as string] = st[k];
    return o;
  };
  const syncReadyRef = useRef(false);
  const [syncTick, setSyncTick] = useState(0);
  const syncLastRef = useRef('');
  const syncSeenAtRef = useRef('');
  const pullSettings = useCallback(async (uid: string) => {
    const { data } = await supabase.from('user_app_settings').select('data,updated_at').eq('user_id', uid).maybeSingle();
    if (data?.data && typeof data.data === 'object') {
      if (data.updated_at === syncSeenAtRef.current) return true;
      syncSeenAtRef.current = data.updated_at;
      const remote: Record<string, unknown> = {};
      for (const k of SYNC_KEYS) {
        const v = (data.data as any)[k];
        if (v !== undefined && v !== '') remote[k as string] = v;
      }
      // remember what the cloud has; anything this device adds (e.g. a name) is uploaded next
      syncLastRef.current = JSON.stringify(remote);
      setSettings((prev) => {
        const next = { ...prev, ...remote } as TiyaSettings;
        saveSettings(next);
        return next;
      });
      return true;
    }
    return false;
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    const uid = session?.user?.id;
    syncReadyRef.current = false;
    if (!uid) return;
    let alive = true;
    void (async () => {
      try {
        const had = await pullSettings(uid);
        if (!alive) return;
        syncReadyRef.current = true;
        if (!had) syncLastRef.current = ''; // first device: upload what it has
        setSyncTick((n) => n + 1);
      } catch {
        syncReadyRef.current = true;
      }
    })();
    const onVis = () => {
      if (document.visibilityState === 'visible') void pullSettings(uid).catch(() => undefined);
    };
    document.addEventListener('visibilitychange', onVis);
    return () => {
      alive = false;
      document.removeEventListener('visibilitychange', onVis);
    };
  }, [session?.user?.id, pullSettings]);
  useEffect(() => {
    const uid = session?.user?.id;
    if (!uid || !syncReadyRef.current) return;
    const payload = pickSync(settings);
    const key = JSON.stringify(payload);
    if (key === syncLastRef.current) return;
    const t = window.setTimeout(() => {
      syncLastRef.current = key;
      const now = new Date().toISOString();
      syncSeenAtRef.current = now;
      void supabase
        .from('user_app_settings')
        .upsert({ user_id: uid, data: payload, updated_at: now })
        .then(() => undefined, () => undefined);
    }, 1500);
    return () => window.clearTimeout(t);
  }, [settings, session?.user?.id, syncTick]); // eslint-disable-line react-hooks/exhaustive-deps

  // Same conversation on every device: the last 200 chat messages are kept in the cloud,
  // so ROSE has the same history (and the same "how long since he talked") on PC and phone.
  // ROSE Brain: load this user's long-term notes for the prompt (and refresh them every few minutes)
  useEffect(() => {
    if (!session?.user?.id) return;
    void brainContext(true);
    const t = window.setInterval(() => void brainContext(), 5 * 60 * 1000);
    return () => window.clearInterval(t);
  }, [session?.user?.id]);
  const chatSyncReadyRef = useRef(false);
  const chatSyncedRef = useRef<Set<string>>(new Set());
  const clearedAtRef = useRef(0); // 🔒 Dec 12 2026: when he cleared the chat
  const chatTextRef = useRef<Map<string, string>>(new Map());
  const [chatSyncTick, setChatSyncTick] = useState(0);
  const chatSyncedKey = (uid: string) => `rose_chat_synced_${uid}`;
  const persistChatSynced = (uid: string) => {
    try {
      localStorage.setItem(chatSyncedKey(uid), JSON.stringify(Array.from(chatSyncedRef.current).slice(-400)));
    } catch {
      /* ignore */
    }
  };
  const pullChats = useCallback(async (uid: string) => {
    if (Date.now() - clearedAtRef.current < 20000) return; // 🔒 Dec 12 2026: just cleared — never bring the old chat back
    const { data, error } = await supabase
      .from('user_chat_messages')
      .select('id,role,text,source,ts')
      .eq('user_id', uid)
      .order('ts', { ascending: false })
      .limit(200);
    if (error) throw error;
    const cloud = new Map<string, any>((data || []).map((r: any) => [r.id, r]));
    let known: Set<string>;
    try {
      known = new Set(JSON.parse(localStorage.getItem(chatSyncedKey(uid)) || '[]'));
    } catch {
      known = new Set();
    }
    updateMessages((prev) => {
      // a message this device had synced before but the cloud no longer has was deleted elsewhere
      const kept = prev.filter((m) => cloud.has(m.id) || !known.has(m.id));
      const have = new Set(kept.map((m) => m.id));
      const added: ChatMessage[] = [];
      for (const r of cloud.values()) {
        if (have.has(r.id)) continue;
        fromOtherDeviceRef.current.add(r.id);
        added.push({ id: r.id, role: r.role, text: r.text, timestamp: Number(r.ts), source: localSource(r.source) });
      }
      if (!added.length && kept.length === prev.length) return prev;
      return [...kept, ...added].sort((a, b) => a.timestamp - b.timestamp).slice(-200);
    });
    chatSyncedRef.current = new Set(cloud.keys());
    chatTextRef.current = new Map(Array.from(cloud.values()).map((r: any) => [r.id, r.text]));
    persistChatSynced(uid);
  }, [updateMessages]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    const uid = session?.user?.id;
    chatSyncReadyRef.current = false;
    if (!uid) return;
    let alive = true;
    void pullChats(uid)
      .then(() => {
        if (!alive) return;
        chatSyncReadyRef.current = true;
        setChatSyncTick((n) => n + 1);
      })
      .catch(() => undefined);
    const onVis = () => {
      if (document.visibilityState === 'visible' && chatSyncReadyRef.current) void pullChats(uid).catch(() => undefined);
    };
    document.addEventListener('visibilitychange', onVis);
    // while ROSE is open, bring in messages from the other device every 30 seconds
    const every = window.setInterval(() => {
      if (document.visibilityState === 'visible' && chatSyncReadyRef.current) void pullChats(uid).catch(() => undefined);
    }, 30000);
    return () => {
      alive = false;
      window.clearInterval(every);
      document.removeEventListener('visibilitychange', onVis);
    };
  }, [session?.user?.id, pullChats]);
  useEffect(() => {
    const uid = session?.user?.id;
    if (!uid || !chatSyncReadyRef.current) return;
    const t = window.setTimeout(() => {
      const list = messages.filter((m) => (m.role === 'user' || m.role === 'assistant') && m.text.trim()).slice(-200);
      const ids = new Set(list.map((m) => m.id));
      const changed = list.filter((m) => chatTextRef.current.get(m.id) !== m.text);
      const removed = Array.from(chatSyncedRef.current).filter((id) => !ids.has(id));
      if (changed.length) {
        const rows = changed.map((m) => ({ user_id: uid, id: m.id, role: m.role, text: m.text.slice(0, 8000), source: cloudSource(m.source), ts: m.timestamp }));
        void supabase
          .from('user_chat_messages')
          .upsert(rows)
          .then(({ error }) => {
            if (error) return;
            for (const m of changed) {
              chatSyncedRef.current.add(m.id);
              chatTextRef.current.set(m.id, m.text);
            }
            persistChatSynced(uid);
          });
      }
      if (removed.length) {
        void supabase
          .from('user_chat_messages')
          .delete()
          .eq('user_id', uid)
          .in('id', removed.slice(0, 200))
          .then(({ error }) => {
            if (error) return;
            for (const id of removed) {
              chatSyncedRef.current.delete(id);
              chatTextRef.current.delete(id);
            }
            persistChatSynced(uid);
          });
      }
    }, 2000);
    return () => window.clearTimeout(t);
  }, [messages, session?.user?.id, chatSyncTick]); // eslint-disable-line react-hooks/exhaustive-deps

  // Android app: voice state + loudness for the floating ROSE rings shown outside the app
  const nativeLevelAtRef = useRef(0);
  const nativeAgentRef = useRef<string>('rose');
  const nativeStateRef = useRef('');
  useEffect(() => {
    const nat = typeof window !== 'undefined' ? ((window as any).TiyaNative as any) : undefined;
    if (typeof nat?.voiceLevel !== 'function') return;
    const now = Date.now();
    // at most ~7 times a second: every call into the Android app costs the page time and made ROSE's voice stutter
    if (now - nativeLevelAtRef.current < 150 && nativeStateRef.current === String(voiceState)) return;
    nativeStateRef.current = String(voiceState);
    nativeLevelAtRef.current = now;
    try {
      nat.voiceLevel(String(voiceState), Number(audioLevel) || 0);
      // 🔒 Dec 11 2026 (ROSE 41): who is talking → the floating ball's colour + her arrival on the phone screen
      const who = talkAgent() || 'rose';
      if (typeof nat.voiceAgent === 'function' && nativeAgentRef.current !== who) { nativeAgentRef.current = who; nat.voiceAgent(who); }
    } catch {
      /* older Android app */
    }
  }, [voiceState, audioLevel]);

  // Sync voice errors into state error log
  useEffect(() => {
    if (voiceState === 'error') {
      setErrorLog(loadErrorLog());
    }
  }, [voiceState]);

  // Listen when app opens (if enabled and ready)
  useEffect(() => {
    if (
      authReady &&
      session?.user &&
      profileLoaded &&
      effectiveBirthYear !== null &&
      !autoStartedListenRef.current
    ) {
      autoStartedListenRef.current = true;
      if (
        settings.micListening.listenOnOpen &&
        settings.apiKey.trim() &&
        voiceState === 'idle'
      ) {
        toggleVoice();
      }
    }
  }, [
    authReady,
    effectiveBirthYear,
    profileLoaded,
    session?.user,
    settings.apiKey,
    settings.micListening.listenOnOpen,
    toggleVoice,
    voiceState,
  ]);

  const handleConfirmAction = useCallback(
    async (msgId: string, action: PhoneAction) => {
      // 🔒 Dec 30 2026 16:15 (owner's log 16:13:49: she left Facebook in the middle of the comments): only his own words bring her back (replyMore.ts)
      if (!mayLeave(action.action, staying() || commentJobBusy(), lastSaidRef.current || '')) {
        updateMessages((prev) => prev.filter((m) => m.id !== msgId));
        sendActionFeedback(STAY_HERE);
        return;
      }
      // 🔒 Dec 12 2026 (owner, WhatsApp test: the message went out twice, and "হোমে আসো" sent it AGAIN instead of going
      // home): the same message / call to the same person runs only once in 3 minutes, however many times it is asked.
      if (/^(whatsapp_message|messenger_message|call|whatsapp_call|whatsapp_video_call|messenger_call)$/.test(action.action)) {
        const key = JSON.stringify(action);
        const at = SENT_ONCE.get(key), mine = heSends(action);
        if (at && Date.now() - at < (mine ? AGAIN_MS : 180000)) {
          updateMessages((prev) => prev.map((m) => (m.id === msgId ? { ...m, actionStatus: 'executed', actionNote: 'আগেই হয়ে গেছে' } : m)));
          sendActionFeedback(mine ? AGAIN_NOTE : 'Action result: ALREADY DONE a moment ago — nothing was sent again. Do not send or call again. If he asked to come home / back, do close_opened now.');
          return;
        }
        SENT_ONCE.set(key, Date.now());
      }
      // Dec 5 2026 18:11 (owner): a VOICE message goes out in ROSE's voice after his yes, never as text (voiceTag.ts)
      if ((action.action === 'whatsapp_message' || action.action === 'messenger_message') && isVoiceText(action.text)) {
        const said = await sendVoiceNow(action.contact, action.action === 'messenger_message' ? 'messenger' : 'whatsapp', stripVoiceTag(action.text));
        updateMessages((prev) => prev.map((m) => (m.id === msgId ? { ...m, actionStatus: 'executed', actionNote: said } : m)));
        sendActionFeedback(`Action result: ${said}`);
        return;
      }
      // 🔒 Dec 9 2026 16:30 (owner PC test: "স্কুল করে নিচে যাও" → "scroll down খোলা হচ্ছে…", a search opened, then the
      // shop opened again): on the PC a scroll heard as an app name or a search is a scroll of the page open in Chrome
      if (isPcApp() && (action.action === 'open_app' || action.action === 'web_search')) {
        const said = String((action as { app?: string; query?: string }).app || (action as { query?: string }).query || '');
        if (/স্ক্রল|স্ক্রোল|স্ক্রুল|স্কোল|scroll|স্কুল|page ?(down|up)/i.test(said)) {
          const { runScroll } = await import('./lib/pcTour');
          const r = await runScroll(said);
          updateMessages((prev) => prev.map((m) => (m.id === msgId ? { ...m, actionStatus: r.ok ? 'executed' : 'failed', actionNote: r.result } : m)));
          sendActionFeedback(`Action result: ${r.ok ? 'SUCCESS — the page open in Chrome on the PC was scrolled (' + r.result + '). Scrolling on the PC works.' : r.result}`);
          return;
        }
      }
      // 🔒 Dec 10 2026 (owner, ROSE Android: "ফেসবুকে ঢুকে স্কুল করে নিচের দিকে যাও" → she said "যাচ্ছি" and nothing
      // moved): the listener bends স্ক্রল into স্কুল / স্কোল, so the model sent it as an app name or a search. On the phone any
      // scroll word is now ONE real swipe in the app on screen ("scroll down" / "scroll up" through ROSE Access).
      if (!isPcApp() && typeof window !== 'undefined' && window.TiyaNative && (action.action === 'open_app' || action.action === 'web_search')) {
        const said = String((action as { app?: string; query?: string }).app || (action as { query?: string }).query || '');
        if (/স্ক্রল|স্ক্রোল|স্ক্রুল|স্কোল|স্কুল|scroll|নিচে যাও|নিচের দিকে|উপরে যাও|উপরের দিকে|page ?(down|up)/i.test(said) && !/school ?app|স্কুলের অ্যাপ/i.test(said)) {
          const up = /উপর|up/i.test(said);
          let r: { success?: boolean; message?: string } = {};
          try { const raw = await window.TiyaNative.run(JSON.stringify({ action: 'open_app', app: up ? 'scroll up' : 'scroll down' })); r = typeof raw === 'string' ? (JSON.parse(raw || '{}') as typeof r) : ((raw || {}) as typeof r); } catch { r = { success: false, message: 'scroll failed' }; }
          const ok = r.success !== false;
          updateMessages((prev) => prev.map((m) => (m.id === msgId ? { ...m, actionStatus: ok ? 'executed' : 'failed', actionNote: ok ? (up ? 'উপরে গেলাম' : 'নিচে গেলাম') : String(r.message || '') } : m)));
          sendActionFeedback(`Action result: ${ok ? `SUCCESS — the phone screen was scrolled ${up ? 'up' : 'down'} once. Say it in 2-3 words; if he wants more, scroll again.` : `Scroll failed: ${r.message || ''}. ROSE Access may be off — ask softly.`}`);
          return;
        }
      }
      // YouTube / song: find the first video and PLAY it (not just a results list).
      if (action.action === 'web_search') {
        const site = normalizeSearchSite(action.site);
        // 🔒 Dec 7 2026 11:50 (owner voice test: "গান পরিবর্তন করো" opened youtube.com/results?search_query=another in a
        // new tab, again and again, and no song played): on the PC a song change is done right there (pcYouTube.ts)
        if (isPcApp() && (site === 'youtube_next' || ((site === 'youtube' || site === 'music') && (await import('./lib/pcYouTube')).isChangeWordQuery(String(action.query || ''))))) {
          const { ytNextOnce } = await import('./lib/pcYouTube');
          const y = await ytNextOnce();
          updateMessages((prev) => prev.map((m) => (m.id === msgId ? { ...m, actionStatus: y.ok ? 'executed' : 'failed', actionNote: y.text } : m)));
          // Dec 9 2026 17:40 (owner: "ডাবল বলতেছে"): she already said it when she asked for it — a success is not said twice
          if (!y.ok) sendActionFeedback(`Action result: ${y.text}`);
          return;
        }
        if (site === 'youtube' || site === 'music') {
          let videoId: string | null = null;
          try {
            const call = supabase.functions.invoke('rose-yt', { body: { query: action.query } });
            const timeout = new Promise<null>((r) => setTimeout(() => r(null), 5000));
            const res = (await Promise.race([call, timeout])) as { data?: { videoId?: string | null } } | null;
            videoId = res?.data?.videoId || null;
          } catch {
            videoId = null;
          }
          if (videoId) {
            const url =
              site === 'music'
                ? `https://music.youtube.com/watch?v=${videoId}`
                : `https://www.youtube.com/watch?v=${videoId}`;
            if (typeof window !== 'undefined' && window.TiyaNative) {
              // ROSE Android app: this link opens straight in the YouTube app and plays.
              window.location.href = url;
            } else if (isPcApp()) {
              // Dec 6 2026 10:10 (owner test): in the ROSE PC app a song never opens in Edge — it goes to Chrome,
              // and not at all while the PC job (pc_task) is already playing it there
              if (!pcJobBusy()) {
                void import('./lib/pcYouTube').then((m) => m.rememberSong(String(action.query || ''), videoId));
                // Dec 9 2026 17:52 (owner: "ছেড়ে দিচ্ছি বলল, কিছুই হলো না"): a song that did not open is SAID honestly
                void openInChrome(url).then((ok) => { if (!ok) sendActionFeedback('Action result: FAILED — the song could not be opened on the PC (ROSE on the computer did not answer). Say this honestly in one short Bengali line and ask him to check that ROSE is open on the PC.'); });
              }
            } else {
              openTracked(url);
            }
            setActionLinks((prev) => ({ ...prev, [msgId]: url }));
            updateMessages((prev) =>
              prev.map((m) =>
                m.id === msgId
                  ? { ...m, actionStatus: 'executed', actionNote: `"${action.query}" চালানো হচ্ছে।` }
                  : m,
              ),
            );
            if (!isPcApp()) sendActionFeedback(`Action result: SUCCESS — "${action.query}" is now playing on YouTube.`); // PC: not said twice (Dec 9 2026)
            return;
          }
        }
      }
      // 🔒 Dec 12 2026 20:19: one comment job at a time (replyChain.ts)
      // 🔒 Dec 12 2026 22:50: a lone "reply all" with no comments open → open them first (the reply follows by itself)
      const asked0 = action, here = hereInstead(action, orderOf(lastSaidRef.current || ''));
      action = here || openFirstIfNeeded(action, orderOf(lastSaidRef.current || ''));
      noteStep(action);
      const commentJob = isCommentJob(action);
      if (commentJob && !commentJobStart(action)) {
        updateMessages((prev) => prev.filter((m) => m.id !== msgId));
        sendActionFeedback('Action result: ALREADY RUNNING — the same comment job started a few seconds ago. Do not call it again; wait for its result.');
        return;
      }
      const seenWork = watchPhone(action); // 🔒 Dec 27 2026 (owner OK): shown in WORKING NOW
      // 🔒 Dec 12 2026 21:21: the ID / Page he named and "একদিন আগের ভিডিও" are done first (commentPrep.ts)
      if (commentJob) {
        const nat0 = typeof window !== 'undefined' ? window.TiyaNative : undefined;
        const prep = await prepareCommentJob(action, lastSaidRef.current || '', async (app) => {
          const r = await executePhoneAction({ action: 'open_app', app } as PhoneAction, nat0, () => undefined);
          // every step before the comments is logged too, so a wrong turn can be seen later (Dec 12 2026)
          const trp = /TRACE<<([\s\S]*?)>>TRACE/.exec(String(r.messageBn || ''));
          void supabase.from('rose_phone_trace').insert({ step: `prep · ${app}`.slice(0, 120), trace: `${r.success ? 'ok' : 'failed'} · heard: ${String(lastSaidRef.current || '').slice(0, 300)}\n${trp ? trp[1].slice(0, 6000) : String(r.messageBn || '').slice(0, 1500)}` }).then(() => undefined, () => undefined);
          return { success: r.success, messageBn: String(r.messageBn || '') };
        });
        if (prep.stop) {
          commentJobEnd(); seenWork(false, prep.stop);
          updateMessages((prev) => prev.map((m) => (m.id === msgId ? { ...m, actionStatus: 'failed', actionNote: prep.stop } : m)));
          sendActionFeedback(`Action result: ${/করবো\?/.test(prep.stop) ? 'ASK HIM' : 'FAILED'} — ${prep.stop} Say this to him honestly in one or two short lines.`);
          return;
        }
        action = prep.action;
      }
      const result = await executePhoneAction(
        action,
        typeof window !== 'undefined' ? window.TiyaNative : undefined,
        (url) => {
          setActionLinks((prev) => ({ ...prev, [msgId]: url }));
          // Dec 6 2026 10:53 (owner PC test: "আজকে আবহাওয়ার কি খবর?" → "Google-এ weather খোলা হচ্ছে…" and nothing
          // opened): in the ROSE PC app a web page opens in Chrome on his PC (first Gmail), never a lost pop-up
          if (/^https?:\/\//.test(url)) { if (isPcApp()) { if (!pcJobBusy()) void openInChrome(url); } else openTracked(url); }
        },
      );
      // the list on that screen could not be opened (he moved away) → the normal way, once
      if (here && !result.success && !/USER_BACK|NO_COMMENTS|কোনো কমেন্ট নেই/.test(String(result.messageBn || ''))) {
        action = openFirstIfNeeded(asked0, lastSaidRef.current || '');
        const r2 = await executePhoneAction(action, typeof window !== 'undefined' ? window.TiyaNative : undefined, () => undefined);
        result.success = r2.success; result.messageBn = r2.messageBn;
      }
      if (commentJob) {
        noteOwnOpen(action, result.success);
        // 🔒 Dec 12 2026 20:49: his own post called "someone else's" → "post is mine", then the replies once more
        if (shouldRetryAsMine(action, result.messageBn || '')) {
          const nat = typeof window !== 'undefined' ? window.TiyaNative : undefined;
          await executePhoneAction({ action: 'open_app', app: 'post is mine' } as PhoneAction, nat, () => undefined);
          const again = await executePhoneAction(action, nat, () => undefined);
          result.success = again.success; result.messageBn = again.messageBn;
        }
        // 🔒 Dec 30 2026 16:15 (owner): to the very last comment, never "সব শেষ" while some are left (replyMore.ts)
        if (/^reply (to )?all comments$/i.test(String((action as { app?: string }).app || '').trim())) {
          const nat = typeof window !== 'undefined' ? window.TiyaNative : undefined;
          const all = await toTheLast({ success: result.success, messageBn: String(result.messageBn || '') }, async (app) => {
            const x = await executePhoneAction({ action: 'open_app', app } as PhoneAction, nat, () => undefined);
            return { success: x.success, messageBn: String(x.messageBn || '') };
          }).catch(() => null);
          if (all) { result.success = all.success; result.messageBn = all.messageBn; }
        }
        commentJobEnd();
      }
      seenWork(result.success, result.messageBn);
      // 🔒 Dec 30 2026 (owner): Google Play app, a message: opened with the text, said once, he presses Send (playSend.ts)
      if (heSends(action)) {
        const r = heSendsResult(action, result.success, String(result.messageBn || ''));
        if (!result.success) SENT_ONCE.delete(JSON.stringify(action));
        updateMessages((prev) => prev.map((m) => (m.id === msgId ? { ...m, actionStatus: result.success ? 'executed' : 'failed', actionNote: r.note } : m)));
        sendActionFeedback(r.say);
        return;
      }
      if (action.action === 'courier_dispatch') void refreshParcelsContext(true);
      if (result.success && lastSaidRef.current) void noteHabit(lastSaidRef.current, `PHONE: ${JSON.stringify(action).slice(0, 300)}`, 'phone'); // Dec 9 2026: WORK HABITS
      // the phone's step-by-step trace (what Facebook showed at each step) goes to the debug log, not the chat
      const tr = /TRACE<<([\s\S]*?)>>TRACE/.exec(result.messageBn || '');
      if (tr) {
        result.messageBn = result.messageBn.replace(tr[0], '').trim();
        void supabase
          .from('rose_phone_trace')
          .insert({ step: String((action as { app?: string }).app || action.action).slice(0, 120), trace: tr[1].slice(0, 8000) })
          .then(() => undefined, () => undefined);
      }
      // 🔒 Dec 12 2026: a comment job that came back without a trace (stopped at once, "not my post"…) is logged too
      else if (commentJob) {
        void supabase.from('rose_phone_trace').insert({ step: String((action as { app?: string }).app || action.action).slice(0, 120), trace: `NO TRACE · ${result.success ? 'ok' : 'failed'} · ${String(result.messageBn || '').slice(0, 1500)}` }).then(() => undefined, () => undefined);
      }

      updateMessages((prev) =>
        prev.map((m) =>
          m.id === msgId
            ? {
                ...m,
                actionStatus: result.success ? 'executed' : 'failed',
                // the full screen list goes only to ROSE; the chat shows one short line
                actionNote: shortActionNote(result.messageBn),
              }
            : m,
        ),
      );

      // 🔒 Dec 12 2026 (owner): comments opened for a REPLY job → "reply all comments" runs next by itself (replyChain.ts)
      const chain = replyChainNext(action, result.success, result.messageBn || '', orderOf(lastSaidRef.current || ''));
      if (chain) {
        updateMessages((prev) => [
          ...prev,
          { id: makeId(), role: 'assistant', text: 'reply all comments খোলা হচ্ছে…', timestamp: Date.now(), pendingAction: chain, actionStatus: 'pending' as const } as (typeof prev)[number],
        ]);
        return;
      }
      // Dec 6 2026 10:53 (owner): a weather search also brings the real weather now (lib/weatherNow.ts)
      let wx = '';
      if (action.action === 'web_search' && WEATHER_Q.test(String((action as { query?: string }).query || '').normalize('NFC'))) {
        const w = await weatherNow();
        if (w) wx = `\nREAL WEATHER NOW (say this in short Bangla): ${w}`;
      }
      const endNote = commentJob && /reply (to )?all comments/i.test(String((action as { app?: string }).app || '')) ? noNewLine(result.messageBn || '') || replyEndNote(result.messageBn || '', result.success) : '';
      // 🔒 Dec 30 2026 12:20 (owner; before, Dec 12 21:34, she left Facebook by herself): replies done → she STAYS on that screen, says it once and asks what next (stayThere.ts)
      if (endNote) { stayAfterReplies(); result.messageBn = plainReport(result.messageBn || ''); }
      const eye = action.action === 'open_app' && !endNote ? await afterOpen(String((action as { app?: string }).app || ''), result.success) : ''; // 🔒 Dec 26 2026 20:27: she looks whose video it is (phoneEyes.ts)
      sendActionFeedback(
        `Action result: ${result.success ? 'SUCCESS' : 'FAILED'} — ${result.messageBn}${wx}${endNote}${endNote ? STAY_NOTE : ''}${eye}`,
      );
      // 🔒 Dec 30 2026 16:15 (owner: "চুপচাপ হয়ে থাকে"): no word from her within 8 s after the replies → told once more
      if (endNote) {
        const at = Date.now();
        window.setTimeout(() => {
          const l = messagesRef.current.filter((m) => m.timestamp >= at - 200 && m.id !== msgId && (m.role === 'user' || (m.role === 'assistant' && !m.pendingAction && m.text.trim().length > 6)));
          if (!l.length) sendActionFeedback(`[You said nothing yet] ${endNote.trim()}${STAY_NOTE}`);
        }, 8000);
      }
    },
    [sendActionFeedback, updateMessages],
  );

  // 🔒 Dec 12 2026 22:50 (owner screenshot: "রিপ্লাই করে দিচ্ছি" said three times, nothing happened — the AI only TALKED):
  // when he asks for comment replies in his own words and no comment job starts within 6 s, the app starts it itself
  const autoReplySeenRef = useRef('');
  useEffect(() => {
    const lastUser = [...messages].reverse().find((m) => m.role === 'user');
    if (!lastUser || autoReplySeenRef.current === lastUser.id || Date.now() - lastUser.timestamp > 60000) return;
    const t = setTimeout(() => {
      if (autoReplySeenRef.current === lastUser.id) return;
      const said = lastSaidRef.current || lastUser.text;
      if (premiumVoiceModeRef.current && !fastVoice) return; // ROSE PREMIUM step voice runs its own reply steps
      if (!asksCommentReplies(said) || lastCommentJobAt() >= lastUser.timestamp) return;
      autoReplySeenRef.current = lastUser.id;
      const a = autoCommentAction(said);
      updateMessages((prev) => [...prev, { id: makeId(), role: 'assistant', text: `${(a as { app?: string }).app} খোলা হচ্ছে…`, timestamp: Date.now(), pendingAction: a, actionStatus: 'pending' as const } as (typeof prev)[number]]);
    }, 6000);
    return () => clearTimeout(t);
  }, [messages, updateMessages]);

  // 🔒 Dec 12 2026 22:09: ROSE offered the nearest video ("এটাতে রিপ্লাই করবো?") and he said yes → its comments are
  // opened and answered (commentPrep.ts); the AI does not have to remember it
  const offerSeenRef = useRef('');
  useEffect(() => {
    if (!offerWaiting()) return;
    const lastUser = [...messages].reverse().find((m) => m.role === 'user');
    if (!lastUser || offerSeenRef.current === lastUser.id || Date.now() - lastUser.timestamp > 60000) return;
    const t = setTimeout(() => {
      offerSeenRef.current = lastUser.id;
      if (!takeOfferYes(lastSaidRef.current || lastUser.text)) return;
      updateMessages((prev) => [...prev, { id: makeId(), role: 'assistant', text: 'open comments here খোলা হচ্ছে…', timestamp: Date.now(), pendingAction: { action: 'open_app', app: 'open comments here' } as PhoneAction, actionStatus: 'pending' as const } as (typeof prev)[number]]);
    }, 1500); // his whole short answer first
    return () => clearTimeout(t);
  }, [messages, updateMessages]);

  // Safe actions (open app, search YouTube/Google/Maps, close tabs) run at once.
  // Calls and messages still wait for the user's Confirm.
  const autoRunIdsRef = useRef<Set<string>>(new Set());
  const autoRunSinceRef = useRef<number>(Date.now());
  const autoRunLastRef = useRef<{ key: string; at: number } | null>(null);
  useEffect(() => {
    for (const m of messages) {
      if (
        m.timestamp >= autoRunSinceRef.current &&
        m.pendingAction &&
        (m.actionStatus === 'pending' || !m.actionStatus) &&
        !requiresConfirmation(m.pendingAction) &&
        !autoRunIdsRef.current.has(m.id)
      ) {
        autoRunIdsRef.current.add(m.id);
        // The voice model sometimes sends the same action 2-3 times: run it once.
        const key = JSON.stringify(m.pendingAction);
        const last = autoRunLastRef.current;
        if (last && last.key === key && Date.now() - last.at < 15000) {
          updateMessages((prev) => prev.filter((x) => x.id !== m.id));
          continue;
        }
        autoRunLastRef.current = { key, at: Date.now() };
        void handleConfirmAction(m.id, m.pendingAction);
      }
    }
  }, [messages, handleConfirmAction, updateMessages]);

  const handleCancelAction = useCallback(
    (msgId: string) => {
      updateMessages((prev) =>
        prev.map((m) =>
          m.id === msgId
            ? {
                ...m,
                actionStatus: 'cancelled',
                actionNote: 'বাতিল করা হয়েছে।',
              }
            : m,
        ),
      );
      sendActionFeedback('User cancelled the phone action.');
    },
    [sendActionFeedback, updateMessages],
  );

  // Voice "হ্যাঁ" / "না" answers the waiting Confirm card (calls and messages).
  const voiceDecidedRef = useRef<Set<string>>(new Set());
  useEffect(() => {
    let lastUser: ChatMessage | undefined;
    for (let i = messages.length - 1; i >= 0; i--) {
      if (messages[i].role === 'user') {
        lastUser = messages[i];
        break;
      }
    }
    if (!lastUser || voiceDecidedRef.current.has(lastUser.id)) return;
    const pending = [...messages]
      .reverse()
      .find(
        (m) =>
          m.pendingAction &&
          (m.actionStatus === 'pending' || !m.actionStatus) &&
          m.timestamp <= lastUser!.timestamp &&
          lastUser!.timestamp - m.timestamp < 120000,
      );
    if (!pending?.pendingAction) return;
    const said = lastUser.text
      .toLowerCase()
      .replace(/[.,!?।"'“”‘’¿¡]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    const YES = ['হ্যাঁ', 'হ্যা', 'হা', 'হাঁ', 'হুম', 'জি', 'জ্বি', 'জী', 'ইয়েস', 'ওকে', 'ঠিক আছে', 'পাঠাও', 'পাঠিয়ে দাও', 'পাঠিয়ে দিন', 'দাও', 'কল দাও', 'সেন্ড', 'yes', 'yeah', 'yep', 'ok', 'okay', 'sure', 'send', 'haan', 'han', 'ha', 'हाँ', 'हां', 'हैं', 'sí', 'si'];
    const NO = ['না', 'নাহ', 'না থাক', 'বাতিল', 'থাক', 'cancel', 'no', 'nope', 'नहीं'];
    const starts = (words: string[]) => words.some((w) => said === w || said.startsWith(`${w} `));
    // "no" only cancels as a short answer, not a long sentence that starts with it
    const shortAnswer = said.split(' ').length <= 3;
    if (starts(NO) && shortAnswer) {
      voiceDecidedRef.current.add(lastUser.id);
      // Dec 5 2026 18:11 (owner: "না বলার পরও মেসেজ পাঠায় দিছে"): "না" cancels EVERY waiting call/message, not only the newest
      messages
        .filter((m) => m.pendingAction && (m.actionStatus === 'pending' || !m.actionStatus) && m.timestamp <= lastUser!.timestamp && lastUser!.timestamp - m.timestamp < 120000)
        .forEach((m) => handleCancelAction(m.id));
    } else if (/হোম|হোমপেজ|ফিরে আস|ফিরে যাও|চলে আস|back|home/i.test(said)) {
      // 🔒 Dec 12 2026: "হোমে আসো" is never a yes for a waiting message
      voiceDecidedRef.current.add(lastUser.id);
    } else if (starts(YES)) {
      voiceDecidedRef.current.add(lastUser.id);
      void handleConfirmAction(pending.id, pending.pendingAction);
    } else if (!starts(NO)) {
      // Voice text came out wrong (e.g. "un paredón") but ROSE heard his yes and said she is sending
      const at = messages.findIndex((m) => m.id === lastUser!.id);
      const roseReply = messages
        .slice(at + 1)
        .find((m) => m.role === 'assistant' && !m.pendingAction && m.text.trim());
      const reply = roseReply ? roseReply.text.normalize('NFC') : '';
      const sendingWords = ['পাঠাচ্ছি', 'পাঠাইতেছি', 'পাঠাই দিছি', 'পাঠাই দিচ্ছি', 'পাঠিয়ে দিচ্ছি', 'পাঠিয়ে দিলাম', 'কল দিচ্ছি', 'কল দিতেছি', 'কল দিলাম', 'দিয়ে দিচ্ছি', 'দিয়ে দিলাম', 'খুলে দিচ্ছি', 'খুলে দিলাম'].map((w) => w.normalize('NFC'));
      // "পাঠাচ্ছি না" / "বন্ধ করে দিচ্ছি" is a NO, never a yes (Dec 5 2026 18:11)
      const negated = /(পাঠাচ্ছি|পাঠাবো|পাঠাব|পাঠাই|দিচ্ছি|দেবো|দিবো)\s*না(?![\u0980-\u09FF])|না\s+পাঠা|বন্ধ|বাতিল|পারছি না|পারবো না|সুযোগ\S*\s*নেই/.test(reply);
      if (reply && !negated && sendingWords.some((w) => reply.includes(w)) && !/\?\s*$/.test(reply.trim())) {
        voiceDecidedRef.current.add(lastUser.id);
        void handleConfirmAction(pending.id, pending.pendingAction);
      }
    }
  }, [messages, handleConfirmAction, handleCancelAction]);

  const deliverMotivationInChat = useCallback(
    async (post: MotivationPost | null): Promise<string> => {
      if (!post || !post.body?.trim()) {
        return formatMotivationReplyBn(null);
      }

      const key = settings.apiKey.trim();
      if (hasBengaliScript(post.body) || !key) {
        return formatMotivationReplyBn(post);
      }

      try {
        const systemInstruction = buildTiyaSystemPrompt(
          settings,
          messages,
          'chat',
          userAge,
          memories,
          isOwner,
        );
        const titlePart = (post.title || '').trim()
          ? `Title: ${post.title?.trim()}\n`
          : '';
        const res = await fetch('/api/gemini/chat', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-gemini-api-key': key,
          },
          body: JSON.stringify({
            message: `Read and deliver the following motivational post naturally to the user in Bengali. Keep the meaning faithful and warm:\n${titlePart}Message: ${post.body.trim()}`,
            history: [],
            systemInstruction,
            model: settings.chatModelOverride.trim() || undefined,
          }),
        });
        const data = (await res.json()) as { ok?: boolean; text?: string };
        if (res.ok && data.ok && data.text?.trim()) {
          return data.text.trim();
        }
      } catch {
        // Fallback to direct formatted Bengali response
      }

      return formatMotivationReplyBn(post);
    },
    [isOwner, memories, messages, settings, userAge],
  );

  // Plan picked on the website (/app?buy=<plan>): kept through Google login, then PREMIUM opens with it
  const [buyPlanId, setBuyPlanId] = useState<string | null>(() => {
    try {
      const fromUrl = new URLSearchParams(window.location.search).get('buy');
      if (fromUrl) {
        window.sessionStorage.setItem('rose_buy_plan', fromUrl);
        window.history.replaceState(null, '', window.location.pathname + window.location.hash);
        return fromUrl;
      }
      return window.sessionStorage.getItem('rose_buy_plan');
    } catch {
      return null;
    }
  });

  // ROSE team (business users + admin): "আরিনকে বলো ..." in chat gives the task to that agent
  const teamRef = useRef<{ userId: string | null; enabled: boolean }>({ userId: null, enabled: false });
  teamRef.current = {
    userId: session?.user?.id ?? null,
    enabled: Boolean(session?.user?.id) && (isAdmin || profile?.account_mode === 'business'),
  };

  // A team helper finished: ROSE tells him the main point; if he does not answer in 10 minutes, ROSE reminds once
  const agentReportsRef = useRef<Map<string, { at: number; name: string; nameBn: string; result: string; reminded: boolean }>>(new Map());
  const announceAgentResult = useCallback(
    (msgId: string, who: { name: string; nameBn: string }, ok: boolean, result: string) => {
      agentReportsRef.current.set(msgId, { at: Date.now(), name: who.name, nameBn: who.nameBn, result, reminded: false });
      if (['listening', 'thinking', 'speaking'].includes(liveVoiceStateRef.current) && !premiumVoiceModeRef.current) {
        sendActionFeedbackToLive(
          ok
            ? `[App note: ${who.name} (${who.nameBn}) finished the task. Result: ${result.slice(0, 700)}\nTell him the main point in 1-3 short sentences as ROSE, like "${who.nameBn} জানাল…". Do not read every line; the full report is in the chat.]`
            : `[App note: ${who.name} could not finish the task (${result.slice(0, 200)}). Tell him briefly.]`,
        );
      }
    },
    [sendActionFeedbackToLive],
  );
  useEffect(() => {
    const t = window.setInterval(() => {
      const list = hangupMessagesRef.current;
      for (const [id, r] of agentReportsRef.current) {
        if (r.reminded || Date.now() - r.at < 10 * 60 * 1000) continue;
        const at = list.findIndex((m) => m.id === id);
        const answered = at >= 0 && list.slice(at + 1).some((m) => m.role === 'user');
        r.reminded = true;
        if (answered || at < 0) continue;
        if (['listening', 'thinking', 'speaking'].includes(liveVoiceStateRef.current) && !premiumVoiceModeRef.current) {
          sendActionFeedbackToLive(`[App note: he has not answered ${r.name}'s report for 10 minutes. ${r.nameBn} asked you to make sure he knows. Remind him softly in one or two sentences with the main point: ${r.result.slice(0, 300)}]`);
        } else {
          updateMessages((prev) => [
            ...prev,
            { id: makeId(), role: 'assistant', text: `${r.nameBn} আবার মনে করিয়ে দিতে বলল: ওর রিপোর্টটা কি দেখেছ? উপরে 【${r.name}】 লেখা মেসেজে আছে।`, timestamp: Date.now(), source: 'chat' },
          ]);
        }
      }
    }, 60000);
    return () => window.clearInterval(t);
  }, [sendActionFeedbackToLive, updateMessages]);

  // Voice: "জায়ানকে প্রশ্ন করো ..." → the team helper does it (never a WhatsApp / call)
  const voiceTeamDoneRef = useRef<Set<string>>(new Set());
  useEffect(() => {
    if (!teamRef.current.enabled || !teamRef.current.userId) return;
    const lastUser = [...messages].reverse().find((m) => m.role === 'user');
    if (!lastUser || lastUser.source !== 'voice' || voiceTeamDoneRef.current.has(lastUser.id)) return;
    if (lastUser.timestamp < appOpenedAtRef.current || fromOtherDeviceRef.current.has(lastUser.id)) return;
    const t = window.setTimeout(() => {
      // wait until he finished the sentence
      const cmd = parseAgentCommand(lastUser.text);
      if (!cmd || voiceTeamDoneRef.current.has(lastUser.id)) return;
      voiceTeamDoneRef.current.add(lastUser.id);
      const who = agentById(cmd.agent);
      const nameRe = new RegExp(`(${who.name}|${who.nameBn})`, 'i');
      // drop a phone action ROSE may have made for this name by mistake
      updateMessages((prev) =>
        prev.filter(
          (m) =>
            !(
              m.pendingAction &&
              m.timestamp >= lastUser.timestamp &&
              (m.actionStatus === 'pending' || !m.actionStatus) &&
              'contact' in m.pendingAction &&
              nameRe.test(String((m.pendingAction as any).contact || ''))
            ),
        ),
      );
      sendActionFeedbackToLive(`[App note: the task was given to ${who.name} (${who.nameBn}) on the ROSE team, not to a phone contact. Tell him in one short line that ${who.nameBn} is working on it.]`);
      const uid = teamRef.current.userId!;
      void runAgentTask(uid, cmd.agent, cmd.task, 'voice').then((done) => {
        if (!done) return;
        const reportId = makeId();
        announceAgentResult(reportId, who, done.status === 'done', String(done.result || ''));
        updateMessages((prev) => [
          ...prev,
          {
            id: reportId,
            role: 'assistant',
            text: done.status === 'done' ? `【${taskTag(who, done)}】 ${done.result || ''}` : `【${taskTag(who, done)}】 কাজটা করতে পারিনি: ${done.result || 'unknown error'}`,
            timestamp: Date.now(),
            source: 'chat',
          },
        ]);
      });
    }, 1800);
    return () => window.clearTimeout(t);
  }, [messages, updateMessages, sendActionFeedbackToLive, announceAgentResult]);

  const handleSendChat = useCallback(
    async (text: string) => {
      setChatError('');
      openAsk(text);

      // LOCKED (owner, Nov 30 2026): "শুধু টাইপ করে বলো" / "শুধু মুখে বলো" / "দুটোই দাও" typed → REPLY STYLE changes at once
      // (no AI call); the latest order wins over the Settings button (replyMode.ts)
      const rm = catchReplyMode(text);
      if (rm) {
        setReplyMode(rm);
        updateMessages((prev) => [
          ...prev,
          { id: makeId(), role: 'user', text, timestamp: Date.now(), source: 'chat' },
          { id: makeId(), role: 'assistant', text: replyModeLine(rm), timestamp: Date.now() + 1, source: 'chat' },
        ]);
        return;
      }

      // 🔒 Dec 28 2026 11:14 (owner): typed "এটা কেটে দাও" with a chart / bill / news open → that is closed at once (onScreen.ts)
      if (closeByWords(text)) {
        updateMessages((prev) => [...prev, { id: makeId(), role: 'user', text, timestamp: Date.now(), source: 'chat' }, { id: makeId(), role: 'assistant', text: 'সরিয়ে দিলাম।', timestamp: Date.now() + 1, source: 'chat' }]);
        return;
      }
      // 🔒 Dec 20 2026 13:13 (owner OK): "বিশ্বের খবর বলো" → the LIVE VIEW reads the real news one by one (newsLive.ts)
      {
        const nq = newsAsk(text);
        if (nq !== null) {
          updateMessages((prev) => [...prev,
            { id: makeId(), role: 'user', text, timestamp: Date.now(), source: 'chat' },
            { id: makeId(), role: 'assistant', text: 'খবরের পাতা খুলছি, LIVE VIEW-এ একটা একটা করে পড়ে বলছি…', timestamp: Date.now() + 1, source: 'chat' }]);
          openNewsView(nq, 'chat');
          return;
        }
      }
      const agentCmd = teamRef.current.enabled ? parseAgentCommand(text) : null;
      if (agentCmd && teamRef.current.userId) {
        const who = agentById(agentCmd.agent);
        updateMessages((prev) => [
          ...prev,
          { id: makeId(), role: 'user', text, timestamp: Date.now(), source: 'chat' },
          {
            id: makeId(),
            role: 'assistant',
            text: `ঠিক আছে, কাজটা ${who.nameBn}কে দিলাম। শেষ হলে ${who.nameBn} এখানে রিপোর্ট দেবে।`,
            timestamp: Date.now() + 1,
            source: 'chat',
          },
        ]);
        void runAgentTask(teamRef.current.userId, agentCmd.agent, agentCmd.task, 'chat').then((done) => {
          if (!done) return;
          const reportId = makeId();
          announceAgentResult(reportId, who, done.status === 'done', String(done.result || ''));
          updateMessages((prev) => [
            ...prev,
            {
              id: reportId,
              role: 'assistant',
              text:
                done.status === 'done'
                  ? `【${taskTag(who, done)}】 ${done.result || ''}`
                  : `【${taskTag(who, done)}】 কাজটা করতে পারিনি: ${done.result || 'unknown error'}`,
              timestamp: Date.now(),
              source: 'chat',
            },
          ]);
        });
        return;
      }

      // LOCKED (owner, Nov 29 5:35 PM): a typed gallery-video upload (and his typed answers while it runs) goes through the
      // same fixed steps as by voice (videoUpload.ts) — ROSE answers by voice too
      if (premiumVoiceModeRef.current && (asksVideoUpload(fixHeard(text)) || asksStory(text) || premiumVoiceRef.current.uploadActive())) {
        premiumVoiceRef.current.typed(text);
        return;
      }

      // 🔒 Dec 3 2026 9:18 PM (owner's 3rd PC test): "অর্ডার পেজ / Order Shield / প্ল্যান … খোলো" opens the SHOP admin bar
      // (the general page parser below caught "পেজ খোলো" first and opened a ROSE page instead)
      {
        const storeOpen = detectStoreOpen(text);
        if (storeOpen) {
          const nav = validateNavigateToolArgs({ action: 'open', store_tab: storeOpen.tab });
          updateMessages((prev) => [...prev,
            { id: makeId(), role: 'user', text, timestamp: Date.now(), source: 'chat' },
            { id: makeId(), role: 'assistant', text: `${storeOpen.label} খুলে দিলাম।`, timestamp: Date.now() + 1, source: 'chat' }]);
          if (nav) handleNavigateCommand(nav);
          return;
        }
      }

      // 🔒 Dec 12 2026 (owner OK): MY EXPENSES — "আজ বাজারে ২০০ টাকা খরচ হলো" is saved; "এই মাসে কত খরচ?" (expenseTalk.ts)
      if (!/দোকান|অর্ডার|ইনভয়েস|বিল.*(তৈরি|বানা|পাঠা|দেখা)/.test(text) && !(isAdmin && (await import('./lib/billTool')).isBillTalk(text))) {
        const ex = await import('./lib/expenseTalk');
        if (ex.parseExpense(text) || ex.isTotalAsk(text)) {
          const said = await ex.expenseAnswer(text).catch(() => null);
          if (said) {
            updateMessages((prev) => [...prev,
              { id: makeId(), role: 'user', text, timestamp: Date.now(), source: 'chat' },
              { id: makeId(), role: 'assistant', text: said, timestamp: Date.now() + 1, source: 'chat' }]);
            return;
          }
        }
      }
      // 🔒 Dec 12 2026 (owner): MY ROSE BD bill talk, step by step, admin only (billTool.ts) — before any page / model
      if (isAdmin) {
        const bt = await import('./lib/billTool');
        if (bt.isBillTalk(text)) {
          const said = await bt.billConversation(text).catch(() => null);
          if (said) {
            updateMessages((prev) => [...prev,
              { id: makeId(), role: 'user', text, timestamp: Date.now(), source: 'chat' },
              { id: makeId(), role: 'assistant', text: said, timestamp: Date.now() + 1, source: 'chat' }]);
            return;
          }
        }
        // 🔒 Dec 12 2026: order questions are answered from the real shop data (adminOrderAsk.ts), never guessed
        const oa = await import('./lib/adminOrderAsk');
        if (!bt.isBillTalk(text) && oa.isOrderAsk(text)) {
          const said = await oa.adminOrderAnswer(text).catch(() => null);
          if (said) {
            updateMessages((prev) => [...prev,
              { id: makeId(), role: 'user', text, timestamp: Date.now(), source: 'chat' },
              { id: makeId(), role: 'assistant', text: said, timestamp: Date.now() + 1, source: 'chat' }]);
            return;
          }
        }
      }

      // Check deterministic navigation commands first (works offline/without wasting reply quota)
      const navCmd = parseNavigationCommand(text);
      if (navCmd) {
        const userMsg: ChatMessage = {
          id: makeId(),
          role: 'user',
          text,
          timestamp: Date.now(),
          source: 'chat',
        };
        const confirmMsg: ChatMessage = {
          id: makeId(),
          role: 'assistant',
          text: navCmd.confirmBn,
          timestamp: Date.now() + 1,
          source: 'chat',
        };
        updateMessages((prev) => [...prev, userMsg, confirmMsg]);
        handleNavigateCommand(navCmd);
        return;
      }

      // Handle motivation requests directly from published motivations in Supabase
      if (isMotivationRequest(text)) {
        const userMsg: ChatMessage = {
          id: makeId(),
          role: 'user',
          text,
          timestamp: Date.now(),
          source: 'chat',
        };
        updateMessages((prev) => [...prev, userMsg]);
        setIsSendingChat(true);
        try {
          const usageDecision = await checkReplyUsage();
          if (!usageDecision.allowed) {
            updateMessages((prev) => [
              ...prev,
              {
                id: makeId(),
                role: 'assistant',
                text: usageDecision.messageBn || 'আজকের লিমিট শেষ',
                timestamp: Date.now(),
                source: 'chat',
              },
            ]);
            return;
          }
          const latestPost = await fetchLatestPublishedMotivation();
          const replyText = await deliverMotivationInChat(latestPost);
          updateMessages((prev) => [
            ...prev,
            {
              id: makeId(),
              role: 'assistant',
              text: replyText,
              timestamp: Date.now(),
              source: 'chat',
            },
          ]);
        } finally {
          askDone();
        setIsSendingChat(false);
        }
        return;
      }

      const key = settings.apiKey.trim();
      // No own key: Premium customers (and the admin) use the ROSE PREMIUM server
      const usePremiumServer = premiumUse(profile, isAdmin).text;
      if (!key && !usePremiumServer) {
        updateMessages((prev) => [...prev, { id: makeId(), role: 'user', text, timestamp: Date.now(), source: 'chat' }]); // Dec 30 2026: his words stay in the chat, also without a key
        setChatError('No API key. Settings > Connections: add your free key, or buy ROSE Premium credits.');
        return;
      }

      const userMsg: ChatMessage = {
        id: makeId(),
        role: 'user',
        text,
        timestamp: Date.now(),
        source: 'chat',
      };

      const historySnapshot = messages
        .filter((m) => m.role === 'user' || m.role === 'assistant')
        .slice(-30)
        .map((m) => ({ role: m.role as 'user' | 'assistant', text: m.text }));

      updateMessages((prev) => [...prev, userMsg]);
      setIsSendingChat(true);

      try {
        // Usage check before AI reply (blocked / daily limit)
        const usageDecision = await checkReplyUsage();
        if (!usageDecision.allowed) {
          const deniedMsg: ChatMessage = {
            id: makeId(),
            role: 'assistant',
            text: usageDecision.messageBn || 'আজকের লিমিট শেষ',
            timestamp: Date.now(),
            source: 'chat',
          };
          updateMessages((prev) => [...prev, deniedMsg]);
          return;
        }

        // 🔒 Dec 31 2026 12:54 (mindTurn.ts): with Premium ON a typed question about facts went to the quick model without looking (and cost his tokens) → the mind, on his own free key
        if (usePremiumServer) {
          const [mt, am] = await Promise.all([import('./lib/mindTurn'), import('./lib/agentMind')]);
          if (am.mindOn() && mt.asksFact(text)) {
            mt.mindAsked();
            const th = await (await import('./lib/deepThink')).runDeepThink({ question: text }, historySnapshot.slice(-14).map((h) => `${h.role === 'assistant' ? 'ROSE' : 'HIM'}: ${h.text.slice(0, 500)}`).join('\n'), true).catch(() => null);
            if (th?.ok && th.answer) {
              const said = th.answer;
              updateMessages((prev) => [...prev, { id: makeId(), role: 'assistant', text: said, timestamp: Date.now(), source: 'chat' }]);
              return;
            }
          }
        }

        // Nov 30 (owner): "what does ROSE give …" → the real list next to the question (canDoHint.ts)
        const systemInstruction = buildTiyaSystemPrompt(
          settings,
          messages,
          'chat',
          userAge,
          memories,
          isOwner,
        ) + (canDoHint(text) ? `\n\n${canDoHint(text)}` : '') + (placeHint(text) ? `\n\n${placeHint(text)}` : '') + (adsHowHint(text, isAdmin || getTiyaMode() === 'business') ? `\n\n${adsHowHint(text, isAdmin || getTiyaMode() === 'business')}` : '');
        // 🔒 Dec 3 2026 8:53 PM (owner's 2nd PC test): Premium chat had no shop tool, so shop numbers / order lists /
        // "open my shop's … page" never ran. They run here first for Premium; free keys run them in clientApi.
        if (usePremiumServer) {
          // Dec 4 2026 (owner): jobs for his staff (staffIntent.ts)
          const staffSaid = await staffTurn(text).catch(() => null);
          if (staffSaid) {
            updateMessages((prev) => [...prev, { id: makeId(), role: 'assistant', text: staffSaid, timestamp: Date.now(), source: 'chat' }]);
            return;
          }
          // Dec 6 2026 (owner): "ভিডিওটা কাল সকাল ১১টায় পেজে সিডিউল দাও" → plan first, his "হ্যাঁ" schedules it (pageSchedule.ts)
          if (isAdmin || getTiyaMode() === 'business') {
            const ps = await import('./lib/pageSchedule');
            if (ps.isScheduleAsk(text) || ps.hasPendingSchedule()) {
              const said = await ps.pageScheduleTurn(text).catch(() => null);
              if (said) {
                updateMessages((prev) => [...prev, { id: makeId(), role: 'assistant', text: said, timestamp: Date.now(), source: 'chat' }]);
                return;
              }
            }
          }
          // Dec 6 2026 21:12 (owner): clean-up check → numbered report, deletes only after his "হ্যাঁ" (adminCleanup.ts, admin only)
          if (isAdmin) {
            const cl = await import('./lib/adminCleanup');
            if (cl.isCleanupAsk(text) || cl.hasPendingCleanup()) {
              const said = await cl.cleanupTurn(text).catch(() => null);
              if (said) {
                updateMessages((prev) => [...prev, { id: makeId(), role: 'assistant', text: said, timestamp: Date.now(), source: 'chat' }]);
                return;
              }
            }
          }
          // Dec 6 2026 (owner): "সব চেক করো / আজকের রিভিউ দাও" → real orders + ads with ROSE's review method (dailyReview.ts)
          {
            const rv = await import('./lib/dailyReview');
            if (rv.isReviewAsk(text) && (isAdmin || getTiyaMode() === 'business')) {
              // the review is written by code from the real numbers (no AI wording), so nothing is missed or invented
              const { text: written } = await rv.reviewData();
              if (written) {
                updateMessages((prev) => [...prev, { id: makeId(), role: 'assistant', text: written, timestamp: Date.now(), source: 'chat' }]);
                return;
              }
            }
          }
          { // 🔒 Dec 28 2026 14:53 (roseResearch.ts): "রিসার্চ করে বলো …" → the real sources
            const said = await (await import('./lib/roseResearch')).researchIfAsked(text).catch(() => null);
            if (said) { updateMessages((prev) => [...prev, { id: makeId(), role: 'assistant', text: said, timestamp: Date.now(), source: 'chat' }]); return; }
          }
          // Dec 4 2026 (owner): today's update (digestIntent.ts, read only)
          if (detectDigestAsk(text)) {
            const said = await digestAnswer();
            updateMessages((prev) => [...prev, { id: makeId(), role: 'assistant', text: said, timestamp: Date.now(), source: 'chat' }]);
            return;
          }
          // Dec 4 2026 (owner): ad results (adsIntent.ts, read only)
          { // 🔒 Dec 28 2026 (manageAds.ts): his typed yes / no to an open question about an ad
            const said = await (await import('./lib/manageAds')).adYesNo(text).catch(() => null);
            if (said) { updateMessages((prev) => [...prev, { id: makeId(), role: 'assistant', text: said, timestamp: Date.now(), source: 'chat' }]); return; }
          }
          const adsAsk = detectAdsAsk(text);
          if (adsAsk) {
            const { adJob, manageAdsLine, runManageAds } = await import('./lib/manageAds'); // 🔒 Dec 28 2026
            const said = adsAsk.job ? manageAdsLine(await runManageAds(adJob(text))) : await adsAnswer(adsAsk);
            updateMessages((prev) => [...prev, { id: makeId(), role: 'assistant', text: said, timestamp: Date.now(), source: 'chat' }]);
            return;
          }
          const storeOpen = detectStoreOpen(text);
          const shopAsk = storeOpen ? null : detectShopAsk(text);
          if (storeOpen) {
            const nav = validateNavigateToolArgs({ action: 'open', store_tab: storeOpen.tab });
            if (nav) handleNavigateCommand(nav);
            updateMessages((prev) => [...prev, { id: makeId(), role: 'assistant', text: `${storeOpen.label} খুলে দিলাম।`, timestamp: Date.now(), source: 'chat' }]);
            return;
          }
          if (shopAsk) {
            const r = await runShopTool(shopAsk);
            let said = '';
            if (shopAsk.action !== 'summary' && shopAsk.action !== 'products') try {
              const pr0 = await premiumChat([
                { role: 'system', content: systemInstruction },
                ...historySnapshot.map((h) => ({ role: h.role, content: h.text })),
                { role: 'user', content: `${text}\n\n[App result from his own shop website, not his words — answer only from it, short, in his style] ${JSON.stringify(r)}` },
              ]);
              if (pr0.ok) said = pr0.text || '';
            } catch { /* plain line below */ }
            updateMessages((prev) => [...prev, { id: makeId(), role: 'assistant', text: shopAsk.action === 'summary' || !said ? shopPlainLine(r) : said, timestamp: Date.now(), source: 'chat' }]);
            return;
          }
        }
        if (usePremiumServer) {
          // Dec 6 2026 10:45 (owner PC test: with Premium on, typed "আওয়াজ বাড়াও / স্ক্রিনশট নাও" got "বাড়িয়ে দিচ্ছি"
          // and nothing ran): PC jobs and the ad report run for real first, the same as the normal chat (pcRoute.ts)
          try {
            const { routePcMessage, pcFirstAsk } = await import('./lib/pcRoute');
            const { detectAdsAsk, adsAnswer } = await import('./lib/adsIntent');
            const ask = detectAdsAsk(text);
            const { lifeAnswer } = await import('./lib/lifeAnswer');
            const realSaid = (await (await import('./lib/tasksAsk')).tasksIfAsked(text)) || (ask && !ask.job ? await adsAnswer(ask) : null) || (pcFirstAsk(text) ? null : await lifeAnswer(text)) || (await routePcMessage(text));
            if (realSaid) {
              updateMessages((prev) => [...prev, { id: makeId(), role: 'assistant', text: realSaid, timestamp: Date.now(), source: 'chat' }]);
              return;
            }
          } catch { /* the premium answer below */ }
          const premiumSystem =
            systemInstruction +
            '\n\nPHONE ACTIONS: when the user asks to open an app, call someone, or send/call on WhatsApp or Messenger, ' +
            'reply with one short Bengali sentence and then put exactly one JSON object at the end, for example ' +
            '{"action":"open_app","app":"YouTube"} or {"action":"call","contact":"Ma"} or {"action":"whatsapp_call","contact":"My House"} or ' +
            '{"action":"whatsapp_message","contact":"Rahim","text":"..."} or {"action":"messenger_message","contact":"Rahim","text":"..."}. ' +
            'Never claim the action is already done.';
          const pr = await premiumChat([
            { role: 'system', content: premiumSystem },
            ...historySnapshot.map((h) => ({ role: h.role, content: h.text })),
            // Dec 6 2026 (owner test): the server keeps only 12,000 chars of the system prompt, so the ads guide rides
            // as its own message right before his words (adsHowHint.ts)
            ...(adsHowHint(text, isAdmin || getTiyaMode() === 'business') ? [{ role: 'system' as const, content: adsHowHint(text, isAdmin || getTiyaMode() === 'business') as string }] : []),
            { role: 'user', content: text },
          ]);
          if (!pr.ok) {
            updateMessages((prev) => [
              ...prev,
              {
                id: makeId(),
                role: 'assistant',
                text: pr.message || 'Premium উত্তর পাওয়া যায়নি।',
                timestamp: Date.now(),
                source: 'chat',
              },
            ]);
            if (pr.reason === 'server_error' || pr.reason === 'network') {
              setErrorLog(appendErrorLog('chat', 'PREMIUM_ERROR', pr.message || pr.reason || ''));
            }
            return;
          }
          if (typeof pr.voiceLeft === 'number' || typeof pr.textLeft === 'number') {
            setProfile((prev) =>
              prev
                ? {
                    ...prev,
                    premium_voice_left: pr.voiceLeft ?? prev.premium_voice_left,
                    premium_text_left: pr.textLeft ?? prev.premium_text_left,
                  }
                : prev,
            );
          }
          const { cleanText: pClean, action: pAction } = extractActionFromText(pr.text || '');
          updateMessages((prev) => [
            ...prev,
            {
              id: makeId(),
              role: 'assistant',
              text: pClean || (pAction ? getConfirmationPromptText(pAction) : (isOwner ? 'হুম, বলো।' : 'বলুন, কীভাবে সাহায্য করতে পারি?')),
              timestamp: Date.now(),
              source: 'chat',
              ...(pAction ? { pendingAction: pAction, actionStatus: 'pending' as const } : {}),
            },
          ]);
          return;
        }

        const res = await fetch('/api/gemini/chat', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-gemini-api-key': key,
          },
          body: JSON.stringify({
            message: text,
            history: historySnapshot,
            systemInstruction,
            model: settings.chatModelOverride.trim() || undefined,
          }),
        });

        const data = (await res.json()) as {
          ok?: boolean;
          text?: string;
          action?: PhoneAction | null;
          navigate?: unknown;
          needsMotivation?: boolean;
          label?: string;
          detail?: string;
        };

        if (!res.ok || !data.ok) {
          const errTitle = data.label || 'CHAT_ERROR';
          const errDetail = data.detail || 'Chat request failed.';
          if (errTitle === 'Quota finished' && keyKind() === 'free') updateMessages((prev) => [...prev, { id: makeId(), role: 'assistant', text: freeOverText(), timestamp: Date.now(), source: 'chat' }]); // 🔒 Dec 27 2026 (whichKey.ts)
          else setChatError(`${errTitle}: ${errDetail}`);
          setErrorLog(appendErrorLog('chat', errTitle, errDetail));
          return;
        }

        const parsedNav = validateNavigateToolArgs(data.navigate);
        if (parsedNav) {
          handleNavigateCommand(parsedNav);
        }

        if (data.needsMotivation) {
          const latestPost = await fetchLatestPublishedMotivation();
          const motReply = await deliverMotivationInChat(latestPost);
          updateMessages((prev) => [
            ...prev,
            {
              id: makeId(),
              role: 'assistant',
              text: motReply,
              timestamp: Date.now(),
              source: 'chat',
            },
          ]);
          return;
        }

        const { cleanText, action: inlineAction } = extractActionFromText(data.text || '');
        const pendingAction = data.action || inlineAction || undefined;
        const replyText =
          cleanText ||
          (pendingAction
            ? getConfirmationPromptText(pendingAction)
            : parsedNav
              ? parsedNav.confirmBn
              : (isOwner ? 'হুম, বলো।' : 'বলুন, কীভাবে সাহায্য করতে পারি?'));

        const assistantMsg: ChatMessage = {
          id: makeId(),
          role: 'assistant',
          text: replyText,
          timestamp: Date.now(),
          source: 'chat',
          ...(pendingAction
            ? { pendingAction, actionStatus: 'pending' as const }
            : {}),
        };
        updateMessages((prev) => [...prev, assistantMsg]);
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Network error while contacting Gemini.';
        setChatError('Network error while contacting Gemini.');
        setErrorLog(appendErrorLog('chat', 'NETWORK_ERROR', msg));
      } finally {
        setIsSendingChat(false);
      }
    },
    [
      announceAgentResult,
      checkReplyUsage,
      deliverMotivationInChat,
      fetchLatestPublishedMotivation,
      handleNavigateCommand,
      isAdmin,
      isOwner,
      profile,
      memories,
      messages,
      settings,
      updateMessages,
      userAge,
    ],
  );
  // Dec 7 2026 (owner OK): MY RECIPES › RUN gives ROSE the job the same way as if he typed it (every YES rule stays)
  useEffect(() => {
    const on = (e: Event) => {
      const t = String((e as CustomEvent<{ text?: string }>).detail?.text || '').trim();
      if (t) void handleSendChat(t);
    };
    window.addEventListener('rose-send-chat', on);
    return () => window.removeEventListener('rose-send-chat', on);
  }, [handleSendChat]);
  // Dec 8 2026 (owner OK): MORNING REPORT — once a day after the shop owner's chosen time (morningReport.ts)
  useEffect(() => startMorningReport(), []);
  const ownerSeenRef = useRef('');
  const ownerToldRef = useRef(false);
  // Dec 23 2026 (owner OK): while the camera is on, ROSE checks once whether it is the owner's face (ownerFace.ts) — it only
  // changes how she talks to him, never what the account can do
  useEffect(() => {
    if (!cameraOn) return;
    let off = () => undefined as void;
    void import('./lib/ownerFace').then((m) => {
      off = m.watchOwnerFace(() => {
        // Dec 23 2026: his admin style is loaded only now (a static import made a chunk loop → black screen)
        void import('./utils/roseFiles/adminHeart').then(({ ADMIN_HEART }) => {
          const note = m.ownerSeenNote(ADMIN_HEART);
          ownerSeenRef.current = note; // kept until the camera goes off (told again when voice starts later)
          if (['listening', 'thinking', 'speaking'].includes(liveVoiceStateRef.current)) { sendActionFeedbackToLive(note); ownerToldRef.current = true; }
          void import('./lib/cameraLook').then((c) => c.setOwnerSeenNote(note, m.ownerStyleShort(ADMIN_HEART))); // step voice: next turn
        });
      });
    });
    return () => { off(); ownerSeenRef.current = ''; ownerToldRef.current = false; };
  }, [cameraOn, sendActionFeedbackToLive]);
  // the face matched before the live voice was on → tell ROSE as soon as the live voice is listening
  useEffect(() => {
    if (!ownerSeenRef.current || ownerToldRef.current) return;
    if (!['listening', 'thinking', 'speaking'].includes(liveVoiceState)) return;
    const t = window.setTimeout(() => { if (ownerSeenRef.current && !ownerToldRef.current) { sendActionFeedbackToLive(ownerSeenRef.current); ownerToldRef.current = true; } }, 1500);
    return () => window.clearTimeout(t);
  }, [liveVoiceState, sendActionFeedbackToLive]);
  useEffect(() => { let off = () => undefined as void; void import('./lib/pcScreens').then((m) => { off = m.startTwoScreens(); }); return () => off(); }, []); // Dec 23 2026: two monitors

  const handleDeleteSessionMessages = useCallback(
    (ids: string[]) => {
      const idSet = new Set(ids);
      updateMessages((prev) => prev.filter((m) => !idSet.has(m.id)));
    },
    [updateMessages],
  );

  // 🔒 Dec 12 2026 21:27 (owner: "চ্যাট ডিলিট করার পরে ভয়েসে ৩০-৪০ সেকেন্ড পরে উত্তর … ডাবল কথা বলে"): the old chat came
  // back from the cloud a moment after it was cleared (the cloud delete went 200 at a time, a pull ran in between), so the
  // old talk was in ROSE's way again. Now: the cloud copy is cleared in one go, pulls wait 20 s, and the voice starts a
  // fresh bubble for his next words.
  const handleClearAllChats = useCallback(() => {
    clearAllChatsStorage();
    clearedAtRef.current = Date.now();
    setMessages([]);
    setActionLinks({});
    const uid = session?.user?.id;
    if (uid) {
      chatSyncedRef.current = new Set();
      chatTextRef.current = new Map();
      persistChatSynced(uid);
      void supabase.from('user_chat_messages').delete().eq('user_id', uid).then(() => undefined, () => undefined);
    }
    try { window.dispatchEvent(new Event('rose-chat-cleared')); } catch { /* ignore */ }
  }, [session?.user?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleAddMemory = useCallback((text: string) => {
    const clean = text.trim();
    if (!clean) return;
    setMemories((prev) => {
      const next: MemoryItem[] = [
        ...prev,
        { id: makeId(), text: clean, createdAt: Date.now() },
      ];
      saveMemories(next);
      return next;
    });
  }, []);

  const handleDeleteMemory = useCallback((id: string) => {
    setMemories((prev) => {
      const next = prev.filter((m) => m.id !== id);
      saveMemories(next);
      return next;
    });
  }, []);

  const handleClearMemories = useCallback(() => {
    setMemories([]);
    saveMemories([]);
  }, []);

  const openConnections = useCallback(() => {
    navigateTo('settings', 'connections', null);
  }, [navigateTo]);

  const handleSelectTab = useCallback(
    (tab: MainTab) => {
      navigateTo(tab, 'hub', null);
    },
    [navigateTo],
  );

  const handleOpenSettingsPage = useCallback(
    (page: SettingsPageId) => {
      navigateTo('settings', page, null);
    },
    [navigateTo],
  );

  const handleSelectSettingsSubpage = useCallback(
    (sub: string | null) => {
      if (sub === null) {
        setSettingsSubpage(null);
      } else {
        navigateTo('settings', navStateRef.current.page, sub);
      }
    },
    [navigateTo],
  );

  const handleOpenNotifications = useCallback(async () => {
    setNotifOpen(true);
    if (!session?.user?.id) return;

    setNotifLoading(true);
    try {
      const { data } = await supabase
        .from('notifications')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(50);

      const list = (data as NotificationItem[]) || [];
      setNotifications(list);

      const unreadIds = list.filter((n) => !n.read_at).map((n) => n.id);
      if (unreadIds.length > 0) {
        const nowIso = new Date().toISOString();
        await supabase
          .from('notifications')
          .update({ read_at: nowIso })
          .in('id', unreadIds);

        setNotifications((prev) =>
          prev.map((n) => (unreadIds.includes(n.id) ? { ...n, read_at: nowIso } : n)),
        );
      }
    } catch {
      // ignore fetch error
    } finally {
      setNotifLoading(false);
    }
  }, [session?.user?.id]);

  const handleSignOut = useCallback(async () => {
    stopVoice();
    setCameraOn(false);
    try {
      await supabase.rpc('log_login_event', { p_event: 'logout', p_device: null, p_platform: 'web' });
    } catch {
      /* ignore */
    }
    if (await logoutHere()) return; // 🔒 Jan 2 2027 18:20 (owner): LOG OUT closes only THIS app (lib/logoutHere.ts); it used to end that Gmail in his other ROSE app, PC and shop admin too
    setShowAdminScreen(false);
    setShowMotivationScreen(false);
    setActiveTab('home');
    setSettingsPage('hub');
    setSettingsSubpage(null);
    navHistoryRef.current = [];
  }, [stopVoice]);

  // 🔒 Dec 14 2026 (owner OK): BUSINESS LOCK — 30 free days, then ROSE PREMIUM · YEARLY or ROSE locks (lib/businessLock.ts)
  const [bizLock, setBizLock] = useState<LockState | null>(null);
  useEffect(() => {
    const uid = session?.user?.id;
    if (!uid || !profileLoaded) { clearBusinessLock(); setBizLock(null); return; }
    let gone = false;
    const run = async () => {
      const st = await checkBusinessLock();
      if (gone) return;
      setBizLock(st);
      if (!st?.locked) { if (st) forgetLockedSignOut(); return; }
      stopVoice();
      stopWake();
      if (!st.has_shop) { markLockedSignOut(); void handleSignOut(); }
    };
    void run();
    const t = window.setInterval(() => void run(), 10 * 60 * 1000);
    return () => { gone = true; window.clearInterval(t); };
  }, [session?.user?.id, profileLoaded, profile?.account_mode, stopVoice, handleSignOut]);
  const bizLockedHere = Boolean(bizLock?.locked && bizLock.has_shop) && !(activeTab === 'settings' && settingsPage === 'workspace' && settingsSubpage === 'store');

  // Log the login once, then check every minute whether Admin logged this user out.
  useEffect(() => {
    const uid = session?.user?.id;
    if (!uid) return;
    const isNative = typeof window !== 'undefined' && typeof (window as any).TiyaNative?.run === 'function';
    void supabase
      .rpc('log_login_event', {
        p_event: 'login',
        p_device: typeof navigator !== 'undefined' ? navigator.userAgent.slice(0, 180) : null,
        p_platform: isNative ? 'android' : 'web',
      })
      .then(() => undefined, () => undefined);

    let stopped = false;
    const check = async () => {
      if (stopped || (typeof navigator !== 'undefined' && navigator.onLine === false)) return;
      // Dec 2 2026: coming back to ROSE must never log out by itself — check only with a fresh, loaded session
      const { data: cur } = await supabase.auth.getSession();
      if (!cur.session) return;
      const { data, error } = await supabase.rpc('tiya_session_alive');
      if (!stopped && !error && data === false) {
        stopped = true;
        stopVoice();
        await supabase.auth.signOut({ scope: 'local' });
        setShowAdminScreen(false);
        setActiveTab('home');
        setSettingsPage('hub');
        setSettingsSubpage(null);
      }
    };
    const timer = window.setInterval(check, 60000);
    const onVis = () => {
      if (document.visibilityState === 'visible') void check();
    };
    document.addEventListener('visibilitychange', onVis);
    void check();
    return () => {
      stopped = true;
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', onVis);
    };
  }, [session?.user?.id, stopVoice]);

  // Keep ROSE's prompt in step with the account mode (Personal / Student / Business)
  useEffect(() => {
    if (!session?.user?.id) {
      clearModeContext();
      return;
    }
    // Admin: Personal + Student + Business together (full access)
    void refreshModeContext(isAdmin ? 'admin' : profile?.account_mode ?? null, session.user.id);
  }, [session?.user?.id, isAdmin, profile?.account_mode]);

  // Business: open parcels + couriers for ROSE (admin too, when his mode is Business),
  // and once a day at the shop's time ROSE asks which courier to send them with.
  const isBusinessMode = profile?.account_mode === 'business';
  useEffect(() => {
    void refreshParcelsContext(Boolean(session?.user?.id) && isBusinessMode);
  }, [session?.user?.id, isBusinessMode]);
  const parcelAskRef = useRef({ voiceOn: false, premium: false });
  parcelAskRef.current = {
    voiceOn: ['listening', 'thinking', 'speaking'].includes(liveVoiceState),
    premium: premiumVoiceMode,
  };
  useEffect(() => {
    const uid = session?.user?.id;
    if (!uid || !isBusinessMode) return;
    let busy = false;
    const tick = async () => {
      if (busy) return;
      const now = new Date();
      const day = `${now.getFullYear()}-${now.getMonth() + 1}-${now.getDate()}`;
      const doneKey = `rose_parcel_ask_${uid}_${day}`;
      try {
        if (localStorage.getItem(doneKey)) return;
      } catch {
        return;
      }
      busy = true;
      try {
        const { data: b } = await supabase.from('businesses').select('id').eq('owner_id', uid).maybeSingle();
        if (!b?.id) return;
        const { data: ai } = await supabase.from('business_ai_settings').select('parcel_ask_on,parcel_ask_time').eq('business_id', b.id).maybeSingle();
        if (ai && ai.parcel_ask_on === false) return;
        const [hh, mm] = String(ai?.parcel_ask_time || '16:00').split(':').map((x: string) => Number(x) || 0);
        if (now.getHours() * 60 + now.getMinutes() < hh * 60 + mm) return;
        const count = await refreshParcelsContext(true);
        try {
          localStorage.setItem(doneKey, '1');
        } catch {
          /* ignore */
        }
        if (count <= 0) return;
        if (parcelAskRef.current.voiceOn && !parcelAskRef.current.premium) {
          sendActionFeedbackToLive(
            `[App note, not his words: it is parcel time. ${count} open parcel(s) are waiting for a courier (see PARCELS). Tell him briefly and ask which courier to send them with, naming the shop couriers, or whether to split them.]`,
          );
        } else {
          updateMessages((prev) => [
            ...prev,
            {
              id: makeId(),
              role: 'assistant',
              text: `পার্সেল পাঠানোর সময় হয়েছে। আজ ${count}টা পার্সেল কুরিয়ারে দেওয়া বাকি। কোন কুরিয়ারে পাঠাব? চাইলে ভাগ করেও বলতে পারেন, যেমন "৩টা Steadfast-এ, বাকিগুলো Pathao-তে"।`,
              timestamp: Date.now(),
              source: 'chat',
            },
          ]);
        }
      } finally {
        busy = false;
      }
    };
    void tick();
    const t = window.setInterval(() => void tick(), 60000);
    return () => window.clearInterval(t);
  }, [session?.user?.id, isBusinessMode, sendActionFeedbackToLive, updateMessages]);

  const chatSessionCount = useMemo(
    () => groupMessagesIntoChatSessions(messages).length,
    [messages],
  );

  const unreadNotifications = notifications.filter((n) => !n.read_at).length;
  // Shop staff (a Gmail a website owner added in WEBSITE ADMIN → STAFF) skip the mode and age screens:
  // their first login sets BUSINESS mode by itself and goes straight to the shop admin.
  const [isShopStaff, setIsShopStaff] = useState<boolean | null>(null);
  useEffect(() => {
    const uid = session?.user?.id;
    if (!uid) {
      setIsShopStaff(null);
      return;
    }
    let gone = false;
    void supabase.rpc('my_staff_stores').then(({ data, error }) => {
      if (gone) return;
      setIsShopStaff(!error && Array.isArray(data) && data.length > 0);
    });
    return () => {
      gone = true;
    };
  }, [session?.user?.id]);
  useEffect(() => {
    if (!isShopStaff || !profileLoaded || !profile || profile.onboarding_done) return;
    void supabase.rpc('set_account_mode', { p_mode: 'business', p_dob: null }).then(({ data, error }) => {
      if (error || (data && (data as { ok?: boolean }).ok === false)) return;
      setProfile((prev) => (prev ? { ...prev, account_mode: 'business', onboarding_done: true } : prev));
      window.dispatchEvent(new Event('rose-pc-show-app')); // Dec 28 2026: on a computer too
      navigateTo('settings', 'workspace', 'store'); // Dec 1 2026: staff land in the admin itself
    });
  }, [isShopStaff, profileLoaded, profile, navigateTo]);

  // Website plan owners (trial or paid, myrosebd.com shop) are always in BUSINESS mode: no mode screen,
  // and WORKSPACE shows MYROSEBD.COM BUSINESS for them.
  const [isSiteOwner, setIsSiteOwner] = useState<boolean | null>(null);
  const [siteModeFailed, setSiteModeFailed] = useState(false);
  const [hasShop, setHasShop] = useState(false);
  // a website owner or their staff: has the 6-bar website page and the BACK TO MY WEBSITE ADMIN button
  const shopUser = hasShop || isShopStaff === true;
  // 🔒 Dec 30 2026 15:10 (owner): Personal / Student without a shop = the neon home and ROSE alone (onlyRose.ts)
  const mineOnly = !session?.user ? false : isAdmin || shopUser ? false : !profileLoaded || !profile || isShopStaff === null || isSiteOwner === null ? null : !isSiteOwner && profile.account_mode !== 'business';
  setOnlyRose(mineOnly);
  useEffect(() => { if (activeTab === 'settings' && settingsPage === 'workspace' && ourPage(settingsSubpage)) setSettingsSubpage(null); }, [activeTab, settingsPage, settingsSubpage, mineOnly]);
  const openSettingsFromHub = (pg: SettingsPageId) => {
    if (pg === 'workspace' && shopUser) navigateTo('settings', 'workspace', 'rose_hub');
    else handleOpenSettingsPage(pg);
  };
  useEffect(() => {
    const uid = session?.user?.id;
    if (!uid) {
      setIsSiteOwner(null);
      return;
    }
    let gone = false;
    void supabase.rpc('my_website_access').then(({ data, error }) => {
      if (gone) return;
      setIsSiteOwner(!error && Boolean((data as { email?: string | null } | null)?.email));
    });
    void supabase
      .from('stores')
      .select('id', { count: 'exact', head: true })
      .eq('owner_id', uid)
      .then(({ count }) => {
        if (!gone) setHasShop((count || 0) > 0);
      });
    return () => {
      gone = true;
    };
  }, [session?.user?.id]);
  useEffect(() => {
    // Dec 1 12:24 PM: once the owner picked a mode for ROSE (OPEN ROSE), it is theirs — never switched back
    if (!isSiteOwner || isAdmin || !profileLoaded || !profile || profile.account_mode === 'business' || siteModeFailed || ownerPicked(session?.user?.id) || wantRose) return;
    void supabase.rpc('set_account_mode', { p_mode: 'business', p_dob: null }).then(({ data, error }) => {
      if (error || (data && (data as { ok?: boolean }).ok === false)) {
        setSiteModeFailed(true);
        return;
      }
      setProfile((prev) => (prev ? { ...prev, account_mode: 'business', onboarding_done: true } : prev));
    });
  }, [isSiteOwner, isAdmin, profileLoaded, profile, siteModeFailed, wantRose, session?.user?.id]);

  const [gateTimedOut, setGateTimedOut] = useState(false);
  useEffect(() => {
    setGateTimedOut(false);
    if (!session?.user?.id) return;
    const t = window.setTimeout(() => setGateTimedOut(true), 8000);
    return () => window.clearTimeout(t);
  }, [session?.user?.id]);
  // Admin goes straight in. Everyone else picks Personal/Student/Business (+ age) once.
  const baseNeedsOnboarding =
    !SHOP_DOOR && // ROSE's own questions belong to ROSE
    Boolean(session?.user) &&
    profileLoaded &&
    !isAdmin &&
    isShopStaff === false &&
    isSiteOwner !== null &&
    !(isSiteOwner && !siteModeFailed) &&
    Boolean(profile) &&
    !profile?.onboarding_done;
  // LOCKED (owner OK, Dec 1 2026 12:24 PM): a website owner who taps OPEN ROSE picks PERSONAL / STUDENT / BUSINESS
  // (then age) once, the same screens as every ROSE user. Opening the website admin never asks (lib/openRose.ts).
  const ownerAsk =
    Boolean(session?.user) &&
    profileLoaded &&
    !isAdmin &&
    isShopStaff === false &&
    isSiteOwner === true &&
    wantRose &&
    Boolean(profile) &&
    !ownerPicked(session?.user?.id);
  const needsOnboarding = baseNeedsOnboarding || ownerAsk;
  // LOCKED (owner, Nov 30 2026 8:20 PM: "Gmail দিয়ে লগইন করার সাথে সাথেই Personal/Student/Business, তারপর বয়স, তারপর
  // ROSE"): until the account checks are back, a new user sees a short loading screen — never the app first and the
  // mode / age questions later. At most 8 s (a slow network never blocks the app).
  const gateWaiting =
    !SHOP_DOOR &&
    Boolean(session?.user) &&
    !isAdmin &&
    !gateTimedOut &&
    (!profileLoaded || isShopStaff === null || isSiteOwner === null);
  const needsAgeCheck =
    !SHOP_DOOR &&
    Boolean(session?.user) &&
    profileLoaded &&
    !isAdmin &&
    isShopStaff === false &&
    !needsOnboarding &&
    // 🔒 Dec 25 2026 (owner OK, easy-start-phone): a shop owner opening his WEBSITE ADMIN is asked nothing; the age is asked
    // the moment he goes to ROSE herself (any other page)
    !(isSiteOwner === true && !wantRose && (openingAdmin || (settingsPage === 'workspace' && settingsSubpage === 'store'))) &&
    effectiveBirthYear === null;
  useEffect(() => { if (needsOnboarding || needsAgeCheck) (window as unknown as { __shopBootOff?: () => void }).__shopBootOff?.(); }, [needsOnboarding, needsAgeCheck]); // a question is never hidden

  useEffect(() => {
    if (!buyPlanId || !session?.user?.id || !profileLoaded || needsOnboarding || needsAgeCheck) return;
    setActiveTab('settings');
    setSettingsPage('premium');
    setSettingsSubpage(null);
    try {
      window.sessionStorage.removeItem('rose_buy_plan');
    } catch {
      /* ignore */
    }
  }, [buyPlanId, session?.user?.id, profileLoaded, needsOnboarding, needsAgeCheck]);

  // PC layout: wide window + business user or admin. Small windows keep the mobile app.
  const [isWide, setIsWide] = useState(() => typeof window !== 'undefined' && window.matchMedia?.('(min-width: 1100px)').matches);
  useEffect(() => {
    const mq = window.matchMedia?.('(min-width: 1100px)');
    if (!mq) return;
    // 🔒 Dec 13 2026 17:36 (owner: after "রোজ" brought the PC window back it showed the PHONE page; only a refresh brought
    // the office back): a minimized window is tiny for a moment, and the restore did not always tell the page. Now a
    // hidden / minimized window never switches to the phone page, and the size is checked again on every return.
    const on = () => { if (document.visibilityState === 'hidden' || window.innerWidth < 200) return; setIsWide(mq.matches); };
    mq.addEventListener?.('change', on);
    window.addEventListener('resize', on);
    window.addEventListener('focus', on);
    document.addEventListener('visibilitychange', on);
    return () => { mq.removeEventListener?.('change', on); window.removeEventListener('resize', on); window.removeEventListener('focus', on); document.removeEventListener('visibilitychange', on); };
  }, []);
  // Dec 2 2026 11:21 (owner): after a refresh the PC page you were on comes back (admin page too)
  const [desktopTab, setDesktopTab] = useState<DesktopTab>(() => {
    if (SHOP_DOOR) return 'app';
    try { if ((localStorage.getItem('rose_pc_set') || '') === '["workspace","store"]' && localStorage.getItem('rose_pc_tab') === 'app') return 'dashboard'; } catch { /* ignore */ } // the admin was the last page → ROSE's home
    try { const v = localStorage.getItem('rose_pc_tab') as DesktopTab | null; if (v && ['dashboard', 'pc', 'writer', 'team', 'admin', 'app'].includes(v)) return v; } catch { /* ignore */ }
    return 'dashboard';
  });
  // PC: a page opened from outside (Facebook connect) shows in the app area
  useEffect(() => {
    const show = () => setDesktopTab('app');
    window.addEventListener('rose-pc-show-app', show);
    return () => window.removeEventListener('rose-pc-show-app', show);
  }, []);
  // Dec 3 2026 10:23 PM (owner OK): the ROSE bar in the shop admin menu → back to ROSE home (PC dashboard too)
  useEffect(() => {
    const home = () => { if (SHOP_DOOR) return; setDesktopTab('dashboard'); navigateTo('home'); };
    window.addEventListener('rose-go-home', home);
    return () => window.removeEventListener('rose-go-home', home);
  }, [navigateTo]);
  // PC left menu: ☰ shows / hides it
  const [pcMenu, setPcMenu] = useState(false); // 🔒 Dec 10 2026 (owner): the ☰ menu starts closed; tap ☰ to open
  const PC_SIDE_LISTS = false; // Dec 2 2026: the old 2nd-column bar lists (admin / settings) — replaced by PcMenu
  const [writerInbox, setWriterInbox] = useState<string | null>(null);
  const [adminView, setAdminView] = useState<string>(() => { try { return localStorage.getItem('rose_pc_admin_view') || 'dashboard'; } catch { return 'dashboard'; } });
  useEffect(() => { if (SHOP_DOOR) return; try { localStorage.setItem('rose_pc_tab', desktopTab); localStorage.setItem('rose_pc_admin_view', adminView); } catch { /* ignore */ } }, [desktopTab, adminView]);
  // Dec 2 2026 11:27 (owner): a refresh brings back the same ROSE / BUSINESS page too
  useEffect(() => { if (desktopTab === 'app' && !SHOP_DOOR) try { localStorage.setItem('rose_pc_set', JSON.stringify([settingsPage, settingsSubpage])); } catch { /* ignore */ } }, [desktopTab, settingsPage, settingsSubpage]);
  // Dec 2 2026 (owner OK): phone — an admin bar picked inside Settings › ADMIN opens straight to its page
  const [adminPick, setAdminPick] = useState<string | null>(null);
  // 🔒 Dec 12 2026 (owner): the phone's back button steps back one place in ROSE (sub-page → page → menu → home),
  // the same as the ‹ BACK on screen; only from ROSE home does it leave the app (lib/backStack.ts). LOCKED.
  const notRoot = notifOpen || showMotivationScreen || showAdminScreen || (SHOP_DOOR ? settingsPage !== 'workspace' || settingsSubpage !== 'store' : activeTab !== 'home'); // on the admin's first page the phone's back leaves the app
  useBackHandler(notRoot, () => {
    if (notifOpen) { setNotifOpen(false); return; }
    if (showMotivationScreen) { setShowMotivationScreen(false); if (isAdmin && adminPick !== null) setShowAdminScreen(true); return; }
    if (showAdminScreen) { setShowAdminScreen(false); setAdminPick(null); return; }
    handleNavigateBack();
  }, 0);
  // LOCKED (owner, Nov 30 — approved demos Nav-A / Nav-B): which left-menu section is open on PC (its own bars only)
  const [pcSection, setPcSection] = useState<DesktopNav>('settings');
  // 🔒 Dec 12 2026 (owner: PC pages had no Back): the PC remembers where each page was opened from; ‹ BACK on the PC,
  // WRITER and TEAM pages (and the phone/browser back) returns there — the office home if nothing came before. LOCKED.
  const deskHist = useRef<Array<{ t: DesktopTab; s: DesktopNav }>>([]);
  const deskPrev = useRef<{ t: DesktopTab; s: DesktopNav } | null>(null);
  const deskBacking = useRef(false);
  useEffect(() => {
    const was = deskPrev.current;
    deskPrev.current = { t: desktopTab, s: pcSection };
    if (desktopTab === 'dashboard') { deskHist.current = []; deskBacking.current = false; return; }
    if (deskBacking.current) { deskBacking.current = false; return; }
    if (was && (was.t !== desktopTab || was.s !== pcSection)) deskHist.current = [...deskHist.current, was].slice(-20);
  }, [desktopTab, pcSection]);
  const deskBack = useCallback(() => {
    const h = deskHist.current;
    const to = h.length ? h[h.length - 1] : { t: 'dashboard' as DesktopTab, s: pcSection };
    deskHist.current = h.slice(0, -1);
    deskBacking.current = true;
    if (to.t !== 'admin') setShowAdminScreen(false);
    setPcSection(to.s);
    setDesktopTab(to.t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pcSection]);
  // 🔒 Dec 22 2026 17:49 (owner: "BACK চাপলে সবকিছু যেন আমাকে হোমে নিয়ে আসে"): the on-screen ‹ BACK on the PC pages
  // goes straight home and closes the ☰ menu (one press). The keyboard/mouse back keeps going one step (deskBack).
  // 🔒 Dec 22 2026 17:55 (owner): whichever back lands on the PC home (page ‹, ‹ BACK, mouse back) also closes the ☰ menu
  const deskWas = useRef(desktopTab);
  useEffect(() => { if (desktopTab === 'dashboard' && deskWas.current !== 'dashboard') setPcMenu(false); deskWas.current = desktopTab; }, [desktopTab]);
  const deskHome = useCallback(() => {
    deskHist.current = []; deskBacking.current = false;
    setShowMotivationScreen(false); setShowAdminScreen(false); setPcMenu(false); setDesktopTab('dashboard');
  }, []);
  const PC_ANALYTICS = ['admin-bar-dashboard', 'admin-bar-income', 'admin-bar-site-visitors', 'admin-bar-team-ideas', 'admin-bar-logins'];
  // PC (wide window) shows the PC dashboard he designed; phones and small windows keep the mobile app (Nov 27)
  // Dec 2 2026 1:21 AM (owner, his screenshot of the old PC dashboard): "this design back, for everyone" — DesktopHub
  // (Dashboard, Chat Assistant, AI Tools, Analytics … left; welcome + stats + analytics + quick tools middle; chat right).
  const PC_DASHBOARD = true;
  const desktopMode =
    PC_DASHBOARD &&
    isWide &&
    Boolean(session?.user?.id) &&
    profileLoaded &&
    !needsOnboarding &&
    !needsAgeCheck;
  // 🔒 Dec 27 2026 16:50: the PC chat has no red error line, so a failed answer was silence → the reason stands in the chat (chatErrorLine.ts)
  useEffect(() => {
    if (!chatError || !desktopMode) return;
    updateMessages((prev) => [...prev, { id: makeId(), role: 'assistant', text: chatErrorLine(chatError), timestamp: Date.now(), source: 'chat' }]);
  }, [chatError]); // eslint-disable-line react-hooks/exhaustive-deps
  const askedAgain = useRef(false);
  useEffect(() => { // 🔒 Dec 31 2026 12:52 (pendingAsk.ts)
    if (!profileLoaded || !session?.user?.id || askedAgain.current) return;
    askedAgain.current = true;
    const last = messages[messages.length - 1], t = lostAsk(last);
    if (!t) return;
    if (last?.role === 'user' && last.text === t) updateMessages((prev) => prev.filter((m) => m.id !== last.id));
    window.setTimeout(() => void handleSendChat(t), 600);
  }, [profileLoaded, session?.user?.id]); // eslint-disable-line react-hooks/exhaustive-deps
  useBackHandler(desktopMode && (desktopTab === 'pc' || desktopTab === 'writer' || desktopTab === 'team'), deskBack, 1);
  // 🔒 Dec 4 2026 11:01 (owner OK, shop_dashboard_demo): on the PC a shop owner first lands on the SHOP DASHBOARD
  // (the same page as the website admin) — once per visit; after that ROSE stays where he goes.
  useEffect(() => {
    // Dec 4 2026 21:44 (owner: "বিজনেস যারা নিবে … রোজের ভিতরে প্রথমে এটা দেখা যাবে"): every time ROSE opens (each new
    // window / app start), whatever page was open last time — admin page included — the shop owner lands here first
    if (!SHOP_DOOR) return; // 🔒 Dec 31 2026 23:55 (owner): ROSE opens as ROSE, also for a shop owner; his SHOP DASHBOARD is one press away in the menu
    if (!desktopMode || !hasShop || openAfterLogin === 'store') return;
    try { if (sessionStorage.getItem('rose_pc_shop_landed')) return; sessionStorage.setItem('rose_pc_shop_landed', '1'); } catch { return; }
    pcSetRestored.current = true;
    setShowAdminScreen(false); setPcSection('automation'); setDesktopTab('app'); navigateTo('settings', 'workspace', 'shop_analytics');
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [desktopMode, hasShop]);
  const pcSetRestored = useRef(SHOP_DOOR);
  // Dec 2 2026: a refreshed PC that was on an admin page opens it again (admins only)
  useEffect(() => {
    if (desktopMode && desktopTab === 'admin') {
      if (isAdmin) setShowAdminScreen(true);
    }
    if (desktopMode && desktopTab === 'app' && !pcSetRestored.current) {
      pcSetRestored.current = true;
      try {
        const [pg, sub] = JSON.parse(localStorage.getItem('rose_pc_set') || '[]') as Array<string | null | undefined>;
        if (pg && !(pg === 'workspace' && sub === 'store')) navigateTo('settings', pg as SettingsPageId, sub ?? null); // never by itself into the admin
      } catch { /* ignore */ }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [desktopMode, isAdmin, profileLoaded]);

  // 🔒 Dec 12 2026 (owner: Back on 02 CONNECTIONS opened 01 ABOUT): on PC the menu is always on the left, so a page's
  // Back goes to the PC home (office) the person came from, instead of opening the first page
  const pcBackHome = useRef(false);
  useEffect(() => {
    const on = () => { pcBackHome.current = true; };
    window.addEventListener('rose-page-back-to-menu', on);
    return () => window.removeEventListener('rose-page-back-to-menu', on);
  }, []);
  // any page → menu change while the PC shows that page is a Back (pages call their own onBack → 'hub')
  const pcWasPage = useRef<{ desk: string; page: string }>({ desk: '', page: '' });
  useEffect(() => {
    const was = pcWasPage.current;
    pcWasPage.current = { desk: desktopTab, page: activeTab === 'settings' ? settingsPage : activeTab };
    if (desktopMode && desktopTab === 'app' && was.desk === 'app' && was.page && was.page !== 'hub' && activeTab === 'settings' && settingsPage === 'hub') pcBackHome.current = true;
  }, [desktopMode, desktopTab, activeTab, settingsPage]);
  useEffect(() => {
    if (!desktopMode || desktopTab !== 'app' || showAdminScreen || showMotivationScreen) return;
    if (adminOpening.current) { adminOpening.current = false; return; }
    if (pcBackHome.current && activeTab === 'settings' && settingsPage === 'hub') { pcBackHome.current = false; deskBack(); return; }
    pcBackHome.current = false;
    if (activeTab !== 'settings' || settingsPage === 'hub') {
      setActiveTab('settings');
      setSettingsPage('about');
      setSettingsSubpage(null);
    }
  }, [desktopMode, desktopTab, showAdminScreen, showMotivationScreen, activeTab, settingsPage]);

  const isInSettingsSubpage = activeTab === 'settings' && settingsPage !== 'hub';

  // 🔒 LOCKED (owner, Dec 1 8:10 PM — approved pc-home-mockup): PC home for PERSONAL / STUDENT (components/desktop/PcLite.tsx)
  const pcLite =
    isWide &&
    !desktopMode &&
    Boolean(session?.user?.id) &&
    profileLoaded &&
    !needsOnboarding &&
    !needsAgeCheck;
  const [pcLiteHome, setPcLiteHome] = useState(true);
  const [pcShowPc, setPcShowPc] = useState(false);
  // LOCKED (owner, Dec 2 2026 12:51 AM — pc-menu-v3-mockup): Settings / Business unfold under themselves in the left
  // menu; the open page is moved (portal) right under its own bar, the right side keeps the ROSE home picture.
  const [pcUnfold, setPcUnfold] = useState<PcLiteNav | null>(null);
  const [pcSlot, setPcSlot] = useState<HTMLDivElement | null>(null); // 🔒 Dec 1 11:11 PM: PC Control page (PcControl.tsx)
  const [pcLiteMenu, setPcLiteMenu] = useState(true);
  // Dec 2 2026 1:00 AM (owner): the page shows BIG on the right, not under the bar — the portal stays off
  const pcPortalOn = false;
  const pcPortal = (node: React.ReactNode) =>
    pcLite && pcSlot && pcPortalOn
      ? createPortal(<div className="flex h-[72vh] min-h-[420px] flex-col overflow-hidden rounded-lg border border-white/10 bg-white text-slate-900 dark:bg-[#090B10] dark:text-[#F4F5F7]">{node}</div>, pcSlot)
      : node;
  const [pcLight, setPcLight] = usePcLight();
  const [deskLight] = usePanelLight(); // 🔒 Dec 19 2026 (owner): PC background white in ☀, black in 🌙 (no navy)
  // Dec 2 2026: a page's own back (to the hub) while the menu is unfolded → the home picture comes back on the right
  useEffect(() => {
    if (pcLite && pcUnfold && activeTab === 'settings' && settingsPage === 'hub' && !pcLiteHome) setPcLiteHome(true);
  }, [pcLite, pcUnfold, activeTab, settingsPage, pcLiteHome]);
  // Dec 2 2026: a page that jumps to Chat (or away from Settings) folds the left menu back and shows that page
  useEffect(() => {
    if (!pcLite || !pcUnfold) return;
    if (activeTab !== 'settings') {
      setPcUnfold(null);
      if (activeTab === 'chat') setPcLiteHome(false);
    }
  }, [pcLite, pcUnfold, activeTab]);
  // the phone app's own back to home → the PC home
  useEffect(() => {
    if (pcLite && activeTab === 'home' && !pcLiteHome && !pcShowPc && !showAdminScreen) setPcLiteHome(true);
  }, [pcLite, activeTab, pcLiteHome, pcShowPc, showAdminScreen]);
  const pcLiteActive: PcLiteNav = pcShowPc ? 'pc' : showAdminScreen ? 'admin' : pcLiteHome
    ? 'home'
    : activeTab === 'settings' && settingsPage === 'workspace' && settingsSubpage === 'store' ? 'website'
    : activeTab === 'settings' && settingsPage === 'workspace' && settingsSubpage === 'visitors' ? 'analytics'
    : activeTab === 'chat' ? 'chat'
      : settingsPage === 'chats_memory' ? 'history'
        : settingsPage === 'workspace' ? 'tools'
          : settingsPage === 'voice_language' ? 'personality'
            : settingsPage === 'help_feedback' ? 'help'
              : settingsPage === 'premium' ? 'pro' : 'settings';
  const pickPcLite = (k: PcLiteNav) => {
    // Dec 2 2026: Settings and Business open (and close) under themselves; Support opens HELP & FEEDBACK under Settings
    if (k === 'settings' || k === 'business' || k === 'help') {
      setPcShowPc(false);
      setShowAdminScreen(false);
      setPcLiteHome(true);
      if (k === 'help') { setPcUnfold('settings'); setPcLiteHome(false); navigateTo('settings', 'help_feedback', null); return; }
      const closing = pcUnfold === k;
      setPcUnfold(closing ? null : k);
      // unfolding only shows the bars in the menu; the right side keeps the home until a bar is chosen
      navigateTo(closing ? 'home' : 'settings', 'hub', null);
      return;
    }
    setPcUnfold(null);
    setPcShowPc(k === 'pc');
    setShowAdminScreen(k === 'admin' && isAdmin);
    if (k === 'admin') { setPcLiteHome(false); return; }
    if (k === 'website') { setPcLiteHome(false); navigateTo('settings', 'workspace', 'store'); return; }
    if (k === 'analytics') { setPcLiteHome(false); navigateTo('settings', 'workspace', 'visitors'); return; }
    if (k === 'pc') { setPcLiteHome(false); return; }
    if (k === 'home') { setPcLiteHome(true); navigateTo('home', 'hub', null); return; }
    if (k === 'voice') { setPcLiteHome(true); navigateTo('home', 'hub', null); toggleVoice(); return; }
    setPcLiteHome(false);
    if (k === 'chat') navigateTo('chat', 'hub', null);
    else if (k === 'history') navigateTo('settings', 'chats_memory', null);
    else if (k === 'tools') navigateTo('settings', 'workspace', null);
    else if (k === 'personality') navigateTo('settings', 'voice_language', null);
    else if (k === 'help') navigateTo('settings', 'help_feedback', null);
    else if (k === 'pro') navigateTo('settings', 'premium', null);
    else navigateTo('settings', 'hub', null);
  };

  // PC (approved demo Nav-A): WORKSPACE and PREMIUM pages use the whole width (their own bars are inside them)
  // 🔒 Dec 18 2026 (owner: "অ্যাডমিনে ঢুকলে চ্যাট বক্স সরে যাবে, বের হলে আবার দেখাবে"): PC admin uses the chat box's width too
  const pcNoChat = desktopMode && isAdmin && desktopTab === 'admin' && showAdminScreen ||
    // Dec 18 2026 (owner): the same for shop owners — inside MY ROSE SHOP (their shop admin) the chat box steps aside too
    (desktopMode && desktopTab === 'app' && !showAdminScreen && settingsPage === 'workspace');
  // 🔒 Dec 18 2026 (owner): tapping ROSE's round floating ball brings the chat box back at once, even inside ADMIN / the shop
  const pcAdminWide = pcNoChat && !chatPeek;
  useEffect(() => { setChatPeek(false); }, [desktopTab, adminView, settingsPage, settingsSubpage, showAdminScreen]); // a new page → the chat steps aside again
  const pcWide = desktopTab === 'app' && !showAdminScreen && (settingsPage === 'workspace' || settingsPage === 'premium');
  // PC left menu → the same pages as the phone
  const pcActive: DesktopNav =
    desktopTab === 'admin' ? (pcSection === 'analytics' ? 'analytics' : 'admin') : desktopTab === 'writer' ? 'projects' : desktopTab === 'team' ? 'tools' : desktopTab === 'pc' ? 'pc'
      : desktopTab === 'app' ? (settingsPage === 'workspace' ? (settingsSubpage === 'rose_support' ? 'help' : settingsSubpage === 'store' ? 'website' : pcSection === 'analytics' ? 'analytics' : 'automation') : pcSection === 'knowledge' && (settingsPage === 'about' || settingsPage === 'chats_memory') ? 'knowledge' : settingsPage === 'chats_memory' ? 'knowledge' : settingsPage === 'premium' ? 'subscription' : 'settings')
      : 'dashboard';
  // Dec 2 2026 (owner): which PC menu bar is marked (PcMenu.tsx)
  const pcMenuKey =
    desktopTab === 'admin' ? (pcSection === 'analytics' ? 'pc:analytics' : 'admin') : desktopTab === 'writer' ? 'pc:projects' : desktopTab === 'team' ? 'pc:tools' : desktopTab === 'pc' ? (pcSection === 'pc_live' ? 'pc:live' : pcSection === 'pc_files' ? 'pc:files' : pcSection === 'pc_safety' ? 'pc:safety' : pcSection === 'pc_recipes' ? 'pc:recipes' : 'pc:pc')
      : desktopTab === 'app' ? (settingsPage === 'workspace' ? `ws:${settingsSubpage || 'hub'}` : `set:${settingsPage}`) : 'pc:dashboard';
  const pickPc = (k: DesktopNav) => {
    setShowMotivationScreen(false);
    setPcSection(k);
    if (k === 'admin' || (k === 'analytics' && isAdmin)) {
      setDesktopTab('admin');
      setShowAdminScreen(true);
      if (k === 'analytics') setAdminView('dashboard');
      return;
    }
    setShowAdminScreen(false);
    if (k === 'dashboard') { setDesktopTab('dashboard'); setPcMenu(false); } // 🔒 Dec 22 2026: HOME closes the ☰ menu too
    else if (k === 'chat') {
      setDesktopTab('dashboard');
      window.dispatchEvent(new Event('rose-focus-chat'));
    } else if (k === 'pc' || k === 'pc_live' || k === 'pc_files' || k === 'pc_safety' || k === 'pc_recipes') setDesktopTab('pc'); // Dec 6 2026: 5 PC bars
    else if (k === 'projects') setDesktopTab('writer');
    else if (k === 'tools') setDesktopTab('team');
    else {
      setDesktopTab('app');
      if (k === 'website') navigateTo('settings', 'workspace', 'store');
      else if (k === 'analytics') navigateTo('settings', 'workspace', 'visitors');
      else if (k === 'automation') navigateTo('settings', 'workspace', 'hub');
      else if (k === 'help') navigateTo('settings', 'workspace', 'rose_support');
      else if (k === 'knowledge') navigateTo('settings', 'chats_memory', null);
      else if (k === 'subscription') navigateTo('settings', 'premium', null);
      else navigateTo('settings', 'hub', null);
    }
  };

  return (
    <div
      className={`${
        desktopMode
          ? `relative isolate grid h-[100dvh] w-full ${pcAdminWide ? 'grid-cols-[auto_minmax(0,1fr)]' : 'grid-cols-[auto_minmax(0,1fr)_380px]'} grid-rows-[auto_minmax(0,1fr)] gap-3 ${deskLight ? 'bg-white' : 'bg-black'} p-3`
          : pcLite
            ? 'flex h-[100dvh] w-full overflow-hidden bg-[#05070B]'
          : 'flex min-h-[100dvh] w-full items-center justify-center gap-4 bg-[#05070B] pc:p-3'
      } ${settings.reduceMotion ? 'reduce-motion' : ''}`}
    >
      {bizLockedHere && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-slate-950/90 p-4" data-testid="business-lock">
          <BusinessLockCard onOpenShop={() => navigateTo('settings', 'workspace', 'store')}  />
        </div>
      )}
      <PhoneOnPcStrip userId={session?.user?.id} stop={stopVoice} />{/* 🔒 Jan 1 2027: his phone talks to this PC (pcMode.ts) */}
      {isAdmin && <AdminBillAsk />}{isAdmin && <BillViewer />}{/* 🔒 Dec 12 2026 (owner OK): 30-min bill ask, admin only */}
      {/* Dec 4 2026 20:46 (owner): the small talking face is removed — the gold orb on ROSE's picture shows the voice now */}
      {false && <RoseTalkingFace
        voiceState={String(voiceState)}
        audioLevel={audioLevel}
        onHome={desktopMode ? desktopTab === 'dashboard' : pcLite ? pcLiteHome : activeTab === 'home' && !showAdminScreen && !showMotivationScreen}
        onTap={() => window.dispatchEvent(new Event('rose-go-home'))}
      />}
      {/* 🔒 Dec 10 2026 (owner): on the phone an agent who gets a job arrives with light (AgentArrive.tsx); the PC shows it in the office */}
      {!desktopMode && !pcLite && session?.user?.id && <AgentArrive userId={session.user.id} />}
      {!desktopMode && !pcLite && session?.user?.id && <ShowOnceReview />}
      {/* 🔒 Dec 20 2026 13:13 (owner OK): news LIVE VIEW — full screen on the phone, right side on the PC (NewsLiveView.tsx) */}
      {session?.user?.id && (
        <NewsLiveView
          onSay={(t) => updateMessages((prev) => [...prev, { id: makeId(), role: 'assistant', text: t, timestamp: Date.now(), source: 'chat' }])}
          onVoice={(t) => {
            const st = liveVoiceStateRef.current;
            if (!(fastVoice || !premiumVoiceMode) || st === 'idle' || st === 'error' || st === 'connecting') return false;
            sendActionFeedbackToLive(t);
            return true;
          }}
        />
      )}
      {/* 🔒 Dec 10 2026 16:35 (owner): a called agent (or ROSE) fills the whole screen, PC and phone alike (AgentStage.tsx) */}
      <RoseBoard still={Boolean(settings.reduceMotion)} />{/* 🔒 Dec 28 2026 (owner OK 10:46): ROSE draws while she talks (roseBoard.ts) */}
      <ShopShowcase />{/* 🔒 Dec 10 2026: our shops one by one (shopShow.ts) */}
      {session?.user?.id && <LookStage messages={messages} still={Boolean(settings.reduceMotion)} userId={session.user.id} level={orbLevel} onAsk={(t) => void handleSendChat(t)} userName={settings.yourName} />}
      {/* 🔒 Dec 2 2026 (owner OK): ROSE Windows app asks ALLOW PC CONTROL? once (DesktopAllow.tsx) */}
      <DesktopAllow signedIn={Boolean(session?.user?.id)} />
      {/* 🔒 Dec 2 2026 22:34 (owner OK): SMART CARE on the PC (PcCare.tsx) */}
      {session?.user?.id && <PcCare />}
      {/* LOCKED (owner, Nov 30): new APK pop-up on Android (components/beta/BetaPages.tsx) */}
      <UpdatePopup />
      {openingAdmin && session?.user && (
        <div className="fixed inset-0 z-[55] grid place-items-center bg-[#f3f5f9]" aria-label="Opening store admin">
          <span className="h-8 w-8 animate-spin rounded-full border-[3px] border-emerald-600 border-t-transparent" />
        </div>
      )}
      {desktopMode && session?.user && (
        <>
          <DesktopTopBar
            onMenu={() => setPcMenu((v) => !v)}
            onSearch={(q) => {
              // a menu name opens that page; anything else goes to ROSE as a question
              const hit = DESKTOP_NAV_ITEMS.find(([k, label]) => (k !== 'admin' || isAdmin) && label.toLowerCase().includes(q.toLowerCase()));
              if (hit) pickPc(hit[0]);
              else void handleSendChat(q);
            }}
            unread={unreadNotifications}
            onBell={() => {
              setDesktopTab('app');
              handleOpenNotifications();
            }}
            voiceOn={['connecting', 'listening', 'thinking', 'speaking'].includes(voiceState)}
            voiceState={voiceState}
            onVoice={toggleVoice}
            onMicSettings={() => {
              setDesktopTab('app');
              setShowAdminScreen(false);
              navigateTo('settings', 'voice_language', null);
            }}
            email={session.user.email}
            avatar={(session.user.user_metadata as any)?.avatar_url || null}
            name={settings.yourName || (session.user.user_metadata as any)?.full_name || null}
            onSignOut={handleSignOut}
            onAdmin={isAdmin ? () => {
              if (desktopTab === 'admin') { setShowAdminScreen(false); setDesktopTab('dashboard'); return; }
              setShowMotivationScreen(false); setPcSection('admin'); setDesktopTab('admin'); setShowAdminScreen(true); setAdminView('dashboard');
            } : undefined}
            adminOn={desktopTab === 'admin'}
          />
          {/* LOCKED (owner, Dec 2 2026 11:07 AM, approved 3-step demo): one PC menu — PC · ROSE · BUSINESS · ADMIN · SUPPORT,
              every bar opens its bars right under it (PcMenu.tsx); the page opens on the right. The old side lists are off. */}
          {/* 🔒 Dec 22 2026 (owner OK, PC demo 6): no left strip when closed — ☰ in the top bar opens the menu here */}
          {pcMenu && <PcMenu
            open={pcMenu}
            onToggle={() => setPcMenu((v) => !v)}
            isAdmin={isAdmin}
            showBusiness={isAdmin || profile?.account_mode === 'business' || Boolean(shopUser)} /* 🔒 Dec 12 2026: business_access is only the admin's on/off switch (default on), never Business itself */
            shopOwner={hasShop}
            syncLine={hasShop ? <SiteSyncLine userId={session.user.id} compact /> : undefined}
            activeKey={pcMenuKey}
            onPc={(k) => pickPc(k)}
            onSettings={(pg) => { setShowMotivationScreen(false); setShowAdminScreen(false); setPcSection('settings'); setDesktopTab('app'); navigateTo('settings', pg as SettingsPageId, null); }}
            onWorkspace={(sub) => { setShowMotivationScreen(false); setShowAdminScreen(false); setPcSection('automation'); setDesktopTab('app'); navigateTo('settings', 'workspace', sub); }}
            onWebsite={() => pickPc('website')}
            adminMode={desktopTab === 'admin'}
            onLeaveAdmin={() => { setShowAdminScreen(false); setDesktopTab('dashboard'); }}
            adminBars={isAdmin ? (
              <AdminScreen
                barsOnly
                settings={settings}
                voiceState={voiceState}
                errorLog={errorLog}
                onClearErrorLog={() => { clearErrorLog(); setErrorLog([]); }}
                onBackToHome={() => undefined}
                onOpenMotivation={() => { setShowAdminScreen(false); setShowMotivationScreen(true); }}
                onLogout={handleSignOut}
                activeView={desktopTab === 'admin' ? (showMotivationScreen ? 'motivation' : adminView) : null}
                onPick={(v) => { setShowMotivationScreen(false); setPcSection('admin'); setDesktopTab('admin'); setShowAdminScreen(true); setAdminView(v); }}
              />
            ) : undefined}
          />}
          {PC_SIDE_LISTS && desktopTab === 'admin' && (
            <div className="col-start-2 row-start-2 flex min-h-0 w-[430px] flex-col overflow-hidden rounded-[10px] border border-amber-300/20 bg-[#0D0B1A]">
              <AdminScreen
                navOnly
                onlyTestIds={pcSection === 'analytics' ? PC_ANALYTICS : undefined}
                heading={pcSection === 'analytics' ? 'ANALYTICS' : undefined}
                activeView={showMotivationScreen ? 'motivation' : adminView}
                onPick={(v) => {
                  setShowMotivationScreen(false);
                  setShowAdminScreen(true);
                  setAdminView(v);
                }}
                settings={settings}
                voiceState={voiceState}
                errorLog={errorLog}
                onClearErrorLog={() => {
                  clearErrorLog();
                  setErrorLog([]);
                }}
                onBackToHome={() => setDesktopTab('dashboard')}
                onOpenMotivation={() => {
                  setShowAdminScreen(false);
                  setShowMotivationScreen(true);
                }}
                onLogout={handleSignOut}
              />
            </div>
          )}
          {PC_SIDE_LISTS && desktopTab === 'app' && !pcWide && (
            <div className="col-start-2 row-start-2 flex min-h-0 w-[330px] flex-col overflow-hidden rounded-[10px] border border-white/[0.08] bg-[#0D0B1A]">
              <SettingsHub
                only={pcSection === 'knowledge' ? ['chats_memory', 'about'] : undefined}
                hide={pcSection === 'knowledge' ? undefined : ['chats_memory', 'premium', 'workspace']}
                heading={pcSection === 'knowledge' ? 'Knowledge Base' : undefined}
                settings={settings}
                profile={profile}
                chatCount={chatSessionCount}
                userEmail={session.user.email}
                isAdmin={isAdmin}
                activePage={showAdminScreen ? null : settingsPage}
                onOpenPage={(pg) => {
                  setShowAdminScreen(false);
                  setShowMotivationScreen(false);
                  openSettingsFromHub(pg);
                }}
                onBackToWebsite={shopUser ? () => navigateTo('settings', 'workspace', 'store') /* Dec 1 2026 (owner): the admin itself, not the old WORKSPACE page */ : undefined}
              />
            </div>
          )}
          {desktopTab !== 'app' && desktopTab !== 'admin' && (
            <div className="col-start-2 row-start-2 min-h-0">
              {desktopTab === 'dashboard' ? (
                // 🔒 Dec 22 2026 (owner OK, ROSE-PC-neon-demo-5): the neon PC home (NeonPcHome.tsx); DesktopDashboard kept
                <LookPcHome
                  onShop={() => { setShowAdminScreen(false); setDesktopTab('app'); navigateTo('settings', 'workspace', 'store'); }}
                  onTasks={() => { setShowAdminScreen(false); setDesktopTab('app'); navigateTo('settings', 'reminders' as SettingsPageId, null); }}
                  userId={session.user.id}
                  voiceState={voiceState}
                  level={orbLevel}
                  unread={unreadNotifications}
                  business={isAdmin || profile?.account_mode === 'business'}
                  onToggleVoice={toggleVoice}
                  onTeam={() => { if (mineOnly) { setShowAdminScreen(false); setDesktopTab('app'); navigateTo('settings', 'voice_language', null); } else setDesktopTab('team'); }}
                  onMemory={() => { setShowAdminScreen(false); setDesktopTab('app'); navigateTo('settings', 'chats_memory', null); }}
                  onInbox={() => { setShowAdminScreen(false); setDesktopTab('app'); if (isAdmin || profile?.account_mode === 'business') navigateTo('settings', 'workspace', 'page_inbox'); else void handleOpenNotifications(); }}
                  onSettings={() => { setShowAdminScreen(false); setDesktopTab('app'); navigateTo('settings', 'hub', null); }}
                  onTakeScreen={() => pickPc('pc_live')}
                  isAdmin={isAdmin}
                  hideTeam={pcMenu}
                />
              ) : desktopTab === 'pc' ? (
                <PanelTheme>
                <button type="button" onClick={deskHome} data-testid="pc-back" className="self-start px-1 text-[11px] font-bold tracking-wider text-teal-400">‹ BACK</button>
                <PcControlPage userId={session.user.id} embedded part={pcSection === 'pc_live' ? 'live' : pcSection === 'pc_files' ? 'files' : pcSection === 'pc_safety' ? 'safety' : pcSection === 'pc_recipes' ? 'recipes' : 'status'} />
                </PanelTheme>
              ) : desktopTab === 'writer' ? (
                <PanelTheme>
                  <button type="button" onClick={deskHome} data-testid="writer-back" className="self-start px-1 text-[11px] font-bold tracking-wider text-teal-400">‹ BACK</button>
                  <div className="min-h-0 flex-1"><WriterPanel initialText={writerInbox} onUsed={() => setWriterInbox(null)} /></div>
                </PanelTheme>
              ) : (
                <div className="flex h-full min-h-0 flex-col gap-1.5">
                  <button type="button" onClick={deskHome} data-testid="team-back" className="self-start px-1 text-[11px] font-bold tracking-wider text-teal-400">‹ BACK</button>
                  <div className="min-h-0 flex-1"><DesktopTeam userId={session.user.id} email={session.user.email} /></div>
                </div>
              )}
            </div>
          )}
        </>
      )}
      {pcLite && session?.user && (
        <>
          <PcLiteSide
            open={pcLiteMenu}
            onToggle={() => setPcLiteMenu((v) => !v)}
            active={pcLiteActive}
            voiceOn={['connecting', 'listening', 'thinking', 'speaking'].includes(voiceState)}
            light={pcLight}
            onLight={setPcLight}
            onPick={pickPcLite}
            extras={[
              ...((isAdmin || profile?.account_mode === 'business') && !shopUser ? [['business', 'Business'] as [PcLiteNav, string]] : []),
              ...(shopUser || isAdmin ? [['website', 'Website'] as [PcLiteNav, string]] : []),
              ...(isAdmin ? [['admin', 'Admin Panel'] as [PcLiteNav, string]] : []),
            ]}
            unfold={pcUnfold}
            panel={
              <SettingsHub
                settings={settings}
                profile={profile}
                chatCount={chatSessionCount}
                userEmail={session.user.email}
                isAdmin={isAdmin}
                embedded
                hide={(isAdmin || profile?.account_mode === 'business') && !shopUser ? ['workspace'] : []}
                activePage={activeTab === 'settings' && settingsPage !== 'hub' ? settingsPage : null}
                onOpenPage={(pg) => {
                  if (pg === settingsPage) { setPcLiteHome(true); navigateTo('settings', 'hub', null); return; }
                  setPcLiteHome(false);
                  openSettingsFromHub(pg);
                }}
              />
            }
            bizPanel={
              <PcBizMenu
                current={activeTab === 'settings' && settingsPage === 'workspace' ? settingsSubpage : null}
                onOpen={(sp) => {
                  if (activeTab === 'settings' && settingsPage === 'workspace' && settingsSubpage === sp) { setPcLiteHome(true); navigateTo('settings', 'hub', null); return; }
                  setPcLiteHome(false);
                  navigateTo('settings', 'workspace', sp);
                }}
              />
            }
          />
          {pcShowPc && <PcControlPage userId={session.user.id} />}
          {(pcLiteHome || pcPortalOn) && !pcShowPc && (
            <PcLiteHome
              name={settings.yourName || (session.user.user_metadata as any)?.full_name || null}
              avatar={(session.user.user_metadata as any)?.avatar_url || null}
              unread={unreadNotifications}
              voiceOn={['connecting', 'listening', 'thinking', 'speaking'].includes(voiceState)}
              voiceState={voiceState}
              onPick={pickPcLite}
              onBell={() => { setPcLiteHome(false); void handleOpenNotifications(); }}
              onAccount={() => { setPcLiteHome(false); navigateTo('settings', 'my_account', null); }}
              onSend={(t) => { setPcLiteHome(false); navigateTo('chat', 'hub', null); void handleSendChat(t); }}
              dictLang={getSpeechRecognitionLang(settings.language)}
            />
          )}
        </>
      )}
      {/* Portrait Phone Container */}
      {/* Dec 2 2026 14:35 (owner, several times): on the PC dashboard the page has NO phone-size limit (760px), so it fills its column up to the chat — no black strip */}
      <main className={`relative flex h-[100dvh] w-full flex-col overflow-hidden bg-slate-50 text-slate-900 ${pcLite || desktopMode ? '' : 'pc:h-[min(calc(100dvh-24px),900px)] pc:max-w-[420px] pc:lg:!max-w-[760px] pc:rounded-[28px] pc:border pc:border-white/[0.12] pc:shadow-2xl'} dark:bg-[#090B10] dark:text-[#F4F5F7] ${desktopMode ? (desktopTab === 'app' || desktopTab === 'admin' ? `col-start-2 row-start-2 ${desktopTab === 'admin' ? 'pc-admin-page' : ''} !w-auto pc:!h-full pc:!max-w-none pc:lg:!max-w-none pc:!rounded-[10px] pc:border pc:border-white/[0.12] pc:shadow-2xl` : 'hidden') : pcLite ? (pcLiteHome || pcShowPc ? 'hidden' : 'min-w-0 flex-1 !w-auto pc:!h-full pc:!max-w-none pc:lg:!max-w-none pc:!rounded-none pc:!border-0 pc:!shadow-none') : ''}`}>
        {pcPortal(<>
        {!authReady ? (
          <div className="flex flex-1 items-center justify-center text-xs text-slate-500 dark:text-slate-400">
            Loading ROSE...
          </div>
        ) : !session ? (
          takeLockedSignOut() ? (
            <div className="flex flex-1 flex-col items-center overflow-y-auto">
              <div className="w-full px-4 pt-4 flex justify-center"><BusinessLockCard /></div>
              <LoginScreen />
            </div>
          ) : <LoginScreen />
        ) : gateWaiting ? (
          <div className="flex flex-1 items-center justify-center text-xs text-slate-500 dark:text-slate-400" data-testid="account-gate">
            আপনার অ্যাকাউন্ট দেখা হচ্ছে…
          </div>
        ) : pwResetOpen ? (
          <ForgotPasswordFlow initialStep="newpass" initialEmail={session.user.email || ''} onBack={() => undefined} />
        ) : needsOnboarding ? (
          <OnboardingScreen
            userId={session.user.id}
            knownBirthYear={effectiveBirthYear}
            onComplete={(mode, year, dob) => {
              if (year !== null) setCachedBirthYearState(year);
              if (isSiteOwner && session?.user?.id) {
                setOwnerPicked(session.user.id);
                clearWantRose();
                setWantRose(false);
                navigateTo('home');
              }
              setProfile((prev) =>
                prev
                  ? {
                      ...prev,
                      account_mode: mode,
                      onboarding_done: true,
                      birth_year: prev.birth_year ?? year,
                      date_of_birth: prev.date_of_birth ?? dob,
                    }
                  : prev,
              );
            }}
            onSignOut={handleSignOut}
          />
        ) : needsAgeCheck ? (
          <AgeCheckScreen
            userId={session.user.id}
            onComplete={(year) => {
              setCachedBirthYearState(year);
              setProfile((prev) =>
                prev
                  ? { ...prev, birth_year: year }
                  : {
                      id: session.user.id,
                      email: session.user.email || null,
                      full_name: null,
                      avatar_url: null,
                      birth_year: year,
                      plan: 'free',
                      paid_until: null,
                      daily_limit: null,
                      used_today: 0,
                      blocked: false,
                      admin_note: null,
                    },
              );
            }}
            onSignOut={handleSignOut}
          />
        ) : showAdminScreen && isAdmin ? (
          <AdminScreen
            settings={settings}
            voiceState={voiceState}
            errorLog={errorLog}
            onClearErrorLog={() => {
              clearErrorLog();
              setErrorLog([]);
            }}
            onBackToHome={() => {
              setShowAdminScreen(false);
              setAdminPick(null);
              if (desktopMode) setDesktopTab('dashboard');
            }}
            onOpenMotivation={() => {
              setShowAdminScreen(false);
              setShowMotivationScreen(true);
            }}
            onLogout={handleSignOut}
            controlledView={desktopMode && desktopTab === 'admin' ? adminView : adminPick}
            onViewBack={(v) => { if (desktopMode && desktopTab === 'admin') setAdminView(v); else setAdminPick(v); }}
          />
        ) : showMotivationScreen && isAdmin ? (
          <MotivationScreen
            onBack={() => { setShowMotivationScreen(false); if (isAdmin && (desktopTab === 'admin' || adminPick !== null)) setShowAdminScreen(true); } } /* Dec 12 2026: back to the admin page it came from, not the Settings list */
            onBroadcastSaved={() => {
              if (session?.user?.id) {
                loadAccountData(session.user.id);
              }
            }}
          />
        ) : (
          <>
            {activeTab === 'home' && (
              <LookHome
                accountMode={profile?.account_mode}
                userId={session?.user?.id}
                onGo={(pg, sub = null) => navigateTo('settings', pg, sub)}
                settings={settings}
                voiceState={voiceState}
                errorLabel={errorLabel}
                errorDetail={errorDetail}
                audioLevel={orbLevel}
                messages={messages}
                actionLinks={actionLinks}
                unreadNotifications={unreadNotifications}
                isAdmin={isAdmin}
                canUseWithoutKey={premium.on}
                onToggleVoice={toggleVoice}
                onOpenConnections={openConnections}
                onOpenNotifications={handleOpenNotifications}
                onOpenAdmin={() => {
                  setShowMotivationScreen(false);
                  setShowAdminScreen(true);
                }}
                onOpenMotivation={() => {
                  setShowAdminScreen(false);
                  setShowMotivationScreen(true);
                }}
                onOpenHome={() => navigateTo('home', 'hub', null)}
                onOpenChatHistory={() => navigateTo('settings', 'chats_memory', null)}
                onAsk={(q) => { void handleSendChat(q); navigateTo('chat', 'hub', null); }}
                onOpenChat={() => navigateTo('chat', 'hub', null)}
                onOpenTools={() => navigateTo('settings', 'workspace', null)}
                onOpenMore={() => navigateTo('settings', 'hub', null)}
                onConfirmAction={handleConfirmAction}
                onCancelAction={handleCancelAction}
                cameraOn={cameraOn}
                onToggleCamera={toggleCamera}
              />
            )}

            {activeTab === 'chat' && (
              <ChatScreen
                myPhoto={userAvatarUrl}
                settings={settings}
                messages={messages}
                isSending={isSendingChat}
                chatError={chatError}
                actionLinks={actionLinks}
                onSendMessage={handleSendChat}
                onConfirmAction={handleConfirmAction}
                onCancelAction={handleCancelAction}
                onClearChats={handleClearAllChats}
                userAvatar={userAvatarUrl}
                onOpenConnections={openConnections}
                isVoiceOn={['connecting', 'listening', 'thinking', 'speaking'].includes(voiceState)}
                onToggleVoice={toggleVoice}
                onOpenHome={() => navigateTo('home', 'hub', null)}
                onOpenChatHistory={() => navigateTo('settings', 'chats_memory', null)}
                onOpenTools={() => navigateTo('settings', 'workspace', null)}
                onOpenMore={() => navigateTo('settings', 'hub', null)}
                pcMode={pcLite}
                dictLang={getSpeechRecognitionLang(settings.language)}
                onGo={(pg, sub = null) => navigateTo('settings', pg, sub)}
              />
            )}

            {activeTab === 'settings' && settingsPage === 'hub' && (
              <SettingsHub
                settings={settings}
                profile={profile}
                chatCount={chatSessionCount}
                userEmail={session.user.email}
                isAdmin={isAdmin}
                onOpenPage={openSettingsFromHub}
                onBackToWebsite={shopUser ? () => navigateTo('settings', 'workspace', 'store') /* Dec 1 2026 (owner): the admin itself, not the old WORKSPACE page */ : undefined}
                onWorkspace={(sub) => navigateTo('settings', 'workspace', sub)}
                onWebsite={() => navigateTo('settings', 'workspace', 'store')}
                showBusiness={profile?.account_mode === 'business' || Boolean(shopUser)}
                shopOwner={hasShop}
                syncLine={hasShop ? <SiteSyncLine userId={session.user.id} compact /> : undefined}
                adminBars={isAdmin ? (
                  <AdminScreen
                    barsOnly
                    settings={settings}
                    voiceState={voiceState}
                    errorLog={errorLog}
                    onClearErrorLog={() => { clearErrorLog(); setErrorLog([]); }}
                    onBackToHome={() => undefined}
                    onOpenMotivation={() => { setShowAdminScreen(false); setShowMotivationScreen(true); }}
                    onLogout={handleSignOut}
                    onPick={(v) => { setShowMotivationScreen(false); setAdminPick(v); setShowAdminScreen(true); }}
                  />
                ) : undefined}
              />
            )}

            {activeTab === 'settings' && settingsPage === 'about' && (
              <AboutGuidePage
                settings={settings}
                voiceState={voiceState}
                hasSession={Boolean(session)}
                isAdmin={isAdmin}
                canUseWithoutKey={premium.on}
                subpage={settingsSubpage}
                onSelectSubpage={handleSelectSettingsSubpage}
                onOpenConnections={() => handleOpenSettingsPage('connections')}
                onOpenHowTo={isAdmin || profile?.account_mode === 'business' ? undefined : () => handleOpenSettingsPage('how_to_setup')}
                onBack={() => {
                  setSettingsPage('hub');
                  setSettingsSubpage(null);
                }}
              />
            )}

            {activeTab === 'settings' && settingsPage === 'connections' && (
              <ConnectionsPage
                settings={settings}
                profile={profile}
                isAdmin={isAdmin}
                onOpenPremium={() => navigateTo('settings', 'premium')}
                subpage={settingsSubpage}
                onSelectSubpage={handleSelectSettingsSubpage}
                onUpdateSettings={updateSettings}
                onBack={() => {
                  setSettingsPage('hub');
                  setSettingsSubpage(null);
                }}
              />
            )}

            {activeTab === 'settings' && settingsPage === 'voice_language' && (
              <VoiceLanguagePage
                settings={settings}
                premiumOn={premium.voice}
                isMinorUser={!(typeof userAge === 'number' && userAge >= 18)} /* 🔒 Dec 15 2026: unknown age = GF Mode / Companion locked */
                isOwner={isOwner}
                subpage={settingsSubpage}
                onSelectSubpage={handleSelectSettingsSubpage}
                onUpdateSettings={updateSettings}
                onBack={() => {
                  setSettingsPage('hub');
                  setSettingsSubpage(null);
                }}
              />
            )}

            {activeTab === 'settings' && settingsPage === 'phone_control' && (
              <PhoneControlPage
                subpage={settingsSubpage}
                onSelectSubpage={handleSelectSettingsSubpage}
                onBack={() => {
                  setSettingsPage('hub');
                  setSettingsSubpage(null);
                }}
              />
            )}

            {activeTab === 'settings' && settingsPage === 'chats_memory' && (
              <ChatsMemoryPage
                messages={messages}
                memories={memories}
                isAdmin={isAdmin} // Dec 23 2026: MEMORY › MY FACE shows for the admin
                onDeleteSessionMessages={handleDeleteSessionMessages}
                onClearAll={handleClearAllChats}
                onBack={() => {
                  setSettingsPage('hub');
                  setSettingsSubpage(null);
                }}
              />
            )}

            {activeTab === 'settings' && settingsPage === 'premium' && (
              <PremiumPage
                profile={profile}
                isAdmin={isAdmin}
                initialPlanId={buyPlanId}
                onRefreshProfile={() => {
                  if (session?.user?.id) loadAccountData(session.user.id);
                }}
                onBack={() => {
                  setBuyPlanId(null);
                  setSettingsPage('hub');
                  setSettingsSubpage(null);
                }}
              />
            )}

            {/* 🔒 Dec 12 2026 (owner): POLICIES open inside ROSE (with Back), not in an outside browser window */}
            {activeTab === 'settings' && settingsPage === 'policies' && (
              <SettingsShell title="POLICIES" onBack={() => { setSettingsPage('hub'); setSettingsSubpage(null); }}>
                <iframe title="ROSE policies" src="/policies.html" className="h-[calc(100dvh-140px)] min-h-[420px] w-full rounded-lg border-0 bg-[#090B10]" /* 🔒 Dec 15 2026: dark behind, no white flash */ />
              </SettingsShell>
            )}
            {/* 🔒 Dec 12 2026 22:09 (owner OK): HOW TO SET UP — why-watch note + YouTube buttons (Admin › Tutorial videos) */}
            {activeTab === 'settings' && settingsPage === 'how_to_setup' && (
              <SettingsShell title="HOW TO SET UP" onBack={() => { setSettingsPage(isAdmin || profile?.account_mode === 'business' ? 'hub' : 'about'); setSettingsSubpage(null); } /* 🔒 Dec 15 2026: back to GUIDE · SET UP */}>
                <HowToSetupPage mode={profile?.account_mode || ''} />
              </SettingsShell>
            )}
            {activeTab === 'settings' && settingsPage === 'team_list' && (
              <SettingsShell title="MY TASK LIST" onBack={() => { setSettingsPage('hub'); setSettingsSubpage(null); }}>
                <div className="pb-4">
                  <TeamChecklist canEdit={isAdmin} />
                </div>
              </SettingsShell>
            )}
            {activeTab === 'settings' && settingsPage === 'workspace' && session?.user?.id && (
              <WorkspacePage
                pcSplit={desktopMode && PC_SIDE_LISTS} // Dec 2 2026: the PC menu holds the lists; the page alone opens on the right
                subpage={settingsSubpage}
                userId={session.user.id}
                mode={isAdmin ? 'business' : profile?.account_mode ?? 'personal'}
                allModes={isAdmin}
                isMinor={typeof userAge === 'number' && userAge < 18}
                onModeChanged={() => {
                  if (session?.user?.id) loadAccountData(session.user.id);
                }}
                onOpenRoseSettings={() => navigateTo('settings', 'hub', null)}
                onBack={() => {
                  setSettingsPage('hub');
                  setSettingsSubpage(null);
                }}
              />
            )}

            {/* LOCKED (owner, Nov 30): HELP & FEEDBACK and APP UPDATE (components/beta/BetaPages.tsx) */}
            {activeTab === 'settings' && settingsPage === 'help_feedback' && (
              <HelpFeedbackPage onBack={() => { setSettingsPage('hub'); setSettingsSubpage(null); }} />
            )}
            {activeTab === 'settings' && settingsPage === 'smart_care' && (
              <SmartCarePage onBack={() => { setSettingsPage('hub'); setSettingsSubpage(null); }} />
            )}
            {activeTab === 'settings' && DAILY_PAGES.includes(settingsPage) && (
              <DailyRouter page={settingsPage} student={profile?.account_mode === 'student'}
                onBack={() => { const f = dailyFrom; setDailyFrom(null); if (f) navigateTo('settings', f as SettingsPageId, null); else { setSettingsPage('hub'); setSettingsSubpage(null); } }}
                onOpen={(p) => { setDailyFrom(settingsPage); navigateTo('settings', p as SettingsPageId, null); }} />
            )}
            {activeTab === 'settings' && settingsPage === 'scan_learn' && (
              <ScanLearnPage onBack={() => { setSettingsPage('hub'); setSettingsSubpage(null); }} />
            )}
            {activeTab === 'settings' && settingsPage === 'app_update' && (
              <AppUpdatePage onBack={() => { setSettingsPage('hub'); setSettingsSubpage(null); }} />
            )}

            {activeTab === 'settings' && settingsPage === 'privacy_controls' && (
              <PrivacyControlsPage
                settings={settings}
                messages={messages}
                memories={memories}
                subpage={settingsSubpage}
                onSelectSubpage={handleSelectSettingsSubpage}
                onUpdateSettings={updateSettings}
                onClearAllChats={handleClearAllChats}
                onAddMemory={handleAddMemory}
                onDeleteMemory={handleDeleteMemory}
                onClearMemories={handleClearMemories}
                onOpenPage={handleOpenSettingsPage}
                onBack={() => {
                  setSettingsPage('hub');
                  setSettingsSubpage(null);
                }}
              />
            )}

            {activeTab === 'settings' && settingsPage === 'my_account' && (
              <MyAccountPage
                user={session.user}
                profile={profile}
                isAdmin={isAdmin}
                onBack={() => {
                  setSettingsPage('hub');
                  setSettingsSubpage(null);
                }}
                onSignedOut={() => {
                  setActiveTab('home');
                  setSettingsPage('hub');
                  setSettingsSubpage(null);
                }}
              />
            )}

            {accessOff && (
              <div className="pointer-events-auto fixed inset-x-3 top-[calc(4.5rem+env(safe-area-inset-top))] z-50 flex items-center gap-2 rounded-2xl border border-amber-400/40 bg-[#1a1408]/95 p-3 shadow-lg">
                <p className="min-w-0 flex-1 text-[11.5px] leading-snug text-amber-100">ROSE Access is off. ROSE cannot open or control other apps.</p>
                <button type="button" onClick={openRoseAccess} className="h-9 shrink-0 rounded-lg bg-amber-500 px-3 text-[11px] font-bold text-black">
                  TURN ON
                </button>
                <button type="button" onClick={() => setAccessOff(false)} aria-label="Close" className="h-9 w-9 shrink-0 rounded-lg bg-white/10 text-white">
                  ✕
                </button>
              </div>
            )}

            {/* 🔒 Dec 22 2026 16:11 (owner): the bottom bar also on every page inside (TOOLS / Workspace and all sub-pages) so anyone can jump back */}
            {!desktopMode && !pcLite && activeTab !== 'home' && activeTab !== 'chat' && (
              <NeonNav
                on={activeTab === 'settings' && settingsPage === 'workspace' ? 'tools' : 'me'}
                onHome={() => handleSelectTab('home')}
                onChats={() => navigateTo('chat', 'hub', null)}
                onTools={() => navigateTo('settings', 'workspace', null)}
                onMe={() => { try { sessionStorage.setItem('rose_nav_path', '[]'); } catch { /* ignore */ } navigateTo('settings', 'hub', null); }}
              />
            )}

            {cameraOn && (
              <CameraPreview
                onClose={() => { setCameraOn(false); clearFrame(); }}
                facing={cameraFacing}
                onFlip={flipCamera}
                onFrame={(f: string) => {
                  // Dec 23 2026 (owner): every frame is kept for the step voice and face check (cameraLook.ts); the Live
                  // voice (free, own key fast, Premium fast) also streams it (was only the old free path → "camera off")
                  keepFrame(f);
                  if ((fastVoice || !premiumVoiceMode) && ['listening', 'thinking', 'speaking'].includes(liveVoiceState)) sendVideoFrame(f);
                }}
              />
            )}

            <NotificationsSheet
              open={notifOpen}
              notifications={notifications}
              loading={notifLoading}
              onClose={() => setNotifOpen(false)}
              onPick={(item) => { const j = jumpOf(item); if (!j) return; setNotifOpen(false); void doJump(j, (args) => { const nav = validateNavigateToolArgs(args); if (nav) handleNavigateCommand(nav); }); }}
            />
          </>
        )}
        </>)}
      </main>

      {/* PC: ROSE picture + chat box on the right — 🔒 Dec 18 2026 (owner): hidden (kept, not closed) while ADMIN is open */}
      {desktopMode && (
        <div className={`col-start-3 row-start-2 min-h-0 ${pcAdminWide ? 'hidden' : 'flex'}`}>
          <DesktopRosePanel
            messages={messages}
            isSending={isSendingChat}
            voiceState={voiceState}
            level={orbLevel}
            onSend={(t) => void handleSendChat(t)}
            onVoice={toggleVoice}
            onClear={handleClearAllChats}
            userAvatar={userAvatarUrl}
            userName={settings.yourName || session?.user?.email || ''}
            apiKey={settings.apiKey}
            voiceName={settings.voiceName}
            onToWriter={(t) => {
              setWriterInbox(t);
              setDesktopTab('writer');
            }}
            onOpenWriter={() => setDesktopTab('writer')}
            onGo={(pg, sub = null) => { setShowMotivationScreen(false); setShowAdminScreen(false); setPcSection('settings'); setDesktopTab('app'); navigateTo('settings', pg, sub); }}
          />
        </div>
      )}
    </div>
  );
}
