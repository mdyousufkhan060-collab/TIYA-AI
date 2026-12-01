/**
 * LOCKED (owner, Nov 29 2026 3:45 PM): the WEBSITE ADMIN ☰ menu (every shop: demo stores, customers' own website admin
 * and the admin inside ROSE — all use StorePanel → AdminFrame). WHITE design (approved mockup ShopAdmin-Menu-demo, left):
 * each item is its own square bar with its colour on the left edge, number, icon tile, name, small tag and ›.
 * The order, numbers and what each bar opens are not decided here. Inline styles, so the light/dark switch never changes it.
 * Its own file, so nothing else changes it.
 */
import React from 'react';
import { Bot, ChevronRight, CreditCard, Crown, Eye, FileText, FolderOpen, Globe, Headphones, LayoutDashboard, LineChart, MessageCircle, Package, Palette, Printer, Receipt, Search, ShieldAlert, Sparkles, Star, Tag, Truck, UserCog, Users } from 'lucide-react';

export const MENU_BG = '#f1f5f9';

const mix = (c: string, pct: number) => `color-mix(in srgb, ${c} ${pct}%, #ffffff)`;

export function AdminMenuShop({ name, addr, live }: { name: string; addr: string; live: boolean }) {
  return (
    <div style={{ background: '#fff', border: '1px solid #e2e8f0', padding: '7px 10px', marginBottom: 8, display: 'flex', alignItems: 'center', gap: 8 }}>
      <div style={{ minWidth: 0, flex: 1, fontSize: 11, color: '#64748b', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
        <b style={{ color: '#0f172a', fontSize: 12.5 }}>{name}</b> · {addr}
      </div>
      <span style={{ fontSize: 10.5, fontWeight: 800, color: live ? '#16a34a' : '#d97706', flexShrink: 0 }}>● {live ? 'LIVE' : 'DRAFT'}</span>
    </div>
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
export function AdminMenuBar({ n, icon, title, color, tag, on, onClick, testId }: { n: number; icon: string; title: string; color: string; tag?: string; on: boolean; onClick: () => void; testId?: string }) {
  const T = title.toUpperCase();
  const Icon = SHOP_ICONS.find(([re]) => re.test(T))?.[1];
  return (
    <div style={{ marginBottom: 6 }}>
      <button type="button" onClick={onClick} data-testid={testId} className={`rose-bar ${on ? 'on' : ''}`} style={{ ['--c' as string]: color }}>
        <i className="rb-c1" />
        <i className="rb-c2" />
        <span className="rb-no">{String(n).padStart(2, '0')}</span>
        <span className="rb-ic">{Icon ? <Icon size={19} strokeWidth={2.2} /> : <span style={{ fontSize: 17 }}>{icon}</span>}</span>
        <span className="rb-t">{T}</span>
        {tag && <span className="rb-v">{tag}</span>}
        <ChevronRight size={18} className="rb-ch" />
      </button>
    </div>
  );
}

/** the small buttons under the bars (NEW STORE, Upgrade, Exit) in the same white look */
export const menuBtn: React.CSSProperties = { display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, width: '100%', height: 40, marginTop: 8, background: '#fff', border: '1px solid #e2e8f0', color: '#334155', fontSize: 12, fontWeight: 700 };
