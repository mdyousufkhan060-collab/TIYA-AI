/**
 * LOCKED (owner, Nov 30 2026): REPLY STYLE "শুধু ভয়েস" — ROSE's words are not shown in the chat; a small
 * "🔊 ভয়েসে বলেছি" mark stands in their place (tap to read once if needed). Own file (replyMode.ts is the switch).
 */
import React, { useState } from 'react';

export const SpokenOnly: React.FC<{ text: React.ReactNode }> = ({ text }) => {
  const [open, setOpen] = useState(false);
  if (open) return <>{text}</>;
  return (
    <button type="button" onClick={() => setOpen(true)} className="inline-flex items-center gap-1.5 text-[12.5px] text-cyan-200/90" title="Show the words">
      🔊 ভয়েসে বলেছি <span className="text-[11px] underline opacity-70">লেখা দেখুন</span>
    </button>
  );
};
