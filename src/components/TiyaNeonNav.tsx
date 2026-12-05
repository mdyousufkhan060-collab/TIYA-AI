import React from 'react';
import { History, Home, MessageSquare, Settings, Wrench } from 'lucide-react';

interface TiyaNeonNavProps {
  isVoiceOn?: boolean;
  active?: 'home' | 'chat';
  onToggleVoice?: () => void;
  onOpenHome?: () => void;
  onOpenChat: () => void;
  onOpenChatHistory: () => void;
  onOpenTools: () => void;
  onOpenMore: () => void;
}

/** The HOME bottom bar — shared by HOME and CHAT so both look the same.
 *  LOCKED Dec 5 2026 8:30 (owner OK, mockup): HOME · CHAT · HISTORY · TOOLS · SETTINGS — the big round voice button
 *  left the bar (voice: the gold orb on HOME, the mics in CHAT); HOME moved here from CHAT's top-left corner. */
export const TiyaNeonNav: React.FC<TiyaNeonNavProps> = ({
  active = 'home',
  onOpenHome,
  onOpenChat,
  onOpenChatHistory,
  onOpenTools,
  onOpenMore,
}) => {
  const navBtn =
    'flex min-h-[48px] flex-col items-center justify-center gap-0.5 rounded-xl text-cyan-100/85 transition-colors hover:text-white active:scale-95';
  const activeCls = 'text-cyan-300 drop-shadow-[0_0_8px_rgba(34,211,238,0.8)]';

  return (
            <nav
      aria-label="Main navigation"
      data-testid="home-neon-bottom-bar"
      className="relative z-30 shrink-0 border-t border-cyan-400/25 bg-[#050E22]/95 pb-[env(safe-area-inset-bottom)] shadow-[0_-6px_18px_rgba(34,211,238,0.12)] backdrop-blur-md"
    >
      <div className="grid h-[64px] grid-cols-5 items-center px-1">
      <button type="button" onClick={() => onOpenHome?.()} aria-label="Home" className={`${navBtn} ${active === 'home' ? activeCls : ''}`}>
        <Home className="h-5 w-5" />
        <span className="text-[9.5px] font-semibold tracking-wide">HOME</span>
      </button>
      <button type="button" onClick={onOpenChat} className={`${navBtn} ${active === 'chat' ? activeCls : ''}`}>
        <MessageSquare className="h-5 w-5" />
        <span className="text-[9.5px] font-semibold tracking-wide">CHAT</span>
      </button>
      <button type="button" onClick={onOpenChatHistory} data-testid="home-pill-chat-history" className={navBtn}>
        <History className="h-5 w-5" />
        <span className="text-[9.5px] font-semibold tracking-wide">HISTORY</span>
      </button>
      <button type="button" onClick={onOpenTools} className={navBtn}>
        <Wrench className="h-5 w-5" />
        <span className="text-[9.5px] font-semibold tracking-wide">TOOLS</span>
      </button>
      <button type="button" onClick={onOpenMore} className={navBtn}>
        <Settings className="h-5 w-5" />
        <span className="text-[9.5px] font-semibold tracking-wide">SETTINGS</span>
      </button>
      </div>
    </nav>
  );
};
