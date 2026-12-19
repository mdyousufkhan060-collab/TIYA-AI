import { userMode } from '../../lib/userMode';
import React from 'react';
import { useAppUpdateBadge } from '../beta/useAppUpdateBadge';
import { SettingsPageId, TiyaSettings, UserProfile } from '../../types/tiya';
import { isProfilePremium } from './PremiumPage';
import { BarGroup, SettingsBar } from './SettingsShell';
import { usePanelLight } from '../../hooks/usePanelLight';
import { supabase } from '../../lib/supabase';
import { AdminBrandPage, RoseSupportCard } from '../admin/AdminBrandPage';
import { AccountCard } from '../ui/AccountCard';
import { buildMenuTree } from '../desktop/PcMenu';
import { useOtherSite } from '../../hooks/useOtherSite';
import { PinkMenu } from '../desktop/PinkMenu';
import { RoseNav } from '../desktop/RoseNav';
import { UpdateNotice } from '../beta/BetaPages';

interface SettingsHubProps {
  settings: TiyaSettings;
  profile: UserProfile | null;
  chatCount: number;
  userEmail?: string | null;
  isAdmin?: boolean;
  onOpenPage: (page: SettingsPageId) => void;
  /** PC two-pane view: highlight the open page */
  activePage?: SettingsPageId | null;
  /** website owners and their staff: top button back to their 6-bar website page */
  onBackToWebsite?: () => void;
  /** PC (approved demo Nav-B): only these bars (a left-menu section) */
  only?: SettingsPageId[];
  /** PC: bars that live in the left menu are left out here (no double bars) */
  hide?: SettingsPageId[];
  /** PC section title in place of 'Settings' */
  heading?: string;
  /** Dec 2 2026 (owner): PC left menu — the hub sits under "Settings"; the open page appears right under its own bar */
  embedded?: boolean;
  slotFor?: SettingsPageId | null;
  onSlot?: (el: HTMLDivElement | null) => void;
  /** Dec 2 2026 (owner OK): admin — the admin bar list shown inside the ADMIN bar */
  adminBars?: React.ReactNode;
  /** Dec 2 2026 11:35 (owner OK): phone Settings = the PC menu's bars (no PC bar) */
  onWorkspace?: (sub: string) => void;
  onWebsite?: () => void;
  showBusiness?: boolean;
  shopOwner?: boolean;
  syncLine?: React.ReactNode;
}

