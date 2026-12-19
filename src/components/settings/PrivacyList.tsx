/**
 * 🔒 Dec 19 2026 22:46 (owner OK on mockup privacy_mockup.png, without the two NEW ideas): Settings › ROSE › 3.5 Privacy controls.
 * Everything on one page, nothing to open: A What ROSE keeps · B Key safety · C Sharing (ROSE community switch) ·
 * D Delete (clear this phone / DeleteMyAccount). Square, white/black by ☀/🌙. Own file; PrivacyControlsPage renders it.
 */
import React, { useEffect, useState } from 'react';
import { Brain, ChevronLeft, KeyRound, MessageSquareText, ShieldCheck, User, Users } from 'lucide-react';
import { usePanelLight } from '../../hooks/usePanelLight';
import { supabase } from '../../lib/supabase';
import { DeleteMyAccount } from './DeleteMyAccount';

export const PrivacyList: React.FC<{
  name: string; messages: number; memories: number; keySaved: boolean;
  onClearLocal: () => void; onBack: () => void;
}> = (p) => {
  const [light] = usePanelLight();
  const C = light
    ? { page: '#F2F2F4', card: '#FFFFFF', line: '#E5E5EA', ink: '#111114', mute: '#6B6B75', off: '#C9C9D0' }
    : { page: '#000000', card: '#111113', line: '#26262B', ink: '#F2F2F4', mute: '#8E8E98', off: '#3A3A42' };
  // ROSE community: same server switch as before (community_me / community_set)
  const [show, setShow] = useState<boolean | null>(null);
  useEffect(() => { void supabase.rpc('community_me').then(({ data }) => setShow(Boolean((data as { show?: boolean } | null)?.show))); }, []);
  const flip = async () => {
    if (show === null) return;
    const next = !show; setShow(next);
    const { error } = await supabase.rpc('community_set', { p_show: next });
    if (error) setShow(!next);
  };
  const ic = 'h-[18px] w-[18px] shrink-0';
  const head = (L: string, T: string, sub: string) => (
    <div className="mb-1.5 mt-4 flex items-baseline gap-2 px-0.5">
      <span className="text-[11px]" style={{ color: C.mute }}>{L}</span>
      <b className="text-[12px] tracking-[0.1em]" style={{ color: C.ink }}>{T}</b>
      <span className="truncate text-[11.5px]" style={{ color: C.mute }}>{sub}</span>
    </div>
  );
  const info = (I: React.ReactNode, t: string, v: string, i: number) => (
    <div className="flex min-h-[52px] items-center gap-3 px-3.5" style={{ borderTop: i ? `1px solid ${C.line}` : 'none' }}>
      <span style={{ color: C.ink }}>{I}</span>
      <span className="flex-1 text-[14px] font-medium" style={{ color: C.ink }}>{t}</span>
      <span className="truncate text-[12.5px]" style={{ color: C.mute }}>{v}</span>
    </div>
  );
  const card = (children: React.ReactNode, extra?: React.CSSProperties) => <div className="border" style={{ background: C.card, borderColor: C.line, ...extra }}>{children}</div>;
  return (
    <div className="flex min-h-0 flex-1 flex-col" style={{ background: C.page }} data-testid="privacy-controls">
      <header className="flex shrink-0 items-center gap-2 border-b px-2 pt-[env(safe-area-inset-top)] [min-height:calc(3.5rem+env(safe-area-inset-top))]" style={{ borderColor: C.line, background: light ? '#FFFFFF' : '#000000' }}>
        <button type="button" onClick={p.onBack} aria-label="Back" data-testid="settings-back-button" className="flex h-10 w-10 items-center justify-center text-[#E11D48]"><ChevronLeft className="h-5 w-5" /></button>
        <div className="min-w-0">
          <h1 className="text-[16px] font-bold leading-tight" style={{ color: C.ink }}>Privacy controls</h1>
          <p className="truncate text-[11.5px]" style={{ color: C.mute }}>what ROSE keeps · how to delete it</p>
        </div>
      </header>
      <div className="tiya-scroll flex-1 overflow-y-auto px-3.5 pb-6 pt-3">
        <div className="flex items-center gap-2.5 border px-3 py-2.5" style={{ background: C.card, borderColor: C.line }}>
          <ShieldCheck className={`${ic} text-[#16A34A]`} />
          <p className="text-[12px] leading-relaxed" style={{ color: C.ink }}>আপনার তথ্য কাউকে বিক্রি বা দেখানো হয় না। নিচে সব দেখা যায়, যেকোনো সময় মোছা যায়।</p>
        </div>
        <div className="grid gap-x-4 lg:grid-cols-2">
          <div>
            {head('A', 'WHAT ROSE KEEPS', 'on this phone')}
            {card(<>
              {info(<User className={ic} />, 'Your name', p.name, 0)}
              {info(<MessageSquareText className={ic} />, 'Saved messages', String(p.messages), 1)}
              {info(<Brain className={ic} />, 'Saved memories', String(p.memories), 2)}
              {info(<KeyRound className={ic} />, 'Gemini key', p.keySaved ? 'Saved · this phone only' : 'Not saved', 3)}
            </>)}
            {head('B', 'KEY SAFETY', 'where your API keys live')}
            {card(
              <div className="px-3.5 py-3 text-[12.5px] leading-relaxed" style={{ color: C.mute }}>
                <p><b style={{ color: C.ink }}>Personal · Student:</b> keys stay only on this phone.</p>
                <p><b style={{ color: C.ink }}>Business:</b> your Gemini key is also kept locked (encrypted) on the ROSE server so the team can reply to your customers when the app is closed. It is never shown anywhere and is removed when you delete your account.</p>
              </div>,
            )}
          </div>
          <div>
            {head('C', 'SHARING', 'you choose')}
            {card(
              <button type="button" role="switch" aria-checked={Boolean(show)} disabled={show === null} onClick={() => void flip()} data-testid="community-toggle" className="flex min-h-[58px] w-full items-center gap-3 px-3.5 py-2 text-left">
                <Users className={ic} style={{ color: C.ink }} />
                <span className="min-w-0 flex-1">
                  <span className="block text-[14px] font-medium" style={{ color: C.ink }}>Show me in ROSE community</span>
                  <span className="block text-[11.5px]" style={{ color: C.mute }}>Google photo, first name and plan on myrosebd.com · off at first</span>
                </span>
                <span className="relative h-[21px] w-[38px] shrink-0" style={{ background: show ? '#16A34A' : C.off }}>
                  <span className="absolute top-[3px] h-[15px] w-[15px] bg-white transition-all" style={{ left: show ? 20 : 3 }} />
                </span>
              </button>,
            )}
            {head('D', 'DELETE', 'cannot be undone')}
            <div className={`border px-3.5 py-3 ${light ? 'adm-light' : ''}`} style={{ background: C.card, borderColor: '#E11D48' }}>
              <p className="mb-2.5 text-[12px]" style={{ color: C.mute }}>Clear only this phone, or delete your ROSE account and all its data for good.</p>
              <div className="space-y-2">
                <button type="button" data-testid="clear-local"
                  onClick={() => { if (window.confirm('এই ফোনের সব চ্যাট আর স্মৃতি মুছে দেব?')) p.onClearLocal(); }}
                  className="h-10 w-full border border-[#E11D48] text-[12px] font-bold text-[#E11D48]">CLEAR CHATS &amp; MEMORIES</button>
                <DeleteMyAccount />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
export default PrivacyList;
