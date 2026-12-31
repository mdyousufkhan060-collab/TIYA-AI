/**
 * 🔒 Dec 31 2026 23:19 (owner MD YOUSUF KHAN: after installing the admin app from the mail ROSE's big login page came; "যেন এই ইন্টারফেস না আসে"):
 * the login of a SHOP's admin, in the look of the install page (public/shop-admin.html): icon, the shop's name, one Google button. Own file.
 * Coming from the install page's Open, Google's list of Gmails opens by itself (sessionStorage rose_shop_google) and this page is not seen at all.
 */
import React, { useEffect, useRef, useState } from 'react';

export const ShopLogin: React.FC<{ light: boolean; busy: boolean; error: string; onGoogle: () => void; onOther: () => void }> = ({ light, busy, error, onGoogle, onOther }) => {
  const [name, setName] = useState('');
  const [auto] = useState(() => { try { const v = sessionStorage.getItem('rose_shop_google') === '1'; sessionStorage.removeItem('rose_shop_google'); return v; } catch { return false; } });
  const once = useRef(false);
  useEffect(() => {
    (window as unknown as { __shopBootOff?: () => void }).__shopBootOff?.(); // public/shop-boot.js
    if (auto && !once.current) { once.current = true; onGoogle(); }
    let id = ''; try { id = String(JSON.parse(localStorage.getItem('rose_pick_store') || 'null')?.id || ''); } catch { /* ignore */ } // only read: the admin takes it after the login (utils/pickStore.ts)
    if (/^[0-9a-f-]{36}$/i.test(id)) void fetch(`/api/admin-manifest?i=${id}`).then((r) => (r.ok ? r.json() : null)).then((m: { name?: string } | null) => { if (m?.name) setName(m.name); }).catch(() => undefined);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const ink = light ? '#14141a' : '#ffffff', mute = light ? '#5f6270' : '#b9bac4';
  const wait = auto && busy && !error;
  return (
    <div data-testid="shop-login" className="fixed inset-0 z-[60] flex items-center justify-center overflow-y-auto p-6 text-center" style={{ background: light ? '#ffffff' : '#111114', color: ink, fontFamily: '"Noto Sans Bengali","Hind Siliguri",system-ui,sans-serif' }}>
      <div className="w-full max-w-[400px]">
        <img src="/icons/shop-admin-512.png?v=1" alt="MY ROSE BD" width={118} height={118} className="mx-auto mb-[18px] bg-white" style={{ borderRadius: 29, border: '1px solid #e4e4ea', boxShadow: '0 10px 28px rgba(0,0,0,.18)' }} />
        <h1 className="text-[27px] font-extrabold leading-tight">{name || 'আপনার দোকান'}</h1>
        <p className="mt-1 text-[16.5px]" style={{ color: mute }}>{wait ? 'Google খুলছে…' : 'দোকানের Gmail দিয়ে ঢুকুন'}</p>
        {!wait && (
          <>
            <button type="button" onClick={onGoogle} disabled={busy} data-testid="shop-google" className="mt-[30px] flex h-[62px] w-full items-center justify-center gap-3 border-[1.5px] text-[19px] font-bold disabled:opacity-60" style={{ borderRadius: 31, borderColor: light ? '#c9cbd3' : '#ffffff', background: '#ffffff', color: '#1f1f1f' }}>
              <img src="/brand/google.svg" alt="" className="h-6 w-6" /> {busy ? 'একটু অপেক্ষা করুন' : 'Google দিয়ে ঢুকুন'}
            </button>
            {error && <p role="alert" className="mt-4 text-[15px] font-semibold text-[#d01f3c]">{error}</p>}
            <button type="button" onClick={onOther} data-testid="shop-other" className="mt-6 px-3 py-2 text-[15.5px] font-semibold" style={{ color: mute }}>পাসওয়ার্ড দিয়ে ঢুকব</button>
          </>
        )}
      </div>
    </div>
  );
};
