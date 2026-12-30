// LOCKED (owner OK, Dec 2 2026 17:35): OFFER BANNERS inside HOMEPAGE, BANNERS & DESIGN — the same banners as
// OFFERS & COUPONS (stores.offer_banners), so there is one list, not two. Big banners (1600 px wide) at the top of the
// shop's Offers page, full width on phones and computers. Own file.
import { photoSrc } from '../../lib/photoSrc';
import React, { useState } from 'react';
import { Loader2, Plus } from 'lucide-react';
import { supabase } from '../../lib/supabase';

type OB = { img: string; title?: string; link?: string };

export const OfferBannersBox: React.FC<{ storeId: string; value?: OB[] | null; upload: (id: string, f: File, max: number) => Promise<string> }> = ({ storeId, value, upload }) => {
  const [list, setList] = useState<OB[]>(value || []);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  const save = async (l: OB[]) => {
    const { error } = await supabase.from('stores').update({ offer_banners: l, updated_at: new Date().toISOString() }).eq('id', storeId);
    if (error) return setMsg(error.message);
    setList(l); setMsg('Saved. The Offers page shows these banners now.');
  };
  return (
    <div className="space-y-2 rounded-xl border border-white/[0.08] bg-[#11151E] p-3" data-testid="design-offer-banners">
      <p className="text-[11px] font-bold tracking-wider text-teal-300">OFFER BANNERS · big, top of the Offers page</p>
      <p className="text-[10.5px] text-slate-400">Size 1600 × 600. Full width on phones and computers. Up to 5; they turn one after another. Same banners as OFFERS & COUPONS.</p>
      <div className="grid grid-cols-2 gap-2 lg:grid-cols-4">
        {list.map((b, i) => (
          <div key={b.img + i} className="relative">
            <img src={photoSrc(b.img, 700)} alt="" className="aspect-[8/3] w-full bg-black/30 object-cover" />
            <button type="button" aria-label="Delete banner" onClick={() => void save(list.filter((_, j) => j !== i))} className="absolute right-1 top-1 h-6 w-6 bg-black/70 text-[11px] font-bold text-white">✕</button>
          </div>
        ))}
      </div>
      {list.length < 5 && (
        <label className="flex h-11 cursor-pointer items-center justify-center gap-1.5 border-2 border-dashed border-white/20 text-[12px] font-bold text-white">
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />} ADD OFFER BANNER
          <input type="file" accept="image/*" hidden onChange={async (e) => {
            const f = e.target.files?.[0]; e.target.value = '';
            if (!f) return;
            setBusy(true);
            try { const url = await upload(storeId, f, 1600); await save([...list, { img: url, title: '' }]); } catch (err: any) { setMsg(String(err?.message || err)); } finally { setBusy(false); }
          }} />
        </label>
      )}
      {msg && <p className="text-[12px] text-teal-200">{msg}</p>}
    </div>
  );
};
