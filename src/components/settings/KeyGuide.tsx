/**
 * 🔒 Dec 19 2026 23:17 (owner OK on key_guide_mockup.png): Settings › ROSE › 3.1 Connections › Gemini key / Groq key —
 * a 5-step picture guide under the key box (what opens after GET KEY), "if something goes wrong", and a safety line.
 * The small pictures are drawn here (no real Gmail or key in them). Red box = where to tap. Square, ☀/🌙. Own file.
 */
import React from 'react';
import { usePanelLight } from '../../hooks/usePanelLight';

type Kind = 'g_open' | 'g_signin' | 'g_dialog' | 'g_copy' | 'q_login' | 'q_create' | 'q_copy' | 'rose_g' | 'rose_q';
type C = { card: string; line: string; ink: string; mute: string; scr: string };

const RED = '#E11D48';

const Mini: React.FC<{ c: C; k: Kind }> = ({ c, k }) => {
  const tap: React.CSSProperties = { border: `2px solid ${RED}`, background: c.card, color: c.ink, fontWeight: 700 };
  const box: React.CSSProperties = { border: `1px solid ${c.line}`, background: c.card };
  const bar = (w: string, top: number) => <div className="absolute left-2.5 h-1.5" style={{ top, width: w, background: c.line }} />;
  let inner: React.ReactNode = null;
  if (k === 'g_open' || k === 'q_create') {
    inner = (
      <>
        {k === 'q_create' && <div className="absolute left-2.5 top-1 text-[11px] font-extrabold" style={{ color: c.ink }}>groq</div>}
        <div className="absolute left-2.5 text-[11px] font-bold" style={{ top: k === 'q_create' ? 22 : 10, color: c.ink }}>API Keys</div>
        <div className="absolute right-2.5 px-1.5 py-0.5 text-[9.5px]" style={{ ...tap, top: k === 'q_create' ? 20 : 8 }}>{k === 'g_open' ? '🔑 Create API key' : '+ Create API Key'}</div>
        {k === 'g_open' ? <>{bar('calc(100% - 20px)', 44)}{bar('60%', 58)}</> : (
          <div className="absolute left-1/2 top-[56px] w-[150px] -translate-x-1/2 px-1.5 py-1 text-[9px]" style={{ ...box, color: c.mute }}>Display name: <b style={{ color: c.ink }}>ROSE</b> · Submit</div>
        )}
      </>
    );
  } else if (k === 'g_signin') {
    inner = (
      <>
        <div className="absolute left-1/2 top-3 w-[150px] -translate-x-1/2 p-2 text-center" style={box}>
          <div className="text-[10px] font-bold" style={{ color: c.ink }}>Choose an account</div>
          <div className="mt-1.5 p-1 text-[9px]" style={tap}>G · you@gmail.com</div>
        </div>
        <div className="absolute bottom-2 left-0 right-0 text-center text-[9px]" style={{ color: c.mute }}>first time: tick ✓ and Continue</div>
      </>
    );
  } else if (k === 'q_login') {
    inner = (
      <>
        <div className="absolute left-2.5 top-1.5 text-[12px] font-extrabold" style={{ color: c.ink }}>groq</div>
        <div className="absolute left-1/2 top-[34px] w-[160px] -translate-x-1/2 p-1 text-center text-[9.5px]" style={tap}>G Continue with Google</div>
        <div className="absolute left-1/2 top-[64px] w-[160px] -translate-x-1/2 p-1 text-center text-[9px]" style={{ ...box, color: c.mute }}>Continue with email</div>
      </>
    );
  } else if (k === 'g_dialog') {
    inner = (
      <div className="absolute left-1/2 top-2 w-[170px] -translate-x-1/2 p-2" style={box}>
        <div className="text-[10px] font-bold" style={{ color: c.ink }}>Create a new key</div>
        <div className="mt-1 h-3 pl-1 text-[8px] leading-3" style={{ border: `1px solid ${c.line}`, color: c.mute }}>Gemini API Key</div>
        <div className="mt-1 h-3 pl-1 text-[8px] leading-3" style={{ border: `1px solid ${c.line}`, color: c.mute }}>Gemini Project ▾</div>
        <div className="mt-1.5 text-right"><span className="px-1.5 py-0.5 text-[9px]" style={tap}>Create key</span></div>
      </div>
    );
  } else if (k === 'g_copy' || k === 'q_copy') {
    inner = (
      <>
        <div className="absolute left-2.5 right-2.5 top-[30px] flex items-center gap-1.5 p-2" style={box}>
          <span className="flex-1 truncate font-mono text-[9.5px]" style={{ color: c.ink }}>{k === 'g_copy' ? 'AQ.Ab8••••••••••3kQ' : 'gsk_••••••••••••8Lm'}</span>
          <span className="px-1.5 py-0.5 text-[9px]" style={tap}>⧉ Copy</span>
        </div>
        <div className="absolute bottom-2.5 left-2.5 text-[9px]" style={{ color: k === 'q_copy' ? '#D97706' : c.mute }}>{k === 'g_copy' ? 'key starts with AQ. or AIza' : 'shown only once — copy now'}</div>
      </>
    );
  } else {
    inner = (
      <>
        <div className="absolute left-2.5 right-2.5 top-3 h-5 truncate px-1 font-mono text-[9px] leading-5" style={{ ...box, color: c.ink }}>{k === 'rose_g' ? 'AQ.Ab8••••••••3kQ' : 'gsk_••••••••••8Lm'}</div>
        <div className="absolute left-2.5 top-[40px] h-5 w-[44%] text-center text-[9px] leading-5" style={{ border: `1px solid ${c.line}`, color: c.ink }}>GET KEY</div>
        <div className="absolute right-2.5 top-[40px] h-5 w-[44%] text-center text-[9px] font-bold leading-4 text-white" style={{ border: `2px solid ${RED}`, background: '#16A34A' }}>SAVE</div>
        <div className="absolute left-2.5 top-[72px] text-[10px] font-bold text-[#16A34A]">✓ READY</div>
      </>
    );
  }
  return <div className="relative h-[118px] overflow-hidden" style={{ border: `1px solid ${c.line}`, background: c.scr }} aria-hidden>{inner}</div>;
};

