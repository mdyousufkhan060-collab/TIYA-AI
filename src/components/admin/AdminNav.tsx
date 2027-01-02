/**
 * 🔒 LOCKED (owner MD YOUSUF KHAN OK, Dec 4 2026 11:28, admin_design_demo + admin_menu_demo): the ADMIN menu.
 * Soft colours that do not tire the eyes (soft navy in dark, warm paper in light), clear sentence-case text, 6 parts
 * with a thin colour line on the left: Money · Shops · ROSE users · myrosebd.com site · Team & send · App & health.
 * A part opens its bars right under it, one under another, the same size (logo · small number 1.1 · name + small line).
 * A red number = something waits.
 * Same on phone and PC. Every old admin page is still here — only grouped; 2–3 pages of one job became one button
 * (they open as tabs in one page, AdminMerged in AdminScreen.tsx). Own file.
 */
import { NavCard, NavRow } from '../nav/SettingsRow';
import { AdminBars } from './AdminBars';
import React, { useEffect, useState } from 'react';
import { Bot, Crown, CreditCard, FileText, FolderOpen, Globe, Images, Headphones, LayoutDashboard, MessageCircle, Package, Rocket, Search, ShieldCheck, Star, Tag, Truck, Users, BookOpen, Brush, ChevronDown, ChevronRight, ChevronUp, ClipboardList, Eye, HeartPulse, Inbox, KeyRound, Megaphone, Palette, ReceiptText, SlidersHorizontal, Store, Target, TrendingUp, User, Wallet, Wrench } from 'lucide-react';

export type NavItem = { v: string; ic?: string; t: string; s?: string; badge?: number; onClick?: () => void };
/** go: a bar that opens a page by itself (no bars inside); s: small line under its name */
export type NavGroup = { k: string; t: string; ic: string; c: string; items: NavItem[]; go?: string; s?: string };

