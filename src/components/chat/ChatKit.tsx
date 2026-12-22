/**
 * 🔒 Dec 20 2026 (owner OK on rose_chat_demo.png + rose_chat_menu_demo.png): the new square chat parts, shared by the
 * phone chat (ChatScreen) and the PC corner chat (DesktopRosePanel). Own file so each part can change alone.
 * - chatColors(light): white with white / black with black, one red
 * - ChatComposer: square box · ＋ · 🎤 (speak to type) · TALK (live voice) or ↑ send when there is text
 * - ChatPlusSheet: what ＋ opens (only things that already work)
 * - ChatEmpty: the empty chat — rose logo, hello and 4 quick asks
 * - PhoneTabs: HOME · CHATS · TOOLS · ME (same as the new phone home)
 */
import React from 'react';
import { ArrowUp, AudioLines, Flag, Home, LayoutGrid, MessageSquare, Mic, MicOff, Plus, Square, User, X } from 'lucide-react';

export const RED = '#E11D48';
export const MARK = '/brand/rose-mark.png?v=1';

export type ChatColors = { bg: string; card: string; line: string; ink: string; mu: string; soft: string; me: string };
export const chatColors = (light: boolean): ChatColors =>
  light
    ? { bg: '#FFFFFF', card: '#FFFFFF', line: '#E6E6EB', ink: '#0F0F12', mu: '#6E6E78', soft: '#F4F4F6', me: '#F0F0F3' }
    : { bg: '#000000', card: '#111113', line: '#26262B', ink: '#F3F3F5', mu: '#8C8C96', soft: '#1A1A1D', me: '#1C1C1F' };

export const RoseMark: React.FC<{ size: number; color: string }> = ({ size, color }) => (
  <span
    aria-hidden="true"
    style={{ width: size, height: size, background: color, WebkitMask: `url(${MARK}) center/contain no-repeat`, mask: `url(${MARK}) center/contain no-repeat`, display: 'inline-block', flex: 'none' }}
  />
);

interface ComposerProps {
  C: ChatColors;
  value: string;
  onChange: (v: string) => void;
  onSubmit: () => void;
  placeholder: string;
  sending: boolean;
  onPlus: () => void;
  plusOpen?: boolean;
  /** 🎤 speak to type */
  dictating: boolean;
  onDictate: () => void;
  /** live voice (TALK). Leave out on the PC: the round orb there is the talk button (owner, Dec 7) */
  voiceOn?: boolean;
  onTalk?: () => void;
  /** while live voice is on: mute his mic */
  muted?: boolean;
  onMute?: () => void;
  onReport?: () => void;
  inputRef?: React.Ref<HTMLInputElement>;
}

