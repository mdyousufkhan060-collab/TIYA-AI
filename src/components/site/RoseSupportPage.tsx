/**
 * LOCKED (owner, Nov 29 2026 4:15 PM): myrosebd.com/rose-support — the SAME ROSE SUPPORT page as inside ROSE
 * (AdminBrandPage: the developers' banner, name, both numbers with WhatsApp, emails, website, address).
 * The demos page's ROSE SUPPORT card opens it. Everything comes from utils/roseContact.ts, so one change there shows
 * in ROSE and on the website at once. Its own file, so nothing else changes it.
 */
import React from 'react';
import { AdminBrandPage } from '../admin/AdminBrandPage';

const RoseSupportPage: React.FC = () => (
  <div className="min-h-[100dvh] w-full bg-[#05070B] text-slate-200">
    <header className="sticky top-0 z-10 flex items-center gap-2.5 border-b border-white/10 bg-[#0B0E14] px-3 py-2.5">
      <a href="/demos" aria-label="Back" className="grid h-9 w-9 place-items-center text-[22px] text-white">‹</a>
      <img src="/tiya-avatar.png" alt="ROSE" className="h-8 w-8 rounded-lg object-cover" />
      <span className="text-[15px] font-extrabold tracking-[0.2em] text-white">ROSE</span>
      <span className="ml-auto text-[10.5px] font-bold tracking-[0.18em] text-teal-300">ROSE SUPPORT</span>
    </header>
    <main className="mx-auto w-full max-w-xl px-3.5 py-4">
      <AdminBrandPage />
    </main>
  </div>
);

export default RoseSupportPage;