export function adminGroups(b: { pay: number; yearly: number; reports: number; health?: string; wait?: number }): NavGroup[] {
  // Dec 13 2026 22:35 (owner OK, mockup admin_menu_45_to_18_mockup): 45 bars → 18. Every old page is still here, as a
  // tab inside one of these bars (AdminMerged in AdminScreen.tsx); old view names still open (AdminHome links, ROSE).
  return [
    // 🔒 Dec 18 2026 (owner OK, Admin-menu-merge-mockup): 18 bars → 14. Same pages, fewer bars; old view names still open.
    { k: 'money', t: 'Money', ic: '💰', c: '#3fae7a', items: [
      { v: 'g_income', ic: '💰', t: 'Money in', s: 'income · to approve · bills', badge: b.pay + b.yearly },
      { v: 'g_prices', ic: '🔑', t: 'Prices & gifts', s: 'credit packages · AI key · gifts' },
    ] },
    { k: 'people', t: 'Customers & shops', ic: '🏬', c: '#3a9fc4', items: [
      { v: 'g_customers', ic: '👤', t: 'Customers', s: 'all Gmails · website plans · logins · delete requests' },
      { v: 'g_shops', ic: '🏪', t: 'Shops', s: 'all stores · alerts · auto-pilot · demos · reviews' },
      { v: 'wb_orders', ic: '🧾', t: 'Orders', s: 'every shop' },
      { v: 'g_messages', ic: '📥', t: 'INBOX', s: "shops' WhatsApp · Page · email · myrosebd.com chats" },
    ] },
    // 🔒 Dec 4 2026 15:31 (owner OK, ads_bar_demo) MY ROSE BD's own ads (AdminAds.tsx) — Dec 18: one part with visitors
    { k: 'ads', t: 'Visitors & ads', ic: '📈', c: '#e0882f', items: [
      { v: 'g_visitors', ic: '👀', t: 'Visitors', s: 'live now · shop visitors · myrosebd.com' },
      { v: 'g_ads', ic: '📢', t: 'Ads', s: 'campaigns · leads · spend · YES' },
      { v: 'g_track', ic: '🎯', t: 'Tracking & pixels', s: 'myrosebd.com · other sites' },
    ] },
    { k: 'site', t: 'myrosebd.com site', ic: '🎨', c: '#c07ad6', items: [
      { v: 'editor_banners', ic: '🖌️', t: 'Editor banners', s: 'video editor · sizes · upload' }, // 🔒 Dec 24 2026 (owner)
      { v: 'g_site', ic: '🎚️', t: 'Site settings', s: 'switches · info · banner · reviews · developers · other sites' },
    ] },
    { k: 'team', t: 'Team & app', ic: '🛠', c: '#9b86e8', items: [
      { v: 'g_team', ic: '📋', t: 'Team', s: 'needs you · scores · activity · WhatsApp numbers · MIRA check · ideas · Imtiaz list', badge: b.wait },
      { v: 'g_send', ic: '📣', t: 'Send to users', s: 'notify all · SMS · motivation · videos' },
      { v: 'g_health', ic: '❤️', t: 'Health & releases', s: b.health ? `AI ${b.health} · reports · developer tools · beta · store readiness` : 'AI health · reports · developer tools · beta · store readiness', badge: b.reports },
      { v: 'guide', ic: '📘', t: 'Admin guide', s: 'what is where' },
    ] },
    // 🔒 Jan 1 2027 19:01 (owner: "এই বাটনটা সিঙ্গেল থাকবে, নিচে … RS কোড দিলে কাস্টমারের অ্যাডমিন প্যানেল পুরো খুলবে"): one bar at the bottom; Site studio is its second tab
    { k: 'shopdoor', t: 'Open shop admin', ic: '🔑', c: '#3a9fc4', items: [], go: 'support_id', s: 'RS code · the full admin panel · site studio' },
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
  /** thinner bars (shop admin menu, Dec 20 2026) */
  dense?: boolean;
}> = ({ groups, active, light, onGo, top, label, storeKey = '', dense }) => {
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
  // Dec 19 2026 (owner OK, setmock admin): plain clear line icons in place of the emojis (unknown emoji stays as it is)
  const EM: Record<string, React.ReactNode> = { '💰': <Wallet />, '🔑': <KeyRound />, '🏬': <Store />, '👤': <User />, '🏪': <Store />, '🧾': <ReceiptText />, '📥': <Inbox />, '📈': <TrendingUp />, '👀': <Eye />, '📢': <Megaphone />, '🎯': <Target />, '🎨': <Palette />, '🖌️': <Brush />, '🎚️': <SlidersHorizontal />, '🛠': <Wrench />, '📋': <ClipboardList />, '📣': <Megaphone />, '❤️': <HeartPulse />, '📘': <BookOpen />,
    // Dec 20 2026 (owner OK, shop_menu_rose_rows): the shop admin's bars get plain line icons too
    '📊': <LayoutDashboard />, '📦': <Package />, '🗂️': <FolderOpen />, '🖼️': <Images />, '🏷️': <Tag />, '⭐': <Star />, '🌐': <Globe />, '👁️': <Eye />, '👥': <Users />, '💬': <MessageCircle />, '💳': <CreditCard />, '📑': <FileText />, '🛡️': <ShieldCheck />, '🚚': <Truck />, '🔍': <Search />, '🚀': <Rocket />, '🤖': <Bot />, '🎧': <Headphones />, '👑': <Crown /> };
  // 🔒 Dec 19 2026 19:53 (owner OK, setmock admin): ChatGPT-style rows (SettingsRow.tsx); same 5 parts, numbers and pages
  const bar = (key: string, _c: string, ic: string, no: string, title: string, sub: string | undefined, right: React.ReactNode, onClick: () => void, on: boolean, testId: string, holder = false, kid = false, lastKid = false) => (
    <NavRow key={key} light={light} icon={EM[ic] ? <span className="[&_svg]:h-[21px] [&_svg]:w-[21px] [&_svg]:[stroke-width:2.1]">{EM[ic]}</span> : ic} no={no} title={title} sub={sub} right={right} onClick={onClick} on={on} holder={holder} kid={kid} lastKid={lastKid} testId={testId} dense={dense} />
  );
  return (
    <div className="space-y-2" style={{ color: P.text }} data-testid="admin-nav">
      {top}
      {label !== '' && <p className="px-1 pt-1 text-[11px] font-extrabold tracking-[0.14em]" style={{ color: P.sub }}>{label ?? `ADMIN · ${groups.length} PARTS`}</p>}
      <NavCard light={light}>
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
              <div data-testid={`admin-kids-${g.k}`}>
                {g.items.map((i, ii) => bar(i.v, g.c, i.ic || g.ic, `${gi + 1}.${ii + 1}`, i.t, i.s,
                  <>
                    {(i.badge || 0) > 0 && <span className="rounded-full bg-[#e0566b] px-1.5 text-[10.5px] font-bold text-white">{i.badge}</span>}
                    <ChevronRight size={16} style={{ color: P.sub }} />
                  </>, () => go(i), cur === i.v, `admin-go-${i.v}`, false, true, ii === g.items.length - 1))}
              </div>
            )}
          </React.Fragment>
        );
      })}
      </NavCard>
    </div>
  );
};

/** one button, 2–3 old pages of the same job: small tabs on top, the page under it */
export const AdminMerged: React.FC<{ tabs: Array<[string, React.ReactNode]>; start?: number }> = ({ tabs, start }) => (
  // 🔒 Dec 30 2026 (owner): the tabs are bars in one row on top (AdminBars.tsx); "To approve · 2" shows its number as a badge
  <AdminBars id={tabs[0]?.[0] || ''} start={start} bars={tabs.map(([t, el]) => { const m = t.match(/^(.*?) · (\d+)$/); return { t: m ? m[1] : t, n: m ? m[2] : undefined, hot: Boolean(m), el }; })} />
);
