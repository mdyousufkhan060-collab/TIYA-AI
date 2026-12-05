/**
 * PC LEFT MENU — LOCKED (owner MD YOUSUF KHAN, Dec 2 2026 11:07 AM, approved 3-step demo). Own file.
 * One list of big bars, all the same size and the same .rose-bar look as the phone and the admin:
 *   01 PC (computer-only buttons) · 02 ROSE (ROSE's bars, the same order as the phone) · 03 BUSINESS (business users,
 *   admin, and a student / personal user who took a business plan) · 04 ADMIN (admin only) · last SUPPORT · POLICY · PLAN.
 * Tap a bar → its bars open RIGHT UNDER it (never on the side), numbered 01, 02, 03 again, the same size; the rest move
 * down; one open at a time on each level. A bar shows "N BARS" when it holds bars. The open / chosen bar is marked
 * brightly. A bar's page opens on the right.
 */
import { openOutside } from '../../lib/openOutside';
import React, { useMemo, useState } from 'react';
import { UpdateNotice } from '../beta/BetaPages';
import { RoseNav } from './RoseNav';
import { PinkMenu } from './PinkMenu';
import {
  BarChart3, BookOpen, Bot, Briefcase, ChevronDown, ChevronRight, ChevronUp, Crown, FileText, FolderOpen, Globe, HelpCircle, Inbox, KeyRound,
  Heart, LayoutDashboard, LifeBuoy, Megaphone, Menu, MessageCircle, Mic, Monitor, Package, Phone, RefreshCw, Settings, Shield, ShoppingCart, Store, Truck,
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
        const open = path[depth] === n.key;
        const holds = Boolean(n.children?.length || n.custom);
        const tap = () => {
          if (holds) setPath(open ? path.slice(0, depth) : [...path.slice(0, depth), n.key]);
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
  onPc?: (k: 'dashboard' | 'chat' | 'tools' | 'pc' | 'analytics' | 'projects') => void;
  onSettings: (page: string) => void;
  onWorkspace: (sub: string) => void;
  onWebsite: () => void;
  /** Dec 2 2026 12:07 (owner OK): owner of a ROSE shop — BUSINESS keeps only what the shop does not have */
  shopOwner?: boolean;
  syncLine?: React.ReactNode;
};

/** the one menu tree — the PC left menu and the phone's Settings use the same bars (phone: without the PC bar) */
export function buildMenuTree({ isAdmin, showBusiness, adminBars, onPc, onSettings, onWorkspace, onWebsite, shopOwner = false, syncLine }: MenuOpts): PcNode[] {
    const ws = (key: string, title: string, I: Parameters<typeof ic>[0], color: string): PcNode => ({ key: `ws:${key}`, title, icon: ic(I), color, onPick: () => onWorkspace(key) });
    const st = (key: string, title: string, I: Parameters<typeof ic>[0], color: string): PcNode => ({ key: `set:${key}`, title, icon: ic(I), color, onPick: () => onSettings(key) });
    const t: PcNode[] = [
      // 🔒 Dec 2 2026 20:50 (owner, marked on his PC screenshot): DASHBOARD is the very first bar on the PC, above everything
      ...(onPc ? [{ key: 'pc:dashboard', title: 'ROSE HOME', icon: ic(LayoutDashboard), color: '#8b5cf6', onPick: () => onPc!('dashboard') } as PcNode] : []),
      // Dec 2 2026 14:40 (owner OK, demo v2): SHOP DASHBOARD — the very first bar (PC and phone) for anyone with a shop;
      // the shop's website numbers inside ROSE (ShopDashboard.tsx). Replaces BUSINESS › SHOP ANALYTICS.
      ...(shopOwner || isAdmin ? [{ key: 'ws:shop_analytics', title: 'SHOP DASHBOARD', icon: ic(LayoutDashboard), color: '#059669', onPick: () => onWorkspace('shop_analytics') } as PcNode] : []),
      ...(onPc ? [{
        key: 'pc', title: 'PC', icon: ic(Monitor), color: '#7c3aed', children: [
          { key: 'pc:chat', title: 'CHAT ASSISTANT', icon: ic(MessageCircle), color: '#0ea5e9', onPick: () => onPc!('chat') },
          { key: 'pc:tools', title: 'AI TOOLS · TEAM', icon: ic(Bot), color: '#db2777', onPick: () => onPc!('tools') },
          { key: 'pc:pc', title: 'PC CONTROL', icon: ic(Monitor), color: '#c026d3', onPick: () => onPc!('pc') },
          { key: 'pc:analytics', title: 'ANALYTICS', icon: ic(BarChart3), color: '#059669', onPick: () => onPc!('analytics') },
          { key: 'pc:projects', title: 'PROJECTS · WRITER', icon: ic(FolderOpen), color: '#d97706', onPick: () => onPc!('projects') },
        ],
      } as PcNode] : []),
      // 🔒 Dec 2 2026 21:47 (owner OK on settings-flat-demo): no ROSE folder any more — its bars stand one by one,
      // the same for Personal / Student / Business / Admin, on phone and PC. BUSINESS / ADMIN / SUPPORT stay folders.
      ...[
          st('about', 'ABOUT & GUIDE', BookOpen, '#0891b2'),
          st('connections', 'CONNECTIONS', KeyRound, '#0ea5e9'),
          st('voice_language', 'VOICE & LANGUAGE', Mic, '#6366f1'),
          st('phone_control', 'PHONE CONTROL', Phone, '#16a34a'),
          st('chats_memory', 'CHATS & MEMORY', MessageCircle, '#d97706'),
          ...(showBusiness ? [] : [st('workspace', 'MY WORK · TASKS · NOTES', FolderOpen, '#7c3aed')]),
          st('smart_care', 'SMART CARE', Heart, '#db2777'), // Dec 2 2026 21:47 (owner OK on smart-care-demo)
          st('privacy_controls', 'PRIVACY CONTROLS', Shield, '#64748b'),
          st('app_update', 'APP UPDATE', RefreshCw, '#059669'),
      ],
    ];
    // 🔒 Dec 4 2026 11:01 (owner OK, menu_demo): anyone with a ROSE shop — the admin too — gets the short BUSINESS: the shop
    // already holds profile, products, prices, couriers, offers, orders, customers and expenses, and ROSE reads them there.
    if (showBusiness && shopOwner)
      // LOCKED (owner, Dec 2 2026 12:07 PM): a ROSE shop owner — profile, products, prices, couriers, discounts, orders,
      // customers and expenses live in the shop (MY WEBSITE) only; ROSE reads them from there. No double bars.
      t.push({
        key: 'biz', title: 'BUSINESS', icon: ic(Briefcase), color: '#ea580c', children: [
          // Dec 2 2026 22:10 (owner): a shop owner opens the website from the top STORE ADMIN · MY WEBSITE button — no second MY WEBSITE bar
          ...(shopOwner ? [] : [{ key: 'ws:store', title: 'MY WEBSITE', icon: ic(Store), color: '#0d9488', onPick: onWebsite } as PcNode]),
          ws('domain', 'DOMAIN · DNS', Globe, '#0891b2'),
          {
            key: 'biz:info', title: 'GIVE ROSE YOUR INFO', icon: ic(FileText), color: '#7c3aed', children: [
              ...(syncLine ? [{ key: 'biz:sync', title: '', color: '#059669', line: syncLine } as PcNode] : []),
              ws('rose_info', 'WHAT ROSE KNOWS', BookOpen, '#7c3aed'),
              ws('faqs', 'FAQ', HelpCircle, '#0891b2'),
              ws('channels', 'WHATSAPP · MESSENGER · AI REPLY', MessageCircle, '#16a34a'),
            ],
          },
          {
            key: 'biz:page', title: 'PAGE · TEAM · VISITORS', icon: ic(Inbox), color: '#db2777', children: [
              ws('page_inbox', 'PAGE INBOX', Inbox, '#db2777'),
              ws('fb_ads', 'FACEBOOK · ADS', Megaphone, '#1877f2'), // Dec 6 2026 (owner): connect pages + ad account, ad report
              ws('team', 'TEAM LIVE', Bot, '#7c3aed'),
              ws('team_ideas', 'TEAM IDEAS', Bot, '#9333ea'),
              ws('visitors', 'VISITORS', BarChart3, '#0891b2'),
            ],
          },
        ],
      });
    else if (showBusiness)
      t.push({
        key: 'biz', title: 'BUSINESS', icon: ic(Briefcase), color: '#ea580c', children: [
          // Dec 3 2026 8:16 AM (owner): the shop sync line for the admin too — only when he has a shop (syncLine is set only then)
          ...(syncLine ? [{ key: 'biz:sync', title: '', color: '#059669', line: syncLine } as PcNode] : []),
          // Dec 2 2026 22:10 (owner): a shop owner opens the website from the top STORE ADMIN · MY WEBSITE button — no second MY WEBSITE bar
          ...(shopOwner ? [] : [{ key: 'ws:store', title: 'MY WEBSITE', icon: ic(Store), color: '#0d9488', onPick: onWebsite } as PcNode]),
          ws('domain', 'DOMAIN · DNS', Globe, '#0891b2'),
          {
            key: 'biz:info', title: 'GIVE ROSE YOUR INFO', icon: ic(FileText), color: '#7c3aed', children: [
              ws('rose_info', 'WHAT ROSE KNOWS', BookOpen, '#7c3aed'),
              ws('biz_profile', 'BUSINESS PROFILE', Briefcase, '#9333ea'),
              ws('products', 'PRODUCTS', Package, '#2563eb'),
              ws('faqs', 'FAQ', HelpCircle, '#0891b2'),
              ws('couriers', 'COURIERS', Truck, '#ea580c'),
              ws('discounts', 'DISCOUNTS', Crown, '#d97706'),
              ws('channels', 'WHATSAPP · MESSENGER · CHAT', MessageCircle, '#16a34a'),
            ],
          },
          {
            key: 'biz:sell', title: 'ORDERS & CUSTOMERS', icon: ic(ShoppingCart), color: '#2563eb', children: [
              ws('orders', 'ORDERS', ShoppingCart, '#2563eb'),
              ws('customers', 'CUSTOMERS', Inbox, '#0ea5e9'),
              ws('customer_check', 'CUSTOMER CHECK', Truck, '#ea580c'),
              ws('approvals', 'APPROVALS · YES / NO', Shield, '#dc2626'),
              ws('biz_dashboard', 'SALES DASHBOARD', BarChart3, '#059669'),
              ws('expenses', 'EXPENSES', FileText, '#64748b'),
            ],
          },
          {
            key: 'biz:page', title: 'PAGE · TEAM · VISITORS', icon: ic(Inbox), color: '#db2777', children: [
              ws('page_inbox', 'PAGE INBOX', Inbox, '#db2777'),
              ws('fb_ads', 'FACEBOOK · ADS', Megaphone, '#1877f2'), // Dec 6 2026 (owner): connect pages + ad account, ad report
              ws('team', 'TEAM LIVE', Bot, '#7c3aed'),
              ws('team_ideas', 'TEAM IDEAS', Bot, '#9333ea'),
              ws('visitors', 'VISITORS', BarChart3, '#0891b2'),
              ws('ext_site', 'CONNECT MY WEBSITE', Globe, '#0d9488'),
            ],
          },
        ],
      });
    // 🔒 Dec 4 2026 11:01 (owner OK): ADMIN is no longer a menu bar — a 👑 ADMIN button in the top corner (only the 2 admins)
    if (false && isAdmin && adminBars) t.push({ key: 'admin', title: 'ADMIN', icon: ic(Crown), color: '#d97706', custom: adminBars, customCount: 13 });
    t.push({
      key: 'help', title: 'SUPPORT · POLICY · PLAN', icon: ic(LifeBuoy), color: '#0f766e', children: [
        // Dec 2 2026 11:18 (owner OK): the MYROSEBD.COM card is its own bar here, the same for admin and customers
        // 🔒 Dec 4 2026 11:01 (owner OK): MYROSEBD.COM · CONTACT and SUPPORT · HELP are one bar (the contact card is inside)
        st('help_feedback', 'SUPPORT · CONTACT', LifeBuoy, '#0f766e'),
        { key: 'policy', title: 'POLICIES', icon: ic(FileText), color: '#475569', onPick: () => openOutside('/policies.html') },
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
  onPc: (k: 'dashboard' | 'chat' | 'tools' | 'pc' | 'analytics' | 'projects') => void;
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
  const tree = useMemo<PcNode[]>(() => buildMenuTree({ isAdmin, showBusiness, adminBars, onPc, onSettings, onWorkspace, onWebsite, shopOwner, syncLine }), [isAdmin, showBusiness, adminBars, onPc, onSettings, onWorkspace, onWebsite, shopOwner, syncLine]);

  // Dec 2 2026 11:25 (owner): every bar starts CLOSED (after a refresh, after a reply, when you come back); a bar opens
  // only when you tap it, and stays as you left it while you work. ROSE never opens a bar by herself.
  const [path, setPath] = useState<string[]>([]);

  return (
    <aside className={`pc-menu col-start-1 row-span-2 row-start-1 flex min-h-0 flex-col overflow-y-auto rounded-[14px] border border-sky-400/20 bg-[#121826] ${open ? 'w-[330px] p-3' : 'w-[68px] items-center p-2'} [scrollbar-width:none] [&::-webkit-scrollbar]:hidden`}>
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
          <p className="px-1 text-[11px] font-extrabold tracking-[0.14em] text-amber-300">👑 ADMIN</p>
          <div className="adm-nav">{adminBars}</div>
        </div>
      ) : open ? (
        <>
          {/* Dec 3 2026 3:00 PM (owner OK, pink demo): the pink MY ROSE panel look (PinkMenu.tsx) */}
          {/* 🔒 Dec 4 2026 11:51 (owner OK): the admin's bar design for ROSE too (RoseNav.tsx) */}
          <RoseNav tree={tree} activeKey={activeKey} shopOwner={shopOwner} onShop={onWebsite} business={isAdmin || showBusiness || shopOwner} />
          {/* 🔒 Dec 4 2026 11:01 (owner OK): the version card moved inside ROSE › APP UPDATE */}
        </>
      ) : (
        <nav className="flex flex-col gap-1.5">
          {tree.map((n) => (
            <button key={n.key} type="button" title={n.title} onClick={() => { onToggle(); setPath([n.key]); }} className="rose-bar !w-11 !min-h-[2.75rem] !justify-center !p-0" style={{ ['--c' as string]: n.color }}>
              <span className="rb-ic" style={{ width: '2rem', height: '2rem' }}>{n.icon}</span>
            </button>
          ))}
        </nav>
      )}
    </aside>
  );
};
