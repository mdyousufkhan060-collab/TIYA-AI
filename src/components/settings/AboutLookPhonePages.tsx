import { MyRecipes } from './MyRecipes';
import React, { useEffect, useState } from 'react';
import { Lock, RefreshCw, Mic, Camera, Contact, Phone, MessageSquare, Bell, Hand, Layers, BatteryFull, ShieldCheck } from 'lucide-react';
import { TiyaSettings, VoiceState } from '../../types/tiya';
import { SUPPORTED_PHONE_ACTIONS_META } from '../../utils/phoneActions';
import { useDevelopers } from '../site/DevelopersPage';
import { SettingsBar, SettingsShell } from './SettingsShell';
import { usePcVersion } from '../beta/PcUpdate';
import { appVersion } from '../beta/BetaShared';

interface AboutPageProps {
  settings: TiyaSettings;
  voiceState: VoiceState;
  hasSession: boolean;
  isAdmin?: boolean;
  canUseWithoutKey?: boolean;
  subpage: string | null;
  onSelectSubpage: (subpage: string | null) => void;
  onOpenConnections?: () => void;
  /** 🔒 Dec 15 2026 (owner OK): Personal / Student — HOW TO SET UP videos live inside this page (one GUIDE · SET UP bar) */
  onOpenHowTo?: () => void;
  onBack: () => void;
}

type CheckState = 'idle' | 'checking' | 'ok' | 'error' | 'none';

async function testGeminiKey(key: string): Promise<{ ok: boolean; detail: string }> {
  try {
    const res = await fetch('/api/gemini/test-key', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-gemini-api-key': key },
      body: '{}',
    });
    const data = (await res.json().catch(() => ({}))) as { ok?: boolean; label?: string; detail?: string };
    if (res.ok && data.ok) return { ok: true, detail: 'Key works.' };
    return { ok: false, detail: data.detail || data.label || `HTTP ${res.status}` };
  } catch {
    return { ok: false, detail: 'Network error.' };
  }
}

async function testGroqKey(key: string): Promise<{ ok: boolean; detail: string }> {
  try {
    const res = await fetch('/api/providers/test-key', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ provider: 'groq', apiKey: key }),
    });
    const data = (await res.json().catch(() => ({}))) as { ok?: boolean; label?: string; detail?: string };
    if (res.ok && data.ok) return { ok: true, detail: 'Key works.' };
    return { ok: false, detail: data.detail || data.label || `HTTP ${res.status}` };
  } catch {
    return { ok: false, detail: 'Network error.' };
  }
}