export const ChatComposer: React.FC<ComposerProps> = (p) => {
  const C = p.C;
  const hasText = Boolean(p.value.trim());
  const stopWord = /^\s*(থামো|থামাও|থাম|stop)\s*$/i.test(p.value);
  const sq = 'flex h-9 w-9 shrink-0 items-center justify-center active:scale-95';
  return (
    <form
      onSubmit={(e) => { e.preventDefault(); p.onSubmit(); }}
      className="w-full"
      style={{ background: C.card, border: `1px solid ${p.dictating ? RED : C.line}` }}
    >
      <input
        ref={p.inputRef}
        type="text"
        value={p.value}
        onChange={(e) => p.onChange(e.target.value)}
        placeholder={p.placeholder}
        aria-label="Chat message input"
        className="h-11 w-full bg-transparent px-3 text-[14px] focus:outline-none"
        style={{ color: C.ink }}
      />
      <div className="flex items-center gap-1.5 px-1.5 pb-1.5">
        <button type="button" onClick={p.onPlus} aria-label="More" data-testid="chat-plus" className={sq} style={{ border: `1px solid ${p.plusOpen ? C.ink : C.line}`, color: C.ink }}>
          {p.plusOpen ? <X className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
        </button>
        {p.voiceOn && p.onMute ? (
          <button type="button" onClick={p.onMute} aria-label={p.muted ? 'Unmute microphone' : 'Mute microphone'} data-testid="voice-mute" className={sq} style={p.muted ? { background: RED, color: '#fff' } : { border: `1px solid ${C.line}`, color: C.ink }}>
            {p.muted ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
          </button>
        ) : p.dictating ? (
          <button type="button" onClick={p.onDictate} aria-label="Stop voice dictation" className="flex h-9 shrink-0 items-center gap-1.5 px-2.5 text-[10.5px] font-bold tracking-[0.06em]" style={{ border: `1px solid ${RED}`, color: RED }}>
            <Square className="h-3.5 w-3.5" /> LISTENING · TAP TO STOP
          </button>
        ) : (
          <button type="button" onClick={p.onDictate} aria-label="Speak to type" data-testid="chat-dictate" className={sq} style={{ border: `1px solid ${C.line}`, color: C.ink }}>
            <Mic className="h-4 w-4" />
          </button>
        )}
        {p.onReport && (
          <button type="button" onClick={p.onReport} aria-label="Report a problem" title="Report a problem" className="flex h-9 w-7 shrink-0 items-center justify-center" style={{ color: C.mu }}>
            <Flag className="h-3.5 w-3.5" />
          </button>
        )}
        <span className="flex-1" />
        {hasText ? (
          <button type="submit" disabled={p.sending && !stopWord} aria-label="Send message" className="flex h-9 w-9 items-center justify-center text-white disabled:opacity-40" style={{ background: RED }}>
            <ArrowUp className="h-4 w-4" />
          </button>
        ) : p.onTalk ? (
          p.voiceOn ? (
            <button type="button" onClick={p.onTalk} aria-label="Stop talking with ROSE" className="flex h-9 items-center gap-1.5 px-3 text-[11px] font-bold tracking-[0.1em] text-white" style={{ background: RED }}>
              <Square className="h-3.5 w-3.5" /> END
            </button>
          ) : (
            <button type="button" onClick={p.onTalk} aria-label="Talk with ROSE" data-testid="chat-talk" className="flex h-8 items-center gap-1 px-2.5 text-[10.5px] font-bold tracking-[0.08em]" style={{ border: `1.5px solid ${RED}`, color: RED, background: 'transparent' }}>
              {/* 🔒 Dec 22 2026 17:11 (owner): smaller, a red outline (no big white block in dark) — clearly the voice button */}
              <AudioLines className="h-3.5 w-3.5" /> TALK
            </button>
          )
        ) : (
          <button type="submit" disabled aria-label="Send message" className="flex h-9 w-9 items-center justify-center text-white opacity-40" style={{ background: RED }}>
            <ArrowUp className="h-4 w-4" />
          </button>
        )}
      </div>
    </form>
  );
};

export type PlusItem = { key: string; icon: React.ReactNode; title: string; sub?: string; onPick: () => void };

/** what ＋ opens: a grid of tiles, then rows (agents). Phone: a sheet from the bottom. PC: a box above the composer. */
export const ChatPlusSheet: React.FC<{ C: ChatColors; tiles: PlusItem[]; rows: PlusItem[]; onClose: () => void; inline?: boolean }> = ({ C, tiles, rows, onClose, inline }) => {
  const body = (
    <div style={{ background: C.card, border: `1px solid ${C.line}` }} className={inline ? 'p-2.5' : 'px-3.5 pt-2.5 pb-4'} onClick={(e) => e.stopPropagation()}>
      {!inline && <div className="mx-auto mb-3 h-[3px] w-9" style={{ background: C.line }} />}
      {tiles.length > 0 && (
        <div className="grid" style={{ gridTemplateColumns: `repeat(${tiles.length}, 1fr)`, border: `1px solid ${C.line}` }}>
          {tiles.map((t, i) => (
            <button key={t.key} type="button" onClick={() => { onClose(); t.onPick(); }} className="flex h-[70px] flex-col items-center justify-center gap-1.5 text-[10.5px] font-semibold active:opacity-70" style={{ color: C.ink, borderRight: i < tiles.length - 1 ? `1px solid ${C.line}` : undefined }}>
              {t.icon}
              {t.title}
            </button>
          ))}
        </div>
      )}
      {rows.map((r, i) => (
        <button key={r.key} type="button" onClick={() => { onClose(); r.onPick(); }} className="flex w-full items-center gap-2.5 px-1 py-2.5 text-left" style={{ color: C.ink, borderBottom: i < rows.length - 1 ? `1px solid ${C.line}` : undefined }}>
          {r.icon}
          <span className="min-w-0 flex-1">
            <b className="block text-[13px] font-semibold">{r.title}</b>
            {r.sub && <small className="block text-[11px]" style={{ color: C.mu }}>{r.sub}</small>}
          </span>
          <span style={{ color: C.mu }}>›</span>
        </button>
      ))}
    </div>
  );
  if (inline) return body;
  return (
    <div className="fixed inset-0 z-[60] flex flex-col justify-end bg-black/40" onClick={onClose} data-testid="chat-plus-sheet">
      <div className="pb-[env(safe-area-inset-bottom)]" style={{ background: C.card }}>{body}</div>
    </div>
  );
};

/** the empty chat: logo, hello, 4 quick asks */
export const ChatEmpty: React.FC<{ C: ChatColors; onAsk: (q: string) => void; disabled?: boolean; compact?: boolean }> = ({ C, onAsk, disabled, compact }) => (
  <div className="flex h-full min-h-[260px] flex-col items-center justify-center px-4 text-center" data-testid="chat-empty">
    <span className="flex h-16 w-16 items-center justify-center" style={{ border: `1px solid ${C.line}` }}>
      <RoseMark size={34} color={C.ink} />
    </span>
    <p className={`mt-4 font-bold ${compact ? 'text-[17px]' : 'text-[20px]'}`} style={{ color: C.ink }}>আজ কীভাবে সাহায্য করতে পারি?</p>
    <p className="mt-1 text-[12px]" style={{ color: C.mu }}>লিখুন, 🎤 চেপে বলুন, অথবা TALK চেপে সরাসরি কথা বলুন</p>
    <div className={`mt-5 grid w-full gap-2 ${compact ? 'grid-cols-1' : 'grid-cols-2'}`} style={{ maxWidth: 520 }}>
      {['আজকের দিনের পরিকল্পনা করে দাও', 'একটা ফেসবুক পোস্ট লিখে দাও', 'একটা বিষয় সহজ করে বোঝাও', 'কাল সকালে মনে করিয়ে দিও'].map((q) => (
        <button key={q} type="button" disabled={disabled} onClick={() => onAsk(q)} className="px-3 py-2.5 text-left text-[12.5px] active:opacity-70" style={{ border: `1px solid ${C.line}`, background: C.card, color: C.ink }}>
          {q}
        </button>
      ))}
    </div>
  </div>
);

/** HOME · CHATS · TOOLS · ME — the same tabs as the new phone home */
export const PhoneTabs: React.FC<{ C: ChatColors; active: 'home' | 'chat'; onHome: () => void; onChat: () => void; onTools: () => void; onMe: () => void }> = ({ C, active, onHome, onChat, onTools, onMe }) => (
  <nav className="flex shrink-0 pb-[env(safe-area-inset-bottom)]" style={{ background: C.card, borderTop: `1px solid ${C.line}` }}>
    {([
      ['home', <Home key="h" className="h-4 w-4" />, 'HOME', onHome],
      ['chat', <MessageSquare key="c" className="h-4 w-4" />, 'CHATS', onChat],
      ['tools', <LayoutGrid key="t" className="h-4 w-4" />, 'TOOLS', onTools],
      ['me', <User key="m" className="h-4 w-4" />, 'ME', onMe],
    ] as Array<[string, React.ReactNode, string, () => void]>).map(([k, ic, name, go]) => (
      <button key={k} type="button" onClick={go} className="flex h-[58px] flex-1 flex-col items-center justify-center gap-1 text-[9.5px] font-bold tracking-[0.06em]" style={{ color: active === k ? RED : C.mu }}>
        {ic}
        {name}
      </button>
    ))}
  </nav>
);
