/**
 * 🔒 LOCKED (owner MD YOUSUF KHAN OK, Dec 4 2026 11:28, admin_design_demo + admin_menu_demo): the ADMIN menu.
 * Soft colours that do not tire the eyes (soft navy in dark, warm paper in light), clear sentence-case text, 6 parts
 * with a thin colour line on the left: Money · Shops · ROSE users · myrosebd.com site · Team & send · App & health.
 * A part opens its buttons under it as 2-column tiles (name + one small line). A red number = something waits.
 * Same on phone and PC. Every old admin page is still here — only grouped; 2–3 pages of one job became one button
 * (they open as tabs in one page, AdminMerged in AdminScreen.tsx). Own file.
 */
import React, { useEffect, useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';

export type NavItem = { v: string; t: string; s?: string; badge?: number; onClick?: () => void };
export type NavGroup = { k: string; t: string; ic: string; c: string; items: NavItem[] };

export function adminGroups(b: { pay: number; yearly: number; reports: number; health?: string }): NavGroup[] {
  return [
    { k: 'money', t: 'Money', ic: '💰', c: '#3fae7a', items: [
      { v: 'income', t: 'Income', s: 'day · month' },
      { v: 'wb_payments', t: 'Website payments', s: 'shop plans paid' },
      { v: 'payments', t: 'AI credit payments', s: 'credits', badge: b.pay },
      { v: 'app_yearly', t: 'Premium yearly', s: 'approve', badge: b.yearly },
    ] },
    { k: 'shops', t: 'Shops', ic: '🏬', c: '#3a9fc4', items: [
      { v: 'wb_stores', t: 'All stores', s: 'every shop' },
      { v: 'wb_orders', t: 'All orders', s: 'every shop' },
      { v: 'm_plans', t: 'Sign-ups, plans & access', s: 'Gmail · plan · days' },
      { v: 'm_visitors', t: 'Live now & visitors', s: 'stores · sales · visits' },
      { v: 'wb_chats', t: 'Live chats', s: 'shop chats' },
      { v: 'wb_alerts', t: 'Store alerts', s: 'problems' },
      { v: 'autopilot', t: 'Auto-pilot', s: 'all businesses' },
      { v: 'wb_demos', t: 'Demo stores', s: 'designs to pick' },
    ] },
    { k: 'users', t: 'ROSE users', ic: '👥', c: '#6b8cf0', items: [
      { v: 'customers', t: 'Customers', s: 'Gmail · plans' },
      { v: 'plans', t: 'AI credit packages', s: 'prices' },
      { v: 'ai_key', t: 'AI key & billing', s: 'Gemini · Groq' },
      { v: 'm_gifts', t: 'Gift codes & lifetime gift', s: 'free months' },
      { v: 'logins', t: 'Login activity', s: 'who came in' },
      { v: 'deletions', t: 'Delete requests', s: 'account delete' },
    ] },
    { k: 'site', t: 'myrosebd.com site', ic: '🎨', c: '#c07ad6', items: [
      { v: 'brand', t: 'myrosebd.com card', s: 'contact · open' },
      { v: 'site_studio', t: 'Site studio', s: 'ROSE · big changes' },
      { v: 'site_switches', t: 'Site switches', s: 'ROSE branding' },
      { v: 'shop_banners', t: 'All shops banner', s: 'every shop admin' },
      { v: 'site_reviews', t: 'Site reviews', s: 'myrosebd.com' },
      { v: 'support_id', t: 'Support ID', s: 'open a shop' },
      { v: 'dev_profile', t: 'Developers', s: 'public profile' },
      { v: 'm_other', t: 'Other sites', s: 'connect · code · pixel' },
    ] },
    { k: 'team', t: 'Team & send', ic: '🤝', c: '#9b86e8', items: [
      { v: 'team_activity', t: 'Team activity', s: 'who did what' },
      { v: 'team_ideas', t: 'Team ideas', s: 'app updates too' },
      { v: 'team_list', t: 'Imtiaz list', s: 'PC & app' },
      { v: 'notify_all', t: 'Notify all', s: 'to every user' },
      { v: 'admin_sms', t: 'Admin SMS', s: 'my own SMS' },
      { v: 'motivation', t: 'Motivation', s: 'quotes' },
      { v: 'videos', t: 'Tutorial videos', s: 'YouTube' },
    ] },
    { k: 'app', t: 'App & health', ic: '🛠', c: '#4fb39a', items: [
      { v: 'beta', t: 'Beta & update', s: 'APK · testers' },
      { v: 'store', t: 'Store readiness', s: 'Play · Microsoft' },
      { v: 'ai_health', t: 'AI health', s: b.health || 'check AI' },
      { v: 'reports', t: 'Reports & feedback', s: 'from users', badge: b.reports },
      { v: 'developer_tools', t: 'Developer tools', s: 'errors · tests' },
      { v: 'guide', t: 'Admin guide', s: 'what is where' },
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
}> = ({ groups, active, light, onGo, top }) => {
  const [open, setOpenRaw] = useState<string>(() => { try { return sessionStorage.getItem(KEY) || ''; } catch { return ''; } });
  const setOpen = (k: string) => { setOpenRaw(k); try { sessionStorage.setItem(KEY, k); } catch { /* ignore */ } };
  // the part that holds the open page stays open
  useEffect(() => {
    const g = groups.find((x) => x.items.some((i) => i.v === active));
    if (g && !open) setOpen(g.k);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active]);
  const P = light
    ? { card: '#ffffff', line: '#e5dfd2', tile: '#f7f4ee', tileLine: '#ebe5d8', text: '#1f2433', sub: '#6b7080', on: '#efe7d6' }
    : { card: '#182032', line: '#243049', tile: '#121a29', tileLine: '#243049', text: '#e8ecf3', sub: '#9aa7bb', on: '#1f2b44' };
  return (
    <div className="space-y-2.5" style={{ color: P.text }} data-testid="admin-nav">
      {top}
      <p className="px-1 pt-1 text-[11px] font-extrabold tracking-[0.14em]" style={{ color: P.sub }}>ADMIN · 6 PARTS</p>
      {groups.map((g) => {
        const isOpen = open === g.k;
        const waits = g.items.reduce((a, i) => a + (i.badge || 0), 0);
        return (
          <div key={g.k} className="overflow-hidden rounded-2xl" style={{ background: P.card, border: `1px solid ${P.line}`, borderLeft: `4px solid ${g.c}` }}>
            <button type="button" onClick={() => setOpen(isOpen ? '' : g.k)} data-testid={`admin-part-${g.k}`} className="flex w-full items-center gap-3 px-3 py-3 text-left">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl text-[17px]" style={{ background: `${g.c}26` }}>{g.ic}</span>
              <b className="min-w-0 flex-1 truncate text-[15.5px] font-bold">{g.t}</b>
              {waits > 0 && <span className="rounded-full bg-[#e0566b] px-2 py-0.5 text-[11px] font-bold text-white">{waits}</span>}
              <span className="text-[12px] font-bold" style={{ color: P.sub }}>{g.items.length}</span>
              {isOpen ? <ChevronUp size={16} style={{ color: P.sub }} /> : <ChevronDown size={16} style={{ color: P.sub }} />}
            </button>
            {isOpen && (
              <div className="grid grid-cols-2 gap-2 px-3 pb-3">
                {g.items.map((i) => {
                  const on = active === i.v;
                  return (
                    <button key={i.v} type="button" onClick={() => (i.onClick ? i.onClick() : onGo(i.v))} data-testid={`admin-go-${i.v}`}
                      className="relative min-w-0 rounded-xl px-3 py-2.5 text-left"
                      style={{ background: on ? P.on : P.tile, border: `1px solid ${on ? g.c : P.tileLine}` }}>
                      <b className="block pr-5 text-[13px] font-semibold leading-tight">{i.t}</b>
                      {i.s && <small className="mt-0.5 block truncate text-[10.5px]" style={{ color: P.sub }}>{i.s}</small>}
                      {(i.badge || 0) > 0 && <span className="absolute right-2 top-2 rounded-full bg-[#e0566b] px-1.5 text-[10px] font-bold text-white">{i.badge}</span>}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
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
