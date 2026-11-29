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
  const Icon = r.icon;
  const c = r.color;
  return (
    <button
      type="button"
      onClick={r.onClick}
      data-testid={r.testId}
      className="relative flex w-full items-center gap-3 rounded-none border border-[#1c2538] py-2.5 pl-3 pr-2.5 text-left transition active:brightness-125"
      style={{
        borderLeft: `3px solid ${c}`,
        background: `linear-gradient(90deg, color-mix(in srgb, ${c} ${r.active ? 22 : 10}%, #0a0f1b), #080c16 58%)`,
        boxShadow: r.active ? `inset 0 0 0 1px ${c}66` : undefined,
      }}
    >
      <i className="pointer-events-none absolute -right-px -top-px h-2 w-2 border-r-2 border-t-2" style={{ borderColor: c }} />
      <i className="pointer-events-none absolute -bottom-px -right-px h-2 w-2 border-b-2 border-r-2" style={{ borderColor: c }} />
      <span className="w-6 shrink-0 font-mono text-[13px] font-black" style={{ color: c }}>
        {r.no}
      </span>
      <span
        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-none border"
        style={{ borderColor: c, background: `color-mix(in srgb, ${c} 12%, transparent)`, boxShadow: `0 0 12px color-mix(in srgb, ${c} 28%, transparent)` }}
      >
        <Icon size={18} strokeWidth={2} color={c} />
      </span>
      <span className="min-w-0 flex-1 truncate text-[12.5px] font-extrabold tracking-[0.06em] text-slate-100">{r.title}</span>
      {r.note && (
        <span className="shrink-0 text-[9px] font-semibold tracking-[0.08em]" style={{ color: r.alert ? c : '#64748b' }}>
          {r.note}
        </span>
      )}
      <ChevronRight size={18} color={c} className="shrink-0" />
    </button>
  );
}

export function AdminHubGroup({ title, color, rows }: { title: string; color: string; rows: HubRow[] }) {
  return (
    <section className="mt-4">
      <div className="mb-2 flex items-center gap-2">
        <span
          className="py-1 pl-2.5 pr-3.5 text-[10px] font-black tracking-[0.18em] text-[#05080f]"
          style={{ background: color, clipPath: 'polygon(0 0,100% 0,calc(100% - 9px) 100%,0 100%)' }}
        >
          {title}
        </span>
        <span className="h-px flex-1" style={{ background: `linear-gradient(90deg, ${color}, transparent)` }} />
        <span className="font-mono text-[11px]" style={{ color }}>
          {String(rows.length).padStart(2, '0')}
        </span>
      </div>
      <div className="flex flex-col gap-1.5">
        {rows.map((r) => (
          <Row key={r.no + r.title} r={r} />
        ))}
      </div>
    </section>
  );
}
