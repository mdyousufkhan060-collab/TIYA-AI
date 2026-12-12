/**
 * 🔒 LOCKED (owner MD YOUSUF KHAN OK, Dec 4 2026 11:28, admin_design_demo + admin_menu_demo): the ADMIN menu.
 * Soft colours that do not tire the eyes (soft navy in dark, warm paper in light), clear sentence-case text, 6 parts
 * with a thin colour line on the left: Money · Shops · ROSE users · myrosebd.com site · Team & send · App & health.
 * A part opens its bars right under it, one under another, the same size (logo · small number 1.1 · name + small line).
 * A red number = something waits.
 * Same on phone and PC. Every old admin page is still here — only grouped; 2–3 pages of one job became one button
 * (they open as tabs in one page, AdminMerged in AdminScreen.tsx). Own file.
 */
import React, { useEffect, useState } from 'react';
import { ChevronDown, ChevronRight, ChevronUp } from 'lucide-react';

export type NavItem = { v: string; ic?: string; t: string; s?: string; badge?: number; onClick?: () => void };
/** go: a bar that opens a page by itself (no bars inside); s: small line under its name */
export type NavGroup = { k: string; t: string; ic: string; c: string; items: NavItem[]; go?: string; s?: string };

export function adminGroups(b: { pay: number; yearly: number; reports: number; health?: string }): NavGroup[] {
  return [
    { k: 'money', t: 'Money', ic: '💰', c: '#3fae7a', items: [
      { v: 'income', ic: '📈', t: 'Income', s: 'day · month' },
      { v: 'wb_payments', ic: '💳', t: 'Website payments', s: 'shop plans paid' },
      { v: 'payments', ic: '🪙', t: 'AI credit payments', s: 'credits', badge: b.pay },
      { v: 'app_yearly', ic: '👑', t: 'Premium yearly', s: 'approve', badge: b.yearly },
      { v: 'bills', ic: '🧾', t: 'Bills', s: 'invoice · send' }, // 🔒 Dec 12 2026 (owner OK): AdminBills.tsx
    ] },
    { k: 'shops', t: 'Shops', ic: '🏬', c: '#3a9fc4', items: [
      { v: 'wb_stores', ic: '🏪', t: 'All stores', s: 'every shop' },
      { v: 'wb_orders', ic: '🧾', t: 'All orders', s: 'every shop' },
      { v: 'm_plans', ic: '📝', t: 'Sign-ups, plans & access', s: 'Gmail · plan · days' },
      { v: 'm_visitors', ic: '👀', t: 'Live now & visitors', s: 'stores · sales · visits' },
      { v: 'wb_chats', ic: '💬', t: 'Live chats', s: 'shop chats' },
      // Dec 7 2026 19:47 (owner OK, rose_business_inbox_mockup): every business's WhatsApp · Page · e-mail (AdminInbox.tsx)
      { v: 'all_inbox', ic: '📥', t: 'All inbox', s: 'WhatsApp · Page · email' },
      { v: 'wb_alerts', ic: '🔔', t: 'Store alerts', s: 'problems' },
      { v: 'autopilot', ic: '🤖', t: 'Auto-pilot', s: 'all businesses' },
      { v: 'wb_demos', ic: '🎨', t: 'Demo stores', s: 'designs to pick' },
    ] },
    { k: 'users', t: 'ROSE users', ic: '👥', c: '#6b8cf0', items: [
      { v: 'customers', ic: '👤', t: 'Customers', s: 'Gmail · plans' },
      { v: 'plans', ic: '📦', t: 'AI credit packages', s: 'prices' },
      { v: 'ai_key', ic: '🔑', t: 'AI key & billing', s: 'Gemini · Groq' },
      { v: 'm_gifts', ic: '🎁', t: 'Gift codes & lifetime gift', s: 'free months' },
      { v: 'logins', ic: '🚪', t: 'Login activity', s: 'who came in' },
      { v: 'deletions', ic: '🗑️', t: 'Delete requests', s: 'account delete' },
    ] },
    { k: 'site', t: 'myrosebd.com site', ic: '🎨', c: '#c07ad6', items: [
      { v: 'site_studio', ic: '🖌️', t: 'Site studio', s: 'ROSE · big changes' },
      { v: 'site_switches', ic: '🎚️', t: 'Site switches', s: 'ROSE branding' },
      { v: 'shop_banners', ic: '🪧', t: 'All shops banner', s: 'every shop admin' },
      { v: 'site_reviews', ic: '⭐', t: 'Site reviews', s: 'myrosebd.com' },
      { v: 'support_id', ic: '🆔', t: 'Support ID', s: 'open a shop' },
      { v: 'dev_profile', ic: '👨‍💻', t: 'Developers', s: 'public profile' },
      { v: 'm_other', ic: '🔗', t: 'Other sites', s: 'connect · code · pixel' },
    ] },
    { k: 'team', t: 'Team & send', ic: '🤝', c: '#9b86e8', items: [
      { v: 'team_activity', ic: '📋', t: 'Team activity', s: 'who did what' },
      { v: 'team_ideas', ic: '💡', t: 'Team ideas', s: 'app updates too' },
      { v: 'study_brain', ic: '🧠', t: 'Study brain', s: 'what ROSE learned · check' }, // 🔒 Dec 12 2026: AdminStudyBrain.tsx
      { v: 'team_list', ic: '✅', t: 'Imtiaz list', s: 'PC & app' },
      { v: 'notify_all', ic: '📣', t: 'Notify all', s: 'to every user' },
      { v: 'admin_sms', ic: '✉️', t: 'Admin SMS', s: 'my own SMS' },
      { v: 'motivation', ic: '✨', t: 'Motivation', s: 'quotes' },
      { v: 'videos', ic: '▶️', t: 'Tutorial videos', s: 'YouTube' },
    ] },
    { k: 'app', t: 'App & health', ic: '🛠', c: '#4fb39a', items: [
      { v: 'beta', ic: '🚀', t: 'Beta & update', s: 'APK · testers' },
      { v: 'store', ic: '🏬', t: 'Store readiness', s: 'Play · Microsoft' },
      { v: 'ai_health', ic: '❤️', t: 'AI health', s: b.health || 'check AI' },
      { v: 'reports', ic: '🚩', t: 'Reports & feedback', s: 'from users', badge: b.reports },
      { v: 'developer_tools', ic: '🛠️', t: 'Developer tools', s: 'errors · tests' },
      { v: 'guide', ic: '📘', t: 'Admin guide', s: 'what is where' },
    ] },
    // 🔒 Dec 4 2026 15:31 (owner OK, ads_bar_demo): MY ROSE BD's own website · tracking · ads (AdminAds.tsx)
    { k: 'ads', t: 'myrosebd.com · Ads', s: 'website · tracking · ads', ic: '📣', c: '#e0882f', items: [
      { v: 'ads_info', ic: '🪪', t: 'Business info', s: 'IDs · WhatsApp · Gmail' },
      { v: 'ads_tracking', ic: '📈', t: 'Tracking & Pixels', s: 'Facebook · TikTok · Google' },
      { v: 'ads_analysis', ic: '📊', t: 'Analysis', s: 'visits · leads · sales' },
      { v: 'ads_campaigns', ic: '📢', t: 'Campaigns', s: 'spend · results · YES' },
      { v: 'ads_leads', ic: '📋', t: 'Leads', s: 'follow up on WhatsApp' },
    ] },
  ];
}

