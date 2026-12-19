/**
 * 🔒 LOCKED (owner MD YOUSUF KHAN OK, Dec 4 2026 11:51): the ROSE menu (PC left menu and phone Settings) in the SAME bar
 * design as the admin (AdminNav.tsx): one full-width bar size — logo · small number · name + one small line; soft navy in
 * dark, warm paper in light (☀ switch). Rules from the owner:
 *  - ROSE's own buttons are ALWAYS OPEN (never inside a bar): ROSE home, Voice, Connections … App update; on PC the PC
 *    buttons stand open too.
 *  - ALL Business buttons live inside ONE "Business" bar; tap → its bars open one under another below it, same size,
 *    numbered 05.1, 05.2 …; a bar that holds bars opens again below (05.4.1 …). The rest moves down.
 *  - Personal / Student see no Business bar (unless the admin gives BUSINESS ACCESS); ADMIN is not here (top corner).
 * Same bars and actions as buildMenuTree (PcMenu.tsx) — only the look changed. Own file.
 */
import React, { useEffect, useState } from 'react';
import { innerOpen, innerToggle } from '../../lib/menuOpen'; // 🔒 Dec 17 2026: inner bars open by themselves
import { ChevronDown, ChevronRight, ChevronUp, LayoutDashboard, Monitor, Store } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import type { PcNode } from './PcMenu';
import { niceTitle } from './PinkMenu';
import { usePanelLight } from '../../hooks/usePanelLight';

type Shop = { name: string; slug: string; custom_domain?: string | null; domain_ready?: boolean | null };

function useMyShop(on: boolean) {
  const [shop, setShop] = useState<Shop | null>(null);
  useEffect(() => {
    if (!on) return;
    let gone = false;
    void (async () => {
      const { data: u } = await supabase.auth.getUser();
      const id = u.user?.id;
      if (!id) return;
      const { data: s } = await supabase.from('stores').select('name,slug,custom_domain,domain_ready').eq('owner_id', id).order('created_at').limit(1).maybeSingle();
      if (!gone && s) setShop(s as Shop);
    })();
    return () => { gone = true; };
  }, [on]);
  return shop;
}

/** small line under a bar's name */
const SUB: Record<string, string> = {
  'pc:dashboard': 'start page', 'set:about': 'how to use ROSE', 'set:connections': 'Gemini · Groq key', 'set:voice_language': 'language · speed',
  'set:phone_control': 'calls · apps', 'set:chats_memory': 'old chats · clear · delete · memory', 'set:workspace': 'tasks · notes', 'set:smart_care': 'water · rest · reminders', 'set:scan_learn': 'scan a page → step by step', 'set:my_day': 'today on one page', 'set:reminders': 'rings on the phone', 'set:prayer_times': 'times · azan alert', 'set:expenses': 'say it → saved · totals', 'set:read_paper': 'form · letter → in Bangla', 'set:class_routine': 'scan routine · class alert · exams', 'set:quiz_me': '5 questions · score', 'set:study_timer': '25 min focus · totals',
  'grpd:myday': 'today · reminders · and more', 'grpd:study': 'routine · scan · quiz · timer', 'grpd:settings': 'connections · voice · phone · care · privacy · update',
  'set:privacy_controls': 'my data', 'set:app_update': 'version', 'pc:chat': 'write to ROSE', 'pc:tools': 'agents · team', 'pc:pc': 'helper · this PC · what ROSE can do', 'pc:live': 'each step · STOP', 'pc:files': 'send to PC · get from PC', 'pc:safety': 'history of YES · shutdown · system', 'pc:recipes': 'show once · ROSE does it next time',
  'pc:analytics': 'my numbers', 'pc:projects': 'documents · CV · bills', 'ws:shop_analytics': 'today · sales · orders', 'ws:domain': 'my address',
  'biz:info': 'what ROSE knows · FAQ', 'ws:rose_info': 'from the shop · FAQ · WhatsApp', 'ws:page_inbox': 'Facebook comments', 'ws:biz_inbox': 'WhatsApp · Page · email', 'ws:team': 'MIRA · ARIN · ZAYAN · NAIRA', 'ws:team_ideas': 'ideas from your data', 'biz:page': 'inbox · team · visitors', 'biz:sell': 'orders · customers', 'set:help_feedback': 'call · WhatsApp · report',
  'grp:messages': 'inbox · page inbox', 'grp:team': 'live · ideas', 'web:connect': 'website · store admin',
  'grp:rose': 'all ROSE settings', 'grp:pc': 'chat · tools · PC control',
  // Dec 7 2026 (owner OK): MY ROSE SHOP · MY WEBSITE
  'biz': 'your shop on myrosebd.com', 'web': 'your own site · connect to ROSE', 'ws:store': 'make your shop on myrosebd.com',
  'ws:ext_site': 'code · Pixel · visitors · read my website', 'ws:store_admin': 'orders · customers · stock (API key)', 'web:info': 'products · FAQ · couriers · offers', 'web:sell': 'orders · customer check · sales',
  'ws:fb_ads': 'page · ad account · reports', 'ws:biz_profile': 'name · phone · address', 'ws:products': 'items · prices', 'ws:couriers': 'Steadfast · Pathao · RedX',
  'ws:discounts': 'offers · coupons', 'ws:orders': 'new · sent · done', 'ws:customers': 'who bought', 'ws:customer_check': 'courier history',
  'ws:approvals': 'YES / NO', 'ws:biz_dashboard': 'sales · profit', 'ws:expenses': 'costs',
  'ws:notes': 'class notes', 'ws:writer': 'essays · letters', 'ws:tasks': 'my tasks', 'set:policies': 'privacy · terms', 'set:premium': 'my plan · credits', 'ws:channels': 'WhatsApp · Messenger', 'ws:faqs': 'questions & answers',
};
const THEME_KEY = 'rose_menu_light';

