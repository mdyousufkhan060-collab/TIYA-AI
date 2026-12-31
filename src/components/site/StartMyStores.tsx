import React, { useEffect, useState } from 'react';
import { SignedInAs } from './GoogleAccount';
import { rememberPickedStore } from '../../utils/pickStore';

/**
 * START · MY WEBSITES (owner, Dec 1 2026, mockup start_page_existing_gmail_mockup) — own file. LOCKED.
 * After Continue with Google on /start, a Gmail that already has websites sees them all here. OPEN goes straight
 * to that website's admin, already signed in (same Gmail, no second login). With only one website and a fresh
 * Google login, it opens by itself in 3 seconds (STAY HERE stops it). TAKE ANOTHER WEBSITE starts a brand-new
 * website under the same Gmail (empty form, new design, new name).
 */
export type MyStore = { id: string; slug: string; name: string; template: string; subdomain_ready?: boolean; custom_domain?: string | null; domain_ready?: boolean };

export function storeAddress(s: MyStore): string {
  if (s.custom_domain && s.domain_ready) return s.custom_domain;
  if (s.subdomain_ready) return `${s.slug}.myrosebd.com`;
  return `myrosebd.com/shop/${s.slug}`;
}

export default function StartMyStores({ list, email, autoGo, onAnother }: { list: MyStore[]; email: string; autoGo: boolean; onAnother: () => void }) {
  const [left, setLeft] = useState(autoGo && list.length === 1 ? 3 : 0);
  const open = (s: MyStore) => {
    rememberPickedStore(s.id);
    window.location.href = '/shop-door?open=store'; // 🔒 Dec 31 2026: not /app, which the ROSE Android app takes over
  };
  useEffect(() => {
    if (!left) return;
    const t = window.setTimeout(() => {
      if (left <= 1) open(list[0]);
      else setLeft(left - 1);
    }, 1000);
    return () => window.clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [left]);

  return (
    <div className="mx-auto max-w-[760px] border-[1.5px] border-[#f3b8cf] bg-white" data-testid="start-my-stores">
      <div className="bg-[linear-gradient(120deg,#e5337f,#a3134f)] px-[18px] py-3.5 text-white">
        <p className="text-[11px] font-bold tracking-[0.2em] opacity-90">WELCOME BACK</p>
        <p className="text-[19px] font-extrabold">আপনার ওয়েবসাইট</p>
        <p className="truncate text-[12.5px] opacity-90">{email}</p>
      </div>
      <div className="space-y-2.5 p-[18px]">
        {list.map((s) => (
          <div key={s.id} className="flex items-center gap-3 border-[1.5px] border-[#f3b8cf] bg-[#fff6f9] p-3">
            <div className="min-w-0 flex-1">
              <p className="truncate text-[15px] font-extrabold text-[#6d0f3f]">{s.name}</p>
              <p className="truncate text-[12.5px] text-[#6b5160]">{storeAddress(s)}</p>
            </div>
            <button type="button" onClick={() => open(s)} className="shrink-0 bg-[#6d0f3f] px-4 py-2.5 text-[13.5px] font-extrabold tracking-wide text-white hover:bg-[#8a1450]" data-testid="start-open-store">OPEN</button>
          </div>
        ))}
        {left > 0 && (
          <div className="flex items-center gap-2 border-l-4 border-[#e5337f] bg-[#fde3ed] px-3 py-2.5 text-[13px]">
            <span className="flex-1">{left} সেকেন্ডে নিজে থেকেই অ্যাডমিন খুলবে — আবার লগইন লাগবে না।</span>
            <button type="button" onClick={() => setLeft(0)} className="shrink-0 text-[12.5px] font-extrabold text-[#e5337f]">STAY HERE</button>
          </div>
        )}
        <button type="button" onClick={() => { setLeft(0); onAnother(); }} className="flex h-[52px] w-full items-center justify-center border-2 border-dashed border-[#e5337f] bg-white text-[15px] font-extrabold text-[#6d0f3f] hover:bg-[#fde3ed]" data-testid="start-another">
          + TAKE ANOTHER WEBSITE
        </button>
        <p className="text-center text-[12px] text-[#6b5160]">নতুন ডিজাইন, নতুন নাম — একদম নতুন করে শুরু, একই Gmail দিয়ে</p>
        <SignedInAs email={email} back="/start" />
      </div>
    </div>
  );
}
