import React, { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { SettingsBar } from '../settings/SettingsShell';
import { AllShopsBanner } from './AllShopsBanner';

/**
 * STORE OWNER TOP (owner OK, Dec 1 2026 10:40 AM · mockup site_owner_flow_plan_v2) — own file. LOCKED.
 * The top of the website admin home, for the shop owner, the same in every admin (ROSE, the shop website, the phone
 * admin app and the demo stores):
 *  - the Gmail card with the shop's logo and SUPPORT ID → MY DETAILS (every shop detail is filled in only here)
 *  - Dec 1 11:02 AM (owner, ZatiqEasy-style): greeting + shop name + status, the shop's address (copy · open), the thin
 *    ALL SHOPS BANNER slider. ROSE SUPPORT moved into the ☰ menu (ShopSupport.tsx) — never on the home page.
 *  - 00 INSTALL ADMIN APP (phone app: ROSE logo + the shop's name). In a demo it only shows DEMO; nothing downloads.
 */
type ShopLite = { id: string; slug: string; name: string; email?: string; logo?: string; logo_url?: string; support_code?: string };

export const StoreOwnerTop: React.FC<{ store: ShopLite; demo: boolean; url: string; status: string; onDetails: () => void; onTab: (tab: string) => void }> = ({ store, demo, url, status, onDetails, onTab }) => {
  const [copied, setCopied] = useState(false);
  const h = new Date().getHours();
  const hello = h < 12 ? 'Good morning,' : h < 17 ? 'Good afternoon,' : 'Good evening,';
  const [me, setMe] = useState<{ email: string; pic: string }>({ email: demo ? 'demo@myrosebd.com' : store.email || '', pic: '' });
  useEffect(() => {
    if (demo) return;
    void supabase.auth.getUser().then(({ data }) => {
      const md = (data.user?.user_metadata || {}) as Record<string, string>;
      setMe({ email: data.user?.email || store.email || '', pic: md.avatar_url || md.picture || '' });
    });
  }, [demo, store.email]);
  const sid = demo ? 'RS-DEMO' : store.support_code || '';
  const install = () => {
    if (demo) return;
    const path = `/shop-admin.html?s=${encodeURIComponent(store.slug)}`;
    // inside the ROSE Android app only Chrome can install it
    if ((window as unknown as { TiyaNative?: unknown }).TiyaNative) window.location.href = `intent://www.myrosebd.com${path}#Intent;scheme=https;package=com.android.chrome;S.browser_fallback_url=${encodeURIComponent('https://www.myrosebd.com' + path)};end`;
    else window.location.href = path;
  };
  return (
    <div className="space-y-2" data-testid="store-owner-top">
      <div className="flex items-center gap-3 px-1 pt-1">
        <div className="min-w-0 flex-1">
          <p className="text-[12.5px] text-slate-400">{hello}</p>
          <p className="truncate text-[22px] font-extrabold leading-tight text-white">{store.name}</p>
          <p className="truncate text-[11.5px] font-bold text-emerald-400">● {status}</p>
        </div>
        {store.logo_url ? <img src={store.logo_url} alt="" className="h-14 w-14 shrink-0 rounded-full bg-white object-contain shadow-lg" /> : <span className="grid h-14 w-14 shrink-0 place-items-center rounded-full bg-white/10 text-2xl">{store.logo || '🛍️'}</span>}
      </div>
      <div className="flex items-center gap-2 rounded-xl border border-white/[0.08] bg-[#11151E] px-3 py-2.5" data-testid="store-address">
        <span className="text-[15px]">🌐</span>
        <span className="min-w-0 flex-1 truncate text-[13px] font-semibold text-slate-100">{url.replace(/^https?:\/\//, '')}</span>
        <button type="button" aria-label="Copy" onClick={() => { void navigator.clipboard?.writeText(url).then(() => { setCopied(true); window.setTimeout(() => setCopied(false), 1500); }); }} className="text-[11px] font-bold text-teal-300">{copied ? 'COPIED' : 'COPY'}</button>
        <a href={url} target="_blank" rel="noreferrer" aria-label="Open" className="text-[11px] font-bold text-teal-300">OPEN ↗</a>
      </div>
      <AllShopsBanner demo={demo} onTab={onTab} />
      <button type="button" onClick={onDetails} data-testid="store-my-details" className="flex h-14 w-full items-center gap-2.5 rounded-xl border border-white/[0.08] bg-[#11151E] px-3 text-left">
        {store.logo_url ? (
          <img src={store.logo_url} alt="" className="h-10 w-10 shrink-0 rounded-full bg-white object-contain" />
        ) : me.pic ? (
          <img src={me.pic} alt="" referrerPolicy="no-referrer" className="h-10 w-10 shrink-0 rounded-full object-cover" />
        ) : (
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-teal-600 text-lg">{store.logo || (me.email || '?').charAt(0).toUpperCase()}</span>
        )}
        <span className="min-w-0 flex-1">
          <span className="block truncate text-[13px] font-bold text-slate-100">{me.email || store.name}</span>
          <span className="block text-[10.5px] text-slate-400">{sid ? <>ID <b className="font-mono tracking-wider text-teal-300">{sid}</b> · MY DETAILS</> : 'MY DETAILS'}</span>
        </span>
        <span className="text-base text-slate-500">›</span>
      </button>
      <SettingsBar badge="00" iconSrc="/agents/rose.png?v=4" title="INSTALL ADMIN APP" value={demo ? 'DEMO' : 'PHONE'} onClick={install} testId="store-install-admin" />
      {demo && <p className="px-1 text-[11px] text-slate-400">Your own shop gets this as a phone app with ROSE's logo and your shop's name.</p>}
    </div>
  );
};
