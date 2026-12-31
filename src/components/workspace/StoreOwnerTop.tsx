import React, { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { SettingsBar } from '../settings/SettingsShell';
import { AllShopsBanner } from './AllShopsBanner';
import { openRose } from '../../lib/openRose';
import { adminAppHere, askAdminApp } from '../../lib/adminAppHere';
import { VerifiedTick } from '../site/VerifiedTick'; // 🔒 Jan 1 2027 02:04 (owner): the sign after the shop's name in its admin, when verified
import { NATIVE, STANDALONE } from '../../lib/twoDoors';

/**
 * STORE OWNER TOP (owner OK, Dec 1 2026 10:40 AM · mockup site_owner_flow_plan_v2) — own file. LOCKED.
 * The top of the website admin home, for the shop owner, the same in every admin (ROSE, the shop website, the phone
 * admin app and the demo stores):
 *  - the Gmail card with the shop's logo and SUPPORT ID → MY DETAILS (every shop detail is filled in only here)
 *  - Dec 1 11:02 AM (owner, ZatiqEasy-style): greeting + shop name + status, the shop's address (copy · open), the thin
 *    ALL SHOPS BANNER slider. ROSE SUPPORT moved into the ☰ menu (ShopSupport.tsx) — never on the home page.
 *  - 00 INSTALL ADMIN APP (phone app: ROSE logo + the shop's name). In a demo it only shows DEMO; nothing downloads.
 */
type ShopLite = { id: string; slug: string; name: string; email?: string; logo?: string; logo_url?: string; support_code?: string; verified?: boolean };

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
  const inApp = !demo && (STANDALONE || NATIVE); // 🔒 Dec 31 2026 23:58 (owner): inside an installed app (the shop's or ROSE's) there is nothing to install
  const [appHereNow, setAppHere] = useState(() => !demo && adminAppHere(store.id));
  const appHere = inApp || appHereNow;
  useEffect(() => { // asks again when the person comes back to the page (he may have deleted the app meanwhile)
    if (demo) return;
    let on = true;
    const ask = () => { if (!document.hidden) void askAdminApp(store.id, store.slug).then(() => { if (on) setAppHere(adminAppHere(store.id)); }); };
    ask(); document.addEventListener('visibilitychange', ask);
    return () => { on = false; document.removeEventListener('visibilitychange', ask); };
  }, [demo, store.id, store.slug]);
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
      {/* LOCKED (owner, Dec 1 2026 11:28 AM): greeting, then the shop's logo with its name to the right and its state — only
          a live shop says LIVE (published, not suspended, plan running). Not a button. */}
      <div className="px-1 pt-1">
        <p className="text-[12.5px] text-slate-400">{hello}</p>
        <div className="mt-1 flex items-center gap-3">
          {/* Dec 1 11:41 AM (owner): no shop logo uploaded → the logo (picture) of the Gmail they signed in with */}
          {store.logo_url || me.pic ? <img src={store.logo_url || me.pic} alt="" referrerPolicy="no-referrer" className="h-12 w-12 shrink-0 rounded-full bg-white object-contain shadow" /> : <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-white/10 text-2xl">{store.logo || '🛍️'}</span>}
          <div className="min-w-0 flex-1">
            <p className="flex min-w-0 items-center text-[21px] font-extrabold leading-tight text-white"><span className="truncate">{store.name}</span>{store.verified && <span data-testid="shop-verified" className="ml-1 inline-flex shrink-0"><VerifiedTick size={20} /></span>}</p>
            <p className={`truncate text-[11.5px] font-bold ${/^LIVE/.test(status) ? 'text-emerald-400' : 'text-amber-400'}`}>● {status}</p>
          </div>
          {/* LOCKED (owner OK, Dec 1 2026 12:24 PM): OPEN ROSE on the right of the shop's name — ROSE's logo (the same
              green ring as the top bar) with OPEN ROSE in ROSE pink. Not signed in → Gmail sign-in; first time → PERSONAL /
              STUDENT / BUSINESS, then age, then ROSE (lib/openRose.ts). The same in every admin and in the demos. */}
          <button type="button" onClick={openRose} data-testid="store-open-rose" className="flex shrink-0 flex-col items-center gap-1 rounded-2xl border border-pink-400/40 bg-[#11151E] px-2.5 pb-1.5 pt-2 active:scale-95">
            {/* 🔒 Dec 19 2026 (owner OK, one_logo_mockup: "একটা লোগো সব জায়গায়"): MY ROSE BD's logo (black rose on white),
                the same icon as 00 INSTALL ADMIN APP, instead of ROSE's face */}
            <img src="/icons/shop-admin-192.png?v=1" alt="ROSE" className="h-10 w-10 rounded-xl bg-white object-contain p-0.5 shadow" />
            <span className="text-[9.5px] font-extrabold tracking-[0.12em] text-pink-500">OPEN ROSE</span>
          </button>
        </div>
      </div>
      <div className="flex items-center gap-2 rounded-xl border border-white/[0.08] bg-[#11151E] px-3 py-2.5" data-testid="store-address">
        <span className="text-[15px]">🌐</span>
        <span className="min-w-0 flex-1 truncate text-[13px] font-semibold text-slate-100">{url.replace(/^https?:\/\//, '')}</span>
        <button type="button" aria-label="Copy" onClick={() => { void navigator.clipboard?.writeText(url).then(() => { setCopied(true); window.setTimeout(() => setCopied(false), 1500); }); }} className="text-[11px] font-bold text-teal-300">{copied ? 'COPIED' : 'COPY'}</button>
        <a href={url} target="_blank" rel="noreferrer" aria-label="Open" className="text-[11px] font-bold text-teal-300">OPEN ↗</a>
      </div>
      <AllShopsBanner demo={demo} onTab={onTab} />
      {/* Dec 1 11:15 AM (owner): MY DETAILS is in ☰ (the shop card at the top of the menu) — not repeated here */}
      {/* 🔒 Dec 18 2026 (owner): the admin app's own icon = MY ROSE BD main logo (black rose on white), same as the installed app */}
      {/* 🔒 Dec 31 2026 (owner): hidden on a phone that has the app already (lib/adminAppHere.ts) */}
      {!appHere && <SettingsBar badge="00" iconSrc="/icons/shop-admin-192.png?v=1" title="INSTALL ADMIN APP" value={demo ? 'DEMO' : 'PHONE'} onClick={install} testId="store-install-admin" />}
      {demo && <p className="px-1 text-[11px] text-slate-400">Your own shop gets this as a phone app with ROSE's logo and your shop's name.</p>}
    </div>
  );
};
