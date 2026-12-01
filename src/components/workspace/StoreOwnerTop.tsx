import React, { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { SettingsBar } from '../settings/SettingsShell';
import { RoseSupportCard } from '../admin/AdminBrandPage';

/**
 * STORE OWNER TOP (owner OK, Dec 1 2026 10:40 AM · mockup site_owner_flow_plan_v2) — own file. LOCKED.
 * The top of the website admin home, for the shop owner, the same in every admin (ROSE, the shop website, the phone
 * admin app and the demo stores):
 *  - the Gmail card with the shop's logo and SUPPORT ID → MY DETAILS (every shop detail is filled in only here)
 *  - ROSE SUPPORT (MYROSEBD.COM help) → the ROSE support page
 *  - 00 INSTALL ADMIN APP (phone app: ROSE logo + the shop's name). In a demo it only shows DEMO; nothing downloads.
 */
type ShopLite = { id: string; slug: string; name: string; email?: string; logo?: string; logo_url?: string; support_code?: string };

export const StoreOwnerTop: React.FC<{ store: ShopLite; demo: boolean; onDetails: () => void; onSupport: () => void }> = ({ store, demo, onDetails, onSupport }) => {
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
    <div className="space-y-1.5" data-testid="store-owner-top">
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
      <RoseSupportCard onOpen={onSupport} />
      <SettingsBar badge="00" iconSrc="/agents/rose.png?v=4" title="INSTALL ADMIN APP" value={demo ? 'DEMO' : 'PHONE'} onClick={install} testId="store-install-admin" />
      {demo && <p className="px-1 text-[11px] text-slate-400">Your own shop gets this as a phone app with ROSE's logo and your shop's name.</p>}
    </div>
  );
};