export function RoseNav({ tree, activeKey = '', values = {}, shopOwner = false, onShop, business: bizUser = false, noSun = false }: {
  tree: PcNode[];
  activeKey?: string;
  values?: Record<string, string | undefined>;
  shopOwner?: boolean;
  onShop?: () => void;
  /** Dec 6 2026 (owner): Business users (and admin) see 4 bars — ROSE · PC · BUSINESS · SUPPORT; Personal/Student keep one list without PC control */
  business?: boolean;
  /** 🔒 Dec 15 2026 (owner OK): phone Settings already has ☀ in its header — no second ☀ here; follow the header's light */
  noSun?: boolean;
}) {
  // 🔒 Dec 18 2026 (owner: "কালোর ভিতর সাদা কেন… কালোর ভিতর কালো, সাদার ভিতর সাদা"): ONE ☀ / 🌙 for everything — the menu,
  // ROSE's pages and the admin follow the same switch (was: the menu had its own, so a white page sat in a dark menu)
  const [panelLight, flipPanel] = usePanelLight();
  const light = panelLight;
  const flip = flipPanel;
  void noSun; void THEME_KEY;
  const [path, setPathRaw] = useState<string[]>(() => { try { return JSON.parse(sessionStorage.getItem('rose_nav_path') || '[]'); } catch { return []; } });
  const setPath = (p: string[]) => { setPathRaw(p); try { sessionStorage.setItem('rose_nav_path', JSON.stringify(p)); } catch { /* ignore */ } };
  const shop = useMyShop(shopOwner);
  // 🔒 Dec 4 2026 12:03 (owner OK): the bar you tapped last stays marked for this visit (glow + "● Open"); the bars
  // that hold it are tinted
  const [last, setLastRaw] = useState(() => { try { return sessionStorage.getItem('rose_nav_last') || ''; } catch { return ''; } });
  const setLast = (k: string) => { setLastRaw(k); try { sessionStorage.setItem('rose_nav_last', k); } catch { /* ignore */ } };
  const cur = activeKey || last;
  const holds = (n: PcNode): boolean => Boolean(n.children?.some((k) => k.key === cur || holds(k)));
  const P = light
    ? { bg: '#f4f1ea', card: '#ffffff', line: '#e5dfd2', tile: '#f4efe4', text: '#1f2433', sub: '#6b7080', on: '#efe7d6' }
    : { bg: 'transparent', card: '#182032', line: '#243049', tile: '#121a29', text: '#e8ecf3', sub: '#9aa7bb', on: '#1f2b44' };

  // ROSE (always open): every single bar; ROSE HOME first. PC buttons stand open too.
  // Dec 13 2026 (owner OK): 'grpd:' groups (MY DAY · STUDY · SETTINGS) stay inside ROSE, opening their bars under them
  const rose = tree.filter((n) => (!n.children || n.key.startsWith('grpd:')) && !n.custom && !n.line && n.key !== 'ws:shop_analytics');
  // 🔒 Dec 10 2026 (owner): ROSE HOME first, CHATS (open · clear · delete) second, then ROSE's other bars
  const firstOf = (k: string) => (k === 'pc:dashboard' ? 0 : k === 'set:chats_memory' ? 1 : 2);
  rose.sort((a, b) => firstOf(a.key) - firstOf(b.key));
  const homeBar = rose.find((n) => n.key === 'pc:dashboard');
  const chatBar = rose.find((n) => n.key === 'set:chats_memory');
  const pc = tree.find((n) => n.key === 'pc')?.children || [];
  const bizFolder = tree.find((n) => n.key === 'biz');
  const shopDash = tree.find((n) => n.key === 'ws:shop_analytics');
  const shopUrl = shop ? 'https://' + (shop.custom_domain && shop.domain_ready ? shop.custom_domain : `${shop.slug}.myrosebd.com`) : '';
  const bizKids: PcNode[] = [
    ...(shopOwner && onShop ? [{ key: 'shop:admin', title: shop?.name ? `${shop.name} · admin` : 'My shop · admin', icon: <Store size={18} color="#fff" />, color: '#0d9488', note: shopUrl ? `orders · products · domain · ads · ${shopUrl.replace('https://', '')}` : 'orders · products · domain · ads', onPick: onShop } as PcNode] : []),
    ...(shopDash ? [{ ...shopDash, icon: shopDash.icon || <LayoutDashboard size={18} color="#fff" /> }] : []),
    // Dec 6 2026 21:26 (owner OK): no OPEN SHOP bar — the shop admin has OPEN STORE (shopUrl stays for the admin bar note)
    ...(bizFolder?.children || []),
  ];
  // 🔒 Dec 12 2026 (owner): Personal / Student see NO business bars (MY ROSE SHOP, MY WEBSITE) — they come by themselves once the admin makes them Business
  const business: PcNode | null = bizUser && bizKids.some((k) => !k.line) ? { key: 'biz', title: bizFolder?.title || 'MY ROSE SHOP', icon: bizFolder?.icon, color: bizFolder?.color || '#ea580c', children: bizKids } : null;
  const folders = tree.filter((n) => n.children && !n.key.startsWith('grpd:') && n.key !== 'pc' && n.key !== 'biz' && (bizUser || n.key !== 'web'));

  // 🔒 Dec 9 2026 16:10 (owner): Business menu — the bars inside a group stay full width where they are; only their words
  // move in, and a line in the group's colour joins them, like the shop admin (1.1, 1.2 …). Personal / Student unchanged.
  const bar = (n: PcNode, no: string, open: boolean, onTap: () => void, tree?: { c: string; last: boolean }) => {
    const hasKids = Boolean(n.children?.length);
    const on = cur === n.key;
    const holder = !on && holds(n);
    const sub = values[n.key] ?? n.note ?? SUB[n.key];
    return (
      <button key={n.key} type="button" onClick={onTap} data-testid={`pcm-${n.key}`} title={niceTitle(n.title)}
        className={`relative flex min-h-[54px] w-full items-center gap-2.5 rounded-2xl py-1.5 pr-2.5 text-left ${tree ? 'pl-10' : 'pl-2.5'}`}
        aria-current={on ? 'page' : undefined}
        style={{ background: on ? `${n.color}2e` : holder ? `${n.color}14` : open ? P.on : P.card, border: `${on ? 2 : 1}px solid ${on ? n.color : holder ? `${n.color}66` : P.line}`, borderLeft: `${on ? 6 : 4}px solid ${n.color}`, boxShadow: on ? `0 0 14px -2px ${n.color}aa` : undefined, color: P.text }}>
        {tree && <span aria-hidden className="pointer-events-none absolute left-3 w-[3px] rounded-full" style={{ background: tree.c, top: -8, bottom: tree.last ? '50%' : -8 }} />}
        {tree && <span aria-hidden className="pointer-events-none absolute left-3 top-1/2 h-[3px] w-5 -translate-y-1/2 rounded-full" style={{ background: tree.c }} />}
        <span className="grid h-8 w-8 shrink-0 place-items-center rounded-[10px]" style={{ background: n.color }}>{n.icon}</span>
        <span className="shrink-0 rounded-md px-1.5 py-0.5 text-[10px] font-bold tabular-nums" style={{ background: P.tile, color: P.sub }}>{no}</span>
        <span className="min-w-0 flex-1">
          <b className="block truncate text-[14px] font-bold leading-tight">{niceTitle(n.title)}</b>
          {n.noteNode ? <small className="mt-0.5 block truncate text-[10.5px]" style={{ color: P.sub }}>{n.noteNode}</small> : sub && <small className="mt-0.5 block truncate text-[10.5px]" style={{ color: P.sub }}>{sub}</small>}
        </span>
        {/* Dec 18 2026 (owner): no "● Open" chip — the glow shows the open bar and the full name fits */}
        {hasKids ? (open ? <ChevronUp size={16} style={{ color: P.sub }} /> : <ChevronDown size={16} style={{ color: P.sub }} />) : <ChevronRight size={15} style={{ color: P.sub }} />}
      </button>
    );
  };

  /** a bar and — when open — its bars right under it, one under another, the same size */
  const rows = (items: PcNode[], depth: number, prefix: string, lineC?: string): React.ReactNode => {
    let i = 0;
    const real = items.filter((x) => !x.line);
    return items.map((n) => {
      if (n.line) return <div key={n.key} className="rounded-2xl px-2 py-1.5" style={{ background: P.card, border: `1px solid ${P.line}` }}>{n.line}</div>;
      i += 1;
      const no = prefix ? `${bizUser ? prefix.replace(/^0/, '') : prefix}.${i}` : String(i).padStart(2, '0');
      const holds = Boolean(n.children?.length);
      const open = depth >= 1 ? innerOpen(path, n.key) : path[depth] === n.key; // 🔒 Dec 17 2026 (owner): no double tap
      const tap = () => { if (holds) setPath(depth >= 1 ? innerToggle(path, n.key) : open ? path.slice(0, depth) : [...path.slice(0, depth), n.key]); else { setLast(n.key); n.onPick?.(); } };
      return (
        <React.Fragment key={n.key}>
          {bar(n, no, open && holds, tap, bizUser && lineC ? { c: lineC, last: n === real[real.length - 1] && !(open && holds) } : undefined)}
          {open && holds && rows(n.children!, depth + 1, no, bizUser ? n.color : undefined)}
        </React.Fragment>
      );
    });
  };

  // one running number down the menu: ROSE 01…, PC next, then Business, then the other bars
  let count = 0;
  const top = (n: PcNode) => {
    count += 1;
    const no = String(count).padStart(2, '0');
    const open = path[0] === n.key;
    const holds = Boolean(n.children?.length);
    const tap = () => { if (holds) setPath(open ? [] : [n.key]); else { setLast(n.key); n.onPick?.(); } };
    return (
      <React.Fragment key={n.key}>
        {bar(n, no, open && holds, tap)}
        {open && holds && rows(n.children!, 1, no, bizUser ? n.color : undefined)}
      </React.Fragment>
    );
  };
  const label = (t: string, right?: React.ReactNode) => (
    <p className="flex items-center px-1 pt-1.5 text-[10.5px] font-extrabold tracking-[0.14em]" style={{ color: P.sub }}><span className="flex-1">{t}</span>{right}</p>
  );

  // 🔒 Dec 6 2026 00:40 (owner OK): Business users and the admin get 4 equal bars — ROSE (her photo) · PC · BUSINESS ·
  // SUPPORT (WhatsApp, last) — each opening its bars right under it, the same size. Personal / Student keep the one
  // list as before, without PC CONTROL (PC control is Business only, bizAccess.ts); taking Business switches it by itself.
  // Dec 6 2026 (owner OK): Personal / Student get only WRITER (PC control is Business only, bizAccess.ts)
  const pcList = bizUser ? pc : pc.filter((n) => n.key === 'pc:projects');
  if (bizUser) {
    const groups: PcNode[] = [
      // 🔒 Dec 10 2026 (owner): HOME on top, then the CHATS bar, then ROSE's main bar
      ...(homeBar ? [homeBar] : []),
      ...(chatBar ? [chatBar] : []),
      { key: 'grp:rose', title: 'ROSE', icon: <img src="/icons/shop-admin-192.png?v=1" alt="" className="h-8 w-8 rounded-[10px] bg-white object-contain p-0.5" />, color: '#e0447c', children: rose.filter((n) => n !== homeBar && n !== chatBar).flatMap((n) => (n.key === 'grpd:settings' ? n.children || [] : [n])) }, // Dec 18 2026 (owner): 03 ROSE already says "all ROSE settings" — no extra SETTINGS bar inside, its bars stand straight under 03
      ...(pcList.length ? [{ key: 'grp:pc', title: 'PC', icon: <Monitor size={18} color="#fff" />, color: '#a855f7', children: pcList } as PcNode] : []),
      ...(business ? [business] : []),
      ...folders,
    ];
    return (
      <div className="space-y-1.5 rounded-2xl" style={{ background: 'transparent', padding: 0 } /* Dec 18 2026 (owner: "এত লেয়ার কেন"): bars sit straight on the one white menu, no second coloured layer */} data-testid="rose-nav">
        {label('MENU', noSun ? undefined : <button type="button" onClick={flip} aria-label="Light or dark" className="rounded-full px-2 py-0.5 text-[13px]" style={{ background: P.tile }}>{light ? '🌙' : '☀️'}</button>)}
        {groups.map(top)}
      </div>
    );
  }

  return (
    <div className="space-y-1.5 rounded-2xl" style={{ background: 'transparent', padding: 0 } /* Dec 18 2026 (owner: "এত লেয়ার কেন"): bars sit straight on the one white menu, no second coloured layer */} data-testid="rose-nav">
      {label('ROSE', noSun ? undefined : <button type="button" onClick={flip} aria-label="Light or dark" className="rounded-full px-2 py-0.5 text-[13px]" style={{ background: P.tile }}>{light ? '🌙' : '☀️'}</button>)}
      {rose.map(top)}
      {pcList.length > 0 && label('PC')}
      {pcList.map(top)}
      {business && label('BUSINESS')}
      {business && top(business)}
      {folders.length > 0 && label('MORE')}
      {folders.map(top)}
    </div>
  );
}
