/**
 * 🔒 Dec 19 2026 22:57 (owner OK on mockup about_mockup.png): Settings › ROSE › 3.6 About & guide on one page.
 * A Health check (runs when the page opens, FIX on a yellow row, RE-CHECK) · B How to use (5 steps + set-up videos) ·
 * C About ROSE (version, one line, developers). Square, white/black by ☀/🌙. Own file; AboutGuidePage renders it.
 */
import React from 'react';
import { ChevronLeft, ChevronRight, Info, RefreshCw, ShieldCheck, Video } from 'lucide-react';
import { usePanelLight } from '../../hooks/usePanelLight';
import { useDevelopers } from '../site/DevelopersPage';

export type HealthRow = { label: string; value: string; ok: boolean; detail?: string; onClick?: () => void };

const STEPS = [
  'Talk: tap the round button and speak. Tap STOP to end.',
  'Chat: type in the box, or tap the mic.',
  'Open a page by voice: "ভয়েস সেটিং খোলো".',
  'Phone jobs: "মাকে কল দাও" — ROSE asks before it acts.',
  'Not working? Use HEALTH CHECK above.',
];
const nice = (s: string) => s.charAt(0) + s.slice(1).toLowerCase();

export const AboutGuideList: React.FC<{
  rows: HealthRow[]; hint: string; running: boolean; onRecheck: () => void; version: string; onHowTo?: () => void; onBack: () => void;
}> = (p) => {
  const [light] = usePanelLight();
  const devs = useDevelopers();
  const C = light
    ? { page: '#F2F2F4', card: '#FFFFFF', line: '#E5E5EA', ink: '#111114', mute: '#6B6B75', chip: '#F5F5F7' }
    : { page: '#000000', card: '#111113', line: '#26262B', ink: '#F2F2F4', mute: '#8E8E98', chip: '#1A1A1E' };
  const okN = p.rows.filter((r) => r.ok).length;
  const head = (L: string, T: string, sub: string) => (
    <div className="mb-1.5 mt-4 flex items-baseline gap-2 px-0.5">
      <span className="text-[11px]" style={{ color: C.mute }}>{L}</span>
      <b className="text-[12px] tracking-[0.1em]" style={{ color: C.ink }}>{T}</b>
      <span className="truncate text-[11.5px]" style={{ color: C.mute }}>{sub}</span>
    </div>
  );
  const line = (i: number) => ({ borderTop: i ? `1px solid ${C.line}` : 'none' });
  const card = (children: React.ReactNode) => <div className="border" style={{ background: C.card, borderColor: C.line }}>{children}</div>;
  return (
    <div className="flex min-h-0 flex-1 flex-col" style={{ background: C.page }} data-testid="about-guide">
      <header className="flex shrink-0 items-center gap-2 border-b px-2 pt-[env(safe-area-inset-top)] [min-height:calc(3.5rem+env(safe-area-inset-top))]" style={{ borderColor: C.line, background: light ? '#FFFFFF' : '#000000' }}>
        <button type="button" onClick={p.onBack} aria-label="Back" data-testid="settings-back-button" className="flex h-10 w-10 items-center justify-center text-[#E11D48]"><ChevronLeft className="h-5 w-5" /></button>
        <div className="min-w-0">
          <h1 className="text-[16px] font-bold leading-tight" style={{ color: C.ink }}>About &amp; guide</h1>
          <p className="truncate text-[11.5px]" style={{ color: C.mute }}>is ROSE OK · how to use · about</p>
        </div>
      </header>
      <div className="tiya-scroll flex-1 overflow-y-auto px-3.5 pb-6 pt-0">
        <div className="grid gap-x-4 lg:grid-cols-2">
          <div>
            {head('A', 'HEALTH CHECK', 'checked when you open this page')}
            {card(<>
              <div className="flex items-center gap-3 px-3.5 py-3" data-testid="about-bar-health_check">
                <ShieldCheck className="h-[18px] w-[18px] shrink-0" style={{ color: okN === p.rows.length ? '#16A34A' : '#D97706' }} />
                <div className="min-w-0 flex-1">
                  <p className="text-[15px] font-bold" style={{ color: C.ink }}>{p.running ? 'Checking…' : `${okN} of ${p.rows.length} OK`}</p>
                  <p className="text-[11.5px]" style={{ color: C.mute }}>{p.hint || (okN === p.rows.length ? 'everything works' : 'tap FIX on a yellow row')}</p>
                </div>
                <button type="button" onClick={p.onRecheck} aria-label="Re-run health check" className="flex h-8 shrink-0 items-center gap-1.5 border px-2.5 text-[11px] font-bold" style={{ borderColor: C.line, color: C.ink }}>
                  <RefreshCw className={`h-3.5 w-3.5 ${p.running ? 'animate-spin' : ''}`} /> RE-CHECK
                </button>
              </div>
              {p.rows.map((r, i) => (
                <div key={r.label} className="px-3.5 py-2.5" style={line(1)}>
                  <div className="flex items-center gap-2.5">
                    <span className="h-2 w-2 shrink-0 rounded-full" style={{ background: r.ok ? '#16A34A' : '#D97706' }} />
                    <span className="flex-1 text-[13.5px]" style={{ color: C.ink }}>{nice(r.label)}</span>
                    <span className="text-[11.5px] font-bold tracking-wide" style={{ color: r.ok ? '#16A34A' : '#D97706' }}>{r.value}</span>
                    {!r.ok && r.onClick && <button type="button" onClick={r.onClick} className="h-7 shrink-0 bg-[#E11D48] px-2.5 text-[10.5px] font-bold text-white">FIX</button>}
                  </div>
                  {r.detail && !r.ok ? <p className="mt-0.5 pl-[18px] text-[11px]" style={{ color: C.mute }}>{r.detail}</p> : null}
                  <span className="hidden">{i}</span>
                </div>
              ))}
            </>)}
          </div>
          <div>
            {head('B', 'HOW TO USE', `${STEPS.length} steps`)}
            {card(<>
              {STEPS.map((s, i) => (
                <div key={s} className="flex gap-2.5 px-3.5 py-2.5" style={line(i)} data-testid={i === 0 ? 'about-bar-how_to_use' : undefined}>
                  <span className="min-w-[14px] text-[12px] font-bold text-[#E11D48]">{i + 1}</span>
                  <span className="text-[13px] leading-snug" style={{ color: C.ink }}>{s}</span>
                </div>
              ))}
              {p.onHowTo && (
                <button type="button" onClick={p.onHowTo} data-testid="about-bar-how_to_setup" className="flex min-h-[52px] w-full items-center gap-3 px-3.5" style={line(1)}>
                  <Video className="h-[18px] w-[18px] shrink-0" style={{ color: C.ink }} />
                  <span className="flex-1 text-left text-[14px] font-medium" style={{ color: C.ink }}>How to set up</span>
                  <span className="text-[12.5px]" style={{ color: C.mute }}>videos</span>
                  <ChevronRight className="h-4 w-4" style={{ color: C.mute }} />
                </button>
              )}
            </>)}
            {head('C', 'ABOUT ROSE', 'who made it')}
            {card(<>
              <div className="flex min-h-[50px] items-center gap-3 px-3.5" data-testid="about-bar-app_info">
                <Info className="h-[18px] w-[18px] shrink-0" style={{ color: C.ink }} />
                <span className="flex-1 text-[14px] font-medium" style={{ color: C.ink }}>Version</span>
                <span className="text-[12.5px]" style={{ color: C.mute }}>{p.version}</span>
              </div>
              <p className="px-3.5 py-2.5 text-[12.5px] leading-relaxed" style={{ ...line(1), color: C.mute }}>ROSE is a Bangla voice and chat assistant for phone and PC. Live voice, chat, memory, and phone and PC jobs that always ask before acting. Made in Bangladesh by MY ROSE BD.</p>
              {(devs || []).map((d) => (
                <a key={d.id} href={`/developers#${d.slug || d.id}`} target="_blank" rel="noreferrer" className="flex min-h-[58px] items-center gap-3 px-3.5" style={line(1)}>
                  <img src={d.photo_url || '/tiya-avatar.png?v=4'} alt="" className="h-9 w-9 shrink-0 rounded-full object-cover" style={{ background: C.chip }} />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[13.5px] font-bold" style={{ color: C.ink }}>{String(d.full_name || '').toUpperCase()}</span>
                    <span className="block truncate text-[11.5px]" style={{ color: C.mute }}>{d.title || 'Developer'}</span>
                  </span>
                  <ChevronRight className="h-4 w-4 shrink-0" style={{ color: C.mute }} />
                </a>
              ))}
            </>)}
          </div>
        </div>
      </div>
    </div>
  );
};
export default AboutGuideList;
