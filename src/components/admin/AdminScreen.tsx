import { AccountCard } from '../ui/AccountCard';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Bell,
  ChevronLeft,
  ChevronRight,
  Loader2,
  LogOut,
  RefreshCw,
  Search,
  Send,
  Shield,
  Users,
  BarChart3,
  Wrench,
} from 'lucide-react';
import { supabase } from '../../lib/supabase';
import {
  AdminStats,
  ErrorLogEntry,
  TiyaSettings,
  UserProfile,
  VoiceState,
} from '../../types/tiya';
import { calculateAge, computePaidUntilIso } from '../../utils/authErrors';
import { DeveloperToolsPage } from '../settings/DeveloperPrivacyPages';
import { PremiumGrantCard } from './PremiumGrantCard';
import { AdminGiftCodesPage, AdminIncomePage, AdminPaymentsPage, AdminPlansPage } from './AdminSalesPages';
import { AdminGivePremiumPage, AdminLoginActivityPage, ForceLogoutButton } from './AdminUserControl';
import { AdminDeveloperProfilePage } from './AdminDeveloperProfilePage';
import { AdminBusinessesPage, AdminTeamActivityPage } from './AdminBusinessPages';
import { UserAvatar } from './UserAvatar';
import { AdminReportsPage } from './AdminReportsPage';
import { TeamChecklist } from '../settings/TeamChecklist';
import { AdminVideosPage, AdminGuidePage } from './AdminGuideVideos';
import { AdminWebsiteBuilderDemo } from './AdminWebsiteBuilderDemo';
import { AllSiteVisitors } from '../workspace/VisitorsTab';
import { AdminTeamIdeas } from '../team/TeamIdeas';
import { AdminAiHealth, useAiHealthBadge } from './AdminAiHealth';
import { AdminShopBanners } from './AdminShopBanners';
import { HeartPulse } from 'lucide-react';
import { BarInfo } from '../settings/BarInfo';
import { helpForAdmin } from '../../utils/barHelp';
import { usePanelLight } from '../../hooks/usePanelLight';
import { AdminWebsiteAccessPage } from './AdminWebsiteAccessPage';
import { AdminSmsPage } from './AdminSmsPage';
import { AdminBrandCard, AdminBrandPage, AdminSiteSwitchesPage } from './AdminBrandPage';
import { AdminAutoPilot } from './AdminAutoPilot';
import { AdminSiteReviews } from './AdminSiteReviews';
import { AdminDeletionRequestsPage, AdminOverviewTiles } from './AdminSystemPages';
import { AdminAiKeyPage } from './AdminAiKeyPage';
import { AdminAppYearly } from '../premium/AdminAppYearly';
import { AdminExtSites } from '../premium/ConnectSites';
import { AdminBeta } from '../beta/BetaPages';
import { AdminHubGroup as HubGroupBase, HUB_ICONS, type HubRow } from './AdminHubList';
import { AdminSiteStudio } from './AdminSiteStudio';
import { AdminSupportOpen, StorePanel } from '../workspace/StorePanel';
import { AdminCustomers } from './AdminCustomers';
import { UserAiAccess } from './UserAiAccess';

type AdminView =
  | 'hub'
  | 'dashboard'
  | 'users'
  | 'customers'
  | 'user_detail'
  | 'notify_all'
  | 'give_premium'
  | 'api_providers'
  | 'system_logs'
  | 'deletions'
  | 'site_visitors'
  | 'team_ideas'
  | 'ai_health'
  | 'shop_banners'
  | 'dev_profile'
  | 'businesses'
  | 'team_activity'
  | 'reports'
  | 'team_list'
  | 'store'
  | 'videos'
  | 'guide'
  | 'logins'
  | 'payments'
  | 'plans'
  | 'gifts'
  | 'app_yearly'
  | 'beta'
  | 'ext_sites'
  | 'ext_code'
  | 'ext_pixel'
  | 'lifetime_gifts'
  | 'income'
  | 'developer_tools'
  | 'website_builder'
  | 'wb_live' | 'wb_stores' | 'wb_orders' | 'wb_signups' | 'wb_payments' | 'wb_chats' | 'wb_alerts' | 'wb_demos'
  | 'website_access'
  | 'brand'
  | 'site_switches'
  | 'autopilot'
  | 'site_studio'
  | 'ai_key'
  | 'support_id'
  | 'site_reviews'
  | 'admin_sms';

interface AdminScreenProps {
  settings: TiyaSettings;
  voiceState: VoiceState;
  errorLog: ErrorLogEntry[];
  onClearErrorLog: () => void;
  onBackToHome: () => void;
  /** Motivation writing page (moved here from HOME) */
  onOpenMotivation?: () => void;
  onLogout: () => void;
  /** PC: show only the admin bars (left pane); picking one calls onPick */
  navOnly?: boolean;
  onPick?: (view: string) => void;
  /** PC: the page chosen in the left pane (right pane follows it) */
  controlledView?: string | null;
  activeView?: string | null;
  /** PC Analytics (approved demo Nav-B): only these admin bars, under this heading */
  onlyTestIds?: string[];
  heading?: string;
}

