/**
 * PC LEFT MENU — LOCKED (owner MD YOUSUF KHAN, Dec 2 2026 11:07 AM, approved 3-step demo). Own file.
 * One list of big bars, all the same size and the same .rose-bar look as the phone and the admin:
 *   01 PC (computer-only buttons) · 02 ROSE (ROSE's bars, the same order as the phone) · 03 BUSINESS (business users,
 *   admin, and a student / personal user who took a business plan) · 04 ADMIN (admin only) · last SUPPORT · POLICY · PLAN.
 * Tap a bar → its bars open RIGHT UNDER it (never on the side), numbered 01, 02, 03 again, the same size; the rest move
 * down; one open at a time on each level. A bar shows "N BARS" when it holds bars. The open / chosen bar is marked
 * brightly. A bar's page opens on the right.
 */
import { innerOpen, innerToggle } from '../../lib/menuOpen';
import { openOutside } from '../../lib/openOutside';
import { userMode } from '../../lib/userMode';
import React, { useMemo, useState } from 'react';
import { UpdateNotice } from '../beta/BetaPages';
import { RoseNav } from './RoseNav';
import { usePanelLight } from '../../hooks/usePanelLight'; // Dec 18 2026 (owner): the admin menu follows the admin's ☀️ / 🌙
import { PinkMenu } from './PinkMenu';
import {
  AlarmClock, BarChart3, BookOpen, CalendarClock, CalendarDays, Camera, Moon, Timer, Wallet, Bot, Briefcase, ChevronDown, ChevronRight, ChevronUp, Crown, FileText, FolderOpen, Globe, HelpCircle, Inbox, KeyRound,
  Heart, LayoutDashboard, LifeBuoy, PlayCircle, Megaphone, Menu, MessageCircle, Mic, Monitor, Package, Phone, RefreshCw, Settings, Shield, ShoppingCart, Store, Truck,
} from 'lucide-react';

export type PcNode = {
  key: string;
  title: string;
  icon?: React.ReactNode;
  color: string;
  note?: string;
  onPick?: () => void;
  children?: PcNode[];
  /** a ready-made block shown under the bar (the admin's own 13 bars) */
  custom?: React.ReactNode;
  customCount?: number;
  /** a small line (not a bar, not numbered), e.g. the shop sync line */
  line?: React.ReactNode;
  /** Dec 7 2026: a live small line under the bar's name (WHAT ROSE KNOWS · synced N min ago) */
  noteNode?: React.ReactNode;
};

const ic = (I: React.ComponentType<{ size?: number; strokeWidth?: number; color?: string }>) => <I size={18} strokeWidth={2.2} color="#fff" />;

function Bar({ n, no, depth, active, open, onTap }: { n: PcNode; no: string; depth: number; active: boolean; open: boolean; onTap: () => void }) {
  const holds = n.children?.length || n.customCount || 0;
  return (
    <button type="button" onClick={onTap} data-testid={`pcm-${n.key}`} title={n.title}
      className={`rose-bar pcm-bar ${active || open ? 'on' : ''}`} style={{ ['--c' as string]: n.color, minHeight: '2.85rem' }}>
      <i className="rb-c1" />
      <i className="rb-c2" />
      <span className="rb-no">{no}</span>
      <span className="rb-ic" style={{ width: '2rem', height: '2rem' }}>{n.icon || ic(ChevronRight)}</span>
      <span className="rb-t" style={{ fontSize: 13.5 }}>{n.title}</span>
      {/* Dec 2 2026 11:27 (owner): "N BARS" small in the top-right corner, ⌄ / ⌃ small in the bottom-right corner,
          so the name gets the whole line */}
      {holds > 0 && <span className="pcm-count">{holds} BARS</span>}
      {holds > 0 ? (
        <span className="pcm-chev">{open ? <ChevronUp size={15} /> : <ChevronDown size={15} />}</span>
      ) : n.note ? <span className="rb-v">{n.note}</span> : <ChevronRight size={15} className="rb-ch" />}
      {depth === 0 ? null : null}
    </button>
  );
}

