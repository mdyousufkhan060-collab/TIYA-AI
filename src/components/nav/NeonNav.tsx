/**
 * 🔒 Dec 22 2026 (owner MD YOUSUF KHAN OK, Settings-neon-nav-demo): the bottom bar on every phone page is the same as the
 * neon home's: HOME · CHATS · TOOLS · ME with colour icons and a pink line under the page you are on. Replaces the old
 * dark BottomNav (HOME · CHAT · voice · SETTINGS) — BottomNav.tsx is kept unchanged. Light/dark follows the one ☀/🌙 switch.
 */
import React from 'react';
import { usePanelLight } from '../../hooks/usePanelLight';

const EMO = '"Noto Color Emoji","Apple Color Emoji","Segoe UI Emoji",sans-serif';
export type NeonTab = 'home' | 'chats' | 'tools' | 'me';

export const NeonNav: React.FC<{ on: NeonTab; onHome: () => void; onChats: () => void; onTools: () => void; onMe: () => void }> = ({ on, onHome, onChats, onTools, onMe }) => {
  const [light] = usePanelLight();
  const P = '#FF2E93';
  const ink = light ? '#1b1340' : '#f5f0ff';
  const tabs: Array<[NeonTab, string, string, () => void]> = [['home', 'HOME', '🏠', onHome], ['chats', 'CHATS', '💬', onChats], ['tools', 'TOOLS', '🛠️', onTools], ['me', 'ME', '👤', onMe]];
  return (
    <nav aria-label="Primary navigation" data-testid="neon-nav" className="relative z-10 flex shrink-0 pb-[env(safe-area-inset-bottom)]"
      style={{ borderTop: `1.5px solid ${light ? '#ffb3d6' : '#7b4dff'}`, background: light ? 'linear-gradient(0deg,#fff,#fff6fb)' : '#04020b' }}>
      {tabs.map(([id, n, e, go]) => (
        <button key={id} type="button" onClick={go} aria-current={on === id ? 'page' : undefined}
          className="flex h-[62px] flex-1 flex-col items-center justify-center gap-1 text-[11.5px] font-extrabold" style={{ color: on === id ? P : ink }}>
          <span aria-hidden="true" style={{ fontSize: 22, lineHeight: 1, fontFamily: EMO }}>{e}</span>
          {n}
          <i aria-hidden="true" style={{ width: 52, height: 3.5, borderRadius: 2, background: on === id ? P : 'transparent' }} />
        </button>
      ))}
    </nav>
  );
};
