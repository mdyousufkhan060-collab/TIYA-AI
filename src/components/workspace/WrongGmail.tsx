/** Dec 28 2026 22:55 (owner): the admin app of one shop, opened with a Gmail that is not of that shop, showed "make your own store" and people were lost.
 *  Now one card says so and lets them come in with the right Gmail. Own file, shown by StorePanel only when the link named a shop. */
import React, { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';

export const WrongGmail: React.FC<{ shop: string; onNew: () => void }> = ({ shop, onNew }) => {
  const [mail, setMail] = useState(''), [busy, setBusy] = useState(false);
  useEffect(() => { void supabase.auth.getUser().then(({ data }) => setMail(data.user?.email || '')); }, []);
  const other = async () => { setBusy(true); await supabase.auth.signOut({ scope: 'local' }); window.location.href = `/shop-door?open=store${shop ? `&store=${encodeURIComponent(shop)}` : ''}`; };
  return (
    <div className="fixed inset-0 z-[60] grid place-items-center bg-[#f3f5f9] p-5" data-testid="wrong-gmail">
      <div className="w-full max-w-[420px] border border-[#e3e3e8] bg-white p-6 text-center">
        <img src="/icons/shop-admin-192.png?v=1" alt="" className="mx-auto h-16 w-16 object-contain" />
        <p className="mt-3 font-['Hind_Siliguri'] text-[19px] font-bold leading-snug text-[#111]">{shop ? 'এই Gmail দিয়ে এই দোকানের অ্যাডমিন খোলা যায় না' : 'এই Gmail-এ কোনো দোকান নেই'}</p>
        <p className="mt-2 break-all text-[14px] text-[#555]">{mail}</p>
        <p className="mt-2 font-['Hind_Siliguri'] text-[14.5px] text-[#555]">দোকানের মালিক বা স্টাফের Gmail দিয়ে ঢুকুন।</p>
        <button type="button" disabled={busy} onClick={() => void other()} className="mt-5 h-12 w-full bg-[#e11d48] text-[15px] font-bold text-white disabled:opacity-60">USE ANOTHER GMAIL</button>
        <button type="button" onClick={onNew} className="mt-2 h-11 w-full border border-[#d4d4da] text-[14px] font-bold text-[#111]">MAKE A NEW SHOP</button>
      </div>
    </div>
  );
};