export function MenuLevel({ items, depth, activeKey, path, setPath }: { items: PcNode[]; depth: number; activeKey: string; path: string[]; setPath: (p: string[]) => void }) {
  return (
    <div className="flex flex-col gap-1.5">
      {items.map((n) => {
        if (n.line) return <React.Fragment key={n.key}>{n.line}</React.Fragment>;
        const i = items.filter((x) => !x.line).indexOf(n);
        const holds = Boolean(n.children?.length || n.custom);
        const inner = depth >= 1 && Boolean(n.children?.length) && !n.custom; // 🔒 Dec 17 2026 (owner): inner bars open by themselves
        const open = inner ? innerOpen(path, n.key) : path[depth] === n.key;
        const tap = () => {
          if (inner) setPath(innerToggle(path, n.key));
          else if (holds) setPath(open ? path.slice(0, depth) : [...path.slice(0, depth), n.key]);
          else { setPath(path.slice(0, depth)); n.onPick?.(); }
        };
        return (
          <React.Fragment key={n.key}>
            <Bar n={n} no={String(i + 1).padStart(2, '0')} depth={depth} active={activeKey === n.key} open={open} onTap={tap} />
            {open && holds && (
              <div className="pcm-sub ml-2.5 border-l-[3px] pl-2" style={{ borderColor: n.color }}>
                {n.custom ? <div className="adm-nav">{n.custom}</div> : <MenuLevel items={n.children!} depth={depth + 1} activeKey={activeKey} path={path} setPath={setPath} />}
              </div>
            )}
          </React.Fragment>
        );
      })}
    </div>
  );
}

/** finds the chain of keys down to the active one, so its parents open by themselves */
export function chainTo(items: PcNode[], key: string, acc: string[] = []): string[] | null {
  for (const n of items) {
    if (n.key === key) return acc;
    if (n.children) {
      const c = chainTo(n.children, key, [...acc, n.key]);
      if (c) return c;
    }
  }
  return null;
}


export type MenuOpts = {
  isAdmin: boolean;
  showBusiness: boolean;
  adminBars?: React.ReactNode;
  /** phone: no PC bar */
  onPc?: (k: 'dashboard' | 'chat' | 'tools' | 'pc' | 'pc_live' | 'pc_files' | 'pc_safety' | 'analytics' | 'projects') => void;
  onSettings: (page: string) => void;
  onWorkspace: (sub: string) => void;
  onWebsite: () => void;
  /** Dec 2 2026 12:07 (owner OK): owner of a ROSE shop — BUSINESS keeps only what the shop does not have */
  shopOwner?: boolean;
  syncLine?: React.ReactNode;
};

/** 🔒 Dec 12 2026 (owner OK, personal-student-mockup): Personal → MY DAY, REMINDERS, PRAYER TIMES, MY EXPENSES, READ A PAPER, SCAN & LEARN;
 * Student → MY DAY, CLASS ROUTINE, SCAN & LEARN, QUIZ ME, STUDY TIMER, REMINDERS.
 * Dec 13 2026 23:02 (owner OK, mockup rose_menu_16_to_4_mockup): the daily bars sit INSIDE one bar each — Personal: MY DAY;
 * Student: MY DAY + STUDY. Business (and the admin) get none of them (owner: "বিজনেসে এগুলো আসবে না"). Keys 'grpd:' =
 * groups that stay inside ROSE (RoseNav). */
function dailyBars(st: (k: string, t: string, I: Parameters<typeof ic>[0], c: string) => PcNode, isAdmin: boolean, showBusiness: boolean, ws?: (k: string, t: string, I: Parameters<typeof ic>[0], c: string) => PcNode): PcNode[] {
  if (isAdmin || showBusiness) return [];
  const m = userMode();
  if (m === 'student') return [
    { key: 'grpd:myday', title: 'MY DAY', icon: ic(CalendarDays), color: '#0ea5e9', children: [st('my_day', 'TODAY', CalendarDays, '#0ea5e9'), st('reminders', 'REMINDERS', AlarmClock, '#f59e0b')] } as PcNode,
    { key: 'grpd:study', title: 'STUDY', icon: ic(BookOpen), color: '#10b981', children: [st('class_routine', 'CLASS ROUTINE', CalendarClock, '#f59e0b'), st('scan_learn', 'SCAN & LEARN', Camera, '#e11d48'), st('quiz_me', 'QUIZ ME', HelpCircle, '#10b981'), st('study_timer', 'STUDY TIMER', Timer, '#a855f7'),
      // 🔒 Dec 15 2026 (owner OK, rose_personal_student_menu_after_cleanup): the student's Notes · Writer · Tasks had no bar
      ...(ws ? [ws('notes', 'NOTES', FileText, '#0891b2'), ws('writer', 'WRITER', FileText, '#d97706'), ws('tasks', 'TASKS', FolderOpen, '#7c3aed')] : [])] } as PcNode,
  ];
  return [
    { key: 'grpd:myday', title: 'MY DAY', icon: ic(CalendarDays), color: '#0ea5e9', children: [st('my_day', 'TODAY', CalendarDays, '#0ea5e9'), st('reminders', 'REMINDERS', AlarmClock, '#f59e0b'), st('prayer_times', 'PRAYER TIMES', Moon, '#10b981'), st('expenses', 'MY EXPENSES', Wallet, '#a855f7'), st('read_paper', 'READ A PAPER', FileText, '#ef4444'), st('workspace', 'MY WORK · TASKS · NOTES', FolderOpen, '#7c3aed')] } as PcNode,
  ];
}