export const AboutGuidePage: React.FC<AboutPageProps> = ({
  settings,
  voiceState,
  hasSession,
  isAdmin = false,
  canUseWithoutKey = false,
  subpage,
  onSelectSubpage,
  onOpenConnections,
  onOpenHowTo,
  onBack,
}) => {
  const pcVer = usePcVersion();
  const [micState, setMicState] = useState<'granted' | 'denied' | 'prompt' | 'unknown'>('unknown');
  const [gemini, setGemini] = useState<{ state: CheckState; detail: string }>({ state: 'idle', detail: '' });
  const [groq, setGroq] = useState<{ state: CheckState; detail: string }>({ state: 'idle', detail: '' });
  const [running, setRunning] = useState(false);

  const geminiKey = (settings.apiKey || '').trim();
  const groqKey = (settings.providerConnections?.groq?.apiKey || '').trim();

  const readMic = async () => {
    try {
      if (navigator.permissions?.query) {
        const perm = await navigator.permissions.query({ name: 'microphone' as PermissionName });
        setMicState(perm.state);
        return;
      }
    } catch {
      /* ignore */
    }
    setMicState('unknown');
  };

  const askMic = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      stream.getTracks().forEach((t) => t.stop());
      setMicState('granted');
    } catch {
      setMicState('denied');
    }
  };

  const runHealthCheck = async () => {
    setRunning(true);
    setGemini({ state: geminiKey ? 'checking' : 'none', detail: '' });
    setGroq({ state: groqKey ? 'checking' : 'none', detail: '' });
    await readMic();
    const [g, q] = await Promise.all([
      geminiKey ? testGeminiKey(geminiKey) : Promise.resolve(null),
      groqKey ? testGroqKey(groqKey) : Promise.resolve(null),
    ]);
    if (g) setGemini({ state: g.ok ? 'ok' : 'error', detail: g.ok ? '' : g.detail });
    if (q) setGroq({ state: q.ok ? 'ok' : 'error', detail: q.ok ? '' : q.detail });
    setRunning(false);
  };

  useEffect(() => {
    if (subpage === 'health_check') {
      runHealthCheck();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [subpage]);

  const bars = [
    {
      num: '01',
      id: 'health_check',
      title: 'HEALTH CHECK',
      value: canUseWithoutKey || settings.connectionStatus === 'ready' ? 'READY' : 'CHECK',
    },
    { num: '02', id: 'how_to_use', title: 'HOW TO USE' },
    // 🔒 Dec 9 2026 (owner OK): the real version (PC 1.7.2 / phone 40 / WEB), not v1.0
    { num: '03', id: 'app_info', title: 'ABOUT ROSE', value: pcVer ? `PC ${pcVer}` : appVersion() || 'WEB' },
  ];

  // Old bar ids (developer, help_contact, about_tiya, contact_help) now live inside ABOUT ROSE
  const resolvedSubpage =
    subpage === 'about_tiya' || subpage === 'developer' || subpage === 'help_contact' || subpage === 'contact_help'
      ? 'app_info'
      : subpage;

  const activeBar = bars.find((b) => b.id === resolvedSubpage);

  if (resolvedSubpage === 'health_check') {
    const keyRow = (state: CheckState, hasKey: boolean) => {
      if (state === 'checking') return { value: 'CHECKING...', ok: true };
      if (state === 'ok') return { value: 'READY', ok: true };
      if (state === 'error') return { value: 'ERROR', ok: false };
      if (!hasKey && canUseWithoutKey) return { value: isAdmin ? 'ADMIN · SERVER' : 'PREMIUM · SERVER', ok: true };
      return { value: 'NO KEY', ok: false };
    };
    const g = keyRow(gemini.state, Boolean(geminiKey));
    const q = keyRow(groq.state, Boolean(groqKey));

    const voiceReady = gemini.state === 'ok' || (!geminiKey && canUseWithoutKey);
    const voiceRow = running
      ? { value: 'CHECKING...', ok: true }
      : voiceReady
        ? { value: voiceState === 'idle' ? 'READY' : voiceState.toUpperCase(), ok: true }
        : { value: 'NEEDS GEMINI KEY', ok: false };

    const micRow =
      micState === 'granted'
        ? { value: 'ALLOWED', ok: true }
        : micState === 'denied'
          ? { value: 'BLOCKED', ok: false }
          : { value: 'TAP TO ALLOW', ok: false };

    const rows: Array<{ label: string; value: string; ok: boolean; detail?: string; onClick?: () => void }> = [
      { label: 'GEMINI KEY', ...g, detail: gemini.detail, onClick: g.ok ? undefined : onOpenConnections },
      { label: 'GROQ KEY', ...q, detail: groq.detail, onClick: q.ok ? undefined : onOpenConnections },
      { label: 'VOICE', ...voiceRow, onClick: voiceRow.ok ? undefined : onOpenConnections },
      { label: 'MICROPHONE', ...micRow, onClick: micRow.ok ? undefined : askMic },
      { label: 'ACCOUNT', value: hasSession ? (isAdmin ? 'ADMIN' : 'SIGNED IN') : 'SIGNED OUT', ok: hasSession },
    ];

    const hint =
      micState === 'denied'
        ? 'Microphone is blocked. Open browser site settings for tiya-ai.vercel.app and allow Microphone.'
        : rows.some((r) => !r.ok && r.label !== 'MICROPHONE')
          ? 'Tap a yellow row to fix it.'
          : '';

    return (
      <SettingsShell
        title="HEALTH CHECK"
        onBack={() => onSelectSubpage(null)}
        rightAction={
          <button
            type="button"
            onClick={runHealthCheck}
            aria-label="Re-run health check"
            className="flex h-9 w-9 items-center justify-center rounded-xl text-teal-400 hover:bg-white/[0.06]"
          >
            <RefreshCw className={`h-4 w-4 ${running ? 'animate-spin' : ''}`} />
          </button>
        }
      >
        <div className="space-y-1.5">
          {rows.map((row) => (
            <button
              type="button"
              key={row.label}
              onClick={row.onClick}
              disabled={!row.onClick}
              className="block w-full rounded-xl border border-white/[0.08] bg-[#11151E] px-3.5 py-3 text-left text-xs disabled:cursor-default"
            >
              <div className="flex items-center justify-between">
                <span className="font-semibold text-slate-200">{row.label}</span>
                <span
                  className={`font-mono-code text-[11px] font-semibold ${
                    row.ok ? 'text-teal-400' : 'text-amber-400'
                  }`}
                >
                  {row.value}
                </span>
              </div>
              {row.detail ? (
                <p className="mt-1 text-[10px] leading-snug text-slate-400">{row.detail}</p>
              ) : null}
            </button>
          ))}
          {hint ? <p className="px-1 pt-1 text-[11px] text-slate-400">{hint}</p> : null}
        </div>
      </SettingsShell>
    );
  }

  if (activeBar) {
    const contentMap: Record<string, string[]> = {
      how_to_use: [
        '1. Talk: tap the round button at the bottom of Home and speak. Tap STOP to end.',
        '2. Chat: open CHAT and type, or tap the mic to speak your message.',
        '3. Open settings by voice: "ভয়েস সেটিং খোলো", "কানেকশন খোলো".',
        '4. Phone actions: "মাকে কল দাও", "হোয়াটসঅ্যাপে রাকিবকে মেসেজ দাও". ROSE always asks before it acts.',
        '5. Not working? Run HEALTH CHECK and fix the yellow rows.',
      ],
      app_info: [
        'ROSE is a mobile-only Bengali voice and chat assistant.',
        'Live voice, text chat, memory, and phone actions that always ask before acting.',
        'Help: if voice or chat stops, run HEALTH CHECK first.',
      ],
    };

    const lines = contentMap[activeBar.id] || [];

    return (
      <SettingsShell title={activeBar.title} onBack={() => onSelectSubpage(null)}>
        <div className="space-y-2.5 rounded-2xl border border-white/[0.08] bg-[#11151E] p-4">
          {lines.map((line, i) => (
            <p key={i} className="text-xs leading-relaxed text-slate-200">
              {line}
            </p>
          ))}
        </div>
        {activeBar.id === 'app_info' && <AppDeveloperCard />}
      </SettingsShell>
    );
  }

  return (
    <SettingsShell title={onOpenHowTo ? 'GUIDE · SET UP' : '01 ABOUT & GUIDE'} onBack={onBack}>
      <div className="space-y-1.5 pb-3">
        {bars.map((bar) => (
          <SettingsBar
            key={bar.id}
            badge={bar.num}
            title={bar.title}
            value={bar.value}
            onClick={() => onSelectSubpage(bar.id)}
            testId={`about-bar-${bar.id}`}
          />
        ))}
        {onOpenHowTo && <SettingsBar badge={String(bars.length + 1).padStart(2, '0')} title="HOW TO SET UP" value="VIDEOS" onClick={onOpenHowTo} testId="about-bar-how_to_setup" />}
      </div>
    </SettingsShell>
  );
};

interface PhoneControlPageProps {
  subpage: string | null;
  onSelectSubpage: (subpage: string | null) => void;
  onBack: () => void;
}

type PermissionItemId =
  | 'microphone'
  | 'camera'
  | 'contacts'
  | 'phone_calls'
  | 'sms'
  | 'notification_access'
  | 'tiya_accessibility'
  | 'display_over_apps'
  | 'battery_unrestricted';

// Nov 30 2026 (owner OK on the mockup): BASIC = one tap (ALLOW ALL), ADVANCED = only when needed, each with why
type PermRow = { id: PermissionItemId; label: string; why: string; icon: React.ComponentType<{ className?: string; strokeWidth?: number }>; tile: string };
const BASIC_PERMISSIONS: PermRow[] = [
  { id: 'microphone', label: 'Microphone', why: 'ROSE আপনার কথা শোনে', icon: Mic, tile: 'bg-[#6d5ef0]' },
  { id: 'camera', label: 'Camera', why: 'আপনি চাইলে ছবি দেখে বলে', icon: Camera, tile: 'bg-[#10b981]' },
  { id: 'contacts', label: 'Contacts', why: 'নাম বললে নম্বর খুঁজে কল দেয়', icon: Contact, tile: 'bg-[#2563eb]' },
  { id: 'phone_calls', label: 'Phone calls', why: 'আপনি বললে কল দেয়', icon: Phone, tile: 'bg-[#16a34a]' },
  { id: 'sms', label: 'SMS', why: 'মেসেজ লিখে দেয়, পাঠান আপনি', icon: MessageSquare, tile: 'bg-[#ea580c]' },
];
const ADVANCED_PERMISSIONS: PermRow[] = [
  { id: 'tiya_accessibility', label: 'ROSE Access', why: 'বললে অ্যাপ খোলা, গান চালানো', icon: Hand, tile: 'bg-[#db2777]' },
  { id: 'notification_access', label: 'Notification access', why: 'নতুন মেসেজ পড়ে শোনায়', icon: Bell, tile: 'bg-[#f59e0b]' },
  { id: 'display_over_apps', label: 'Display over apps', why: 'অন্য অ্যাপে ROSE-এর আলো দেখায়', icon: Layers, tile: 'bg-[#7c3aed]' },
  { id: 'battery_unrestricted', label: 'Battery', why: 'পেছনে থেকেও ROSE শুনতে পারে', icon: BatteryFull, tile: 'bg-[#65a30d]' },
];

export const PhoneControlPage: React.FC<PhoneControlPageProps> = ({
  subpage,
  onSelectSubpage,
  onBack,
}) => {
  const hasNativeBridge =
    typeof window !== 'undefined' && typeof window.TiyaNative?.run === 'function';

  const [micPerm, setMicPerm] = useState<'granted' | 'denied' | 'prompt' | 'unknown'>('unknown');
  const [camPerm, setCamPerm] = useState<'granted' | 'denied' | 'prompt' | 'unknown'>('unknown');
  const [nativeStatuses, setNativeStatuses] = useState<Record<string, string>>({});
  const [notice, setNotice] = useState('');

  useEffect(() => {
    if (navigator.permissions?.query) {
      navigator.permissions
        .query({ name: 'microphone' as PermissionName })
        .then((res) => setMicPerm(res.state))
        .catch(() => setMicPerm('unknown'));
      navigator.permissions
        .query({ name: 'camera' as PermissionName })
        .then((res) => setCamPerm(res.state))
        .catch(() => setCamPerm('unknown'));
    }
  }, []);

  // Real status from the Android app (refreshed when the user comes back from Android settings)
  useEffect(() => {
    if (!hasNativeBridge) return;
    const load = async () => {
      try {
        const raw = await window.TiyaNative!.run(JSON.stringify({ action: 'permission_status' }));
        const parsed = typeof raw === 'string' ? JSON.parse(raw) : raw;
        const map = (parsed?.permissions || parsed?.data || null) as Record<string, boolean> | null;
        if (!parsed?.success || !map) return;
        const next: Record<string, string> = {};
        for (const [k, v] of Object.entries(map)) next[k] = v ? 'Allowed' : 'Off';
        setNativeStatuses((prev) => ({ ...prev, ...next }));
        try {
          if (map.tiya_accessibility) window.localStorage.setItem('rose_access_was_on', '1');
        } catch {
          /* ignore */
        }
      } catch {
        /* older app without permission_status */
      }
    };
    void load();
    const onVis = () => {
      if (document.visibilityState === 'visible') void load();
    };
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, [hasNativeBridge]);

  const handleAllowPermission = async (id: PermissionItemId, label: string) => {
    setNotice('');

    if (id === 'microphone') {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        for (const track of stream.getTracks()) track.stop();
        setMicPerm('granted');
        setNotice('Microphone permission allowed.');
      } catch {
        setMicPerm('denied');
        setNotice('Microphone permission was denied.');
      }
      return;
    }

    if (id === 'camera') {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true });
        for (const track of stream.getTracks()) track.stop();
        setCamPerm('granted');
        setNotice('Camera permission allowed.');
      } catch {
        setCamPerm('denied');
        setNotice('Camera permission was denied. Allow it in the phone settings for ROSE.');
      }
      return;
    }

    // Dec 7 2026 (owner, Infinix: the Battery list did not show ROSE): ROSE's own App info opens (ROSE 38+), where
    // Battery › Unrestricted / Allow background activity is always there. LOCKED.
    if (id === 'battery_unrestricted' && hasNativeBridge && window.TiyaNative) {
      try {
        const raw = await window.TiyaNative.run(JSON.stringify({ action: 'open_app_info' }));
        const parsed = typeof raw === 'string' ? JSON.parse(raw) : raw;
        if (!(parsed?.via === 'unsupported' || /নেই|not (yet )?(supported|available)/i.test(String(parsed?.message || '')))) {
          setNotice('ROSE-এর App info খুলেছে: Battery (বা App battery usage) › Unrestricted / Allow background activity চালু করুন, তারপর ফিরে আসুন।');
          return;
        }
      } catch { /* older app: the old way below */ }
    }
    if (hasNativeBridge && window.TiyaNative) {
      try {
        const raw = await window.TiyaNative.run(
          JSON.stringify({ action: 'request_permission', permission: id }),
        );
        const parsed = typeof raw === 'string' ? JSON.parse(raw) : raw;
        const ok = Boolean(parsed?.success);
        const unsupported = parsed?.via === 'unsupported' || /নেই|not (yet )?(supported|available)/i.test(String(parsed?.message || ''));
        setNativeStatuses((prev) => ({
          ...prev,
          [id]: ok ? 'Allowed' : unsupported ? 'Next app update' : 'Pending',
        }));
        setNotice(
          unsupported
            ? `${label} comes with the next ROSE Android update.`
            : parsed?.message || (ok ? `${label} allowed.` : `Android settings opened. Turn on ${label} for ROSE, then come back.`),
        );
      } catch {
        setNotice(`Could not request ${label} on Android.`);
      }
      return;
    }

    setNotice('Phone control works in the ROSE Android app.');
  };

  // Dec 7 2026 14:46 (owner OK, Play review: "after ALLOW it can't be turned off"): an app can never switch its own
  // permission off — Android allows that only in its Settings. Tapping ✓ ON opens the exact Settings page for it. LOCKED.
  const handleTurnOff = async (id: PermissionItemId, label: string) => {
    setNotice('');
    if (!hasNativeBridge || !window.TiyaNative) {
      setNotice(`${label} বন্ধ করতে ব্রাউজারের ঠিকানার ঘরের বাঁয়ে 🔒 চিহ্ন চাপুন › Permissions।`);
      return;
    }
    if (id === 'phone_calls' || id === 'sms') {
      setNotice(id === 'sms'
        ? 'SMS-এর জন্য ROSE কোনো অনুমতি নেয় না: শুধু Messages খুলে লেখা তৈরি রাখে, পাঠান আপনি। বন্ধ করার কিছু নেই।'
        : 'কলের জন্য ROSE কোনো অনুমতি নেয় না: শুধু ডায়ালার খোলে, কল দেন আপনি। বন্ধ করার কিছু নেই।');
      return;
    }
    const run = async (action: object) => {
      const raw = await window.TiyaNative!.run(JSON.stringify(action));
      return (typeof raw === 'string' ? JSON.parse(raw) : raw) as { success?: boolean; via?: string; message?: string } | null;
    };
    try {
      if (id === 'microphone' || id === 'camera' || id === 'contacts' || id === 'battery_unrestricted') {
        const r = await run({ action: 'open_app_info' });
        if (r?.via === 'unsupported' || /নেই|not (yet )?(supported|available)/i.test(String(r?.message || ''))) {
          setNotice(`ফোনের Settings › Apps › ROSE › Permissions › ${label} › Don't allow।`);
        } else setNotice(`ROSE-এর App info খুলেছে: Permissions › ${label} › Don't allow চাপুন, তারপর ফিরে আসুন।`);
        return;
      }
      await run({ action: 'request_permission', permission: id }); // opens that permission's own Settings page
      setNotice(`${label}-এর সেটিং খুলেছে: ROSE বন্ধ করে ফিরে আসুন।`);
    } catch {
      setNotice(`ফোনের Settings থেকে ROSE-এর ${label} বন্ধ করুন।`);
    }
  };

  const getPermissionStatus = (id: PermissionItemId): { text: string; allowed: boolean } => {
    // ROSE Android app: the phone's own answer for the microphone and camera (the web view always says "prompt")
    if ((id === 'camera' || id === 'microphone') && hasNativeBridge && nativeStatuses[id]) {
      return nativeStatuses[id] === 'Allowed' ? { text: 'Allowed', allowed: true } : { text: 'Off', allowed: false };
    }
    if (id === 'camera') {
      if (camPerm === 'granted') return { text: 'Allowed', allowed: true };
      if (camPerm === 'denied') return { text: 'Blocked', allowed: false };
      return { text: 'Not set', allowed: false };
    }
    if (id === 'microphone') {
      if (micPerm === 'granted') return { text: 'Allowed', allowed: true };
      if (micPerm === 'denied') return { text: 'Blocked', allowed: false };
      return { text: 'Not set', allowed: false };
    }
    if (hasNativeBridge) {
      const st = nativeStatuses[id];
      if (st === 'Allowed') return { text: 'Allowed', allowed: true };
      return { text: st || 'Not set', allowed: false };
    }
    return { text: 'App only', allowed: false };
  };

  // Dec 7 2026 20:55 (owner OK, rose_memory_and_recipes_mockup): MY RECIPES — jobs ROSE learnt on this phone
  if (subpage === 'recipes') {
    return (
      <SettingsShell title="MY RECIPES" onBack={() => onSelectSubpage(null)}>
        <MyRecipes device="phone" />
      </SettingsShell>
    );
  }
  if (subpage === 'quick_actions') {
    const actionsList = [
      ...SUPPORTED_PHONE_ACTIONS_META.map((a) => ({
        label: a.label,
        status: hasNativeBridge ? 'Android' : 'App only',
      })),
      {
        label: 'Camera',
        status: hasNativeBridge ? 'Android' : 'App only',
      },
      {
        label: 'Flashlight',
        status: hasNativeBridge ? 'Android' : 'App only',
      },
    ];

    return (
      <SettingsShell title="QUICK ACTIONS" onBack={() => onSelectSubpage(null)}>
        <div className="space-y-1.5 pb-3">
          {!hasNativeBridge && (
            <p className="px-1 pb-1 text-[11px] text-slate-400">
              Phone control works in the ROSE Android app.
            </p>
          )}
          {actionsList.map((item) => (
            <div
              key={item.label}
              className="flex h-11 items-center justify-between gap-2 rounded-xl border border-white/[0.08] bg-[#11151E] px-3"
            >
              <span className="text-[11px] font-semibold text-slate-100">
                {item.label}
              </span>
              <span className="truncate text-[10px] text-slate-400">
                {item.status}
              </span>
            </div>
          ))}
        </div>
      </SettingsShell>
    );
  }

  return (
    <SettingsShell title="04 PHONE CONTROL" onBack={onBack}>
      <div className="space-y-3 pb-3">
        {!hasNativeBridge && (
          <p
            data-testid="phone-control-browser-note"
            className="px-1 text-[11.5px] font-medium text-teal-400"
          >
            Phone control works in the ROSE Android app.
          </p>
        )}

        <div className="flex gap-2.5 rounded-xl border border-teal-700/60 bg-teal-950/40 px-3 py-2.5">
          <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-teal-300" />
          <p className="text-[11.5px] font-medium leading-relaxed text-teal-100">
            ROSE আপনার টাকা, পাসওয়ার্ড বা ব্যাংক অ্যাপ কখনো ছোঁয় না। ব্যাংক অ্যাপ খুললে ROSE নিজে বন্ধ হয়ে যায়। যেকোনো অনুমতি যেকোনো সময় বন্ধ করা যায়।
          </p>
        </div>

        {/* 🔒 Dec 7 2026 12:35 (owner OK, rose_access_restricted_guide_mockup): Xiaomi / Realme / Vivo… block ROSE Access for an
            APK from the website ("Restricted setting") — a 3-step guide + a button to ROSE's App info (ROSE 38: access_restricted) */}
        {hasNativeBridge && !getPermissionStatus('tiya_accessibility').allowed &&
          (nativeStatuses.access_restricted === 'Allowed' || (nativeStatuses.tiya_accessibility === 'Pending' && !/samsung|SM-[A-Z]/i.test(navigator.userAgent))) && (
          <div data-testid="access-restricted-guide" className="rounded-2xl border-2 border-orange-500 bg-white p-3 text-slate-800">
            <p className="text-[14px] font-extrabold text-orange-700">🔒 ROSE Access বন্ধ করে রেখেছে ফোন</p>
            <p className="mt-1 text-[12.5px] leading-relaxed">ওয়েবসাইট থেকে নামানো অ্যাপে Android নিজে এই সুইচ আটকে রাখে। একবার খুলে দিলেই চলবে।</p>
            <ol className="mt-2 space-y-1.5 text-[12.5px] leading-relaxed">
              <li className="flex gap-2"><span className="shrink-0 rounded-md bg-orange-100 px-1.5 font-bold text-orange-700">1</span><span>নিচের বাটনে চাপুন — ROSE-এর App info খুলবে</span></li>
              <li className="flex gap-2"><span className="shrink-0 rounded-md bg-orange-100 px-1.5 font-bold text-orange-700">2</span><span>উপরে ডান কোণে ⋮ চাপুন › <b>Allow restricted settings</b> › ফোনের PIN দিন</span></li>
              <li className="flex gap-2"><span className="shrink-0 rounded-md bg-orange-100 px-1.5 font-bold text-orange-700">3</span><span>ROSE-এ ফিরে <b>ROSE Access › ALLOW</b> চাপুন</span></li>
            </ol>
            <button
              type="button"
              onClick={async () => {
                try {
                  const raw = await window.TiyaNative!.run(JSON.stringify({ action: 'open_app_info' }));
                  const parsed = typeof raw === 'string' ? JSON.parse(raw) : raw;
                  if (parsed?.via === 'unsupported' || /নেই|not (yet )?(supported|available)/i.test(String(parsed?.message || ''))) setNotice('ফোনের Settings › Apps › ROSE খুলুন, তারপর ⋮ › Allow restricted settings।');
                } catch { setNotice('ফোনের Settings › Apps › ROSE খুলুন, তারপর ⋮ › Allow restricted settings।'); }
              }}
              className="mt-3 h-10 w-full rounded-xl bg-orange-600 text-[12px] font-extrabold tracking-wide text-white active:scale-[0.99]"
            >
              OPEN ROSE APP INFO
            </button>
            <p className="mt-2 text-[11px] leading-relaxed text-slate-500">⋮ মেনুতে লেখাটা না পেলে আগে একবার ROSE Access চালু করার চেষ্টা করুন, তারপর আবার দেখুন।</p>
          </div>
        )}

        {[{ key: 'basic', title: 'BASIC · এক চাপে', rows: BASIC_PERMISSIONS }, { key: 'advanced', title: 'ADVANCED · দরকার হলে', rows: nativeStatuses.access_available === 'Off' ? ADVANCED_PERMISSIONS.filter((r) => r.id !== 'tiya_accessibility') : ADVANCED_PERMISSIONS /* 🔒 Dec 15 2026: Play build has no ROSE Access */ }].map((grp) => (
          <div key={grp.key} className="space-y-1.5">
            <div className="rose-grp flex items-center gap-2 px-1">
              <span className="h-3.5 w-[3px] bg-pink-400" />
              <span className="flex-1 text-[10px] font-semibold tracking-wider text-slate-400">{grp.title}</span>
              <span className="rounded-full bg-white/[0.06] px-2 text-[10px] text-slate-400">{grp.rows.length}</span>
            </div>
            {/* Dec 2 2026 8:10 AM (owner): every permission is its own bar, like the website admin bars */}
            <div className="space-y-2">
              {grp.rows.map((perm) => {
                const status = getPermissionStatus(perm.id);
                const Icon = perm.icon;
                return (
                  <div
                    key={perm.id}
                    data-testid={`permission-row-${perm.id}`}
                    className="perm-bar flex min-h-[64px] items-center gap-3 rounded-2xl border border-slate-200 bg-white px-3 py-2 shadow-[0_3px_10px_rgba(15,23,42,.07)]"
                  >
                    <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl shadow-md ${perm.tile}`}>
                      <Icon className="h-6 w-6 text-white" strokeWidth={2.4} />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="perm-t truncate text-[13.5px] font-extrabold">{perm.label}</p>
                      <p className="perm-w truncate text-[11px]">{perm.why}</p>
                    </div>
                    {status.allowed ? (
                      <button
                        type="button"
                        onClick={() => handleTurnOff(perm.id, perm.label)}
                        className="flex shrink-0 flex-col items-center gap-0.5 active:scale-[0.98]"
                        aria-label={`${perm.label} is on, tap to turn off`}
                      >
                        <span className="perm-ok flex h-7 items-center gap-1 rounded-md px-2.5 text-[10.5px] font-extrabold tracking-wide">✓ ON</span>
                        <span className="text-[9.5px] text-slate-400">tap to turn off</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleAllowPermission(perm.id, perm.label)}
                        className="h-7 shrink-0 rounded-lg bg-teal-600 px-2.5 text-[10px] font-semibold tracking-wide text-white hover:bg-teal-500 active:scale-[0.98]"
                      >
                        ALLOW
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
            {grp.key === 'basic' && BASIC_PERMISSIONS.some((p) => !getPermissionStatus(p.id).allowed) && (
              <button
                type="button"
                onClick={async () => {
                  for (const p of BASIC_PERMISSIONS) {
                    if (!getPermissionStatus(p.id).allowed) await handleAllowPermission(p.id, p.label);
                  }
                }}
                className="h-10 w-full rounded-xl bg-teal-600 text-[11px] font-semibold tracking-[0.12em] text-white hover:bg-teal-500 active:scale-[0.99]"
              >
                ALLOW ALL
              </button>
            )}
            {grp.key === 'advanced' && hasNativeBridge && !getPermissionStatus('tiya_accessibility').allowed && (
              <p className="px-1 text-[10.5px] leading-relaxed text-slate-400">
                ROSE ধূসর দেখালে: Settings › Apps › ROSE › ⋮ › Allow restricted settings, তারপর আবার ALLOW।
              </p>
            )}
          </div>
        ))}
        <p className="px-1 text-center text-[10.5px] text-slate-500">ADVANCED অনুমতি না দিলেও ভয়েস আর চ্যাট চলবে</p>

        {notice && (
          <p className="rounded-xl border border-teal-500/25 bg-teal-500/10 px-3 py-2 text-[11px] text-teal-300">
            {notice}
          </p>
        )}

        {/* QUICK ACTIONS section */}
        <div className="space-y-1.5 pt-1">
          <p className="px-1 text-[10px] font-semibold tracking-wider text-slate-400 uppercase">
            ACTIONS
          </p>
          <SettingsBar
            badge="01"
            title="QUICK ACTIONS"
            value="8 actions"
            onClick={() => onSelectSubpage('quick_actions')}
            testId="phone-bar-quick_actions"
          />
          <SettingsBar
            badge="02"
            title="MY RECIPES"
            value="SHOW ONCE · ROSE REPEATS"
            onClick={() => onSelectSubpage('recipes')}
            testId="phone-bar-recipes"
          />
        </div>
      </div>
    </SettingsShell>
  );
};

/** DEVELOPERS in About ROSE: same list as the website (Admin → 20 DEVELOPERS). */
const AppDeveloperCard: React.FC = () => {
  const devs = useDevelopers();
  if (!devs) return null;
  return (
    <div className="mt-2 space-y-1.5">
      <p className="px-1 pt-1 text-[10px] font-semibold tracking-wider text-slate-400">DEVELOPERS</p>
      {devs.map((d) => (
        <a
          key={d.id}
          href={`/developers#${d.slug || d.id}`}
          target="_blank"
          rel="noreferrer"
          className="flex items-center gap-3 rounded-[4px] border border-white/[0.08] bg-[#11151E] p-2.5"
        >
          <img src={d.photo_url || '/tiya-avatar.png?v=4'} alt="" className="h-12 w-12 rounded-[4px] object-cover" />
          <span className="min-w-0 flex-1">
            <span className="block truncate text-sm font-bold text-white">{d.full_name}</span>
            <span className="block truncate text-[11px] text-slate-400">{d.title || 'Developer'}</span>
          </span>
          <span className="text-[10px] font-bold tracking-wider text-teal-300">PROFILE →</span>
        </a>
      ))}
    </div>
  );
};
