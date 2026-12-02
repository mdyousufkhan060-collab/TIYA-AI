/**
 * LOCKED (owner, Nov 29 2026 2:00 PM): the Admin home list — square (no round corners), in 5 coloured groups:
 * OVERVIEW · USERS & MONEY · WEBSITES & STORES · MESSAGES & AUTO · TEAM & APP. Every NEW bar is made the same way
 * (same row, same colours style, its own icon) inside the group it belongs to — never the old plain bar.
 * LOCKED (owner, Nov 29 3:00 PM): the numbers run 00, 01, 02 … top to bottom in screen order (no jumping). A new bar
 * takes its place in its group and every bar below it is numbered again, in the app and in every ROSE file. Each row: coloured left edge, its
 * number (00–26), a square icon, the name, the small note on the right, ›. The approved mockup (ROSE-Admin-mockup-3).
 * Only the look lives here; what each row opens stays in AdminScreen.tsx. Its own file, so nothing else changes it.
 */
import React, { useSyncExternalStore } from 'react';
import {
  BookOpen, LayoutGrid, LineChart, Users, KeyRound, Wallet, Crown, Gift, LogIn, Globe, AtSign, Eye, CircleCheck, Star,
  Store, Bell, MessageSquareText, Quote, Flag, Bot, PlaySquare, User, ClipboardCheck, Wrench, Trash2, ChevronRight, ChevronDown, ChevronUp, Palette,
} from 'lucide-react';
import { deep } from '../settings/SettingsShell';

export type HubRow = {
  no: string;
  title: string;
  note?: string;
  icon: React.ComponentType<{ size?: number; strokeWidth?: number; color?: string }>;
  color: string;
  active?: boolean;
  alert?: boolean;
  onClick?: () => void;
  testId?: string;
  /** LOCKED (owner, Nov 30): a big bar — its bars open right under it (⌄ small at the bottom-right), the rest move down */
  children?: HubRow[];
};

// Nov 30 (owner): only ONE big bar open at a time, everywhere in the list (PC and phone)
// Dec 2 2026 11:21 (owner): the open big bar stays open after a page refresh
let openKey = (() => { try { return localStorage.getItem('rose_adm_open') || ''; } catch { return ''; } })();
const subs = new Set<() => void>();
const setOpen = (k: string) => {
  openKey = openKey === k ? '' : k;
  try { localStorage.setItem('rose_adm_open', openKey); } catch { /* ignore */ }
  subs.forEach((f) => f());
};
const useOpenKey = () => useSyncExternalStore((f) => { subs.add(f); return () => subs.delete(f); }, () => openKey, () => openKey);

export const HUB_ICONS = {
  BookOpen, LayoutGrid, LineChart, Users, KeyRound, Wallet, Crown, Gift, LogIn, Globe, AtSign, Eye, CircleCheck, Star,
  Store, Bell, MessageSquareText, Quote, Flag, Bot, PlaySquare, User, ClipboardCheck, Wrench, Trash2, Palette,
};

function Row({ r }: { r: HubRow }) {
  const open = useOpenKey();
  if (!r.children?.length) return <OneRow r={r} />;
  const key = r.testId || r.title;
  const isOpen = open === key;
  return (
    <>
      <OneRow r={{ ...r, onClick: () => setOpen(key), active: isOpen || r.active }} big={isOpen ? 'up' : 'down'} />
      {isOpen && r.children.map((k) => <OneRow key={k.no + k.title} r={k} />)}
    </>
  );
}

function OneRow({ r, big }: { r: HubRow; big?: 'up' | 'down' }) {
  // LOCKED (Nov 30): the same .rose-bar look as every ROSE bar (index.css) — also follows the ☀️ / 🌙 switch
  const Icon = r.icon;
  // Nov 30 7:45 PM: deep colour so the white icon on the tile is clear (same map as every ROSE bar)
  const c = deep(r.color);
  return (
    <button type="button" onClick={r.onClick} data-testid={r.testId} aria-expanded={big ? big === 'up' : undefined} className={`rose-bar ${r.active ? 'on' : ''}`} style={{ ['--c' as string]: c }}>
      <i className="rb-c1" />
      <i className="rb-c2" />
      <span className="rb-no">{r.no}</span>
      <span className="rb-ic">
        <Icon size={19} strokeWidth={2.2} color="#fff" />
      </span>
      <span className="rb-t">{r.title}</span>
      {r.note && (
        <span className="rb-v" style={r.alert ? { color: c } : undefined}>
          {r.note}
        </span>
      )}
      {big && <span style={{ width: 12, flex: 'none' }} />}
      {big ? (
        // the big bar's small ⌄ / ⌃ in the bottom-right corner (same bar size as every other bar)
        <span className="rb-ch" style={{ position: 'absolute', right: 6, bottom: 2, lineHeight: 0 }}>
          {big === 'up' ? <ChevronUp size={14} color={c} /> : <ChevronDown size={14} color={c} />}
        </span>
      ) : (
        <ChevronRight size={18} color={c} className="rb-ch" />
      )}
    </button>
  );
}

export function AdminHubGroup({ title, color, rows, bare = false }: { title: string; color: string; rows: HubRow[]; bare?: boolean }) {
  // Dec 2 2026 (owner): inside the PC menu / Settings › ADMIN the bars come without the group titles
  if (bare)
    return (
      <div className="flex flex-col gap-1.5">
        {rows.map((r) => (
          <Row key={r.no + r.title} r={r} />
        ))}
      </div>
    );
  return (
    <section className="mt-4">
      <div className="rose-grp" style={{ ['--g' as string]: color }}>
        <span className="rg-tag">{title}</span>
        <span className="rg-line" />
        <span className="rg-n">{String(rows.length).padStart(2, '0')}</span>
      </div>
      <div className="flex flex-col gap-1.5">
        {rows.map((r) => (
          <Row key={r.no + r.title} r={r} />
        ))}
      </div>
    </section>
  );
}