export const AdminScreen: React.FC<AdminScreenProps> = ({
  settings,
  voiceState,
  errorLog,
  onClearErrorLog,
  onBackToHome,
  onOpenMotivation,
  onLogout,
  navOnly = false,
  onPick,
  controlledView = null,
  activeView = null,
  onlyTestIds,
  heading,
}) => {
  const aiHealthBadge = useAiHealthBadge(); // Dec 1: "ALL OK" / "CHECK" next to 29 AI HEALTH
  const [view, setView] = useState<AdminView>((controlledView as AdminView) || 'hub');
  const [light, flipLight] = usePanelLight();
  const [pendingPayments, setPendingPayments] = useState(0);
  const [yearlyPending, setYearlyPending] = useState(0);
  const [openReports, setOpenReports] = useState(0);
  // Nov 30: ROSE PREMIUM · YEARLY payments waiting (shown on 05 PREMIUM & PLANS)
  useEffect(() => {
    void supabase.rpc('admin_app_yearly_data').then(({ data }) => setYearlyPending(Number((data as { counts?: { pending?: number } } | null)?.counts?.pending) || 0));
  }, []);
  useEffect(() => {
    void supabase
      .from('user_reports')
      .select('id', { count: 'exact', head: true })
      .eq('status', 'open')
      .then(({ count }) => setOpenReports(count || 0));
  }, [view]);

  // PC: right pane follows the bar picked on the left; never shows the bar list itself
  useEffect(() => {
    if (controlledView && controlledView !== view) setView(controlledView as AdminView);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [controlledView]);
  useEffect(() => {
    if (controlledView && view === 'hub') setView((controlledView as AdminView) || 'dashboard');
  }, [controlledView, view]);

  // show how many payments wait for approval on the PAYMENTS bar
  useEffect(() => {
    if (view !== 'hub') return;
    void supabase
      .from('payment_requests')
      .select('id', { count: 'exact', head: true })
      .eq('status', 'pending')
      .then(({ count }) => setPendingPayments(count || 0));
  }, [view]);
  const [devSubpage, setDevSubpage] = useState<string | null>(null);

  // Dashboard state
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [statsLoading, setStatsLoading] = useState(false);
  const [statsError, setStatsError] = useState('');

  // Users state
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [usersLoaded, setUsersLoaded] = useState(false);
  const [usersLoading, setUsersLoading] = useState(false);
  const [usersError, setUsersError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedUser, setSelectedUser] = useState<UserProfile | null>(null);
  const [custStore, setCustStore] = useState('');

  // User Detail editable draft
  const [draftPremium, setDraftPremium] = useState(false);
  const [draftMonths, setDraftMonths] = useState<1 | 3 | 6 | 12>(1);
  const [monthsTouched, setMonthsTouched] = useState(false);
  const [draftDailyLimit, setDraftDailyLimit] = useState('');
  const [draftBlocked, setDraftBlocked] = useState(false);
  const [draftBirthYear, setDraftBirthYear] = useState('');
  const [draftNote, setDraftNote] = useState('');
  const [savingUser, setSavingUser] = useState(false);
  const [saveUserMsg, setSaveUserMsg] = useState('');

  // Per-user notification
  const [userNotifTitle, setUserNotifTitle] = useState('');
  const [userNotifBody, setUserNotifBody] = useState('');
  const [sendingUserNotif, setSendingUserNotif] = useState(false);
  const [userNotifMsg, setUserNotifMsg] = useState('');

  // Notify all state
  const [allTitle, setAllTitle] = useState('');
  const [allBody, setAllBody] = useState('');
  const [sendingAll, setSendingAll] = useState(false);
  const [allStatus, setAllStatus] = useState('');

  // Pull-to-refresh touch tracking (only triggers manual refresh when pulled at scrollTop === 0)
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const pullStartYRef = useRef<number | null>(null);
  const [pullDistance, setPullDistance] = useState(0);

  const loadStats = useCallback(async () => {
    setStatsLoading(true);
    setStatsError('');
    try {
      const { data, error } = await supabase.rpc('admin_stats');
      if (error) {
        setStatsError(error.message);
        return;
      }
      const row = Array.isArray(data) ? data[0] : data;
      if (row && typeof row === 'object') {
        setStats(row as AdminStats);
      }
    } catch {
      setStatsError('Failed to fetch stats.');
    } finally {
      setStatsLoading(false);
    }
  }, []);

  const loadUsers = useCallback(async () => {
    setUsersLoading(true);
    setUsersError('');
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .order('last_seen_at', { ascending: false, nullsFirst: false });

      if (error) {
        setUsersError(error.message);
        return;
      }
      // The database column is is_blocked; keep "blocked" in step for the UI
      setUsers(
        ((data as UserProfile[]) || []).map((u) => ({
          ...u,
          blocked: Boolean(u.is_blocked ?? u.blocked),
        })),
      );
      setUsersLoaded(true);
    } catch {
      setUsersError('Failed to load users.');
    } finally {
      setUsersLoading(false);
    }
  }, []);

  // Load initial view data once on entering a view (never auto-refreshes afterwards)
  useEffect(() => {
    if (view === 'dashboard' && !stats && !statsLoading) {
      loadStats();
    } else if (view === 'users' && !usersLoaded && !usersLoading) {
      loadUsers();
    }
  }, [view, stats, statsLoading, usersLoaded, usersLoading, loadStats, loadUsers]);

  const handleManualRefresh = useCallback(async () => {
    if (view === 'dashboard') {
      await loadStats();
    } else if (view === 'users' || view === 'user_detail') {
      await loadUsers();
    } else if (view === 'hub') {
      await loadStats();
    }
  }, [view, loadStats, loadUsers]);

  const handleTouchStart = (e: React.TouchEvent) => {
    if (scrollRef.current && scrollRef.current.scrollTop <= 0) {
      pullStartYRef.current = e.touches[0].clientY;
    } else {
      pullStartYRef.current = null;
    }
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (pullStartYRef.current === null) return;
    const delta = e.touches[0].clientY - pullStartYRef.current;
    if (delta > 0) {
      setPullDistance(Math.min(80, delta));
    }
  };

  const handleTouchEnd = () => {
    if (pullDistance >= 56) {
      handleManualRefresh();
    }
    pullStartYRef.current = null;
    setPullDistance(0);
  };

  const openUserDetail = (user: UserProfile) => {
    setSelectedUser(user);
    const isPrem = (user.plan || '').toLowerCase() === 'premium';
    setDraftPremium(isPrem);
    setDraftMonths(1);
    setMonthsTouched(false);
    setDraftDailyLimit(
      typeof user.daily_limit === 'number' ? String(user.daily_limit) : '',
    );
    setDraftBlocked(Boolean(user.blocked));
    setDraftBirthYear(
      typeof user.birth_year === 'number' ? String(user.birth_year) : '',
    );
    setDraftNote(user.admin_note || '');
    setSaveUserMsg('');
    setUserNotifTitle('');
    setUserNotifBody('');
    setUserNotifMsg('');
  };

  const handleSaveUser = async () => {
    if (!selectedUser) return;
    setSavingUser(true);
    setSaveUserMsg('');

    const parsedLimit =
      draftDailyLimit.trim() === '' ? null : Math.max(0, Number(draftDailyLimit));
    const parsedBirth =
      draftBirthYear.trim() === '' ? null : Number(draftBirthYear);

    if (
      parsedBirth !== null &&
      (!Number.isInteger(parsedBirth) ||
        parsedBirth < 1920 ||
        parsedBirth > new Date().getFullYear())
    ) {
      setSaveUserMsg('Invalid birth year.');
      setSavingUser(false);
      return;
    }

    const nextPlan = draftPremium ? 'premium' : 'free';
    // Keep an existing (e.g. granted) expiry unless the admin picked new months
    const currentExpiry = selectedUser.paid_until ? new Date(selectedUser.paid_until).getTime() : 0;
    const keepExpiry =
      draftPremium && !monthsTouched && currentExpiry > Date.now() &&
      (selectedUser.plan || '').toLowerCase() === 'premium';
    const nextPaidUntil = draftPremium
      ? keepExpiry
        ? selectedUser.paid_until
        : computePaidUntilIso(draftMonths)
      : null;

    const patch: Partial<UserProfile> = {
      plan: nextPlan,
      paid_until: nextPaidUntil,
      daily_limit: parsedLimit,
      is_blocked: draftBlocked,
      birth_year: parsedBirth,
      admin_note: draftNote.trim() || null,
    };

    try {
      const { error } = await supabase
        .from('profiles')
        .update(patch)
        .eq('id', selectedUser.id);

      if (error) {
        setSaveUserMsg(error.message);
        return;
      }

      const updated: UserProfile = { ...selectedUser, ...patch, blocked: draftBlocked };
      setSelectedUser(updated);
      setUsers((prev) => prev.map((u) => (u.id === updated.id ? updated : u)));
      setSaveUserMsg('Saved.');
    } catch {
      setSaveUserMsg('Network error while saving.');
    } finally {
      setSavingUser(false);
    }
  };

  const handleSendUserNotification = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUser) return;
    if (!userNotifTitle.trim() || !userNotifBody.trim()) {
      setUserNotifMsg('Enter both title and message.');
      return;
    }

    setSendingUserNotif(true);
    setUserNotifMsg('');
    try {
      const { error } = await supabase.rpc('admin_notify', {
        target: selectedUser.id,
        t: userNotifTitle.trim(),
        b: userNotifBody.trim(),
      });
      if (error) {
        setUserNotifMsg(error.message);
      } else {
        setUserNotifTitle('');
        setUserNotifBody('');
        setUserNotifMsg('Notification sent.');
      }
    } catch {
      setUserNotifMsg('Failed to send notification.');
    } finally {
      setSendingUserNotif(false);
    }
  };

  const handleNotifyAll = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!allTitle.trim() || !allBody.trim()) {
      setAllStatus('Enter both title and message.');
      return;
    }

    setSendingAll(true);
    setAllStatus('');
    try {
      const { error } = await supabase.rpc('admin_notify', {
        target: null,
        t: allTitle.trim(),
        b: allBody.trim(),
      });
      if (error) {
        setAllStatus(error.message);
      } else {
        setAllTitle('');
        setAllBody('');
        setAllStatus('Broadcast notification sent to all users.');
      }
    } catch {
      setAllStatus('Failed to send broadcast notification.');
    } finally {
      setSendingAll(false);
    }
  };

  const filteredUsers = users.filter((u) => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      (u.email || '').toLowerCase().includes(q) ||
      (u.full_name || '').toLowerCase().includes(q) ||
      (u.plan || '').toLowerCase().includes(q)
    );
  });

  // Everything for one Gmail opens right under that Gmail in 03 USERS
  const userDetailPanel = selectedUser ? (
          <div className="space-y-4 pb-6">
            {/* Summary */}
            <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-white/[0.08] dark:bg-[#11151E]">
              <div className="flex items-center gap-3">
                <UserAvatar src={(selectedUser as any).avatar_url} name={selectedUser.full_name} email={selectedUser.email} size={56} />
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-slate-900 dark:text-white">
                    {selectedUser.full_name || 'Unnamed User'}
                  </p>
                  <p className="mt-0.5 truncate text-[11px] text-slate-500 dark:text-slate-400">
                    {selectedUser.email}
                  </p>
                </div>
              </div>
              <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-slate-600 dark:text-slate-300">
                <span>
                  Age: {calculateAge(selectedUser.birth_year) ?? 'Unknown'}
                </span>
                <span>·</span>
                <span>Plan: {selectedUser.plan || 'free'}</span>
                <span>·</span>
                <span>Used today: {selectedUser.used_today ?? 0}</span>
              </div>
            </div>

            {/* GRANT PREMIUM (months + voice/text replies + payment record) */}
            <PremiumGrantCard
              user={selectedUser}
              onUpdated={(patchP) => {
                const upd: UserProfile = { ...selectedUser, ...patchP };
                setSelectedUser(upd);
                setDraftPremium(true);
                setUsers((prev) => prev.map((u) => (u.id === upd.id ? upd : u)));
              }}
            />

            {/* AI ACCESS: Gemini / Groq / pause / remove, for this Gmail */}
            <UserAiAccess
              user={selectedUser as any}
              onUpdated={(patch) => {
                const upd = { ...selectedUser, ...patch } as UserProfile;
                setSelectedUser(upd);
                setUsers((prev) => prev.map((u) => (u.id === upd.id ? upd : u)));
              }}
            />

            {/* Editable Controls */}
            <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-4 dark:border-white/[0.08] dark:bg-[#11151E]">
              {/* PREMIUM ON/OFF + Months */}
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                    PREMIUM
                  </p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    Sets plan and paid_until
                  </p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={draftPremium}
                  onClick={() => setDraftPremium((p) => !p)}
                  className={`relative h-7 w-12 rounded-full transition-colors ${
                    draftPremium ? 'bg-teal-600' : 'bg-slate-300 dark:bg-white/15'
                  }`}
                >
                  <span
                    className={`block h-5 w-5 rounded-full bg-white transition-transform ${
                      draftPremium ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>

              {draftPremium && (
                <div>
                  <p className="text-[11px] font-semibold tracking-wider text-slate-500 dark:text-slate-400">
                    DURATION (MONTHS)
                  </p>
                  <div className="mt-2 grid grid-cols-4 gap-2">
                    {([1, 3, 6, 12] as const).map((m) => (
                      <button
                        key={m}
                        type="button"
                        onClick={() => {
                          setDraftMonths(m);
                          setMonthsTouched(true);
                        }}
                        className={`min-h-[40px] rounded-xl text-xs font-semibold ${
                          draftMonths === m
                            ? 'bg-teal-600 text-white'
                            : 'border border-slate-200 bg-slate-50 text-slate-700 dark:border-white/10 dark:bg-white/[0.05] dark:text-slate-300'
                        }`}
                      >
                        {m}m
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* DAILY LIMIT */}
              <div>
                <label
                  htmlFor="admin-daily-limit"
                  className="block text-[11px] font-semibold tracking-wider text-slate-500 dark:text-slate-400"
                >
                  DAILY LIMIT (EMPTY = UNLIMITED)
                </label>
                <input
                  id="admin-daily-limit"
                  type="number"
                  min={0}
                  value={draftDailyLimit}
                  onChange={(e) => setDraftDailyLimit(e.target.value)}
                  placeholder="Unlimited"
                  className="font-mono-code mt-1.5 h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs text-slate-900 focus:border-teal-500 focus:outline-none dark:border-white/10 dark:bg-[#090B10] dark:text-white"
                />
              </div>

              {/* BIRTH YEAR */}
              <div>
                <label
                  htmlFor="admin-birth-year"
                  className="block text-[11px] font-semibold tracking-wider text-slate-500 dark:text-slate-400"
                >
                  BIRTH YEAR
                </label>
                <input
                  id="admin-birth-year"
                  type="number"
                  min={1920}
                  max={new Date().getFullYear()}
                  value={draftBirthYear}
                  onChange={(e) => setDraftBirthYear(e.target.value)}
                  placeholder="Unknown"
                  className="font-mono-code mt-1.5 h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs text-slate-900 focus:border-teal-500 focus:outline-none dark:border-white/10 dark:bg-[#090B10] dark:text-white"
                />
              </div>

              {/* BLOCK / UNBLOCK */}
              <div className="flex items-center justify-between pt-1">
                <div>
                  <p className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                    ACCOUNT STATUS
                  </p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    {draftBlocked ? 'Blocked from replies' : 'Active'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setDraftBlocked((b) => !b)}
                  className={`min-h-[40px] rounded-xl px-4 text-xs font-semibold ${
                    draftBlocked
                      ? 'bg-rose-600 text-white'
                      : 'border border-slate-200 bg-slate-100 text-slate-700 dark:border-white/10 dark:bg-white/[0.06] dark:text-slate-200'
                  }`}
                >
                  {draftBlocked ? 'UNBLOCK' : 'BLOCK'}
                </button>
              </div>

              {/* ADMIN NOTE */}
              <div>
                <label
                  htmlFor="admin-note-input"
                  className="block text-[11px] font-semibold tracking-wider text-slate-500 dark:text-slate-400"
                >
                  ADMIN NOTE
                </label>
                <textarea
                  id="admin-note-input"
                  rows={2}
                  value={draftNote}
                  onChange={(e) => setDraftNote(e.target.value)}
                  placeholder="Internal note about this user..."
                  className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs text-slate-900 focus:border-teal-500 focus:outline-none dark:border-white/10 dark:bg-[#090B10] dark:text-white"
                />
              </div>

              {saveUserMsg && (
                <p className="text-xs font-medium text-teal-600 dark:text-teal-400">
                  {saveUserMsg}
                </p>
              )}

              <button
                type="button"
                disabled={savingUser}
                onClick={handleSaveUser}
                className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-teal-600 text-xs font-semibold text-white hover:bg-teal-500 disabled:opacity-60"
              >
                {savingUser && <Loader2 className="h-4 w-4 animate-spin" />}
                <span>SAVE</span>
              </button>
            </div>


            {/* FORCE LOGOUT */}
            <ForceLogoutButton user={selectedUser} />

            {/* SEND NOTIFICATION TO USER */}
            <form
              onSubmit={handleSendUserNotification}
              className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4 dark:border-white/[0.08] dark:bg-[#11151E]"
            >
              <p className="text-xs font-semibold tracking-wide text-slate-900 dark:text-slate-100">
                SEND NOTIFICATION
              </p>
              <input
                type="text"
                value={userNotifTitle}
                onChange={(e) => setUserNotifTitle(e.target.value)}
                placeholder="Notification title"
                className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs text-slate-900 focus:border-teal-500 focus:outline-none dark:border-white/10 dark:bg-[#090B10] dark:text-white"
              />
              <textarea
                rows={2}
                value={userNotifBody}
                onChange={(e) => setUserNotifBody(e.target.value)}
                placeholder="Notification message"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs text-slate-900 focus:border-teal-500 focus:outline-none dark:border-white/10 dark:bg-[#090B10] dark:text-white"
              />
              {userNotifMsg && (
                <p className="text-xs text-teal-600 dark:text-teal-400">{userNotifMsg}</p>
              )}
              <button
                type="submit"
                disabled={sendingUserNotif}
                className="flex min-h-[42px] w-full items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-slate-100 text-xs font-semibold text-slate-800 hover:bg-slate-200 disabled:opacity-60 dark:border-white/10 dark:bg-white/[0.06] dark:text-slate-100 dark:hover:bg-white/10"
              >
                <Send className="h-3.5 w-3.5" />
                <span>Send Notification</span>
              </button>
            </form>
          </div>
  ) : null;

  const handleHeaderBack = () => {
    if (view === 'user_detail') {
      setView('users');
    } else if (view !== 'hub') {
      setView('hub');
    } else {
      onBackToHome();
    }
  };

  const headerTitle =
    view === 'hub'
      ? 'Admin'
      : view === 'user_detail'
        ? selectedUser?.full_name || selectedUser?.email || 'User Detail'
        : (
            {
              dashboard: '01 Dashboard',
              users: '03 Users',
              customers: '03 Customers',
              give_premium: '03 Give Premium',
              payments: '5.5 Payments',
              plans: '5.2 AI Credit Packages',
              gifts: '5.6 Gift Codes',
              app_yearly: '5.1 ROSE Premium · Yearly',
              lifetime_gifts: '5.4 Lifetime & Free Gifts',
              income: '02 Income',
              logins: '06 Login Activity',
              notify_all: '14 Notify All',
              deletions: '26 Delete Requests',
              site_visitors: '27 Site Visitors · All',
              team_ideas: '28 Team Ideas',
              ai_health: '29 AI Health',
              beta: '24 Beta & Update',
              dev_profile: '20 Developers',
              businesses: '12 Businesses',
              team_activity: '21 Team Activity',
              reports: '17 Reports & Feedback',
              team_list: '22 Imtiaz List',
              store: '23 Store Readiness',
              videos: '19 Tutorial Videos',
              website_builder: '07 Website Builder',
              wb_live: '7.1 Live Now', wb_stores: '7.2 All Stores', wb_orders: '7.3 All Orders', wb_signups: '7.4 Sign-ups & Plans',
              wb_payments: '7.5 Payments', wb_chats: '7.6 Live Chats', wb_alerts: '7.7 Store Alerts', wb_demos: '7.8 Demo Stores',
              shop_banners: '7.9 All Shops Banner',
              website_access: '5.3 Website Plans & Access',
              brand: 'myrosebd.com',
              site_switches: '09 Site Switches',
              ai_key: '04 AI Key & Billing',
              support_id: '10 Support ID',
              site_reviews: '11 Site Reviews',
              admin_sms: '15 Admin SMS',
              autopilot: '18 Auto-pilot',
              site_studio: '13 Site Studio',
              guide: '00 Admin Guide',
              ext_sites: '8.1 Connected Sites',
              ext_code: '8.2 Setup Code & Guide',
              ext_pixel: '8.3 Pixel & Analytics',
            } as Record<string, string>
          )[view] || 'Admin';

  const isRefreshing = statsLoading || usersLoading;

  const go = (v: AdminView) => {
    if (navOnly) onPick?.(v);
    else setView(v);
  };
  const hubBars = (
          <div className="space-y-1.5">
            <AdminBrandCard onOpen={() => go('brand')} />
            {/* LOCKED (owner, Nov 29 2:00 PM): square list in 5 groups (AdminHubList.tsx) */}
            {(() => {
              const H = HUB_ICONS;
              const row = (no: string, title: string, v: AdminView, icon: HubRow['icon'], color: string, note?: string, testId?: string): HubRow => ({
                no, title, note, icon, color, active: activeView === v, onClick: () => go(v), testId,
              });
              const AdminHubGroup = (p: { title: string; color: string; rows: HubRow[] }) => {
                const rows = onlyTestIds ? p.rows.filter((r) => r.testId && onlyTestIds.includes(r.testId)) : p.rows;
                return rows.length ? <HubGroupBase {...p} rows={rows} /> : null;
              };
              return (
                <>
                  <AdminHubGroup title="OVERVIEW" color="#22d3ee" rows={[
                    row('00', 'ADMIN GUIDE', 'guide', H.BookOpen, '#38bdf8', 'WHAT IS WHERE', 'admin-bar-guide'),
                    row('01', 'DASHBOARD', 'dashboard', H.LayoutGrid, '#a78bfa', undefined, 'admin-bar-dashboard'),
                    row('02', 'INCOME', 'income', H.LineChart, '#34d399', undefined, 'admin-bar-income'),
                  ]} />
                  {/* LOCKED (owner, Nov 30): PAYMENTS, PLANS & PRICES, GIFT CODES and WEBSITE ACCESS live INSIDE 05 PREMIUM & PLANS
                      (a big bar: tap → its bars open under it, the rest move down; only one big bar open at a time) */}
                  <AdminHubGroup title="USERS & MONEY" color="#fbbf24" rows={[
                    // Dec 2 2026 (owner OK): CUSTOMERS — one Gmail = one bar with its 3 plans (USERS stays reachable from OPEN THEIR ROSE)
                    row('03', 'CUSTOMERS', 'customers', H.Users, '#60a5fa', 'GMAIL · 3 PLANS', 'admin-bar-customers'),
                    row('04', 'AI KEY & BILLING', 'ai_key', H.KeyRound, '#fbbf24', 'GEMINI · GROQ', 'admin-bar-ai-key'),
                    {
                      no: '05', title: 'PREMIUM & PLANS', icon: H.Crown, color: '#facc15', testId: 'admin-bar-premium-plans',
                      note: pendingPayments + yearlyPending > 0 ? `${pendingPayments + yearlyPending} PAY NEW` : '6 INSIDE', alert: pendingPayments + yearlyPending > 0,
                      active: ['app_yearly', 'plans', 'website_access', 'lifetime_gifts', 'payments', 'gifts'].includes(activeView as string),
                      children: [
                        { ...row('5.1', 'ROSE PREMIUM · YEARLY', 'app_yearly', H.Crown, '#facc15', yearlyPending > 0 ? `${yearlyPending} NEW` : 'APP', 'admin-bar-app-yearly'), alert: yearlyPending > 0 },
                        row('5.2', 'AI CREDIT PACKAGES', 'plans', H.Wallet, '#fde047', undefined, 'admin-bar-plans'),
                        row('5.3', 'WEBSITE PLANS & ACCESS', 'website_access', H.AtSign, '#818cf8', 'GMAIL', 'admin-bar-website-access'),
                        row('5.4', 'LIFETIME & FREE GIFTS', 'lifetime_gifts', H.Gift, '#34d399', undefined, 'admin-bar-lifetime-gifts'),
                        { ...row('5.5', 'PAYMENTS', 'payments', H.Wallet, '#34d399', pendingPayments > 0 ? `${pendingPayments} NEW` : 'CREDITS', 'admin-bar-payments'), alert: pendingPayments > 0 },
                        row('5.6', 'GIFT CODES', 'gifts', H.Gift, '#f472b6', undefined, 'admin-bar-gifts'),
                      ],
                    } as HubRow,
                    row('06', 'LOGIN ACTIVITY', 'logins', H.LogIn, '#93c5fd', undefined, 'admin-bar-logins'),
                  ]} />
                  <AdminHubGroup title="WEBSITES & STORES" color="#34d399" rows={[
                    // LOCKED (owner, Dec 1 2026 11:49 AM): 07 opens IN the list like 05 — its 9 parts drop down below it
                    {
                      no: '07', title: 'WEBSITE BUILDER', icon: H.Globe, color: '#22d3ee', testId: 'admin-bar-website-builder', note: '9 INSIDE',
                      active: ['website_builder', 'wb_live', 'wb_stores', 'wb_orders', 'wb_signups', 'wb_payments', 'wb_chats', 'wb_alerts', 'wb_demos', 'shop_banners'].includes(activeView as string),
                      children: [
                        row('7.1', 'LIVE NOW', 'wb_live', H.LineChart, '#22d3ee', 'STORES · SALES', 'admin-bar-wb-live'),
                        row('7.2', 'ALL STORES', 'wb_stores', H.Store, '#22d3ee', undefined, 'admin-bar-wb-stores'),
                        row('7.3', 'ALL ORDERS', 'wb_orders', H.ClipboardCheck, '#3b82f6', undefined, 'admin-bar-wb-orders'),
                        row('7.4', 'SIGN-UPS & PLANS', 'wb_signups', H.Crown, '#f59e0b', undefined, 'admin-bar-wb-signups'),
                        row('7.5', 'PAYMENTS', 'wb_payments', H.Wallet, '#10b981', undefined, 'admin-bar-wb-payments'),
                        row('7.6', 'LIVE CHATS', 'wb_chats', H.MessageSquareText, '#60a5fa', undefined, 'admin-bar-wb-chats'),
                        row('7.7', 'STORE ALERTS', 'wb_alerts', H.Bell, '#f59e0b', undefined, 'admin-bar-wb-alerts'),
                        row('7.8', 'DEMO STORES', 'wb_demos', H.Store, '#22d3ee', '12', 'admin-bar-wb-demos'),
                        // Dec 1 2026 (owner): thin banners on every shop admin home (AdminShopBanners.tsx)
                        row('7.9', 'ALL SHOPS BANNER', 'shop_banners', H.Palette, '#a78bfa', 'EVERY SHOP ADMIN', 'admin-bar-shop-banners'),
                      ],
                    } as HubRow,
                    {
                      no: '08', title: 'CONNECT OTHER WEBSITES', icon: H.Globe, color: '#2dd4bf', testId: 'admin-bar-ext-sites', note: '3 INSIDE',
                      active: ['ext_sites', 'ext_code', 'ext_pixel'].includes(activeView as string),
                      children: [
                        row('8.1', 'CONNECTED SITES', 'ext_sites', H.Globe, '#2dd4bf', 'CODE OK?', 'admin-bar-ext-list'),
                        row('8.2', 'SETUP CODE & GUIDE', 'ext_code', H.Wrench, '#38bdf8', undefined, 'admin-bar-ext-code'),
                        row('8.3', 'PIXEL & ANALYTICS', 'ext_pixel', H.LineChart, '#60a5fa', undefined, 'admin-bar-ext-pixel'),
                      ],
                    } as HubRow,
                    row('09', 'SITE SWITCHES', 'site_switches', H.Eye, '#4ade80', 'ROSE BRANDING', 'admin-bar-site-switches'),
                    row('10', 'SUPPORT ID', 'support_id', H.CircleCheck, '#2dd4bf', 'OPEN A SHOP', 'admin-bar-support-id'),
                    row('11', 'SITE REVIEWS', 'site_reviews', H.Star, '#fbbf24', 'MYROSEBD.COM', 'admin-bar-site-reviews'),
                    row('12', 'BUSINESSES', 'businesses', H.Store, '#fb923c', undefined, 'admin-bar-businesses'),
                    row('13', 'SITE STUDIO', 'site_studio', H.Palette, '#e879f9', 'ROSE · BIG CHANGES', 'admin-bar-site-studio'),
                  ]} />
                  <AdminHubGroup title="MESSAGES & AUTO" color="#f472b6" rows={[
                    row('14', 'NOTIFY ALL', 'notify_all', H.Bell, '#facc15', undefined, 'admin-bar-notify'),
                    row('15', 'ADMIN SMS', 'admin_sms', H.MessageSquareText, '#38bdf8', 'MY OWN SMS', 'admin-bar-admin-sms'),
                    ...(onOpenMotivation ? [{ no: '16', title: 'MOTIVATION', icon: H.Quote, color: '#f0abfc', onClick: onOpenMotivation, testId: 'admin-motivation-btn' } as HubRow] : []),
                    { ...row('17', 'REPORTS & FEEDBACK', 'reports', H.Flag, '#fb7185', openReports > 0 ? `${openReports} NEW` : undefined, 'admin-bar-reports'), alert: openReports > 0 },
                    row('18', 'AUTO-PILOT', 'autopilot', H.Bot, '#f472b6', 'ALL BUSINESSES', 'admin-bar-autopilot'),
                    row('19', 'TUTORIAL VIDEOS', 'videos', H.PlaySquare, '#f87171', 'YOUTUBE', 'admin-bar-videos'),
                  ]} />
                  <AdminHubGroup title="TEAM & APP" color="#a78bfa" rows={[
                    row('20', 'DEVELOPERS', 'dev_profile', H.User, '#c4b5fd', 'PUBLIC', 'admin-bar-dev-profile'),
                    row('21', 'TEAM ACTIVITY', 'team_activity', H.Users, '#60a5fa', undefined, 'admin-bar-team'),
                    row('22', 'IMTIAZ LIST', 'team_list', H.ClipboardCheck, '#5eead4', 'PC & APP', 'admin-bar-team-list'),
                    row('23', 'STORE READINESS', 'store', H.CircleCheck, '#4ade80', 'ROSE APP · PLAY · MS', 'admin-bar-store'),
                    // LOCKED (owner, Nov 30): APK version / link / notes / tester group (components/beta/BetaPages.tsx)
                    row('24', 'BETA & UPDATE', 'beta', H.PlaySquare, '#22d3ee', 'APK · TESTERS', 'admin-bar-beta'),
                    { no: '25', title: 'DEVELOPER TOOLS', icon: H.Wrench, color: '#94a3b8', onClick: () => { setDevSubpage(null); go('developer_tools'); }, testId: 'admin-developer-tools-btn' },
                    row('26', 'DELETE REQUESTS', 'deletions', H.Trash2, '#f87171', undefined, 'admin-bar-deletions'),
                  ]} />
                  {/* LOCKED (owner, Nov 30): every shop's visitors in one list (VisitorsTab.tsx → AllSiteVisitors) */}
                  <AdminHubGroup title="LIVE · IDEAS" color="#38bdf8" rows={[
                    row('27', 'SITE VISITORS · ALL', 'site_visitors', H.Eye, '#38bdf8', 'EVERY SHOP', 'admin-bar-site-visitors'),
                    row('28', 'TEAM IDEAS', 'team_ideas', H.Bot, '#c084fc', 'APP UPDATES TOO', 'admin-bar-team-ideas'),
                    // Dec 1 (owner OK): self-tests, AI calls and syllabus check on one page (AdminAiHealth.tsx)
                    row('29', 'AI HEALTH', 'ai_health', HeartPulse, '#34d399', aiHealthBadge || undefined, 'admin-bar-ai-health'),
                  ]} />
                  {/* LOCKED (owner, Nov 30 7:36 PM): Gmail account card under all the bars (AccountCard.tsx) */}
                  <AccountCard admin />
                </>
              );
            })()}
          </div>
  );

  if (navOnly) {
    return (
      <div className={`flex min-h-0 flex-1 flex-col ${light ? 'adm-light bg-[#05070B]' : ''}`}>
        <header className="flex shrink-0 items-center gap-2 border-b border-white/[0.08] px-4 pt-[env(safe-area-inset-top)] [min-height:calc(3rem+env(safe-area-inset-top))]">
          <span className="flex-1 text-sm font-semibold tracking-wider text-amber-200">{heading || 'ADMIN'}</span>
          <button type="button" onClick={flipLight} aria-label="Light or dark" className="flex h-8 w-8 items-center justify-center rounded-md text-base hover:bg-white/10">{light ? '🌙' : '☀️'}</button>
        </header>
        <div className="one-layer tiya-scroll rose-grid-bg flex-1 overflow-y-auto px-3.5 py-3">{hubBars}</div>
      </div>
    );
  }

  if (view === 'developer_tools') {
    return (
      <DeveloperToolsPage
        settings={settings}
        voiceState={voiceState}
        errorLog={errorLog}
        subpage={devSubpage}
        onSelectSubpage={setDevSubpage}
        onClearErrorLog={onClearErrorLog}
        onBack={() => {
          setDevSubpage(null);
          setView('hub');
        }}
      />
    );
  }

  return (
    <div className={`flex min-h-0 flex-1 flex-col ${light ? 'adm-light bg-[#05070B]' : ''}`}>
      {/* Admin Top Header */}
      <header className="flex shrink-0 pt-[env(safe-area-inset-top)] [min-height:calc(3.25rem+env(safe-area-inset-top))] items-center justify-between border-b border-slate-200 px-2 dark:border-white/[0.08]">
        <button
          type="button"
          onClick={handleHeaderBack}
          className="flex min-h-[44px] min-w-[64px] shrink-0 items-center gap-1 rounded-xl px-2 text-xs font-medium text-teal-600 hover:bg-slate-100 dark:text-teal-400 dark:hover:bg-white/[0.06]"
        >
          <ChevronLeft className="h-4 w-4" />
          <span>{view === 'hub' ? 'Home' : 'Back'}</span>
        </button>

        <h1 className="font-display min-w-0 flex-1 truncate px-1 text-center text-sm font-semibold text-slate-900 dark:text-[#F4F5F7]">
          {headerTitle}
        </h1>

        <div className="flex items-center gap-1 pr-1">
          <button type="button" onClick={flipLight} aria-label="Light or dark" data-testid="admin-theme" className="flex min-h-[44px] min-w-[40px] items-center justify-center rounded-xl text-base hover:bg-slate-100 dark:hover:bg-white/[0.06]">
            {light ? '🌙' : '☀️'}
          </button>
          <button
            type="button"
            onClick={handleManualRefresh}
            disabled={isRefreshing}
            aria-label="Refresh admin data"
            className="flex min-h-[44px] min-w-[44px] justify-center items-center gap-1 rounded-xl px-2 text-[11px] font-semibold text-teal-600 hover:bg-slate-100 disabled:opacity-50 dark:text-teal-400 dark:hover:bg-white/[0.06]"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
            <span className="hidden min-[400px]:inline">REFRESH</span>
          </button>

          <button
            type="button"
            onClick={onLogout}
            aria-label="Logout"
            className="flex min-h-[44px] min-w-[44px] justify-center items-center gap-1 rounded-xl px-2 text-[11px] font-semibold text-rose-600 hover:bg-rose-500/10 dark:text-rose-400"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span className="hidden min-[400px]:inline">LOGOUT</span>
          </button>
        </div>
      </header>

      {/* Pull-to-refresh indicator */}
      {pullDistance > 16 && (
        <div className="shrink-0 bg-teal-500/10 py-1.5 text-center text-[11px] font-medium text-teal-600 dark:text-teal-400">
          {pullDistance >= 56 ? 'Release to refresh' : 'Pull down to refresh'}
        </div>
      )}

      {/* Body */}
      <div
        ref={scrollRef}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        className="one-layer tiya-scroll rose-grid-bg flex-1 overflow-y-auto px-4 py-4"
      >
        {view === 'hub' && hubBars}
        {view !== 'hub' && <BarInfo id={`adm.${view}`} help={helpForAdmin(view)} />}

        {view === 'payments' && <AdminPaymentsPage onCountChange={setPendingPayments} />}
        {view === 'plans' && <AdminPlansPage />}
        {view === 'gifts' && <AdminGiftCodesPage />}
        {view === 'beta' && <AdminBeta />}
        {view === 'app_yearly' && <AdminAppYearly mode="yearly" onPendingChange={setYearlyPending} />}
        {view === 'lifetime_gifts' && <AdminAppYearly mode="gifts" />}
        {view === 'ext_sites' && <AdminExtSites mode="sites" />}
        {view === 'ext_code' && <AdminExtSites mode="code" />}
        {view === 'ext_pixel' && <AdminExtSites mode="pixel" />}
        {view === 'income' && <AdminIncomePage />}
        {view === 'give_premium' && <AdminGivePremiumPage />}
        {view === 'logins' && <AdminLoginActivityPage />}
        {view === 'deletions' && <AdminDeletionRequestsPage />}
        {view === 'dev_profile' && <AdminDeveloperProfilePage />}
        {view === 'businesses' && <AdminBusinessesPage />}
        {view === 'team_activity' && <AdminTeamActivityPage />}
        {view === 'reports' && <AdminReportsPage />}
        {view === 'team_list' && <TeamChecklist canEdit listName="IMTIAZ LIST" />}
        {view === 'store' && <TeamChecklist canEdit listName="STORE READINESS" />}
        {view === 'videos' && <AdminVideosPage />}
        {view === 'website_builder' && <AdminWebsiteBuilderDemo />}
        {view === 'wb_live' && <AdminWebsiteBuilderDemo startPage="live" />}
        {view === 'wb_stores' && <AdminWebsiteBuilderDemo startPage="stores" />}
        {view === 'wb_orders' && <AdminWebsiteBuilderDemo startPage="orders" />}
        {view === 'wb_signups' && <AdminWebsiteBuilderDemo startPage="signups" />}
        {view === 'wb_payments' && <AdminWebsiteBuilderDemo startPage="payments" />}
        {view === 'wb_chats' && <AdminWebsiteBuilderDemo startPage="chats" />}
        {view === 'wb_alerts' && <AdminWebsiteBuilderDemo startPage="alerts" />}
        {view === 'wb_demos' && <AdminWebsiteBuilderDemo startPage="demos" />}
        {view === 'site_visitors' && <AllSiteVisitors />}
        {view === 'team_ideas' && <AdminTeamIdeas />}
        {view === 'ai_health' && <AdminAiHealth />}
        {view === 'shop_banners' && <AdminShopBanners />}
        {view === 'website_access' && <AdminWebsiteAccessPage />}
        {view === 'admin_sms' && <AdminSmsPage />}
        {view === 'brand' && <AdminBrandPage />}
        {view === 'site_switches' && <AdminSiteSwitchesPage />}
        {view === 'autopilot' && <AdminAutoPilot />}
        {view === 'site_studio' && <AdminSiteStudio />}
        {view === 'ai_key' && <AdminAiKeyPage />}
        {view === 'support_id' && <AdminSupportOpen />}
        {view === 'customers' && (custStore ? (
          <StorePanel userId="" forceStoreId={custStore} onExit={() => setCustStore('')} />
        ) : (
          <AdminCustomers
            onOpenStore={(id) => setCustStore(id)}
            onOpenRose={(email) => { setSearchQuery(email); setView('users'); }}
            onOpenWebsitePlans={() => setView('website_access')}
          />
        ))}
        {view === 'site_reviews' && <AdminSiteReviews />}
        {view === 'guide' && <AdminGuidePage onOpen={(v) => setView(v as AdminView)} />}

        {view === 'dashboard' && (
          <div className="space-y-4">
            {statsError && (
              <p className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-600 dark:text-rose-300">
                {statsError}
              </p>
            )}

            {statsLoading && !stats ? (
              <div className="flex items-center justify-center py-12 text-xs text-slate-500">
                <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Loading stats...
              </div>
            ) : stats ? (
              <div className="grid grid-cols-2 gap-2.5">
                {[
                  { label: 'Total Users', value: stats.total },
                  { label: 'Premium', value: stats.premium },
                  { label: 'Blocked', value: stats.blocked },
                  { label: 'New Today', value: stats.new_today },
                  { label: 'Active Today', value: stats.active_today },
                  { label: 'Adults (18+)', value: stats.adults },
                  { label: 'Teens (<18)', value: stats.teens },
                  { label: 'Age Unknown', value: stats.age_unknown },
                ].map((metric) => (
                  <div
                    key={metric.label}
                    className="rounded-2xl border border-slate-200 bg-white p-3.5 dark:border-white/[0.08] dark:bg-[#11151E]"
                  >
                    <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                      {metric.label}
                    </p>
                    <p className="font-mono-code mt-1 text-xl font-bold text-slate-900 dark:text-white">
                      {metric.value ?? 0}
                    </p>
                  </div>
                ))}
              </div>
            ) : null}
            <AdminOverviewTiles />
          </div>
        )}

        {view === 'users' && (
          <div className="space-y-3">
            <div className="relative">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search email, name, or plan..."
                aria-label="Search users"
                className="h-11 w-full rounded-xl border border-slate-200 bg-white pr-3 pl-9 text-xs text-slate-900 focus:border-teal-500 focus:outline-none dark:border-white/10 dark:bg-[#11151E] dark:text-white"
              />
            </div>

            {usersError && (
              <p className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-600 dark:text-rose-300">
                {usersError}
              </p>
            )}

            {usersLoading && !usersLoaded ? (
              <div className="flex items-center justify-center py-12 text-xs text-slate-500">
                <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Loading users...
              </div>
            ) : (
              <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white divide-y divide-slate-100 dark:border-white/[0.08] dark:bg-[#11151E] dark:divide-white/[0.06]">
                {filteredUsers.length === 0 ? (
                  <p className="p-6 text-center text-xs text-slate-500 dark:text-slate-400">
                    No matching users found.
                  </p>
                ) : (
                  filteredUsers.map((u) => (
                    <React.Fragment key={u.id}>
                    <button
                      type="button"
                      onClick={() => (selectedUser?.id === u.id ? setSelectedUser(null) : openUserDetail(u))}
                      className="flex min-h-[60px] w-full items-center justify-between gap-2 px-3.5 py-2.5 text-left hover:bg-slate-50 dark:hover:bg-white/[0.04]"
                    >
                      <UserAvatar src={(u as any).avatar_url} name={u.full_name} email={u.email} size={40} />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-xs font-semibold text-slate-900 dark:text-slate-100">
                          {u.full_name || 'Unnamed'} ·{' '}
                          <span className="font-normal text-teal-600 dark:text-teal-400">
                            {u.plan || 'free'}
                          </span>
                          {u.blocked ? (
                            <span className="text-rose-500"> · Blocked</span>
                          ) : null}
                          {(u.premium_text_left || u.premium_voice_left) ? (
                            <span className="font-normal text-amber-500 dark:text-amber-300">
                              {' '}· T {u.premium_text_left ?? 0} · V {u.premium_voice_left ?? 0}
                            </span>
                          ) : null}
                        </p>
                        <p className="mt-0.5 truncate text-[11px] text-slate-500 dark:text-slate-400">
                          {u.email || u.id}
                        </p>
                        <p className="mt-0.5 text-[10px] text-slate-400 dark:text-slate-500">
                          Last seen:{' '}
                          {u.last_seen_at
                            ? new Date(u.last_seen_at).toLocaleString()
                            : 'Never'}
                        </p>
                      </div>
                      <ChevronRight className={`h-4 w-4 shrink-0 text-slate-400 transition-transform ${selectedUser?.id === u.id ? 'rotate-90' : ''}`} />
                    </button>
                    {selectedUser?.id === u.id && <div className="px-3.5 pb-3">{userDetailPanel}</div>}
                    </React.Fragment>
                  ))
                )}
              </div>
            )}
          </div>
        )}


        {view === 'notify_all' && (
          <form
            onSubmit={handleNotifyAll}
            className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4 dark:border-white/[0.08] dark:bg-[#11151E]"
          >
            <p className="text-xs font-semibold tracking-wide text-slate-900 dark:text-slate-100">
              BROADCAST TO ALL USERS
            </p>
            <input
              type="text"
              value={allTitle}
              onChange={(e) => setAllTitle(e.target.value)}
              placeholder="Title"
              className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs text-slate-900 focus:border-teal-500 focus:outline-none dark:border-white/10 dark:bg-[#090B10] dark:text-white"
            />
            <textarea
              rows={4}
              value={allBody}
              onChange={(e) => setAllBody(e.target.value)}
              placeholder="Message"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs text-slate-900 focus:border-teal-500 focus:outline-none dark:border-white/10 dark:bg-[#090B10] dark:text-white"
            />
            {allStatus && (
              <p className="text-xs text-teal-600 dark:text-teal-400">{allStatus}</p>
            )}
            <button
              type="submit"
              disabled={sendingAll}
              className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-teal-600 text-xs font-semibold text-white hover:bg-teal-500 disabled:opacity-60"
            >
              {sendingAll && <Loader2 className="h-4 w-4 animate-spin" />}
              <span>SEND TO ALL</span>
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
