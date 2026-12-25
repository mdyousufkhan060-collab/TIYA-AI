/**
 * LOCKED (owner MD YOUSUF KHAN, Nov 30 2026 — approved Beta-mockup):
 * - HelpFeedbackPage: Settings › 08 HELP & FEEDBACK — REPORT A PROBLEM (same sheet as the chat ⚑), JOIN TESTER GROUP
 *   (Messenger, link from Admin), ROSE SUPPORT (call / WhatsApp).
 * - AppUpdatePage: Settings › 09 APP UPDATE — this phone's version, the newest one, WHAT'S NEW, UPDATE NOW / CHECK.
 * - UpdatePopup: once per new version, when ROSE opens on Android and a newer APK is set in Admin (LATER hidden if urgent).
 * - AdminBeta: Admin › BETA & UPDATE — version, APK link, notes, urgent, tester group link + numbers.
 * Its own file, so nothing else changes it.
 */
import React, { useCallback, useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { ReportSheet } from '../ReportSheet';
import { SettingsShell, SettingsBar } from '../settings/SettingsShell';
import { RoseSupportView } from '../site/RoseSupportView';
import { AdminBrandPage } from '../admin/AdminBrandPage';
import { AdminAppCount } from '../site/AppCount';
import { appVersion, BetaInfo, isAndroidApp, loadBeta, newer, openApk, updateLabel } from './BetaShared';
import { useUpdateProgress } from './useUpdateProgress';
import { loadPc, openPcStore, PcInfo, usePcVersion } from './PcUpdate';

export const HelpFeedbackPage: React.FC<{ onBack: () => void }> = ({ onBack }) => {
  const [report, setReport] = useState(false);
  const [support, setSupport] = useState(false);
  const [site, setSite] = useState(false);
  const [b, setB] = useState<BetaInfo | null>(null);
  useEffect(() => { void loadBeta().then(setB); }, []);
  return (
    <SettingsShell title="SUPPORT · CONTACT" onBack={onBack}>
      <div className="space-y-1.5 pb-4">
        <SettingsBar badge="01" title="REPORT A PROBLEM" value="SCREEN · PHONE" onClick={() => setReport(true)} testId="help-report" />
        <p className="px-1 pb-1 text-[11px] text-slate-500 dark:text-slate-400">লিখে পাঠান — সরাসরি ROSE টিমের কাছে যায়, উত্তর নোটিফিকেশনে আসে।</p>
        {b?.group ? (
          <>
            <SettingsBar badge="02" title="JOIN TESTER GROUP" value="MESSENGER" onClick={() => { window.location.href = b.group; }} testId="help-group" />
            <p className="px-1 pb-1 text-[11px] text-slate-500 dark:text-slate-400">ROSE Beta Testers BD — গ্রুপে সবাই আপনার নাম দেখতে পাবে।</p>
          </>
        ) : (
          <p className="px-1 pb-1 text-[11px] text-slate-500 dark:text-slate-400">টেস্টার গ্রুপ শিগগির আসছে।</p>
        )}
        <SettingsBar badge={b?.group ? '03' : '02'} title="ROSE SUPPORT" value="CALL · WHATSAPP" onClick={() => setSupport((v) => !v)} testId="help-support" />
        {support && <RoseSupportView />}
        {/* 🔒 Dec 4 2026 11:01 (owner OK): the MYROSEBD.COM · CONTACT card lives here now (one SUPPORT · CONTACT bar) */}
        <SettingsBar badge={b?.group ? '04' : '03'} title="MYROSEBD.COM · CONTACT" value="WEBSITE" onClick={() => setSite((v) => !v)} testId="help-site" />
        {site && <AdminBrandPage />}
      </div>
      <ReportSheet open={report} onClose={() => setReport(false)} page="help_feedback" />
    </SettingsShell>
  );
};

/** Nov 30 2026 (owner): UPDATE NOW fills up with the download % (Android app 12.0.3+), then opens the installer */
const UpdateButton: React.FC<{ apk: string; version: string }> = ({ apk, version }) => {
  const p = useUpdateProgress();
  // Dec 6 2026 (owner: "UPDATING 0%" stuck on some phones — their Android Download Manager never starts): after 45 s at
  // 0% the button opens again and the APK downloads in the phone's own browser (works in every old ROSE too).
  // ROSE 37+ also switches to her own download by herself (AppUpdater.kt).
  const [stuck, setStuck] = useState(false);
  useEffect(() => {
    setStuck(false);
    if (p.state !== 'downloading' || p.pct > 0) return;
    const t = setTimeout(() => setStuck(true), 45000);
    return () => clearTimeout(t);
  }, [p.state, p.pct]);
  const viaBrowser = () => {
    const u = apk.replace(/^https:\/\/(www\.)?myrosebd\.com\//, 'https://go.myrosebd.com/');
    try { window.location.href = u; } catch { /* ignore */ }
  };
  if (stuck) {
    return (
      <>
        <button type="button" onClick={viaBrowser} className="h-11 w-full bg-amber-600 text-[12px] font-extrabold tracking-[0.12em] text-white" data-testid="update-browser">DOWNLOAD IN BROWSER</button>
        <span className="mt-1 block text-center text-[11.5px] font-bold text-amber-600">এই ফোনে আপডেট আটকে গেছে — ব্রাউজারে নামবে, তারপর নোটিফিকেশন থেকে Install চাপুন</span>
      </>
    );
  }
  const mb = (p as { mb?: number }).mb;
  const note = p.state === 'downloading' ? `আপডেট নামছে${mb ? ` (${mb} MB)` : ''}… ROSE বন্ধ করবেন না` : p.state === 'downloaded' || p.state === 'installing' ? 'নামা শেষ — Install চাপুন' : '';
  const label = updateLabel(p) || 'UPDATE NOW';
  const pct = p.state === 'downloading' ? p.pct : p.state ? 100 : 0;
  return (
    <>
    <button
      type="button"
      onClick={() => openApk(apk, version)}
      disabled={p.state === 'downloading'}
      className="relative h-11 w-full overflow-hidden bg-cyan-900 text-[12px] font-extrabold tracking-[0.12em] text-white"
    >
      <span className="absolute inset-y-0 left-0 bg-cyan-600 transition-[width] duration-300" style={{ width: p.state ? `${pct}%` : '100%' }} />
      {/* Dec 2 2026 22:18 (owner): a clear sign that the update is going on — spinning arrows while it downloads */}
      <span className="relative inline-flex items-center gap-2">
        {p.state === 'downloading' && <span className="inline-block animate-spin text-[15px] leading-none">⟳</span>}
        {p.state === 'downloading' ? `UPDATING ${p.pct}%` : label}
      </span>
    </button>
    {note && <span className="mt-1 block text-center text-[11.5px] font-bold text-cyan-600">{note}</span>}
    </>
  );
};

/** 🔒 Dec 9 2026 (owner OK): APP UPDATE on the ROSE PC app — this PC's version, the Store's, PC notes, ONE button at the bottom */
const PcAppUpdate: React.FC<{ onBack: () => void; mine: string }> = ({ onBack, mine }) => {
  const [p, setP] = useState<PcInfo | null>(null);
  const [busy, setBusy] = useState(false);
  const check = useCallback(async () => { setBusy(true); setP(await loadPc()); setBusy(false); }, []);
  useEffect(() => { void check(); }, [check]);
  const has = Boolean(p?.version && newer(p.version, mine));
  return (
    <SettingsShell title="APP UPDATE" onBack={onBack}>
      <div className="space-y-3 pb-4" data-testid="pc-app-update">
        <div className="grid grid-cols-2 gap-2 text-center">
          <div className="border border-slate-300 py-3 dark:border-white/15">
            <b className="block text-lg text-cyan-500">{mine}</b>
            <span className="text-[10px] font-bold tracking-[0.12em] text-slate-500">THIS PC</span>
          </div>
          <div className="border border-slate-300 py-3 dark:border-white/15">
            <b className="block text-lg" style={{ color: has ? '#fbbf24' : '#34d399' }}>{p?.version || mine}</b>
            <span className="text-[10px] font-bold tracking-[0.12em] text-slate-500">STORE</span>
          </div>
        </div>
        {p && (has
          ? <p className="text-[12.5px] font-bold text-amber-500">🆕 নতুন সংস্করণ {p.version} এসেছে — নিচের UPDATE NOW চাপুন, Microsoft Store খুলবে, সেখানে Update চাপুন।</p>
          : <p className="text-[12.5px] font-bold text-emerald-500">✓ ROSE PC নতুন সংস্করণে আছে।</p>)}
        {p?.notes && (
          <div className="border-l-4 border-cyan-500 bg-cyan-500/10 px-3 py-2 text-[12.5px] leading-relaxed text-slate-700 dark:text-slate-200">
            <b className="text-[11px] tracking-[0.12em] text-cyan-600 dark:text-cyan-300">WHAT&apos;S NEW (PC)</b>
            <p className="mt-1 whitespace-pre-line">{p.notes}</p>
          </div>
        )}
        <button type="button" data-testid="pc-update-btn" disabled={busy} onClick={() => openPcStore()} className={`h-11 w-full text-[12px] font-extrabold tracking-[0.12em] ${has ? 'bg-amber-500 text-black' : 'border border-slate-300 text-slate-700 dark:border-white/15 dark:text-slate-200'}`}>{has ? `UPDATE NOW · ${p?.version}` : 'OPEN MICROSOFT STORE'}</button>
      </div>
    </SettingsShell>
  );
};

export const AppUpdatePage: React.FC<{ onBack: () => void }> = ({ onBack }) => {
  const pcVer = usePcVersion();
  if (pcVer) return <PcAppUpdate onBack={onBack} mine={pcVer} />;
  return <AppUpdateOther onBack={onBack} />;
};

const AppUpdateOther: React.FC<{ onBack: () => void }> = ({ onBack }) => {
  const [b, setB] = useState<BetaInfo | null>(null);
  const [busy, setBusy] = useState(false);
  const mine = appVersion();
  const android = isAndroidApp();
  const check = useCallback(async () => {
    setBusy(true);
    setB(await loadBeta());
    setBusy(false);
  }, []);
  useEffect(() => { void check(); }, [check]);
  const has = Boolean(b?.version && android && newer(b.version, mine || '0'));
  return (
    <SettingsShell title="APP UPDATE" onBack={onBack}>
      <div className="space-y-3 pb-4">
        {/* 🔒 Dec 4 2026 11:01 (owner OK): on PC the ROSE PC version card shows here (it left the menu) */}
        {!android && <UpdateNotice />}
        <div className="grid grid-cols-2 gap-2 text-center">
          <div className="border border-slate-300 py-3 dark:border-white/15">
            <b className="block text-lg text-cyan-500">{android ? mine || '—' : 'WEB'}</b>
            <span className="text-[10px] font-bold tracking-[0.12em] text-slate-500">THIS PHONE</span>
          </div>
          <div className="border border-slate-300 py-3 dark:border-white/15">
            <b className="block text-lg" style={{ color: has ? '#fbbf24' : '#34d399' }}>{b?.version || '—'}</b>
            <span className="text-[10px] font-bold tracking-[0.12em] text-slate-500">NEWEST</span>
          </div>
        </div>
        {b?.notes && (
          <div className="border-l-4 border-cyan-500 bg-cyan-500/10 px-3 py-2 text-[12.5px] leading-relaxed text-slate-700 dark:text-slate-200">
            <b className="text-[11px] tracking-[0.12em] text-cyan-600 dark:text-cyan-300">WHAT&apos;S NEW</b>
            <p className="mt-1 whitespace-pre-line">{b.notes}</p>
          </div>
        )}
        {!android && <p className="text-[12px] text-slate-500">ওয়েবে ROSE সবসময় নতুন সংস্করণে চলে। ফোনের অ্যাপ নিতে myrosebd.com/beta খুলুন।</p>}
        {android && !has && b && <p className="text-[12.5px] font-bold text-emerald-500">✓ ROSE নতুন সংস্করণে আছে।</p>}
        {has && (
          <UpdateButton apk={b!.apk} version={b!.version} />
        )}
        <button type="button" disabled={busy} onClick={() => void check()} className="h-10 w-full border border-slate-300 text-[11.5px] font-extrabold tracking-[0.12em] text-slate-700 dark:border-white/15 dark:text-slate-200">{busy ? 'CHECKING…' : 'CHECK FOR UPDATE'}</button>
        {android && <p className="text-[11px] text-slate-500">{(window as unknown as { TiyaNative?: { updateApp?: unknown } }).TiyaNative?.updateApp ? 'UPDATE NOW চাপলে এখানেই কত % নামছে দেখাবে, তারপর Install চাপুন। প্রথমবার ফোন "Install unknown apps"-এর অনুমতি চাইতে পারে।' : 'এই সংস্করণে UPDATE NOW চাপলে ফোনের ব্রাউজারে নামবে (উপরের নোটিফিকেশনে % দেখাবে), নামা শেষে ফাইলে চাপ দিয়ে Install করুন। 12.0.3 থেকে এখানেই % দেখাবে।'}</p>}
      </div>
    </SettingsShell>
  );
};

/** LOCKED (owner, Dec 2 2026 22:06): the update message at the very bottom of Settings (phone and PC), always there:
 *  phone app with a newer APK → NEW UPDATE + UPDATE NOW (even after LATER); otherwise ✓ up to date + WHAT'S NEW. */
export const UpdateNotice: React.FC = () => {
  const [b, setB] = useState<BetaInfo | null>(null);
  const [open, setOpen] = useState(false);
  const [pcVer, setPcVer] = useState('');
  const [pcStore, setPcStore] = useState<PcInfo | null>(null);
  useEffect(() => { void loadBeta().then(setB); }, []);
  useEffect(() => { if (pcVer) void loadPc().then(setPcStore); }, [pcVer]);
  // Dec 2 2026 22:58 (owner): the ROSE Windows app shows its OWN version (not the phone app's); a browser says WEB
  useEffect(() => {
    const app = (window as unknown as { __TAURI__?: { app?: { getVersion?: () => Promise<string> } } }).__TAURI__?.app;
    if (app?.getVersion) void app.getVersion().then((v) => setPcVer(String(v || ''))).catch(() => undefined);
  }, []);
  // 🔒 Dec 9 2026 (owner OK): on the PC the notice compares with the Store version and has ONE UPDATE NOW button
  if (pcVer) {
    const pcHas = Boolean(pcStore?.version && newer(pcStore.version, pcVer));
    return (
      <div data-testid="update-notice" className={`rounded-2xl border-2 p-3 ${pcHas ? 'border-amber-400 bg-amber-50' : 'border-emerald-300 bg-white'}`}>
        <b className={`block text-[13px] tracking-wide ${pcHas ? 'text-amber-700' : 'text-emerald-700'}`}>{pcHas ? `🆕 NEW UPDATE · ROSE PC ${pcStore!.version}` : `✅ ROSE PC · ${pcVer}`}</b>
        <span className="block text-[11.5px] text-slate-500">{pcHas ? 'নিচের UPDATE NOW চাপুন — Microsoft Store খুলবে, সেখানে Update চাপুন।' : 'পিসির ROSE নতুন সংস্করণে আছে।'}</span>
        {pcHas && pcStore?.notes && <p className="mt-2 whitespace-pre-line border-t border-slate-200 pt-2 text-[12.5px] leading-relaxed text-slate-700">{pcStore.notes}</p>}
        {pcHas && <button type="button" onClick={() => openPcStore()} className="mt-2 h-10 w-full bg-amber-500 text-[11.5px] font-extrabold tracking-[0.12em] text-black">UPDATE NOW · {pcStore!.version}</button>}
      </div>
    );
  }
  if (!b || !b.version) return null;
  const android = isAndroidApp();
  const mine = appVersion();
  const has = Boolean(android && b.apk && newer(b.version, mine || '0'));
  return (
    <div data-testid="update-notice" className={`rounded-2xl border-2 p-3 ${has ? 'border-amber-400 bg-amber-50' : 'border-emerald-300 bg-white'}`}>
      <button type="button" onClick={() => setOpen((v) => !v)} className="flex w-full items-center gap-2 text-left">
        <span className="text-[18px]">{has ? '🆕' : '✅'}</span>
        <span className="min-w-0 flex-1">
          <b className={`block text-[13px] tracking-wide ${has ? 'text-amber-700' : 'text-emerald-700'}`}>{has ? `NEW UPDATE · ${b.version}` : android ? `ROSE UP TO DATE · ${mine || b.version}` : `ROSE WEB · সবসময় সর্বশেষ (ফোনের অ্যাপ ${b.version})`}</b>
          <span className="block text-[11.5px] text-slate-500">{has ? 'নতুন সংস্করণ এসেছে — নিচে UPDATE NOW চাপুন' : 'নতুন কী এসেছে দেখতে চাপুন'}</span>
        </span>
        <span className="text-slate-400">{open || has ? '⌃' : '⌄'}</span>
      </button>
      {(open || has) && b.notes && <p className="mt-2 whitespace-pre-line border-t border-slate-200 pt-2 text-[12.5px] leading-relaxed text-slate-700"><b className="text-[11px] tracking-[0.12em] text-cyan-700">WHAT&apos;S NEW</b><br />{b.notes}</p>}
      {has && <div className="mt-2"><UpdateButton apk={b.apk} version={b.version} /></div>}
    </div>
  );
};

/** shown when ROSE (Android) opens and a newer APK is set; LATER hides it until the next version (not when urgent) */
export const UpdatePopup: React.FC = () => {
  const [b, setB] = useState<BetaInfo | null>(null);
  const [gone, setGone] = useState(false);
  useEffect(() => {
    if (!isAndroidApp()) return;
    void loadBeta().then(setB);
  }, []);
  if (!b || gone || !b.version || !b.apk || !newer(b.version, appVersion() || '0')) return null;
  let skipped = '';
  try { skipped = localStorage.getItem('rose_update_later') || ''; } catch { /* ignore */ }
  if (!b.force && skipped === b.version) return null;
  return (
    <div className="fixed inset-0 z-[90] flex items-end justify-center bg-black/60 p-4 sm:items-center" data-testid="update-popup">
      <div className="w-full max-w-sm border border-cyan-500 bg-[#0f1a2e] p-4 text-white">
        <b className="text-[12.5px] tracking-[0.14em] text-cyan-300">NEW UPDATE · {b.version}</b>
        {b.notes && <p className="mt-2 whitespace-pre-line text-[12.5px] leading-relaxed text-slate-200">{b.notes}</p>}
        <div className="mt-3"><UpdateButton apk={b.apk} version={b.version} /></div>
        {!b.force && (
          <button type="button" onClick={() => { try { localStorage.setItem('rose_update_later', b.version); } catch { /* ignore */ } setGone(true); }} className="mt-1 h-9 w-full text-[11.5px] font-bold text-slate-400">LATER</button>
        )}
      </div>
    </div>
  );
};

export const AdminBeta: React.FC = () => {
  const [f, setF] = useState<BetaInfo>({ version: '', apk: '', notes: '', force: false, group: '' });
  const [pc, setPc] = useState<PcInfo>({ version: '', notes: '' });
  useEffect(() => { void loadPc().then(setPc); }, []);
  const [st, setSt] = useState<Record<string, number> | null>(null);
  const [msg, setMsg] = useState('');
  useEffect(() => {
    void loadBeta(true).then((b) => {
      setF(b);
      void supabase.rpc('admin_beta_stats', { p_version: b.version }).then(({ data }) => setSt((data as Record<string, number>) || null));
    });
  }, []);
  const save = async () => {
    if (f.apk && !/^https:\/\/\S+$/.test(f.apk)) return setMsg('APK link must start with https://');
    if (f.group && !/^https:\/\/\S+$/.test(f.group)) return setMsg('Group link must start with https://');
    const now = new Date().toISOString();
    const rows = [
      { key: 'beta_version', value: f.version.trim(), updated_at: now },
      { key: 'beta_apk_url', value: f.apk.trim(), updated_at: now },
      { key: 'beta_notes', value: f.notes, updated_at: now },
      { key: 'beta_force', value: f.force, updated_at: now },
      { key: 'tester_group_url', value: f.group.trim(), updated_at: now },
      { key: 'pc_version', value: pc.version.trim(), updated_at: now },
      { key: 'pc_notes', value: pc.notes, updated_at: now },
    ];
    const { error } = await supabase.from('site_settings').upsert(rows);
    setMsg(error ? error.message : 'SAVED ✓ — every ROSE app sees it now.');
  };
  const inp = 'h-10 w-full border border-slate-300 bg-white px-3 text-[13px] text-slate-900 dark:border-white/15 dark:bg-[#0b1220] dark:text-white';
  const lbl = 'mb-1 mt-2 block text-[10.5px] font-bold tracking-[0.14em] text-slate-500 dark:text-slate-400';
  return (
    <div className="space-y-1 pb-6">
      {st && (
        <div className="mb-2 grid grid-cols-4 gap-1.5 text-center text-[9.5px] font-bold text-slate-500">
          {([['UPDATE TAPS', st.downloads, '#22d3ee'], ['REPORTS OPEN', st.reports_open, '#f87171'], ['ON THIS VERSION', st.on_version, '#34d399'], ['ANDROID USERS', st.android_users, '#a78bfa']] as Array<[string, number, string]>).map(([t, n, c]) => (
            <div key={t} className="border border-slate-300 py-2 dark:border-white/15"><b className="block text-[17px]" style={{ color: c }}>{n ?? 0}</b>{t}</div>
          ))}
        </div>
      )}
      <AdminAppCount />
      <span className={lbl}>NEWEST VERSION (e.g. 1.0.3)</span>
      <input className={inp} value={f.version} onChange={(e) => setF({ ...f, version: e.target.value })} />
      <span className={lbl}>APK LINK (Hostinger)</span>
      <input className={inp} placeholder="https://www.myrosebd.com/beta/rose-1.0.3.apk" value={f.apk} onChange={(e) => setF({ ...f, apk: e.target.value })} />
      <span className={lbl}>WHAT&apos;S NEW (users see it)</span>
      <textarea className={inp + ' h-24 py-2'} value={f.notes} onChange={(e) => setF({ ...f, notes: e.target.value })} />
      <label className="mt-2 flex items-center gap-2 text-[12.5px] font-bold text-slate-800 dark:text-slate-100">
        <input type="checkbox" checked={f.force} onChange={(e) => setF({ ...f, force: e.target.checked })} /> URGENT UPDATE (no LATER button)
      </label>
      <span className={lbl}>MESSENGER TESTER GROUP LINK</span>
      <input className={inp} placeholder="https://m.me/j/..." value={f.group} onChange={(e) => setF({ ...f, group: e.target.value })} />
      <span className={lbl}>ROSE PC · STORE VERSION (e.g. 1.7.3) — set it when the Store has published it</span>
      <input className={inp} value={pc.version} onChange={(e) => setPc({ ...pc, version: e.target.value })} data-testid="admin-pc-version" />
      <span className={lbl}>ROSE PC · WHAT&apos;S NEW (PC users see it)</span>
      <textarea className={inp + ' h-20 py-2'} value={pc.notes} onChange={(e) => setPc({ ...pc, notes: e.target.value })} />
      <button type="button" onClick={() => void save()} className="mt-3 h-10 w-full bg-emerald-700 text-[11.5px] font-extrabold tracking-[0.12em] text-white">SAVE</button>
      {msg && <p className="text-[12px] font-bold text-teal-600 dark:text-teal-300">{msg}</p>}
      <p className="pt-2 text-[11px] text-slate-500">নতুন APK বানানো হলে: Hostinger-এ ফাইল রাখুন → এখানে নম্বর আর লিংক দিয়ে SAVE। সবার ROSE অ্যাপে UPDATE দেখাবে। গ্রুপের লিংক দিলে HELP & FEEDBACK, ROSE SUPPORT আর /beta পাতায় JOIN বোতাম আসবে।</p>
    </div>
  );
};