/** the one menu tree — the PC left menu and the phone's Settings use the same bars (phone: without the PC bar) */
export function buildMenuTree({ isAdmin, showBusiness, adminBars, onPc, onSettings, onWorkspace, onWebsite, shopOwner = false, syncLine }: MenuOpts): PcNode[] {
    const ws = (key: string, title: string, I: Parameters<typeof ic>[0], color: string): PcNode => ({ key: `ws:${key}`, title, icon: ic(I), color, onPick: () => onWorkspace(key) });
    const st = (key: string, title: string, I: Parameters<typeof ic>[0], color: string): PcNode => ({ key: `set:${key}`, title, icon: ic(I), color, onPick: () => onSettings(key) });
    const t: PcNode[] = [
      // 🔒 Dec 2 2026 20:50 (owner, marked on his PC screenshot): DASHBOARD is the very first bar on the PC, above everything
      ...(onPc ? [{ key: 'pc:dashboard', title: 'ROSE HOME', icon: ic(LayoutDashboard), color: '#8b5cf6', onPick: () => onPc!('dashboard') } as PcNode] : []),
      // Dec 2 2026 14:40 (owner OK, demo v2): SHOP DASHBOARD — the very first bar (PC and phone) for anyone with a shop;
      // the shop's website numbers inside ROSE (ShopDashboard.tsx). Replaces BUSINESS › SHOP ANALYTICS.
      // Dec 6 2026 21:26 (owner): a shop owner already has the Dashboard inside the shop admin — no second SHOP DASHBOARD bar
      ...(isAdmin && !shopOwner ? [{ key: 'ws:shop_analytics', title: 'SHOP DASHBOARD', icon: ic(LayoutDashboard), color: '#059669', onPick: () => onWorkspace('shop_analytics') } as PcNode] : []),
      ...(onPc ? [{
        key: 'pc', title: 'PC', icon: ic(Monitor), color: '#7c3aed', children: [
          // 🔒 Dec 6 2026 21:37 (owner OK, pc_bar_before_after): Chat assistant (= ROSE home), AI tools · Team (= Team live) and
          // Analytics (= Admin stats / shop Visitors) were double — gone. PC is now its own work, in 5 bars. RoseNav shows
          // Personal / Student only WRITER (PC control is Business only).
          { key: 'pc:pc', title: 'PC STATUS', icon: ic(Monitor), color: '#c026d3', onPick: () => onPc!('pc') },
          { key: 'pc:live', title: 'LIVE WORK', icon: ic(Bot), color: '#db2777', onPick: () => onPc!('pc_live') },
          { key: 'pc:files', title: 'FILES', icon: ic(FolderOpen), color: '#0891b2', onPick: () => onPc!('pc_files') },
          { key: 'pc:projects', title: 'WRITER · DOCUMENTS', icon: ic(FileText), color: '#d97706', onPick: () => onPc!('projects') },
          { key: 'pc:safety', title: 'SAFETY · YES LIST', icon: ic(Shield), color: '#dc2626', onPick: () => onPc!('pc_safety') },
          // Dec 7 2026 20:55 (owner OK, rose_memory_and_recipes_mockup): MY RECIPES — teach once, ROSE repeats
          { key: 'pc:recipes', title: 'MY RECIPES', icon: ic(Bot), color: '#0f766e', onPick: () => onPc!('pc_recipes') },
        ],
      } as PcNode] : []),
      // 🔒 Dec 2 2026 21:47 (owner OK on settings-flat-demo): no ROSE folder any more — its bars stand one by one,
      // the same for Personal / Student / Business / Admin, on phone and PC. BUSINESS / ADMIN / SUPPORT stay folders.
      ...[
          // 🔒 Dec 12 2026 (owner OK, personal-student-mockup): daily bars first — Personal and Student each get their own set
          ...dailyBars(st, isAdmin, showBusiness, ws),
          st('chats_memory', 'CHATS', MessageCircle, '#d97706'), // Dec 10 2026 (owner): the chat bar — open, clear, delete
          // Dec 13 2026 23:02 (owner OK, rose_menu_16_to_4_mockup): the settings bars inside one SETTINGS bar
          { key: 'grpd:settings', title: 'SETTINGS', icon: ic(KeyRound), color: '#6366f1', children: [
            st('connections', 'CONNECTIONS', KeyRound, '#0ea5e9'),
            st('voice_language', 'VOICE & LANGUAGE', Mic, '#6366f1'),
            st('phone_control', 'PHONE CONTROL', Phone, '#16a34a'),
            st('smart_care', 'SMART CARE', Heart, '#db2777'), // Dec 2 2026 21:47 (owner OK on smart-care-demo)
            st('privacy_controls', 'PRIVACY CONTROLS', Shield, '#64748b'),
            // 🔒 Dec 15 2026 (owner OK): no APP UPDATE bar — the ROSE UP TO DATE card does it (page still opens by voice)
          ] } as PcNode,
          // 🔒 Dec 15 2026 (owner OK): ABOUT & GUIDE + HOW TO SET UP joined — one GUIDE · SET UP bar (the how-to videos sit
          // inside the guide page for Personal / Student; Business keeps ABOUT & GUIDE)
          st('about', showBusiness ? 'ABOUT & GUIDE' : 'GUIDE · SET UP', BookOpen, '#0891b2'),
      ],
    ];
    // 🔒 Dec 4 2026 11:01 (owner OK, menu_demo): anyone with a ROSE shop — the admin too — gets the short BUSINESS: the shop
    // already holds profile, products, prices, couriers, offers, orders, customers and expenses, and ROSE reads them there.
    // 🔒 Dec 7 2026 08:22 (owner OK, rose_menu_four_main_bars_closed): Business users get 4 main bars — ROSE · MY ROSE SHOP ·
    // MY WEBSITE · SUPPORT (PC adds its PC bar). MY ROSE SHOP = our myrosebd.com shops; MY WEBSITE = a business's own
    // other website, a bar of its own (never inside the shop bar). Every bar inside is the same size, numbered in order.
    // No button twice: Page inbox · Team live · Team ideas sit in MY ROSE SHOP for shop owners, in MY WEBSITE otherwise.
    // The green sync box is gone — "synced N min ago" is the small line of WHAT ROSE KNOWS (SiteSyncLine compact).
    if (showBusiness) {
      // 🔒 Dec 8 2026 (owner OK, rose_four_free_features_mockup): bars of one kind sit inside one bar, like the shop admin —
      // MESSAGES (INBOX · PAGE INBOX) and TEAM (LIVE · IDEAS). No bar removed, only grouped.
      const shared: PcNode[] = [
        {
          key: 'grp:messages', title: 'MESSAGES', icon: ic(Inbox), color: '#0f766e', children: [
            // Dec 7 2026 19:47 (owner OK, rose_business_inbox_mockup): one INBOX — business WhatsApp · Page messages · website e-mail
            ws('biz_inbox', 'INBOX', Inbox, '#0f766e'),
            ws('page_inbox', 'PAGE INBOX', Inbox, '#db2777'),
          ],
        } as PcNode,
        {
          key: 'grp:team', title: 'TEAM', icon: ic(Bot), color: '#7c3aed', children: [
            ws('team', 'TEAM LIVE', Bot, '#7c3aed'),
            ws('team_ideas', 'TEAM IDEAS', Bot, '#9333ea'),
          ],
        } as PcNode,
      ];
      t.push({
        key: 'biz', title: 'MY ROSE SHOP', icon: ic(Store), color: '#ea580c', children: shopOwner ? [
          { ...ws('rose_info', 'WHAT ROSE KNOWS', BookOpen, '#7c3aed'), ...(syncLine ? { noteNode: syncLine } : {}) },
          ...shared,
        ] : [
          { key: 'ws:store', title: 'OPEN MY SHOP', icon: ic(Store), color: '#0d9488', onPick: onWebsite } as PcNode,
        ],
      });
      t.push({
        key: 'web', title: 'MY WEBSITE', icon: ic(Globe), color: '#2563eb', children: [
          {
            key: 'web:connect', title: 'CONNECT', icon: ic(Globe), color: '#0d9488', children: [
              ws('ext_site', 'CONNECT MY WEBSITE', Globe, '#0d9488'),
              // Dec 7 2026 08:38 (owner OK, connect_store_admin_bar_mockup): read-only key of the site's admin → orders + customers
              ws('store_admin', 'CONNECT STORE ADMIN', KeyRound, '#2563eb'),
            ],
          } as PcNode,
          ...(shopOwner ? [] : [
            {
              key: 'web:info', title: 'WHAT ROSE KNOWS', icon: ic(BookOpen), color: '#7c3aed', children: [
                ws('rose_info', 'ROSE SUMMARY', BookOpen, '#7c3aed'),
                ws('biz_profile', 'BUSINESS PROFILE', Briefcase, '#9333ea'),
                ws('products', 'PRODUCTS', Package, '#2563eb'),
                ws('faqs', 'FAQ', HelpCircle, '#0891b2'),
                ws('couriers', 'COURIERS', Truck, '#ea580c'),
                ws('discounts', 'DISCOUNTS', Crown, '#d97706'),
                ws('channels', 'WHATSAPP · MESSENGER · CHAT', MessageCircle, '#16a34a'),
              ],
            } as PcNode,
            {
              key: 'web:sell', title: 'ORDERS & CUSTOMERS', icon: ic(ShoppingCart), color: '#2563eb', children: [
                ws('orders', 'ORDERS', ShoppingCart, '#2563eb'),
                ws('customers', 'CUSTOMERS', Inbox, '#0ea5e9'),
                ws('customer_check', 'CUSTOMER CHECK', Truck, '#ea580c'),
                ws('approvals', 'APPROVALS · YES / NO', Shield, '#dc2626'),
                ws('biz_dashboard', 'SALES DASHBOARD', BarChart3, '#059669'),
                ws('expenses', 'EXPENSES', FileText, '#64748b'),
              ],
            } as PcNode,
            ws('fb_ads', 'FACEBOOK · ADS', Megaphone, '#1877f2'),
            ...shared,
          ]),
        ],
      });
    }
    // 🔒 Dec 4 2026 11:01 (owner OK): ADMIN is no longer a menu bar — a 👑 ADMIN button in the top corner (only the 2 admins)
    if (false && isAdmin && adminBars) t.push({ key: 'admin', title: 'ADMIN', icon: ic(Crown), color: '#d97706', custom: adminBars, customCount: 13 });
    t.push({
      key: 'help', title: 'SUPPORT · POLICY · PLAN', icon: ic(LifeBuoy), color: '#0f766e', children: [
        // Dec 2 2026 11:18 (owner OK): the MYROSEBD.COM card is its own bar here, the same for admin and customers
        // 🔒 Dec 4 2026 11:01 (owner OK): MYROSEBD.COM · CONTACT and SUPPORT · HELP are one bar (the contact card is inside)
        st('help_feedback', 'SUPPORT · CONTACT', LifeBuoy, '#0f766e'),
        { key: 'set:policies', title: 'POLICIES', icon: ic(FileText), color: '#475569', onPick: () => onSettings('policies') }, // Dec 12 2026: opens inside ROSE with Back
        st('premium', 'MY PLAN', Crown, '#ca8a04'),
      ],
    });
    return t;
}

