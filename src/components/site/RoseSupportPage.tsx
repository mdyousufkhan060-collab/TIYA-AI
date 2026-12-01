/**
 * LOCKED (owner, Nov 29 2026 4:15 PM): myrosebd.com/rose-support — the SAME ROSE SUPPORT page as inside ROSE
 * (AdminBrandPage: the developers' banner, name, both numbers with WhatsApp, emails, website, address).
 * The demos page's ROSE SUPPORT card opens it. Everything comes from utils/roseContact.ts, so one change there shows
 * in ROSE and on the website at once. Its own file, so nothing else changes it.
 */
import React from 'react';
import { AdminBrandPage } from '../admin/AdminBrandPage';
import { RoseLogo } from '../brand/RoseLogo';

const RoseSupportPage: React.FC = () => (
  // LOCKED (Nov 29 4:35 PM): the page scrolls by itself (the site keeps body from scrolling)
  <div className="h-[100dvh] w-full overflow-y-auto overscroll-contain" style={{ background: '#fdf2f8', WebkitOverflowScrolling: 'touch' }}>
    <header className="sticky top-0 z-10 flex items-center gap-2.5 border-b border-pink-200 bg-white px-3 py-2.5">
      <a href="/demos" aria-label="Back" className="grid h-9 w-9 place-items-center text-[22px] text-slate-900">‹</a>
      <RoseLogo size={32} className="text-black" />
      <span className="text-[15px] font-extrabold tracking-[0.2em] text-slate-900">ROSE</span>
      <span className="ml-auto text-[10.5px] font-bold tracking-[0.18em] text-pink-700">ROSE SUPPORT</span>
    </header>
    <main className="mx-auto w-full max-w-2xl">
      <AdminBrandPage />
    </main>
  </div>
);

export default RoseSupportPage;
