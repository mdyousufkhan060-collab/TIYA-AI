/**
 * LOCKED (owner, Nov 29 2026 3:45 PM): the WEBSITE ADMIN ☰ menu (every shop: demo stores, customers' own website admin
 * and the admin inside ROSE — all use StorePanel → AdminFrame). WHITE design (approved mockup ShopAdmin-Menu-demo, left):
 * each item is its own square bar with its colour on the left edge, number, icon tile, name, small tag and ›.
 * The order, numbers and what each bar opens are not decided here. Inline styles, so the light/dark switch never changes it.
 * Its own file, so nothing else changes it.
 * Dec 2 2026 13:39 (owner OK, KEROYA-style demo): CLEAN MENU — dark navy side menu, Search menu on top, group headings
 * (ORDER MANAGEMENT, PRODUCT MANAGEMENT…), each item one plain line: small icon + full name (+ small tag), square corners.
 */
import React from 'react';
import { Bot, ChevronRight, CreditCard, Crown, Eye, FileText, FolderOpen, Globe, Headphones, LayoutDashboard, LineChart, MessageCircle, Package, Palette, Printer, Receipt, Search, ShieldAlert, Sparkles, Star, Tag, Truck, UserCog, Users } from 'lucide-react';

export const MENU_BG = '#1b3a6b';

const mix = (c: string, pct: number) => `color-mix(in srgb, ${c} ${pct}%, #ffffff)`;

export function AdminMenuShop({ name, addr, live }: { name: string; addr: string; live: boolean }) {
  return (
    <div style={{ borderBottom: '1px solid #2c4e85', padding: '6px 8px 9px', marginBottom: 8, display: 'flex', alignItems: 'center', gap: 8 }}>
      <div style={{ minWidth: 0, flex: 1, fontSize: 11, color: '#cbd5e1', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
        <b style={{ color: '#fff', fontSize: 12.5 }}>{name}</b> · {addr}
      </div>
      <span style={{ fontSize: 10.5, fontWeight: 800, color: live ? '#86efac' : '#fbbf24', flexShrink: 0 }}>● {live ? 'LIVE' : 'DRAFT'}</span>
    </div>
  );
}

/** group heading in the clean menu */
export function AdminMenuHead({ title }: { title: string }) {
  return <p style={{ fontSize: 10.5, fontWeight: 800, letterSpacing: '0.12em', color: '#93a9cc', padding: '12px 10px 4px', margin: 0 }}>{title}</p>;
}

/** Search menu box on top of the clean menu */
export function AdminMenuSearch({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <label style={{ display: 'flex', alignItems: 'center', gap: 8, border: '1px solid #4b6a9c', background: '#24467d', padding: '0 10px', height: 38, marginBottom: 6 }}>
      <Search size={15} color="#94a3b8" />
      <input value={value} onChange={(e) => onChange(e.target.value)} placeholder="Search menu…" data-testid="menu-search" className="menu-search-in"
        style={{ flex: 1, minWidth: 0, background: 'transparent', border: 0, outline: 'none', color: '#fff', fontSize: 13 }} />
    </label>
  );
}

/**
 * LOCKED (owner, Dec 1 2026 11:35 AM): the ☰ bars use ROSE's own bar look (the same as ROSE Settings and the ROSE admin:
 * number, coloured icon tile, NAME, tag, ›) — one bar design everywhere, demo and real admins alike (all use this file).
 */
const SHOP_ICONS: Array<[RegExp, React.ElementType]> = [
  [/DASHBOARD/, LayoutDashboard], [/PLAN/, Crown], [/SHIELD/, ShieldAlert], [/ORDER/, Receipt], [/PRODUCT/, Package],
  [/CATEGOR/, FolderOpen], [/HOMEPAGE|BANNER|DESIGN/, Palette], [/CUSTOMER/, Users], [/OFFER|COUPON/, Tag], [/REVIEW/, Star],
  [/LIVE CHAT|CHAT/, MessageCircle], [/AUTO/, Bot], [/PAYMENT/, CreditCard], [/DELIVERY|COURIER/, Truck], [/INVOICE|STICKER|PRINT/, Printer],
  [/TRACKING|PIXEL/, LineChart], [/SEO/, Search], [/STAFF/, UserCog], [/DOMAIN/, Globe], [/REPORT/, FileText], [/VISITOR/, Eye],
  [/ASK ROSE/, Sparkles], [/SUPPORT/, Headphones],
];
// Dec 2 2026 14:23 (owner OK): every item is its own square BAR (box, border, small gap, ›); the open one is a white bar
// with a green left edge
export function AdminMenuBar({ icon, title, tag, on, onClick, testId }: { n?: number; icon: string; title: string; color?: string; tag?: string; on: boolean; onClick: () => void; testId?: string }) {
  const T = title.toUpperCase();
  const Icon = SHOP_ICONS.find(([re]) => re.test(T))?.[1];
  return (
    <button type="button" onClick={onClick} data-testid={testId}
      style={{ display: 'flex', alignItems: 'center', gap: 10, width: '100%', padding: '9px 10px', marginBottom: 5, textAlign: 'left',
        background: on ? '#ffffff' : '#24467d', border: `1px solid ${on ? '#ffffff' : '#3a5f99'}`, borderLeft: `3px solid ${on ? '#059669' : '#3a5f99'}`,
        color: on ? '#0f172a' : '#e2e8f0', fontSize: 14, fontWeight: on ? 700 : 500 }}>
      <span style={{ width: 18, flexShrink: 0, display: 'grid', placeItems: 'center', color: on ? '#059669' : '#cbd5e1' }}>
        {Icon ? <Icon size={17} strokeWidth={2} /> : <span style={{ fontSize: 15 }}>{icon}</span>}
      </span>
      <span style={{ minWidth: 0, flex: 1, lineHeight: 1.2 }}>{title}</span>
      {tag && <span style={{ flexShrink: 0, fontSize: 9.5, fontWeight: 700, letterSpacing: '0.06em', padding: '1px 6px', border: `1px solid ${on ? '#94a3b8' : '#5b7bb0'}`, color: on ? '#0f172a' : '#cbd5e1' }}>{tag}</span>}
      <ChevronRight size={16} style={{ flexShrink: 0, color: on ? '#059669' : '#93a9cc' }} />
    </button>
  );
}

/** the small buttons under the bars (NEW STORE, Upgrade, Exit) in the same white look */
export const menuBtn: React.CSSProperties = { display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, width: '100%', height: 40, marginTop: 8, background: 'transparent', border: '1px solid #4b6a9c', color: '#e2e8f0', fontSize: 12, fontWeight: 700 };