export const PcMenu: React.FC<{
  open: boolean;
  onToggle: () => void;
  isAdmin: boolean;
  showBusiness: boolean;
  activeKey: string;
  onPc: (k: 'dashboard' | 'chat' | 'tools' | 'pc' | 'pc_live' | 'pc_files' | 'pc_safety' | 'analytics' | 'projects') => void;
  onSettings: (page: string) => void;
  onWorkspace: (sub: string) => void;
  onWebsite: () => void;
  adminBars?: React.ReactNode;
  shopOwner?: boolean;
  syncLine?: React.ReactNode;
  /** 🔒 Dec 4 2026 11:01 (owner OK): inside ADMIN the left menu shows only the admin bars + BACK TO ROSE */
  adminMode?: boolean;
  onLeaveAdmin?: () => void;
}> = ({ open, onToggle, isAdmin, showBusiness, activeKey, onPc, onSettings, onWorkspace, onWebsite, adminBars, shopOwner = false, syncLine, adminMode = false, onLeaveAdmin }) => {
  const mode = userMode(); // 🔒 Dec 12 2026: Personal / Student daily bars
  const [panelLight, flipLight] = usePanelLight();
  const lightNav = panelLight; // Dec 18 2026: one ☀ / 🌙 for the menu, ROSE's pages and the admin
  const tree = useMemo<PcNode[]>(() => buildMenuTree({ isAdmin, showBusiness, adminBars, onPc, onSettings, onWorkspace, onWebsite, shopOwner, syncLine }), [isAdmin, showBusiness, adminBars, onPc, onSettings, onWorkspace, onWebsite, shopOwner, syncLine, mode]);

  // Dec 2 2026 11:25 (owner): every bar starts CLOSED (after a refresh, after a reply, when you come back); a bar opens
  // only when you tap it, and stays as you left it while you work. ROSE never opens a bar by herself.
  const [path, setPath] = useState<string[]>([]);

  return (
    <aside className={`pc-menu col-start-1 row-span-2 row-start-1 flex min-h-0 flex-col overflow-y-auto rounded-[14px] border ${lightNav ? 'adm-light border-slate-200 bg-white' : 'border-sky-400/20 bg-[#121826]'} ${open ? 'w-[330px] p-3' : 'w-[68px] items-center p-2'} [scrollbar-width:none] [&::-webkit-scrollbar]:hidden`}>
      <div className={`mb-4 flex items-center gap-2 ${open ? '' : 'flex-col'}`}>
        <button type="button" aria-label="Menu" onClick={onToggle} className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[8px] text-slate-200 hover:bg-white/[0.06]">
          <Menu className="h-5 w-5" />
        </button>
        <img src="/agents/rose.png?v=4" alt="ROSE" className="h-11 w-11 shrink-0 rounded-full border-2 border-sky-400/60 object-cover shadow-[0_0_18px_-4px_#38bdf8]" />
        {open && (
          <div className="min-w-0 leading-tight">
            <p className="text-[19px] font-extrabold text-white">ROSE AI</p>
            <p className="truncate text-[11px] text-slate-300">Your Intelligent AI Agent</p>
          </div>
        )}
      </div>
      {open && adminMode && isAdmin && adminBars ? (
        <div className="space-y-2">
          <button type="button" onClick={onLeaveAdmin} data-testid="pc-admin-back" className="flex w-full items-center gap-2 rounded-[12px] border border-amber-400/40 bg-amber-500/10 px-3 py-2.5 text-left text-[13px] font-extrabold text-amber-200 hover:bg-amber-500/20">
            ← BACK TO ROSE
          </button>
          {/* Dec 18 2026 (owner: "মেইন এডমিনেও… চাপ দিয়ে কালো সাদা"): the one ☀ / 🌙 switch, right in the admin menu */}
          <div className="flex items-center justify-between px-1">
            <p className="text-[11px] font-extrabold tracking-[0.14em] text-amber-300">👑 ADMIN</p>
            <button type="button" onClick={flipLight} data-testid="pc-admin-theme" aria-label="Light or dark" className={`flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-extrabold ${panelLight ? 'bg-slate-900 text-white' : 'bg-white text-slate-900'}`}>{panelLight ? '🌙 DARK' : '☀️ LIGHT'}</button>
          </div>
          <div className="adm-nav">{adminBars}</div>
        </div>
      ) : open ? (
        <>
          {/* Dec 3 2026 3:00 PM (owner OK, pink demo): the pink MY ROSE panel look (PinkMenu.tsx) */}
          {/* 🔒 Dec 4 2026 11:51 (owner OK): the admin's bar design for ROSE too (RoseNav.tsx) */}
          <RoseNav tree={tree} activeKey={activeKey} shopOwner={shopOwner} onShop={onWebsite} business={isAdmin || showBusiness || shopOwner} />
          {/* 🔒 Dec 4 2026 11:01 (owner OK): the version card moved inside ROSE › APP UPDATE */}
        </>
      ) : false ? ( /* 🔒 Dec 10 2026 (owner): every button lives inside ☰ — closed shows only ☰ and ROSE */
        <nav className="flex flex-col gap-1.5">
          {tree.map((n) => (
            <button key={n.key} type="button" title={n.title} onClick={() => { onToggle(); setPath([n.key]); }} className="rose-bar !w-11 !min-h-[2.75rem] !justify-center !p-0" style={{ ['--c' as string]: n.color }}>
              <span className="rb-ic" style={{ width: '2rem', height: '2rem' }}>{n.icon}</span>
            </button>
          ))}
        </nav>
      ) : null}
    </aside>
  );
};
