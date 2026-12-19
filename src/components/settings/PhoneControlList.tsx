/**
 * 🔒 Dec 19 2026 22:42 (owner OK on mockup phone_control_mockup.png): Settings › ROSE › 3.3 Phone control — new look.
 * One count on top ("5 / 9 on"), a one-line safety note, A Basic (+ ALLOW ALL) · B Advanced · C Actions.
 * ON = green outline (tap = how to turn it off), ALLOW = red button. Plain icons, square, white/black by ☀/🌙.
 * Same 9 permissions, same handlers (they stay in AboutLookPhonePages.tsx). Own file.
 */
import React from 'react';
import { ChevronLeft, ChevronRight, ShieldCheck, Zap, ScrollText } from 'lucide-react';
import { usePanelLight } from '../../hooks/usePanelLight';

export type PcPerm = { id: string; label: string; why: string; icon: React.ComponentType<{ className?: string; style?: React.CSSProperties }>; on: boolean };

export const PhoneControlList: React.FC<{
  basic: PcPerm[]; advanced: PcPerm[]; appOnly: boolean; notice: string; guide?: React.ReactNode; restrictedHint?: boolean;
  onAllow: (p: PcPerm) => void; onOff: (p: PcPerm) => void; onAllowAll: () => void; onOpen: (id: 'quick_actions' | 'recipes') => void; onBack: () => void;
}> = (p) => {
  const [light] = usePanelLight();
  const C = light
    ? { page: '#F2F2F4', card: '#FFFFFF', line: '#E5E5EA', ink: '#111114', mute: '#6B6B75' }
    : { page: '#000000', card: '#111113', line: '#26262B', ink: '#F2F2F4', mute: '#8E8E98' };
  const all = [...p.basic, ...p.advanced];
  const onN = all.filter((x) => x.on).length;
  const head = (L: string, T: string, sub: string) => (
    <div className="mb-1.5 mt-4 flex items-baseline gap-2 px-0.5">
      <span className="text-[11px]" style={{ color: C.mute }}>{L}</span>
      <b className="text-[12px] tracking-[0.1em]" style={{ color: C.ink }}>{T}</b>
      <span className="truncate text-[11.5px]" style={{ color: C.mute }}>{sub}</span>
    </div>
  );
  const prow = (x: PcPerm, i: number) => {
    const I = x.icon;
    return (
      <div key={x.id} data-testid={`permission-row-${x.id}`} className="flex min-h-[58px] items-center gap-3 px-3.5 py-2" style={{ borderTop: i ? `1px solid ${C.line}` : 'none' }}>
        <I className="h-[18px] w-[18px] shrink-0" style={{ color: C.ink }} />
        <div className="min-w-0 flex-1">
          <p className="truncate text-[14px] font-medium" style={{ color: C.ink }}>{x.label}</p>
          <p className="truncate text-[11.5px]" style={{ color: C.mute }}>{x.why}</p>
        </div>
        {x.on ? (
          <button type="button" onClick={() => p.onOff(x)} aria-label={`${x.label} is on, tap to turn off`} className="h-7 shrink-0 border border-[#16A34A] px-2.5 text-[10.5px] font-bold text-[#16A34A]">✓ ON</button>
        ) : (
          <button type="button" onClick={() => p.onAllow(x)} className="h-7 shrink-0 bg-[#E11D48] px-3 text-[10.5px] font-bold text-white">ALLOW</button>
        )}
      </div>
    );
  };
  const card = (children: React.ReactNode) => <div className="border" style={{ background: C.card, borderColor: C.line }}>{children}</div>;
  const arow = (id: 'quick_actions' | 'recipes', I: React.ComponentType<{ className?: string; style?: React.CSSProperties }>, t: string, v: string, i: number) => (
    <button key={id} type="button" onClick={() => p.onOpen(id)} data-testid={`phone-bar-${id}`} className="flex min-h-[54px] w-full items-center gap-3 px-3.5" style={{ borderTop: i ? `1px solid ${C.line}` : 'none' }}>
      <I className="h-[18px] w-[18px] shrink-0" style={{ color: C.ink }} />
      <span className="flex-1 text-left text-[14px] font-medium" style={{ color: C.ink }}>{t}</span>
      <span className="truncate text-[12.5px]" style={{ color: C.mute }}>{v}</span>
      <ChevronRight className="h-4 w-4 shrink-0" style={{ color: C.mute }} />
    </button>
  );
  const basicOn = p.basic.filter((x) => x.on).length;
  const advOn = p.advanced.filter((x) => x.on).length;
  return (
    <div className="flex min-h-0 flex-1 flex-col" style={{ background: C.page }} data-testid="phone-control">
      <header className="flex shrink-0 items-center gap-2 border-b px-2 pt-[env(safe-area-inset-top)] [min-height:calc(3.5rem+env(safe-area-inset-top))]" style={{ borderColor: C.line, background: light ? '#FFFFFF' : '#000000' }}>
        <button type="button" onClick={p.onBack} aria-label="Back" data-testid="settings-back-button" className="flex h-10 w-10 items-center justify-center text-[#E11D48]"><ChevronLeft className="h-5 w-5" /></button>
        <div className="min-w-0 flex-1">
          <h1 className="text-[16px] font-bold leading-tight" style={{ color: C.ink }}>Phone control</h1>
          <p className="truncate text-[11.5px]" style={{ color: C.mute }}>what ROSE may use on this phone</p>
        </div>
        <div className="pr-2 text-right">
          <p className="text-[17px] font-bold leading-tight" style={{ color: C.ink }}>{p.appOnly ? '—' : `${onN} / ${all.length}`}</p>
          <p className="text-[10.5px]" style={{ color: C.mute }}>{p.appOnly ? 'Android app' : 'on'}</p>
        </div>
      </header>
      <div className="tiya-scroll flex-1 overflow-y-auto px-3.5 pb-6 pt-3">
        {!p.appOnly && <div className="mb-3 h-[3px]" style={{ background: C.line }}><div className="h-full bg-[#16A34A]" style={{ width: `${all.length ? (onN / all.length) * 100 : 0}%` }} /></div>}
        {p.appOnly && <p data-testid="phone-control-browser-note" className="mb-2 text-[12px] font-medium text-[#E11D48]">Phone control works in the ROSE Android app.</p>}
        <div className="flex items-center gap-2.5 border px-3 py-2.5" style={{ background: C.card, borderColor: C.line }}>
          <ShieldCheck className="h-[18px] w-[18px] shrink-0 text-[#16A34A]" />
          <p className="text-[12px] leading-relaxed" style={{ color: C.ink }}>ROSE টাকা, পাসওয়ার্ড বা ব্যাংক অ্যাপ কখনো ছোঁয় না। যেকোনো অনুমতি যেকোনো সময় বন্ধ করা যায়।</p>
        </div>
        {p.guide}
        {p.notice && <p className="mt-2 border px-3 py-2 text-[12px]" style={{ borderColor: C.line, background: C.card, color: C.ink }}>{p.notice}</p>}
        <div className="grid gap-x-4 lg:grid-cols-2">
          <div>
            {head('A', 'BASIC', `one tap · ${basicOn} of ${p.basic.length} on`)}
            {card(<>
              {p.basic.map(prow)}
              {p.basic.some((x) => !x.on) && (
                <div className="px-3.5 py-2.5" style={{ borderTop: `1px solid ${C.line}` }}>
                  <button type="button" onClick={p.onAllowAll} className="h-10 w-full bg-[#E11D48] text-[12px] font-bold tracking-[0.12em] text-white">ALLOW ALL</button>
                </div>
              )}
            </>)}
          </div>
          <div>
            {head('B', 'ADVANCED', `only if you need it · ${advOn} of ${p.advanced.length} on`)}
            {card(p.advanced.map(prow))}
            <p className="px-0.5 pt-1.5 text-[11.5px]" style={{ color: C.mute }}>ADVANCED না দিলেও ভয়েস আর চ্যাট চলবে।</p>
            {p.restrictedHint && <p className="px-0.5 pt-1 text-[11px]" style={{ color: C.mute }}>ROSE ধূসর দেখালে: Settings › Apps › ROSE › ⋮ › Allow restricted settings, তারপর আবার ALLOW।</p>}
            {head('C', 'ACTIONS', 'what ROSE can do here')}
            {card(<>{arow('quick_actions', Zap, 'Quick actions', '8 actions', 0)}{arow('recipes', ScrollText, 'My recipes', 'show once · ROSE repeats', 1)}</>)}
          </div>
        </div>
      </div>
    </div>
  );
};
export default PhoneControlList;
