/**
 * LOCKED (owner, Nov 29 2026 3:45 PM): the WEBSITE ADMIN ☰ menu (every shop: demo stores, customers' own website admin
 * and the admin inside ROSE — all use StorePanel → AdminFrame). WHITE design (approved mockup ShopAdmin-Menu-demo, left):
 * each item is its own square bar with its colour on the left edge, number, icon tile, name, small tag and ›.
 * The order, numbers and what each bar opens are not decided here. Inline styles, so the light/dark switch never changes it.
 * Its own file, so nothing else changes it.
 */
import React from 'react';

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

export function AdminMenuBar({ n, icon, title, color, tag, on, onClick, testId }: { n: number; icon: string; title: string; color: string; tag?: string; on: boolean; onClick: () => void; testId?: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      data-testid={testId}
      style={{
        display: 'flex', alignItems: 'center', gap: 10, width: '100%', textAlign: 'left', marginBottom: 6, padding: '9px 10px',
        background: on ? mix(color, 10) : '#ffffff', border: '1px solid #e2e8f0', borderLeft: `4px solid ${color}`, borderRadius: 0,
        boxShadow: on ? `inset 0 0 0 1px ${color}` : '0 1px 2px rgba(0,0,0,.05)', color: '#0f172a',
      }}
    >
      <span style={{ width: 18, fontFamily: 'ui-monospace,monospace', fontSize: 11.5, fontWeight: 800, color, flexShrink: 0 }}>{String(n).padStart(2, '0')}</span>
      <span style={{ width: 32, height: 32, flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 17, background: mix(color, 14), border: `1px solid ${mix(color, 40)}` }}>{icon}</span>
      <span style={{ flex: 1, minWidth: 0, fontSize: 13.5, fontWeight: 700, lineHeight: 1.2, color: '#0f172a' }}>{title}</span>
      {tag ? (
        <span style={{ flexShrink: 0, maxWidth: 92, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', fontSize: 8.5, fontWeight: 800, letterSpacing: '.06em', color, border: `1px solid ${mix(color, 45)}`, padding: '2px 5px' }}>{tag}</span>
      ) : null}
      <span style={{ color, fontSize: 18, flexShrink: 0, lineHeight: 1 }}>›</span>
    </button>
  );
}

/** the small buttons under the bars (NEW STORE, Upgrade, Exit) in the same white look */
export const menuBtn: React.CSSProperties = { display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, width: '100%', height: 40, marginTop: 8, background: '#fff', border: '1px solid #e2e8f0', color: '#334155', fontSize: 12, fontWeight: 700 };
