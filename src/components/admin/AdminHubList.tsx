/**
 * LOCKED (owner, Nov 29 2026 2:00 PM): the Admin home list — square (no round corners), in 5 coloured groups:
 * OVERVIEW · USERS & MONEY · WEBSITES & STORES · MESSAGES & AUTO · TEAM & APP. Every NEW bar is made the same way
 * (same row, same colours style, its own icon) inside the group it belongs to — never the old plain bar.
 * LOCKED (owner, Nov 29 3:00 PM): the numbers run 00, 01, 02 … top to bottom in screen order (no jumping). A new bar
 * takes its place in its group and every bar below it is numbered again, in the app and in every ROSE file. Each row: coloured left edge, its
 * number (00–26), a square icon, the name, the small note on the right, ›. The approved mockup (ROSE-Admin-mockup-3).
 * Only the look lives here; what each row opens stays in AdminScreen.tsx. Its own file, so nothing else changes it.
 */
import React from 'react';
import {
  BookOpen, LayoutGrid, LineChart, Users, KeyRound, Wallet, Crown, Gift, LogIn, Globe, AtSign, Eye, CircleCheck, Star,
  Store, Bell, MessageSquareText, Quote, Flag, Bot, PlaySquare, User, ClipboardCheck, Wrench, Trash2, ChevronRight, Palette,
} from 'lucide-react';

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
};

export const HUB_ICONS = {
  BookOpen, LayoutGrid, LineChart, Users, KeyRound, Wallet, Crown, Gift, LogIn, Globe, AtSign, Eye, CircleCheck, Star,
  Store, Bell, MessageSquareText, Quote, Flag, Bot, PlaySquare, User, ClipboardCheck, Wrench, Trash2, Palette,
};

function Row({ r }: { r: HubRow }) {
  // LOCKED (Nov 30): the same .rose-bar look as every ROSE bar (index.css) — also follows the ☀️ / 🌙 switch
  const Icon = r.icon;
  const c = r.color;
  return (
    <button type="button" onClick={r.onClick} data-testid={r.testId} className={`rose-bar ${r.active ? 'on' : ''}`} style={{ ['--c' as string]: c }}>
      <i className="rb-c1" />
      <i className="rb-c2" />
      <span className="rb-no">{r.no}</span>
      <span className="rb-ic">
        <Icon size={18} strokeWidth={2} color={c} />
      </span>
      <span className="rb-t">{r.title}</span>
      {r.note && (
        <span className="rb-v" style={r.alert ? { color: c } : undefined}>
          {r.note}
        </span>
      )}
      <ChevronRight size={18} color={c} className="rb-ch" />
    </button>
  );
}

export function AdminHubGroup({ title, color, rows }: { title: string; color: string; rows: HubRow[] }) {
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
