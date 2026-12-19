/**
 * 🔒 Dec 19 2026 23:02 (owner OK on mockup myplan_mockup.png): 6.3 My plan — one colour family. Section heads (A My plans ·
 * B Summary · C Admin only) and the summary card: plain icons, values in the text colour, square, white/black by ☀/🌙.
 * Own file; PremiumPage uses it. MyPlans.tsx bars got the same plain look.
 */
import React from 'react';
import { CalendarDays, Coins, Crown, Gauge } from 'lucide-react';
import { usePanelLight } from '../../hooks/usePanelLight';

export const usePlanColors = () => {
  const [light] = usePanelLight();
  return light
    ? { card: '#FFFFFF', line: '#E5E5EA', ink: '#111114', mute: '#6B6B75' }
    : { card: '#111113', line: '#26262B', ink: '#F2F2F4', mute: '#8E8E98' };
};

export const PlanHead: React.FC<{ L: string; T: string; sub?: string }> = ({ L, T, sub }) => {
  const C = usePlanColors();
  return (
    <div className="mb-1.5 mt-4 flex items-baseline gap-2 px-0.5">
      <span className="text-[11px]" style={{ color: C.mute }}>{L}</span>
      <b className="text-[12px] tracking-[0.1em]" style={{ color: C.ink }}>{T}</b>
      {sub && <span className="truncate text-[11.5px]" style={{ color: C.mute }}>{sub}</span>}
    </div>
  );
};

export const PlanSummary: React.FC<{ rows: Array<{ id: string; label: string; value: string }> }> = ({ rows }) => {
  const C = usePlanColors();
  const icons: Record<string, React.ReactNode> = {
    plan: <Crown className="h-[18px] w-[18px]" />, valid_until: <CalendarDays className="h-[18px] w-[18px]" />,
    tokens_left: <Coins className="h-[18px] w-[18px]" />, daily: <Gauge className="h-[18px] w-[18px]" />,
  };
  const nice = (s: string) => s.charAt(0) + s.slice(1).toLowerCase().replace('rose', 'ROSE');
  return (
    <>
      <div className="border" style={{ background: C.card, borderColor: C.line }}>
        {rows.map((r, i) => (
          <div key={r.id} data-testid={`premium-row-${r.id}`} className="flex min-h-[52px] items-center gap-3 px-3.5" style={{ borderTop: i ? `1px solid ${C.line}` : 'none' }}>
            <span style={{ color: C.ink }}>{icons[r.id]}</span>
            <span className="flex-1 text-[14px] font-medium" style={{ color: C.ink }}>{nice(r.label)}</span>
            <span className="truncate text-[12.5px]" style={{ color: C.mute }}>{r.value}</span>
          </div>
        ))}
      </div>
      <p className="px-0.5 pt-1.5 text-[11.5px] leading-relaxed" style={{ color: C.mute }}>
        How tokens work: 1 typed reply = 1 text credit, 1 voice reply = 1 voice credit. If one runs out, you can still use the other.
      </p>
    </>
  );
};