const STEPS: Record<'gemini' | 'groq', Array<[string, string, Kind]>> = {
  gemini: [
    ['GET KEY', 'Tap GET KEY above. Google AI Studio opens.', 'g_open'],
    ['Sign in', 'Pick your Gmail. First time: tick the terms and tap Continue.', 'g_signin'],
    ['Create API key', 'Tap Create API key → keep the name → Create key.', 'g_dialog'],
    ['Copy the key', 'Tap Copy. The key starts with AQ. or AIza', 'g_copy'],
    ['Paste & SAVE', 'Come back here, paste in the box, tap SAVE. You see ✓ READY.', 'rose_g'],
  ],
  groq: [
    ['GET KEY', 'Tap GET KEY above. GroqCloud opens.', 'q_login'],
    ['Sign in', 'Continue with Google (or email).', 'q_login'],
    ['Create API Key', 'API Keys → Create API Key → name ROSE → Submit.', 'q_create'],
    ['Copy the key', 'Copy it now — Groq shows it only once. It starts with gsk_', 'q_copy'],
    ['Paste & SAVE', 'Come back here, paste in the box, tap SAVE. You see ✓ READY.', 'rose_q'],
  ],
};
const PROBLEMS: Record<'gemini' | 'groq', Array<[string, string]>> = {
  gemini: [
    ['Key not valid', 'copy again — no space at the start or the end'],
    ['Quota / 429', 'the free limit is used for now — wait a minute and try again'],
    ['Google asks for a project', 'choose “Create project”, any name'],
  ],
  groq: [
    ['Key not valid', 'copy again — no space at the start or the end'],
    ['Rate limit / 429', 'too many messages at once — wait a minute and try again'],
    ['Lost the key', 'make a new one — Groq can’t show the old one again'],
  ],
};

export const KeyGuide: React.FC<{ provider: 'gemini' | 'groq' }> = ({ provider }) => {
  const [light] = usePanelLight();
  const c: C = light
    ? { card: '#FFFFFF', line: '#E5E5EA', ink: '#111114', mute: '#6B6B75', scr: '#F7F7F9' }
    : { card: '#111113', line: '#26262B', ink: '#F2F2F4', mute: '#8E8E98', scr: '#1A1A1E' };
  const name = provider === 'gemini' ? 'GEMINI' : 'GROQ';
  return (
    <section className="pb-4" data-testid={`key-guide-${provider}`}>
      <div className="mb-1.5 mt-5 flex items-baseline gap-2 px-0.5">
        <b className="text-[12px] tracking-[0.1em]" style={{ color: c.ink }}>HOW TO GET YOUR {name} KEY</b>
        <span className="text-[11.5px]" style={{ color: c.mute }}>free · 2 minutes</span>
      </div>
      <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-5">
        {STEPS[provider].map(([t, d, k], i) => (
          <div key={t + i} className="border p-2.5" style={{ background: c.card, borderColor: c.line }}>
            <div className="mb-2 flex items-center gap-2">
              <span className="inline-flex h-5 min-w-5 items-center justify-center px-1 text-[11px] font-bold text-white" style={{ background: RED }}>{i + 1}</span>
              <b className="text-[13.5px]" style={{ color: c.ink }}>{t}</b>
            </div>
            <Mini c={c} k={k} />
            <p className="mt-2 text-[12px] leading-snug" style={{ color: c.mute }}>{d}</p>
          </div>
        ))}
      </div>
      <div className="mb-1.5 mt-5 px-0.5"><b className="text-[12px] tracking-[0.1em]" style={{ color: c.ink }}>IF SOMETHING GOES WRONG</b></div>
      <div className="border" style={{ background: c.card, borderColor: c.line }}>
        {PROBLEMS[provider].map(([a, b], i) => (
          <div key={a} className="flex gap-2.5 px-3 py-2.5" style={{ borderTop: i ? `1px solid ${c.line}` : 'none' }}>
            <span className="text-[12px] font-bold text-[#D97706]">!</span>
            <div>
              <p className="text-[12.5px] font-semibold" style={{ color: c.ink }}>{a}</p>
              <p className="text-[11.5px]" style={{ color: c.mute }}>{b}</p>
            </div>
          </div>
        ))}
      </div>
      <p className="px-0.5 pt-2 text-[11.5px]" style={{ color: c.mute }}>🔒 চাবিটা কাউকে পাঠাবেন না। ROSE এটা কোনো পাতায় দেখায় না।</p>
    </section>
  );
};
export default KeyGuide;