export const SettingsHub: React.FC<SettingsHubProps> = ({
  settings,
  profile,
  chatCount,
  userEmail,
  isAdmin = false,
  onOpenPage,
  activePage = null,
  onBackToWebsite,
  only,
  hide,
  heading,
  embedded = false,
  slotFor = null,
  onSlot,
  adminBars,
  onWorkspace,
  onWebsite,
  showBusiness = false,
  shopOwner = false,
  syncLine,
}) => {
  const hasNativeBridge =
    typeof window !== 'undefined' && typeof window.TiyaNative?.run === 'function';

  const geminiReady = settings.connectionStatus === 'ready';
  const groqReady = settings.providerConnections.groq?.status === 'ready';
  const connectionValue = geminiReady || groqReady ? 'FREE KEY' : isAdmin || isProfilePremium(profile) ? 'PREMIUM' : 'NO KEY';

  const updateBadge = useAppUpdateBadge();
  const [myTasks, setMyTasks] = React.useState<{ total: number; done: number }>({ total: 0, done: 0 });
  React.useEffect(() => {
    if (isAdmin) return;
    void supabase
      .from('team_checklist')
      .select('done')
      .then(({ data }) => {
        const list = (data as Array<{ done: boolean }>) || [];
        setMyTasks({ total: list.length, done: list.filter((x) => x.done).length });
      });
  }, [isAdmin, activePage]);

  const [roseOpen, setRoseOpen] = React.useState(false);
  // Dec 2 2026 10:46 AM (owner OK): admin Settings = Gmail card on top, then ROSE (all ROSE bars) and ADMIN (all admin bars); one open at a time
  const [sect, setSect] = React.useState<'' | 'rose' | 'admin'>(() => { try { return (sessionStorage.getItem('rose_hub_sect') as '' | 'rose' | 'admin') || ''; } catch { return ''; } });
  const openSect = (k: 'rose' | 'admin') => { const v = sect === k ? '' : k; setSect(v); try { sessionStorage.setItem('rose_hub_sect', v); } catch { /* ignore */ } };
  const adminLayout = isAdmin && Boolean(adminBars) && !only && !hide;
  const phoneMenu = Boolean(onWorkspace) && !embedded && !only && !hide;
  const otherSite = useOtherSite(Boolean(showBusiness || isAdmin)); // Dec 18 2026 (owner OK): MY WEBSITE only once connected
    const menuTree = React.useMemo(
    () =>
      buildMenuTree({
        isAdmin,
        showBusiness: showBusiness || isAdmin,
        adminBars,
        onSettings: (pg) => onOpenPage(pg as SettingsPageId),
        onWorkspace: (sub) => onWorkspace?.(sub),
        onWebsite: () => (onWebsite ? onWebsite() : onWorkspace?.('store')),
        shopOwner,
        syncLine,
        otherSite,
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [isAdmin, showBusiness, adminBars, shopOwner, syncLine, userMode(), otherSite],
  );
  const [roseOn, setRoseOn] = React.useState(true);
  React.useEffect(() => {
    void supabase.from('site_settings').select('value').eq('key', 'app_rose_card').maybeSingle().then(({ data }) => setRoseOn((data as { value?: unknown } | null)?.value !== false));
  }, []);

  const [light, flipLight] = usePanelLight();
  const premiumValue = isAdmin ? 'ADMIN' : isProfilePremium(profile) ? 'PREMIUM' : 'FREE';

  const mainItems: Array<{
    num: string;
    id: SettingsPageId;
    title: string;
    value?: string;
  }> = [
    {
      num: '01',
      id: 'about',
      title: 'ABOUT & GUIDE',
    },
    {
      num: '02',
      id: 'connections',
      title: 'CONNECTIONS',
      value: connectionValue,
    },
    {
      num: '03',
      id: 'voice_language',
      title: 'ROSE & YOU', // 🔒 Dec 19 2026 (owner): was VOICE & LANGUAGE
      // Dec 2 2026 (owner): short value only — no long text in the chip
      value: settings.language === 'Bengali' ? 'BANGLA' : String(settings.language || '').toUpperCase(),
    },
    {
      num: '04',
      id: 'phone_control',
      title: 'PHONE CONTROL',
      value: hasNativeBridge ? 'Android' : 'App only',
    },
    {
      num: '05',
      id: 'chats_memory',
      title: 'CHATS & MEMORY',
      value: `${chatCount}`,
    },
    {
      num: '06',
      id: 'premium',
      title: 'PREMIUM',
      value: premiumValue,
    },
  ];
  // WORKSPACE (business) is always the last bar, under ROSE's own bars
  const workspaceItem = {
    num: '',
    id: 'workspace' as SettingsPageId,
    title: 'WORKSPACE',
    value: isAdmin ? 'BUSINESS' : (profile?.account_mode || 'personal').toUpperCase(),
  };

  return (
    <div className={`flex min-h-0 flex-1 flex-col ${light && !embedded ? 'adm-light bg-[#05070B]' : ''}`}>
      {!embedded && <header className="flex h-12 shrink-0 items-center border-b border-white/[0.08] px-4">
        <h1 className="font-display flex-1 text-sm font-semibold tracking-wider text-[#F4F5F7] uppercase">
          {heading || 'Settings'}
        </h1>
        <button type="button" onClick={flipLight} aria-label="Light or dark" data-testid="panel-theme" className="flex h-8 w-8 items-center justify-center rounded-md text-base hover:bg-white/10">
          {light ? '🌙' : '☀️'}
        </button>
      </header>}

      <div className={embedded ? 'space-y-3 py-1' : 'pk-zone tiya-scroll rose-grid-bg flex-1 space-y-3 overflow-y-auto px-3.5 py-3'}>
        {onBackToWebsite && !phoneMenu && (
          <button
            type="button"
            onClick={onBackToWebsite}
            data-testid="settings-back-to-website"
            className="flex h-12 w-full items-center gap-2.5 rounded-xl px-3.5 text-left text-[12.5px] font-extrabold tracking-wider text-white"
            style={{ background: 'linear-gradient(90deg,#6d28d9,#7c3aed)' }}
          >
            {/* LOCKED (owner, Dec 1 2026 10:52 AM): only this top button, named STORE ADMIN (the bottom bar was removed) */}
            <span className="text-base">‹</span> STORE ADMIN
            {/* Dec 2 2026 22:10 (owner): MY WEBSITE lives here only */}
            <span className="ml-auto text-[11px] font-bold tracking-wider text-violet-100">MY WEBSITE ›</span>
          </button>
        )}
        {/* LOCKED (owner, Dec 2 2026 11:35 AM, approved demo): phone Settings = Gmail card on top, then the same big bars as the
            PC menu (ROSE · BUSINESS · ADMIN · SUPPORT · POLICY · PLAN, no PC bar); every bar opens its bars right under it */}
        {phoneMenu && (
          <div className="pc-menu space-y-2 pb-2">
            {/* Dec 3 2026 3:00 PM (owner OK, pink demo): pink MY ROSE panel; MY SHOP on top replaces the STORE ADMIN button */}
            {/* 🔒 Dec 4 2026 11:51 (owner OK): the admin's bar design for ROSE too (RoseNav.tsx) */}
            <RoseNav
              noSun
              tree={menuTree}
              shopOwner={Boolean(onBackToWebsite)}
              onShop={onBackToWebsite}
              business={isAdmin || showBusiness || Boolean(onBackToWebsite)}
              values={{ 'set:connections': connectionValue, 'set:voice_language': settings.language === 'Bengali' ? 'BANGLA' : String(settings.language || '').toUpperCase(), 'set:phone_control': hasNativeBridge ? 'ANDROID' : undefined, 'set:chats_memory': String(chatCount), 'set:premium': premiumValue, 'set:app_update': updateBadge || undefined }}
            />
            {/* 🔒 Dec 2 2026 22:06 (owner): the update message, last of all */}
            <UpdateNotice />
            {/* 🔒 Dec 12 2026 (owner): the Gmail card at the very bottom, for every user (was on top) */}
            <AccountCard admin={isAdmin} onOpen={() => onOpenPage('my_account')} />
          </div>
        )}
        {!phoneMenu && roseOn && !only && !hide && (
          <div className="space-y-2">
            <RoseSupportCard open={roseOpen} onOpen={() => setRoseOpen((v) => !v)} />
            {roseOpen && <AdminBrandPage />}
          </div>
        )}
        {/* One numbered list, no gaps: ROSE's bars, (TEAM) MY TASK LIST, PRIVACY CONTROLS, MY ACCOUNT, then WORKSPACE last */}
        {/* LOCKED (owner, Nov 30): while ROSE SUPPORT is open, only its page shows (no Settings bars under it) */}
        {!phoneMenu && !roseOpen && (() => {
          // LOCKED (owner, Nov 30 — approved demo AllBars-demo): Admin-style bars in 3 coloured groups, numbers 01… in order
          const all = [
            ...mainItems,
            ...(myTasks.total > 0 ? [{ num: '', id: 'team_list' as SettingsPageId, title: 'MY TASK LIST', value: `${myTasks.done}/${myTasks.total}` }] : []),
            { num: '', id: 'privacy_controls' as SettingsPageId, title: 'PRIVACY CONTROLS', value: undefined as string | undefined },
            // LOCKED (owner OK, Nov 30 8:20 PM): no MY ACCOUNT bar — the Gmail card at the bottom opens it
            workspaceItem,
            // LOCKED (owner, Nov 30 — approved Beta-mockup): HELP & UPDATE group (components/beta/BetaPages.tsx)
            { num: '', id: 'help_feedback' as SettingsPageId, title: 'HELP & FEEDBACK', value: 'REPORT · GROUP' as string | undefined },
            { num: '', id: 'app_update' as SettingsPageId, title: 'APP UPDATE', value: updateBadge },
          ].filter((item) => (!only || only.includes(item.id)) && (!hide || !hide.includes(item.id)));
          const GROUPS: Array<[string, string, SettingsPageId[]]> = [
            ['ROSE · SETUP', '#22d3ee', ['about', 'connections', 'voice_language', 'phone_control']],
            ['MY DATA', '#fbbf24', ['chats_memory', 'team_list', 'privacy_controls', 'my_account']],
            ['PLAN & WORK', '#f472b6', ['premium', 'workspace']],
            ['HELP & UPDATE', '#34d399', ['help_feedback', 'app_update']],
          ];
          let n = 0;
          const roseList = (
            <>
              {GROUPS.map(([g, color, ids]) => {
                const items = all.filter((x) => ids.includes(x.id));
                if (!items.length) return null;
                return (
                  <BarGroup key={g} title={g} color={color} count={items.length}>
                    {items.map((item) => (
                      <React.Fragment key={item.id}>
                        <SettingsBar
                          badge={String(++n).padStart(2, '0')}
                          title={item.title}
                          value={item.value}
                          onClick={() => onOpenPage(item.id)}
                          tone={activePage === item.id || slotFor === item.id ? 'accent' : 'default'}
                          testId={`settings-item-${item.id}`}
                        />
                        {/* PC left menu: the open page is placed here, under its own bar (App.tsx portal) */}
                        {embedded && slotFor === item.id && <div ref={onSlot} className="pc-slot ml-2 border-l-2 border-white/50 pl-2" />}
                      </React.Fragment>
                    ))}
                  </BarGroup>
                );
              })}
            </>
          );
          if (adminLayout)
            return (
              <div className="space-y-2 pb-2">
                <AccountCard admin={isAdmin} onOpen={() => onOpenPage('my_account')} />
                <SettingsBar badge="⚙" title="ROSE" value={`${all.length} BARS`} tone={sect === 'rose' ? 'accent' : 'default'} onClick={() => openSect('rose')} testId="settings-sect-rose" />
                {sect === 'rose' && <div className="ml-2 border-l-2 border-teal-400/60 pl-2">{roseList}</div>}
                <SettingsBar badge="♛" title="ADMIN" value="13 BARS" tone={sect === 'admin' ? 'accent' : 'default'} onClick={() => openSect('admin')} testId="settings-sect-admin" />
                {sect === 'admin' && <div className="ml-2 border-l-2 border-amber-400/70 pl-2">{adminBars}</div>}
              </div>
            );
          return (
            <div className="pb-2">
              {roseList}
              {/* LOCKED (owner, Nov 30 7:36 PM): Gmail account card under all the bars (AccountCard.tsx) */}
              {!only && <AccountCard admin={isAdmin} onOpen={() => onOpenPage('my_account')} />}
            </div>
          );
        })()}
      </div>
    </div>
  );
};