const KEY = 'rose_admin_open_part';

export const AdminNav: React.FC<{
  groups: NavGroup[];
  active?: string | null;
  light: boolean;
  onGo: (v: string) => void;
  top?: React.ReactNode;
  /** the small heading over the bars (default "ADMIN · n PARTS"); '' hides it */
  label?: string;
  /** remember the open part / last bar under these names (each panel its own) */
  storeKey?: string;
}> = ({ groups, active, light, onGo, top, label, storeKey = '' }) => {
  const OK = KEY + storeKey;
  const [open, setOpenRaw] = useState<string>(() => { try { return sessionStorage.getItem(OK) || ''; } catch { return ''; } });
  const setOpen = (k: string) => { setOpenRaw(k); try { sessionStorage.setItem(OK, k); } catch { /* ignore */ } };
  // the last page you opened stays marked after Back (this visit)
  const LK = 'rose_admin_last' + storeKey;
  const [last, setLastRaw] = useState(() => { try { return sessionStorage.getItem(LK) || ''; } catch { return ''; } });
  const go = (i: NavItem) => { setLastRaw(i.v); try { sessionStorage.setItem(LK, i.v); } catch { /* ignore */ } if (i.onClick) i.onClick(); else onGo(i.v); };
  const cur = active || last;
  // the part that holds the open page stays open
  useEffect(() => {
    const g = groups.find((x) => x.items.some((i) => i.v === active));
    if (g && !open) setOpen(g.k);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active]);
  const P = light
    ? { card: '#ffffff', line: '#e5dfd2', tile: '#f7f4ee', tileLine: '#ebe5d8', text: '#1f2433', sub: '#6b7080', on: '#efe7d6' }
    : { card: '#182032', line: '#243049', tile: '#121a29', tileLine: '#243049', text: '#e8ecf3', sub: '#9aa7bb', on: '#1f2b44' };
  // 🔒 LOCKED (owner, Dec 4 2026 11:47, admin_bars_demo): every bar is one full-width bar of the SAME size — logo, a small
  // number, the name (+ one small line). A part opens its bars right under it, one under another (1.1, 1.2 … under 01),
  // and the parts below move down. The small numbers are for videos / guiding people ("go to 02, then 2.3").
  // 🔒 Dec 4 2026 12:03 (owner OK): the bar you are in shows itself — its colour glow + "● Open"; the part that holds it
  // is tinted, so you always see "inside 02, at 2.3"
  // Dec 8 2026 11:45 (owner OK, grp_mock2 C): the bars inside an open part hang on BRANCH LINES — one line in the part's
  // colour comes down from the part, a short branch goes to each bar inside; the bars keep the SAME size. LOCKED.
  const bar = (key: string, c: string, ic: string, no: string, title: string, sub: string | undefined, right: React.ReactNode, onClick: () => void, on: boolean, testId: string, holder = false, kid = false) => (
    <button key={key} type="button" onClick={onClick} data-testid={testId} aria-current={on ? 'page' : undefined}
      className="relative flex min-h-[58px] w-full items-center gap-2.5 rounded-2xl px-3 py-2 text-left transition-all"
      style={{ background: on ? `${c}2e` : holder ? `${c}14` : P.card, border: `${on ? 2 : 1}px solid ${on ? c : holder ? `${c}66` : P.line}`, borderLeft: kid && !on ? `1px solid ${P.line}` : `${on ? 6 : 4}px solid ${c}`, boxShadow: on ? `0 0 14px -2px ${c}aa` : undefined, paddingLeft: kid ? 40 : undefined }}>
      {kid && <span aria-hidden className="pointer-events-none absolute left-[13px] top-1/2 h-[3px] w-[22px] -translate-y-1/2 rounded-full" style={{ background: c }} />}
      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl text-[17px]" style={{ background: `${c}26` }}>{ic}</span>
      <span className="shrink-0 rounded-md px-1.5 py-0.5 text-[10.5px] font-bold tabular-nums" style={{ background: P.tile, color: P.sub }}>{no}</span>
      <span className="min-w-0 flex-1">
        <b className="block truncate text-[15px] font-bold leading-tight">{title}</b>
        {sub && <small className="mt-0.5 block truncate text-[11px]" style={{ color: P.sub }}>{sub}</small>}
      </span>
      {on && <span className="shrink-0 rounded-full px-2 py-0.5 text-[10.5px] font-bold text-white" style={{ background: c }}>● Open</span>}
      {right}
    </button>
  );
  return (
    <div className="space-y-2" style={{ color: P.text }} data-testid="admin-nav">
      {top}
      {label !== '' && <p className="px-1 pt-1 text-[11px] font-extrabold tracking-[0.14em]" style={{ color: P.sub }}>{label ?? `ADMIN · ${groups.length} PARTS`}</p>}
      {groups.map((g, gi) => {
        if (g.go) {
          const item: NavItem = { v: g.go, t: g.t, s: g.s, ic: g.ic };
          return <React.Fragment key={g.k}>{bar(g.k, g.c, g.ic, String(gi + 1).padStart(2, '0'), g.t, g.s, <ChevronRight size={16} style={{ color: P.sub }} />, () => go(item), cur === g.go, `admin-go-${g.go}`)}</React.Fragment>;
        }
        const isOpen = open === g.k;
        const waits = g.items.reduce((a, i) => a + (i.badge || 0), 0);
        return (
          <React.Fragment key={g.k}>
            {bar(g.k, g.c, g.ic, String(gi + 1).padStart(2, '0'), g.t, g.s,
              <>
                {waits > 0 && <span className="rounded-full bg-[#e0566b] px-2 py-0.5 text-[11px] font-bold text-white">{waits}</span>}
                {isOpen ? <ChevronUp size={17} style={{ color: P.sub }} /> : <ChevronDown size={17} style={{ color: P.sub }} />}
              </>, () => setOpen(isOpen ? '' : g.k), false, `admin-part-${g.k}`, isOpen || g.items.some((i) => i.v === cur))}
            {isOpen && (
              <div className="relative space-y-2" data-testid={`admin-kids-${g.k}`}>
                <span aria-hidden className="pointer-events-none absolute left-[12px] top-[-10px] z-[1] w-[3px] rounded-full" style={{ background: g.c, bottom: 27 }} />
                {g.items.map((i, ii) => bar(i.v, g.c, i.ic || g.ic, `${gi + 1}.${ii + 1}`, i.t, i.s,
                  <>
                    {(i.badge || 0) > 0 && <span className="rounded-full bg-[#e0566b] px-1.5 text-[10.5px] font-bold text-white">{i.badge}</span>}
                    <ChevronRight size={16} style={{ color: P.sub }} />
                  </>, () => go(i), cur === i.v, `admin-go-${i.v}`, false, true))}
              </div>
            )}
          </React.Fragment>
        );
      })}
    </div>
  );
};

/** one button, 2–3 old pages of the same job: small tabs on top, the page under it */
export const AdminMerged: React.FC<{ tabs: Array<[string, React.ReactNode]> }> = ({ tabs }) => {
  const [i, setI] = useState(0);
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-1.5">
        {tabs.map(([t], k) => (
          <button key={t} type="button" onClick={() => setI(k)} className={`rounded-full px-3.5 py-1.5 text-[12.5px] font-semibold ${i === k ? 'bg-[#3a9fc4] text-white' : 'border border-slate-300 text-slate-600 dark:border-white/15 dark:text-slate-300'}`}>{t}</button>
        ))}
      </div>
      <div key={i}>{tabs[i]?.[1]}</div>
    </div>
  );
};
