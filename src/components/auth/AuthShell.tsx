// 🔒 Dec 19 2026 19:26 (owner: "লগইন সিস্টেমটা এটার মতো কর", Claude Design canvas 69c16c02): the shared look of
// ROSE's sign-in pages (Log in / Create account, Forgot password): ☰ · logo · ROSE header with one ☀/🌙 switch
// (usePanelLight, same as the panels), animated rose orb, sharp corners, rose-red accent. Phone: orb on top, form below.
// PC: orb + ROSE left, card right. Pages pass their form as children.
import React, { useState } from 'react';

export const RED = '#E11D48';
export const lab = 'mb-1.5 block text-[13px] font-semibold';
export const box = 'relative flex h-[50px] w-full items-center border-[1.5px] transition-shadow focus-within:shadow-[0_0_0_4px_rgba(225,29,72,0.16)]';
export const inp = 'h-full min-w-0 flex-1 bg-transparent px-4 text-[15px] font-medium focus:outline-none';
export const authColors = (light: boolean) =>
  light
    ? { bg: '#FFFFFF', surf: '#F7F7F9', card: '#FFFFFF', line: '#E4E4EA', text: '#141417', mute: '#5B5B66' }
    : { bg: '#0E0E11', surf: '#17171C', card: '#17171C', line: '#2C2C34', text: '#F4F4F6', mute: '#A6A6B0' };
export const authBoxStyle = (light: boolean): React.CSSProperties => {
  const c = authColors(light);
  return { borderColor: c.line, background: light ? c.surf : c.bg, color: c.text };
};
/** Big red button with the moving shine, as in the design. */
export const RedButton: React.FC<React.ButtonHTMLAttributes<HTMLButtonElement>> = ({ children, className = '', style, ...rest }) => (
  <button
    {...rest}
    className={`relative flex h-[54px] w-full items-center justify-center gap-2 overflow-hidden border-0 font-[Sora,sans-serif] text-[16px] font-bold tracking-[.3px] text-white shadow-[0_10px_24px_rgba(225,29,72,0.32)] disabled:opacity-50 ${className}`}
    style={{ background: RED, ...style }}
  >
    <span className="rl-shine absolute left-0 top-0 h-full w-[30%] bg-white/30" aria-hidden="true" />
    <span className="relative flex items-center gap-2">{children}</span>
  </button>
);

export type AuthHero = { icon: 'logo' | 'lock' | 'mail'; title: string; sub: string };
const ICON: Record<'lock' | 'mail', React.ReactNode> = {
  lock: <><rect x="4.5" y="10.5" width="15" height="10" /><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3" /><path d="M12 14.5v2.5" /></>,
  mail: <><rect x="3" y="5.5" width="18" height="13" /><path d="M3.5 6l8.5 7 8.5-7" /></>,
};

