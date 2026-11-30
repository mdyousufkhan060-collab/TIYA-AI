/**
 * LOCKED (owner MD YOUSUF KHAN, Nov 30 2026 · Reply-style-header-mockup): REPLY STYLE buttons at the top of the chat,
 * right of ROSE's name — 🔊⌨️ Both · 🔊 Voice · ⌨️ Text. PC shows the words, phone (compact) only the signs.
 * Same switch as by mouth ("শুধু টাইপ করে বলো"): the latest one wins (src/lib/replyMode.ts). Replaces the old
 * Settings › 03 › 11 REPLY STYLE bar. Own file, so nothing else changes it.
 */
import React from 'react';
import { setReplyMode, useReplyMode, type ReplyMode } from '../../lib/replyMode';

const OPTS: Array<{ m: ReplyMode; icon: string; word: string; tip: string }> = [
  { m: 'both', icon: '🔊⌨️', word: 'Both', tip: 'লেখা + ভয়েস দুটোই' },
  { m: 'voice', icon: '🔊', word: 'Voice', tip: 'শুধু ভয়েস, লেখা আসবে না' },
  { m: 'text', icon: '⌨️', word: 'Text', tip: 'শুধু লেখা, ভয়েস বন্ধ' },
];

export const ReplyStylePill: React.FC<{ compact?: boolean }> = ({ compact }) => {
  const mode = useReplyMode();
  return (
    <div
      role="radiogroup"
      aria-label="Reply style"
      title='মুখে বললেও বদলায়: "শুধু টাইপ করে বলো"'
      className="flex shrink-0 items-center gap-0.5 rounded-full border border-white/15 bg-[#0b1020]/70 p-[3px] backdrop-blur-sm"
      data-testid="reply-style-pill"
    >
      {OPTS.map((o) => {
        const on = mode === o.m;
        return (
          <button
            key={o.m}
            type="button"
            role="radio"
            aria-checked={on}
            aria-label={o.word}
            title={o.tip}
            onClick={() => setReplyMode(o.m)}
            className={`flex items-center gap-1 rounded-full font-bold transition ${compact ? 'h-7 px-2 text-[12px]' : 'h-8 px-3 text-[12px]'} ${
              on ? 'bg-gradient-to-r from-fuchsia-600 to-pink-600 text-white shadow-[0_2px_10px_rgba(219,39,119,0.45)]' : 'text-slate-300 hover:text-white'
            }`}
          >
            <span className="leading-none">{o.icon}</span>
            {!compact && <span className="hidden min-[1400px]:inline">{o.word}</span>}
          </button>
        );
      })}
    </div>
  );
};
