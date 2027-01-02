/**
 * 🔒 PC BUTTON (owner OK Jan 1 2027 22:47, ROSE-PC-Button-Demo). PcButton = the button beside the camera on the phone's home, only for Business
 * (the same rule as PC control: bizAccess.ts); PcCard = connected / what to do; PhoneOnPcStrip = the thin strip on the PC. Logic: lib/pcMode.ts. Square, ☀/🌙.
 */
import React, { useEffect, useRef, useState } from 'react';
import { pcAllowed } from '../lib/bizAccess';
import { inRoseDesktop } from './desktop/DesktopAllow';
import { pcEnd, pcLoud, setPcLoud, startPcMode, stopPcMode, usePcMode, usePhoneOnPc, waitForPhone } from '../lib/pcMode';
import { usePanelLight } from '../hooks/usePanelLight';

const BLUE = '#0095d0';
const Screen = ({ s = 16 }: { s?: number }) => <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" aria-hidden="true"><rect x="3" y="4" width="18" height="12" /><path d="M8 20h8M12 16v4" /></svg>;

/** style = the home's own header button; talk = starts her voice when it is off */
export const PcButton: React.FC<{ userId?: string | null; style: React.CSSProperties; voiceOn: boolean; talk: () => void; /** only the letters: a full header (admin) */ tight?: boolean }> = ({ userId, style, voiceOn, talk, tight }) => {
  const m = usePcMode();
  const [ok, setOk] = useState(false);
  useEffect(() => { let on = true; setOk(false); void pcAllowed().then((x) => { if (on) setOk(x); }, () => undefined); return () => { on = false; }; }, [userId]);
  useEffect(() => { if (!ok && m.st !== 'off') stopPcMode(); }, [ok, m.st]);
  if (!ok || inRoseDesktop()) return null;
  const on = m.st === 'on';
  const press = () => { if (m.st !== 'off') { stopPcMode(); return; } void startPcMode().then((x) => { if (x && !voiceOn) talk(); }); };
  return (
    <button type="button" onClick={press} data-testid="home-pc-button" aria-pressed={on} aria-label={on ? 'End talking to the PC' : 'Talk to my PC'}
      style={{ ...style, width: tight ? style.width : 'auto', padding: tight ? 0 : '0 7px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 3, font: '800 11px system-ui,sans-serif', ...(on ? { background: BLUE, borderColor: BLUE, color: '#fff', boxShadow: `0 0 10px ${BLUE}` } : m.st === 'finding' ? { borderColor: BLUE } : {}) }}>{!tight && <Screen />}PC</button>
  );
};

const SAY: Record<string, string> = {
  finding: 'আপনার পিসি খুঁজছি…',
  asleep: 'পিসিতে ROSE এখন খোলা নেই। পিসি চালু করে ROSE অ্যাপটা খুলুন, তারপর আবার PC চাপুন।',
  none: 'এই Gmail-এ কোনো পিসি যুক্ত নেই। পিসিতে এই Gmail দিয়েই ROSE-এ ঢুকুন, PC › PC CONTROL থেকে যুক্ত করুন।',
};
export const PcCard: React.FC<{ light: boolean; className?: string }> = ({ light, className = '' }) => {
  const m = usePcMode();
  if (m.st === 'off') return null;
  const on = m.st === 'on', ink = light ? '#0d2436' : '#fff', mute = light ? '#3f6076' : '#9cc3dc';
  return (
    <section data-testid="pc-card" aria-live="polite" className={`px-3 py-2 text-[12.5px] leading-snug ${className}`} style={{ border: `2px solid ${on ? BLUE : light ? '#c9d3da' : '#33424d'}`, background: light ? '#eaf7ff' : '#081420', color: ink }}>
      <div className="flex items-center gap-2">
        <i aria-hidden="true" style={{ width: 9, height: 9, borderRadius: '50%', flex: 'none', background: on ? '#16c172' : m.st === 'finding' ? BLUE : '#e08a00' }} />
        <b className="text-[13px]">{on ? 'PC CONNECTED' : m.st === 'finding' ? 'CONNECTING' : 'PC NOT FOUND'}</b>
        {m.name && <span className="min-w-0 truncate" style={{ color: mute }}>{m.name}</span>}
        <button type="button" onClick={() => stopPcMode()} data-testid="pc-end" className="ml-auto shrink-0 px-3 py-1 text-[11.5px] font-extrabold" style={{ background: on ? '#d5133f' : 'transparent', color: on ? '#fff' : ink, border: on ? 0 : `1px solid ${mute}` }}>{on ? 'END' : 'CLOSE'}</button>
      </div>
      {on ? (
        <div className="mt-1 flex items-center justify-between gap-2" style={{ color: mute }}>
          <span>PC mic: <b style={{ color: ink }}>{m.quiet ? 'OFF' : '…'}</b></span>
          <button type="button" role="switch" aria-checked={m.loud} onClick={() => setPcLoud(!m.loud)} data-testid="pc-loud" className="shrink-0 py-0.5 font-semibold" style={{ color: mute }}>PC speaker: <b style={{ color: ink }}>{m.loud ? 'ON' : 'OFF'}</b></button>
        </div>
      ) : <p className="mt-1" style={{ color: mute }}>{SAY[m.st]}</p>}
      {on && m.click && <p className="mt-1 font-semibold" data-testid="pc-click">পিসিতে ROSE-এর উপর একবার ক্লিক করুন, তাহলে পিসি থেকে আওয়াজ আসবে।</p>}
    </section>
  );
};

/** on the PC: his phone is talking */
export const PhoneOnPcStrip: React.FC<{ userId?: string | null; /** ends the talk of the ROSE on this PC */ stop: () => void }> = ({ userId, stop }) => {
  const s = usePhoneOnPc();
  const end = useRef(stop); end.current = stop;
  useEffect(() => { if (s.on) end.current(); }, [s.on]);
  const [light] = usePanelLight();
  useEffect(() => (userId && inRoseDesktop() ? waitForPhone() : undefined), [userId]);
  if (!s.on) return null;
  return (
    <div data-testid="phone-on-pc" role="status" className="fixed left-1/2 top-2 z-[9990] flex -translate-x-1/2 items-center gap-3 px-4 py-2 text-[14px] font-semibold" style={{ background: light ? '#fff' : '#081420', color: light ? '#0d2436' : '#fff', border: `2px solid ${BLUE}`, boxShadow: `0 0 16px ${BLUE}88` }}>
      <i aria-hidden="true" style={{ width: 10, height: 10, borderRadius: '50%', background: '#16c172' }} />
      <b className="whitespace-nowrap">TALKING FROM YOUR PHONE</b>
      <span className="whitespace-nowrap" style={{ color: light ? '#3f6076' : '#9cc3dc' }}>Mic OFF · Speaker {s.loud ? 'ON' : 'OFF'}</span>
      {s.click ? <button type="button" data-testid="pc-sound-click" className="whitespace-nowrap px-3 py-1 text-[12.5px] font-extrabold text-white" style={{ background: '#e08a00' }}>CLICK FOR SOUND</button> : <button type="button" onClick={() => pcLoud(!s.loud)} className="whitespace-nowrap px-3 py-1 text-[12.5px] font-extrabold" style={{ border: `1.5px solid ${BLUE}`, color: light ? '#00719e' : '#6fd0ff' }}>{s.loud ? 'TURN OFF' : 'TURN ON'}</button>}
      <button type="button" onClick={pcEnd} className="px-3 py-1 text-[12.5px] font-extrabold text-white" style={{ background: '#d5133f' }}>END</button>
    </div>
  );
};