/** 1 Email · 2 OTP · 3 Reset steps of Forgot password (owner's design). */
export const Stepper: React.FC<{ at: 1 | 2 | 3; light: boolean }> = ({ at, light }) => {
  const c = authColors(light);
  return (
    <div className="rl-up flex items-center gap-2" style={{ animationDelay: '.35s' }}>
      {(['Email', 'OTP', 'Reset'] as const).map((t, i) => {
        const n = i + 1, done = n < at, on = n === at;
        return (
          <div key={t} className={`flex items-center gap-2 ${n < 3 ? 'flex-1' : ''}`}>
            <span className="flex h-[26px] w-[26px] shrink-0 items-center justify-center font-[Sora,sans-serif] text-[12px] font-bold"
              style={done || on ? { background: RED, color: '#fff' } : { border: `1.5px solid ${c.line}`, color: c.mute }}>
              {done ? <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7" /></svg> : n}
            </span>
            <span className="text-[13px] font-semibold" style={{ color: done || on ? c.text : c.mute }}>{t}</span>
            {n < 3 && (
              <span className="relative h-[2px] flex-1 overflow-hidden" style={{ background: done ? RED : c.line }}>
                {on && <span className="rl-grow absolute inset-0 origin-left" style={{ background: RED, transform: 'scaleX(.5)' }} />}
              </span>
            )}
          </div>
        );
      })}
    </div>
  );
};

export const AuthShell: React.FC<{ light: boolean; flipLight: () => void; hero?: AuthHero; children: React.ReactNode }> = ({ light, flipLight, hero, children }) => {
  const [menu, setMenu] = useState(false);
  const c = authColors(light);
  const logo = '/icons/shop-admin-192.png?v=1';
  const orb = (big: boolean) => {
    const S = hero ? (big ? 300 : 170) : big ? 330 : 190, inner = Math.round(S * (hero ? 0.34 : 0.34)), img = Math.round(inner * 0.69);
    return (
      <div className="relative shrink-0" style={{ width: S, height: S }} aria-hidden="true">
        <div className="rl-pulse absolute rounded-full" style={{ inset: S * 0.118, background: `radial-gradient(circle,rgba(244,63,94,${light ? 0.55 : 0.75}) 0%,rgba(244,63,94,0) 68%)` }} />
        <div className="rl-spin absolute inset-0 rounded-full" style={{ border: `1.5px dashed ${light ? 'rgba(225,29,72,.45)' : 'rgba(251,113,133,.5)'}` }} />
        <div className="rl-spinr absolute rounded-full" style={{ inset: S * 0.108, border: '1.5px solid rgba(225,29,72,.18)', borderTopColor: RED, borderRightColor: '#FB7185' }} />
        <div className="rl-spin absolute" style={{ inset: S * 0.048, animationDuration: '12s' }}>
          <span className="absolute h-1.5 w-1.5 rounded-full bg-[#FB7185]" style={{ top: -3, left: 'calc(50% - 3px)' }} />
          <span className="absolute h-[5px] w-[5px] rounded-full bg-[#FB7185]" style={{ bottom: '6%', right: '14%' }} />
          <span className="absolute h-1 w-1 rounded-full bg-[#FB7185]" style={{ left: -2, top: '58%' }} />
          <span className="absolute h-[5px] w-[5px] rounded-full bg-[#FB7185]" style={{ right: -2, top: '30%' }} />
        </div>
        <div className="rl-bloom absolute flex items-center justify-center rounded-full bg-white shadow-[0_12px_36px_rgba(225,29,72,0.28)]" style={{ left: `calc(50% - ${inner / 2}px)`, top: `calc(50% - ${inner / 2}px)`, width: inner, height: inner }}>
          <div className={hero ? 'rl-bob' : ''}>
            {!hero || hero.icon === 'logo' ? (
              <img src={logo} alt="" style={{ width: img, height: img }} />
            ) : (
              <svg width={Math.round(inner * 0.63)} height={Math.round(inner * 0.63)} viewBox="0 0 24 24" fill="none" stroke={RED} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{ICON[hero.icon]}</svg>
            )}
          </div>
        </div>
      </div>
    );
  };

  const hi = (
    <div className="rl-up flex items-center justify-center gap-2.5 text-[14px] font-semibold" style={{ color: c.mute, animationDelay: '.5s' }}>
      <div className="flex h-4 items-center gap-[3px]" aria-hidden="true">
        {[0, 0.15, 0.3, 0.45, 0.6].map((d) => <span key={d} className="rl-wave h-4 w-[3px]" style={{ background: RED, animationDelay: `${d}s` }} />)}
      </div>
      Hi, I&apos;m ROSE
    </div>
  );

  const iconBtn = 'flex h-11 w-11 shrink-0 items-center justify-center border';

  return (
    <div className="fixed inset-0 z-[60] overflow-y-auto overscroll-none font-[Inter,'Noto_Sans_Bengali',sans-serif]" style={{ background: c.bg, color: c.text }}>
      <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Sora:wght@600;700;800&display=swap" />
      <style>{`
.rl-spin{animation:rlspin 18s linear infinite}.rl-spinr{animation:rlspinr 9s linear infinite}.rl-pulse{animation:rlpulse 3.2s ease-in-out infinite}
.rl-up{animation:rlup .9s cubic-bezier(.2,.8,.2,1) both}.rl-bloom{animation:rlbloom 1.2s cubic-bezier(.2,.9,.25,1.25) both}
.rl-wave{animation:rlwave 1s ease-in-out infinite}.rl-bob{animation:rlbob 2.6s ease-in-out infinite}.rl-grow{animation:rlgrow 1.1s cubic-bezier(.2,.8,.2,1) both}
@keyframes rlbob{0%,100%{transform:translateY(0)}50%{transform:translateY(-6px)}}@keyframes rlgrow{from{transform:scaleX(0)}}.rl-shine{animation:rlshine 3s ease-in-out infinite}
@keyframes rlspin{to{transform:rotate(360deg)}}@keyframes rlspinr{to{transform:rotate(-360deg)}}
@keyframes rlpulse{0%,100%{transform:scale(1);opacity:.6}50%{transform:scale(1.14);opacity:1}}
@keyframes rlup{from{opacity:0;transform:translateY(22px)}}@keyframes rlbloom{from{opacity:0;transform:scale(.5) rotate(-25deg)}}
@keyframes rlwave{0%,100%{transform:scaleY(.3)}50%{transform:scaleY(1)}}
@keyframes rlshine{0%{transform:translateX(-160%) skewX(-20deg)}60%,100%{transform:translateX(420%) skewX(-20deg)}}
@media (prefers-reduced-motion: reduce){.rl-spin,.rl-spinr,.rl-pulse,.rl-up,.rl-bloom,.rl-wave,.rl-shine,.rl-bob,.rl-grow{animation:none!important}}
`}</style>
      <div className="mx-auto flex min-h-full w-full max-w-[1280px] flex-col px-[22px] pb-[max(18px,env(safe-area-inset-bottom))] pt-[max(12px,env(safe-area-inset-top))] lg:px-14 lg:pb-6 lg:pt-4">
        {/* Header: ☰ · logo · ROSE ……… ☀/🌙 */}
        <header className="relative flex h-[52px] items-center gap-3 lg:h-16">
          <button type="button" aria-label="Open menu" onClick={() => setMenu((v) => !v)} className={iconBtn} style={{ borderColor: c.line, background: c.surf, color: c.text }}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16" /></svg>
          </button>
          <span className="flex h-[34px] w-[34px] items-center justify-center overflow-hidden rounded-full border bg-white lg:h-10 lg:w-10" style={{ borderColor: c.line }}>
            <img src={logo} alt="" className="h-[22px] w-[22px] lg:h-[26px] lg:w-[26px]" />
          </span>
          <span className="font-[Sora,sans-serif] text-[20px] font-extrabold tracking-[3px]">ROSE</span>
          <span className="flex-1" />
          <button type="button" aria-label={light ? 'Switch to dark mode' : 'Switch to light mode'} onClick={flipLight} className={iconBtn} style={{ borderColor: c.line, background: c.surf, color: c.text }}>
            {light ? (
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z" /></svg>
            ) : (
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></svg>
            )}
          </button>
          {menu && (
            <div className="absolute left-0 top-[56px] z-10 w-56 border p-1 shadow-xl" style={{ borderColor: c.line, background: c.card }}>
              {[['Home', '/'], ['Shop websites', '/demos'], ['Support · WhatsApp', 'https://wa.me/8801719188777']].map(([t, h]) => (
                <a key={h} href={h} className="block px-3 py-2.5 text-[14px] font-semibold hover:bg-rose-500/10" style={{ color: c.text }}>{t}</a>
              ))}
            </div>
          )}
        </header>

        {/* One layout: PC = rose orb + ROSE left, card right · phone = small orb on top, form below (form is drawn once) */}
        <div className="flex flex-1 flex-col gap-3 lg:grid lg:grid-cols-2 lg:items-center lg:gap-12">
          {hero ? (
            <div className="hidden flex-col items-center gap-[22px] lg:flex">
              {orb(true)}
              <div className="rl-up text-center font-[Sora,sans-serif] text-[44px] font-extrabold" style={{ animationDelay: '.4s' }}>{hero.title}</div>
              <p className="rl-up m-0 max-w-[420px] text-center text-[17px] leading-[1.55]" style={{ color: c.mute, animationDelay: '.55s' }}>{hero.sub}</p>
            </div>
          ) : (
            <div className="hidden flex-col items-center gap-5 lg:flex">
            {orb(true)}
            <div className="mt-1 font-[Sora,sans-serif] text-[64px] font-extrabold tracking-[14px]">
              {'ROSE'.split('').map((ch, i) => <span key={i} className="rl-up inline-block" style={{ animationDelay: `${0.3 + i * 0.1}s` }}>{ch}</span>)}
            </div>
            <p className="rl-up m-0 max-w-[420px] text-center text-[17px] leading-[1.55]" style={{ color: c.mute, animationDelay: '.8s' }}>Your Bangla AI assistant. Talk, chat and run your business in one place.</p>
            {hi}
          </div>
          )}
          <div className="mt-1 flex flex-col items-center gap-2 lg:hidden">{orb(false)}{!hero && hi}</div>
          <div
            className="rl-up lg:w-[440px] lg:justify-self-center lg:border lg:border-[var(--cl)] lg:bg-[var(--cb)] lg:p-9 lg:shadow-[0_30px_80px_rgba(0,0,0,0.35)]"
            style={{ ['--cl' as string]: c.line, ['--cb' as string]: c.card, animationDelay: '.25s' } as React.CSSProperties}
          >
            {children}
          </div>
        </div>

        <p className="m-0 mt-4 text-center text-[12px] font-medium" style={{ color: c.mute }}>Made in Bangladesh</p>
      </div>
    </div>
  );
};
