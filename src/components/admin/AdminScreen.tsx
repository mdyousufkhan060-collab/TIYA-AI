import { AccountCard } from '../ui/AccountCard';
import '../../styles/admin-clear.css'; // 🔒 Dec 30 2026: every word readable in ☀ and 🌙
import { BusinessInbox } from '../workspace/BusinessInbox';
import { AdminInboxHub } from './AdminInboxHub'; // 🔒 Dec 22 2026 (owner OK): 2.4 INBOX channels → people → chat // Dec 18 2026: MY ROSE BD's own INBOX + CONNECT in main admin › INBOX
import AdminBills from './AdminBills';
import AdminStudyBrain from './AdminStudyBrain';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { runDeeperBack, useBackHandler } from '../../lib/backStack';
import { useKeepPlace } from '../../lib/keepPlace'; // 🔒 Jan 1 2027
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
import { AdminGiftCodesPage, AdminPaymentsPage, AdminPlansPage } from './AdminSalesPages';
import { MoneyDashboard } from './MoneyDashboard';
import { AdminStack } from './AdminStack'; // 🔒 Dec 18 2026 (owner OK): several pages in one tab // 🔒 Dec 18 2026 (owner OK, Payments-mockup-v2): 1.1 Income = all money in one place
import { AdminGivePremiumPage, ForceLogoutButton } from './AdminUserControl';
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
import { AdsAnalysis, AdsBusinessInfo, AdsCampaigns, AdsLeads, AdsPlatform, AdsTracking } from './AdminAds';
import { AdminAutoPilot } from './AdminAutoPilot';
import { AdminInbox } from './AdminInbox';
import { AdminLoginGrouped } from './AdminLoginGrouped';
import { AdminShopReviews } from './AdminShopReviews'; // Dec 13 2026: 2.2 Shops › All shop reviews
import { AdminSiteReviews } from './AdminSiteReviews';
import { AdminDeletionRequestsPage, AdminOverviewTiles } from './AdminSystemPages';
import { AdminAiKeyPage } from './AdminAiKeyPage';
import { AdminAppYearly } from '../premium/AdminAppYearly';
import { AdminExtSites } from '../premium/ConnectSites';
import { AdminBeta } from '../beta/BetaPages';
import { AdminHubGroup as HubGroupBase, HUB_ICONS, type HubRow } from './AdminHubList';
import { AdminSiteStudio } from './AdminSiteStudio';
import { AdminSupportOpen, StorePanel } from '../workspace/StorePanel';
import { StopAllSwitch } from './StopAllSwitch';
import { AdminHome } from './AdminHome';
import { AdminDashboard } from './AdminDashboard';
import { AdminBoard, type BoardPart } from './AdminBoard'; // 🔒 Dec 30 2026 (owner OK): the admin's first page
import { AdminEditorBanners } from './AdminEditorBanners';
import { AdminMerged, AdminNav, adminGroups } from './AdminNav';
import { AdminTeamPage } from './AdminTeamPage';
import { AdminStacked } from './AdminStacked';
import { AdminCustomersHome } from './AdminCustomersHome'; // 🔒 Dec 30 2026 (owner)
import { AdminCustomers } from './AdminCustomers';
import { UserAiAccess } from './UserAiAccess';

type AdminView =
  | 'hub'
  | 'dashboard'
  | 'visit_board' // Dec 30 2026: the visits page that was 'dashboard' before AdminBoard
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
  | 'editor_banners'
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
  | 'bills'
  | 'study_brain'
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
  | 'all_inbox'
  | 'site_studio'
  | 'ai_key'
  | 'support_id'
  | 'site_reviews'
  | 'admin_sms'
  // 🔒 Dec 4 2026 11:28 (owner OK): one button for 2–3 pages of one job (AdminMerged)
  | 'm_plans' | 'm_visitors' | 'm_gifts' | 'm_other'
  // Dec 13 2026 22:35 (owner OK, admin_menu_45_to_18_mockup): 18 bars, old pages as tabs
  | 'g_income' | 'g_pay' | 'g_prices' | 'g_customers' | 'g_shops' | 'g_messages' | 'g_visitors' | 'g_site' | 'g_team' | 'g_send' | 'g_health' | 'g_release' | 'g_ads' | 'g_track'
  | 'ads_info' | 'ads_tracking' | 'ads_meta' | 'ads_tiktok' | 'ads_google' | 'ads_analysis' | 'ads_campaigns' | 'ads_leads';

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
  /** Dec 2 2026 (owner OK): just the admin bar list, placed inside Settings › ADMIN (no header, no Gmail card) */
  barsOnly?: boolean;
  /** Dec 12 2026: Back went to an earlier admin page → the parent follows (left menu light, PC / phone) */
  onViewBack?: (view: string) => void;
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
  barsOnly = false,
  onViewBack,
}) => {
  const aiHealthBadge = useAiHealthBadge(); // Dec 1: "ALL OK" / "CHECK" next to 29 AI HEALTH
  const [view, setView] = useState<AdminView>((controlledView as AdminView) || 'hub');
  // 🔒 Dec 12 2026 (owner): each admin page remembers the admin page it was opened from (Back + phone back). LOCKED.
  const vHist = useRef<string[]>([]);
  const prevV = useRef<string>(view);
  const backing = useRef(false);
  const scrollRef = useRef<HTMLDivElement | null>(null);
  useKeepPlace(scrollRef, view, backing); // 🔒 Jan 1 2027 (owner): Back lands where the page was left, not on its top (before the effect below: it clears `backing`)
  useEffect(() => {
    const was = prevV.current;
    prevV.current = view;
    if (view === 'hub') { vHist.current = []; backing.current = false; return; }
    if (backing.current) { backing.current = false; return; }
    if (was && was !== 'hub' && was !== view && view !== 'user_detail') vHist.current = [...vHist.current.filter((x) => x !== view), was].slice(-20);
  }, [view]);
  const [light, flipLight] = usePanelLight();
  const [pendingPayments, setPendingPayments] = useState(0);
  const [yearlyPending, setYearlyPending] = useState(0);
  const [teamWaits, setTeamWaits] = useState(0); // 🔒 Dec 30 2026: Team › NEEDS YOU
  const [openReports, setOpenReports] = useState(0);
  // Nov 30: ROSE PREMIUM · YEARLY payments waiting (shown on 05 PREMIUM & PLANS)
  useEffect(() => {
    void supabase.rpc('needs_you').then(({ data }) => setTeamWaits(Array.isArray(data) ? data.length : 0));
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
  // Dec 3 2026 4:22 PM (owner: Back on 1.1 STATS jumped right back into the page): a bar opened from the Settings list
  // (phone) or the left menu (PC) goes BACK to that list — before, Back set 'hub' and this effect reopened the same page
  useEffect(() => {
    if (controlledView && view === 'hub') onBackToHome();
    // eslint-disable-next-line react-hooks/exhaustive-deps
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
    if (view === 'visit_board' && !stats && !statsLoading) {
      loadStats();
    } else if (view === 'users' && !usersLoaded && !usersLoading) {
      loadUsers();
    }
  }, [view, stats, statsLoading, usersLoaded, usersLoading, loadStats, loadUsers]);

  const handleManualRefresh = useCallback(async () => {
    window.dispatchEvent(new Event('rose-admin-refresh')); // Dec 30 2026: AdminBoard loads again
    if (view === 'visit_board') {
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

            {/* 🔒 Dec 17 2026 (owner): SEND NOTIFICATION moved to Admin › Customers › Gmail › CONTACT · MESSAGE (CustomerReach.tsx) — one place to message a person */}
          </div>
  ) : null;

  // Dec 18 2026: WAITING TO APPROVE on 1.1 Income opens 1.2 Payments to approve
  const goMoneyPending = () => { if (onPick) onPick('g_pay'); else setView('g_pay'); };
  const handleHeaderBack = () => {
    // 🔒 Dec 12 2026 (owner: Back on 2.1 ALL STORES left the admin) — Back goes to the admin page you came from first
    const h = vHist.current;
    if (view === 'user_detail') {
      setView('users');
    } else if (view !== 'hub' && h.length) {
      const to = h[h.length - 1];
      vHist.current = h.slice(0, -1);
      backing.current = true;
      setView(to as AdminView);
      onViewBack?.(to);
    } else if (view !== 'hub') {
      setView('hub');
    } else {
      onBackToHome();
    }
  };

  // 🔒 Dec 12 2026: the phone / browser back button = this page's Back (lib/backStack.ts)
  useBackHandler(!navOnly && !barsOnly && view !== 'hub', () => { if (view === 'developer_tools' && devSubpage) setDevSubpage(null); else handleHeaderBack(); }, 5);

  // Dec 6 2026 (owner's admin check): the page title shows the SAME number as its bar (01 … 07, 2.3 …) — the old fixed
  // titles still had the numbers from before the Dec 4 menu (e.g. "3.1 Income" on bar 1.1, two "7.1" pages)
  const navNo = (() => {
    const gs = adminGroups({ pay: 0, yearly: 0, reports: 0 });
    for (let gi = 0; gi < gs.length; gi++) {
      if (gs[gi].go === view) return `${String(gi + 1).padStart(2, '0')} ${gs[gi].t}`;
      const ii = gs[gi].items.findIndex((i) => i.v === view);
      if (ii >= 0) return `${gi + 1}.${ii + 1} ${gs[gi].items[ii].t}`;
    }
    return '';
  })();
  const headerTitle = navNo && view !== 'hub' && view !== 'user_detail' ? navNo :
    view === 'hub'
      ? 'Admin'
      : view === 'user_detail'
        ? selectedUser?.full_name || selectedUser?.email || 'User Detail'
        : (
            {
              dashboard: 'Admin', visit_board: 'Visitors in detail', // Dec 12 2026: not a menu bar, so no number (1.1 is Income)
              users: '02 Users',
              customers: '02 Customers',
              give_premium: '02 Give Premium',
              payments: '3.2 AI Credit Payments',
              plans: '4.1 AI Credit Packages',
              gifts: '4.4 Gift Codes',
              app_yearly: '3.3 ROSE Premium · Yearly',
              bills: '1.5 Bills',
              lifetime_gifts: '4.3 Lifetime Gift Setting',
              income: '3.1 Income',
              logins: '1.3 Login Activity',
              notify_all: '11.1 Notify All',
              deletions: '1.5 Delete Requests',
              site_visitors: '7.2 Site Visitors · All',
              team_ideas: '10.2 Team Ideas',
              study_brain: 'Study Brain',
              ai_health: '13.1 AI Health',
              beta: '12.1 Beta & Update',
              dev_profile: '1.4 Developers',
              businesses: 'Businesses',
              team_activity: '10.1 Team Activity',
              reports: '13.2 Reports & Feedback',
              team_list: '10.3 Imtiaz List',
              store: '12.2 Store Readiness',
              videos: '11.4 Tutorial Videos',
              website_builder: '06 Shops & Websites',
              wb_live: '7.1 Live Now', wb_stores: '6.1 All Stores', wb_orders: '6.2 All Orders', wb_signups: '6.3 Sign-ups & Plans',
              wb_payments: '3.4 Website Payments', wb_chats: '8.2 Live Chats', wb_alerts: '8.3 Store Alerts', wb_demos: '6.4 Demo Stores',
              shop_banners: '9.4 All Shops Banner',
              editor_banners: 'Editor Banners',
              website_access: '4.2 Website Plans & Access',
              brand: 'myrosebd.com',
              site_switches: '9.1 Site Switches',
              ai_key: '05 AI Key & Billing',
              support_id: 'Open shop admin',
              site_reviews: '9.5 Site Reviews',
              admin_sms: '11.2 Admin SMS',
              autopilot: '8.1 Auto-pilot',
              all_inbox: 'All inbox',
              site_studio: 'Site Studio',
              guide: '1.2 Admin Guide',
              ext_sites: '6.5 Connected Other Sites',
              ext_code: '6.6 Setup Code & Guide',
              ext_pixel: '7.3 Pixel & Analytics',
              m_plans: 'Sign-ups, plans & access',
              m_visitors: 'Live now & visitors',
              m_gifts: 'Gift codes & lifetime gift',
              m_other: 'Other sites',
              ads_info: '7.1 Business info', ads_tracking: '7.2 Tracking & Pixels', ads_meta: 'Facebook (Meta)', ads_tiktok: 'TikTok', ads_google: 'Google',
              ads_analysis: '7.3 Analysis', ads_campaigns: '7.4 Campaigns', ads_leads: '7.5 Leads',
            } as Record<string, string>
          )[view] || 'Admin';

  const isRefreshing = statsLoading || usersLoading;

  const go = (v: AdminView) => {
    if (navOnly || barsOnly) onPick?.(v);
    else setView(v);
  };
  // 🔒 LOCKED (owner OK, Dec 4 2026 11:28, admin_design_demo): the admin menu = dashboard on top (phone) + 6 parts (AdminNav.tsx).
  // The old 13 big bars / 5 groups are replaced; every page is still reachable from here.
  const navGroups = adminGroups({ pay: pendingPayments, yearly: yearlyPending, reports: openReports, health: aiHealthBadge || undefined, wait: teamWaits }).map((g) => ({
    ...g,
    items: g.items
      .filter((i) => i.v !== 'motivation' || Boolean(onOpenMotivation))
      .map((i) => (i.v === 'motivation' ? { ...i, onClick: onOpenMotivation } : i.v === 'developer_tools' ? { ...i, onClick: () => { setDevSubpage(null); go('developer_tools'); } } : i)),
  }));
  const hubBars = (
    <div className="space-y-2.5">
      <AdminNav
        groups={navGroups}
        active={activeView ?? (view !== 'hub' ? view : null)}
        light={light /* Dec 18 2026 (owner): the PC menu's admin bars follow ☀️ / 🌙 too (was always dark) */}
        onGo={(v) => go(v as AdminView)}
        top={<>{/* 🔒 Dec 22 2026 (owner OK): EMERGENCY STOP ALL, very top (StopAllSwitch.tsx) */}<StopAllSwitch light={light} />{navOnly && <div className="mt-2.5"><AdminHome compact light={light} onOpen={(v) => go(v as AdminView)} /></div>}</>}
      />
      {/* LOCKED (owner, Nov 30 7:36 PM): Gmail account card under all the bars (AccountCard.tsx) */}
      {!barsOnly && <AccountCard admin />}
    </div>
  );

  if (barsOnly) return hubBars;

  if (navOnly) {
    return (
      <div className={`adm-nav flex min-h-0 flex-1 flex-col ${light ? 'adm-light bg-[#05070B]' : ''}`}>
        <header className="flex shrink-0 items-center gap-2 border-b border-white/[0.08] px-4 pt-[env(safe-area-inset-top)] [min-height:calc(3rem+env(safe-area-inset-top))]">
          <span className="flex-1 text-sm font-semibold tracking-wider text-amber-200">{heading || 'ADMIN'}</span>
          <button type="button" onClick={flipLight} aria-label="Light or dark" className="flex h-8 w-8 items-center justify-center rounded-md text-base hover:bg-white/10">{light ? '🌙' : '☀️'}</button>
        </header>
        <div className="one-layer tiya-scroll rose-grid-bg flex-1 overflow-y-auto px-3.5 py-3">{hubBars}</div>
      </div>
    );
  }

  // Dec 13 2026 (owner OK): pages used both as their own view and as a tab of the 18-bar menu
  const customersOf = (part?: BoardPart) => custStore ? (
    <StorePanel userId="" forceStoreId={custStore} onExit={() => setCustStore('')} />
  ) : (
    <AdminCustomers
      onOpenStore={(id) => setCustStore(id)}
      onOpenRose={(email) => { setSearchQuery(email); setView('users'); }}
      onOpenWebsitePlans={() => setView('website_access')}
      part={part}
    />
  );
  const customersEl = customersOf();
  const boardOf = (rest?: React.ReactNode) => <AdminBoard onOpen={(v) => go(v as AdminView)} people={(p) => customersOf(p)} rest={rest} />;
  const notifyEl = (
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
  );
  const openCard = (title: string, note: string, onOpen?: () => void) => (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-white/[0.08] dark:bg-[#11151E]">
      <p className="text-[13px] font-bold text-slate-900 dark:text-white">{title}</p>
      <p className="mt-1 text-[12px] text-slate-500 dark:text-slate-400">{note}</p>
      {onOpen && <button type="button" onClick={onOpen} className="mt-3 min-h-[40px] w-full rounded-xl bg-teal-600 text-[12px] font-bold text-white hover:bg-teal-500">OPEN ›</button>}
    </div>
  );

  if (view === 'developer_tools') {
    return (
      <div className={`madm contents ${light ? 'adm-light' : ''}`}><DeveloperToolsPage
        settings={settings}
        voiceState={voiceState}
        errorLog={errorLog}
        subpage={devSubpage}
        onSelectSubpage={setDevSubpage}
        onClearErrorLog={onClearErrorLog}
        onBack={() => {
          setDevSubpage(null);
          handleHeaderBack(); // Dec 12 2026: back to the admin page it was opened from
        }}
      /></div>
    );
  }

  return (
    <div className={`madm flex min-h-0 flex-1 flex-col ${light ? 'adm-light bg-[#05070B]' : ''}`} style={{ background: light ? '#f4f6f9' : '#0b0d12' }}>
      {/* Admin Top Header — Dec 4 2026 11:28 (owner OK): soft navy / warm paper, no grid lines */}
      <header className="flex shrink-0 pt-[env(safe-area-inset-top)] [min-height:calc(3.25rem+env(safe-area-inset-top))] items-center justify-between border-b border-slate-200 px-2 dark:border-white/[0.08]">
        <button
          type="button"
          onClick={() => { if (!runDeeperBack(5)) handleHeaderBack(); } /* 🔒 Dec 22 2026: a step inside the page (2.4 INBOX) goes back first */}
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
        className={`one-layer tiya-scroll flex-1 overflow-y-auto px-4 py-4 ${view === 'hub' ? '' : 'rose-grid-bg'}`}
      >
        {view === 'hub' && boardOf(hubBars)}
        {view === 'dashboard' && boardOf()}
        {view !== 'hub' && view !== 'dashboard' && <BarInfo id={`adm.${view}`} help={helpForAdmin(view)} />}

        {view === 'payments' && <AdminPaymentsPage onCountChange={setPendingPayments} />}
        {view === 'plans' && <AdminPlansPage />}
        {view === 'gifts' && <AdminGiftCodesPage />}
        {view === 'beta' && <AdminBeta />}
        {view === 'app_yearly' && <AdminAppYearly mode="yearly" onPendingChange={setYearlyPending} />}
        {view === 'bills' && <AdminBills />}
        {view === 'study_brain' && <AdminStudyBrain />}
        {view === 'lifetime_gifts' && <AdminAppYearly mode="gifts" />}
        {view === 'ext_sites' && <AdminExtSites mode="sites" />}
        {view === 'ext_code' && <AdminExtSites mode="code" />}
        {view === 'ext_pixel' && <AdminExtSites mode="pixel" />}
        {view === 'income' && <MoneyDashboard onPending={() => goMoneyPending()} />}
        {view === 'give_premium' && <AdminGivePremiumPage />}
        {view === 'logins' && <AdminLoginGrouped />}{/* Dec 13 2026 (owner OK): one row per Gmail, 30-day auto clean */}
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
        {view === 'editor_banners' && <AdminEditorBanners />}
        {view === 'website_access' && <AdminWebsiteAccessPage />}
        {view === 'admin_sms' && <AdminSmsPage />}
        {view === 'brand' && <AdminBrandPage />}
        {view === 'ads_info' && <AdminMerged tabs={[['Business info', <AdsBusinessInfo key="i" />], ['Contact page (what visitors see)', <AdminBrandPage key="b" />]]} />}
        {view === 'ads_tracking' && <AdsTracking />}
        {view === 'ads_meta' && <AdsPlatform p="meta" />}
        {view === 'ads_tiktok' && <AdsPlatform p="tiktok" />}
        {view === 'ads_google' && <AdsPlatform p="google" />}
        {view === 'ads_analysis' && <AdsAnalysis />}
        {view === 'ads_campaigns' && <AdsCampaigns />}
        {view === 'ads_leads' && <AdsLeads />}
        {view === 'm_plans' && <AdminMerged tabs={[['Sign-ups & plans', <AdminWebsiteBuilderDemo key="s" startPage="signups" />], ['Plans & access (Gmail)', <AdminWebsiteAccessPage key="a" />]]} />}
        {view === 'm_visitors' && <AdminMerged tabs={[['Live now', <AdminWebsiteBuilderDemo key="l" startPage="live" />], ['All visitors', <AllSiteVisitors key="v" />]]} />}
        {view === 'm_gifts' && <AdminMerged tabs={[['Gift codes', <AdminGiftCodesPage key="g" />], ['Lifetime gift', <AdminAppYearly key="y" mode="gifts" />]]} />}
        {view === 'm_other' && <AdminMerged tabs={[['Connected sites', <AdminExtSites key="s" mode="sites" />], ['Setup code', <AdminExtSites key="c" mode="code" />], ['Pixel & analytics', <AdminExtSites key="p" mode="pixel" />]]} />}
        {/* Dec 13 2026 22:35 (owner OK, admin_menu_45_to_18_mockup): the 18-bar menu — old pages as tabs */}
        {/* 🔒 Dec 18 2026 (owner OK, Admin-menu-merge-mockup): Money in = INCOME · TO APPROVE · BILLS (g_pay opens TO APPROVE) */}
        {(view === 'g_income' || view === 'g_pay') && <AdminMerged key={view} start={view === 'g_pay' ? 1 : undefined} tabs={[
          ['Income', <MoneyDashboard key="i" onPending={() => goMoneyPending()} />],
          [`To approve${pendingPayments + yearlyPending ? ' · ' + (pendingPayments + yearlyPending) : ''}`, <AdminStack key="p" parts={[
            ['SHOPS · WEBSITE PLANS', '#3b82f6', <AdminWebsiteBuilderDemo key="w" startPage="payments" />],
            ['ROSE PREMIUM · AI CREDITS', '#a855f7', <AdminPaymentsPage key="a" onCountChange={setPendingPayments} />, pendingPayments],
            ['ROSE BUSINESS · 1 YEAR', '#ec4899', <AdminAppYearly key="y" mode="yearly" onPendingChange={setYearlyPending} />, yearlyPending],
          ]} />],
          ['Bills', <AdminBills key="b" />]]} />}
        {view === 'g_prices' && <AdminMerged tabs={[['Credit packages', <AdminPlansPage key="p" only="packs" />], ['AI key & billing', <AdminAiKeyPage key="k" />], ['Payment numbers', <AdminPlansPage key="n" only="pay" />], ['AI models', <AdminPlansPage key="m" only="models" />], ['Gift codes', <AdminGiftCodesPage key="g" />], ['Lifetime gift', <AdminAppYearly key="l" mode="gifts" />]]} />}
        {view === 'g_customers' && <AdminCustomersHome people={(p) => customersOf(p)} more={[{ t: 'Website plans', el: <AdminWebsiteAccessPage /> }, { t: 'Logins', el: <AdminLoginGrouped /> }, { t: 'Delete requests', el: <AdminDeletionRequestsPage /> }]} />}
        {view === 'g_shops' && <AdminMerged tabs={[['All stores', <AdminWebsiteBuilderDemo key="s" startPage="stores" />], ['Alerts', <AdminWebsiteBuilderDemo key="a" startPage="alerts" />], ['Auto-pilot', <AdminAutoPilot key="p" />], ['Demo stores', <AdminWebsiteBuilderDemo key="d" startPage="demos" />], ['All shop reviews', <AdminShopReviews key="r" onOpenShop={(id) => { setCustStore(id); setView('customers'); }} />]]} />}
        {view === 'g_messages' && <AdminMerged tabs={[['INBOX', <AdminInboxHub key="h" />], ['MY ROSE BD · CONNECT', <BusinessInbox key="m" />], ["Shops' inboxes", <AdminInbox key="i" />], ['myrosebd.com chats', <AdminWebsiteBuilderDemo key="c" startPage="chats" />]]} />}
        {view === 'g_visitors' && <AdminMerged tabs={[['Live now', <AdminWebsiteBuilderDemo key="l" startPage="live" />], ['Shop visitors', <AllSiteVisitors key="v" />], ['myrosebd.com', <AdsAnalysis key="a" />]]} />}
        {view === 'g_ads' && <AdminMerged tabs={[['Campaigns', <AdsCampaigns key="c" />], ['Leads', <AdsLeads key="d" />]]} />}
        {view === 'g_track' && <AdminMerged tabs={[['Facebook', <AdsPlatform key="f" p="meta" />], ['TikTok', <AdsPlatform key="t" p="tiktok" />], ['Google', <AdsPlatform key="o" p="google" />], ['Other sites', <AdminExtSites key="p" mode="pixel" />]]} />}
        {view === 'g_site' && <AdminMerged tabs={[['Switches', <AdminSiteSwitchesPage key="s" />], ['Business info', <AdsBusinessInfo key="i" />], ['Contact page', <AdminBrandPage key="b" />], ['Shops banner', <AdminShopBanners key="n" />], ['Reviews', <AdminSiteReviews key="r" />], ['Developers', <AdminDeveloperProfilePage key="d" />], ['Other sites', <AdminExtSites key="o" mode="sites" />], ['Setup code', <AdminExtSites key="c" mode="code" />]]} />}
        {/* 🔒 Dec 19 2026 (owner OK, team mockups): all parts open, one under another (AdminStacked.tsx) */}
        {view === 'g_team' && <AdminTeamPage />}
        {view === 'g_send' && <AdminStacked parts={[['Notify all', <React.Fragment key="n">{notifyEl}</React.Fragment>, 'one message to every user'], ['Admin SMS', <AdminSmsPage key="s" />, "MY ROSE BD's own SMS account"], ['Motivation', <React.Fragment key="m">{openCard('MOTIVATION', 'Daily quotes for every user.', onOpenMotivation)}</React.Fragment>, 'daily quote for every user'], ['Tutorial videos', <AdminVideosPage key="v" />, 'shown in ROSE and in the welcome mail']]} />}
        {view === 'g_health' && <AdminStacked parts={[['AI health', <AdminAiHealth key="h" />, 'checked every night'], ['Reports', <AdminReportsPage key="r" />, 'problems users sent'], ['Developer tools', <React.Fragment key="d">{openCard('DEVELOPER TOOLS', 'Error log · app status · find problems · system info.', () => { setDevSubpage(null); go('developer_tools'); })}</React.Fragment>], ['Beta & update', <AdminBeta key="b" />, 'Android APK for everyone'], ['Store readiness', <TeamChecklist key="s" canEdit listName="STORE READINESS" />, 'Play Store / Microsoft Store']]} />}
        {view === 'g_release' && <AdminMerged tabs={[['Beta & update', <AdminBeta key="b" />], ['Store readiness', <TeamChecklist key="s" canEdit listName="STORE READINESS" />]]} />}
        {view === 'site_switches' && <AdminSiteSwitchesPage />}
        {view === 'autopilot' && <AdminAutoPilot />}
        {view === 'all_inbox' && <AdminInbox />}
        {view === 'site_studio' && <AdminSiteStudio />}
        {view === 'ai_key' && <AdminAiKeyPage />}
        {view === 'support_id' && <AdminMerged tabs={[['Open shop admin', <AdminSupportOpen key="i" />], ['Site studio', <AdminSiteStudio key="s" />]]} />}{/* 🔒 Jan 1 2027 */}
        {view === 'customers' && customersEl}
        {view === 'site_reviews' && <AdminSiteReviews />}
        {view === 'guide' && <AdminGuidePage onOpen={(v) => setView(v as AdminView)} />}

        {view === 'visit_board' && (
          <div className="space-y-4">
            {/* 🔒 Dec 17 2026 (owner OK, Dashboard-demo): the NEW dashboard (AdminDashboard.tsx); the old AdminHome now lives inside its "ব্যবসা" card */}
            <AdminDashboard onOpen={(v) => go(v as AdminView)} />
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


        {view === 'notify_all' && notifyEl}
      </div>
    </div>
  );
};
