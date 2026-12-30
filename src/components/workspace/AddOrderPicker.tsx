/**
 * LOCKED (owner MD YOUSUF KHAN, Dec 2 2026 13:54): ADD ORDER › ＋ ADD PRODUCT — every product of the shop in one list
 * (search, category tabs, picture, price, stock). Tap a product → choose how many (and size / colour) → ADD.
 * Out of stock cannot be chosen. Own file; AddOrderForm only opens it.
 */
import { photoSrc } from '../../lib/photoSrc';
import React, { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, Minus, Plus, Search } from 'lucide-react';
import { supabase } from '../../lib/supabase';

export type PickP = { id: string; name: string; price: number; stock: number | null; emoji: string; images: string[]; options: string[]; options_label: string; active: boolean; category_id?: string | null };
export type PickLine = { p: PickP; q: number; opt: string };

const tk = (n: number) => `${Math.round(n).toLocaleString('en-IN')} Tk`;
const out = (p: PickP) => p.stock !== null && p.stock !== undefined && Number(p.stock) <= 0;

export const AddOrderPicker: React.FC<{ storeId: string; prods: PickP[]; onBack: () => void; onAdd: (lines: PickLine[]) => void }> = ({ storeId, prods, onBack, onAdd }) => {
  const [q, setQ] = useState('');
  const [cat, setCat] = useState('');
  const [cats, setCats] = useState<Array<{ id: string; name: string }>>([]);
  const [sel, setSel] = useState<Record<string, { q: number; opt: string }>>({});
  useEffect(() => {
    void supabase.from('store_categories').select('id,name').eq('store_id', storeId).order('sort').then(({ data }) => setCats((data as Array<{ id: string; name: string }>) || []));
  }, [storeId]);
  const list = useMemo(() => {
    const t = q.trim().toLowerCase();
    return prods.filter((p) => (!cat || p.category_id === cat) && (!t || p.name.toLowerCase().includes(t)));
  }, [prods, q, cat]);
  const chosen = prods.filter((p) => sel[p.id]);
  const sum = chosen.reduce((a, p) => a + Number(p.price) * sel[p.id].q, 0);
  const tap = (p: PickP) => {
    if (out(p)) return;
    setSel((s) => {
      const n = { ...s };
      if (n[p.id]) delete n[p.id];
      else n[p.id] = { q: 1, opt: p.options?.[0] || '' };
      return n;
    });
  };
  const setQty = (id: string, d: number, max: number | null) => setSel((s) => ({ ...s, [id]: { ...s[id], q: Math.max(1, Math.min(max && max > 0 ? max : 999, s[id].q + d)) } }));
  const chip = (on: boolean) => `shrink-0 border px-2.5 py-1 text-[11px] font-bold ${on ? 'border-[#1b3a6b] bg-[#1b3a6b] text-white' : 'border-white/15 text-slate-300'}`;

  return (
    <div className="space-y-2 pb-20" data-testid="add-order-picker">
      <button type="button" onClick={onBack} className="flex items-center gap-1 px-1 text-[11px] font-bold tracking-wider text-teal-400">
        <ArrowLeft className="h-3.5 w-3.5" /> NEW ORDER
      </button>
      <p className="px-1 text-[15px] font-extrabold text-white">ADD PRODUCT</p>
      <div className="relative">
        <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-500" />
        <input className="w-full border border-white/10 bg-black/30 px-3 py-2 pl-9 text-sm text-white" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search product…" />
      </div>
      {cats.length > 0 && (
        <div className="flex gap-1.5 overflow-x-auto pb-1 [scrollbar-width:none]">
          <button type="button" className={chip(!cat)} onClick={() => setCat('')}>ALL {prods.length}</button>
          {cats.map((c) => <button key={c.id} type="button" className={chip(cat === c.id)} onClick={() => setCat(c.id)}>{c.name}</button>)}
        </div>
      )}
      {list.length === 0 && <p className="px-1 text-[12px] text-slate-400">No product found.</p>}
      {list.map((p) => {
        const s = sel[p.id];
        const o = out(p);
        return (
          <div key={p.id} className={`border bg-[#11151E] p-2 ${s ? 'border-emerald-500' : 'border-white/[0.08]'} ${o ? 'opacity-50' : ''}`}>
            <button type="button" disabled={o} onClick={() => tap(p)} className="flex w-full items-center gap-2 text-left">
              {p.images?.[0] ? <img src={photoSrc(p.images[0], 120)} alt="" className="h-11 w-11 shrink-0 object-cover" /> : <span className="grid h-11 w-11 shrink-0 place-items-center bg-white/10 text-xl">{p.emoji || '📦'}</span>}
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[13px] font-bold text-white">{p.name}</span>
                <span className="block text-[11px] text-slate-400">{tk(p.price)}{p.stock !== null && p.stock !== undefined ? ` · stock ${p.stock}` : ''}{p.active ? '' : ' · hidden'}</span>
              </span>
              {o ? <span className="text-[10.5px] font-extrabold text-rose-400">OUT</span> : s ? <span className="text-[10.5px] font-extrabold text-emerald-400">✓</span> : <span className="text-[10.5px] font-extrabold text-teal-300">ADD</span>}
            </button>
            {s && (
              <div className="mt-2 space-y-1.5 border-t border-white/[0.06] pt-2">
                <div className="flex items-center gap-2">
                  <span className="flex-1 text-[11.5px] text-slate-300">How many</span>
                  <button type="button" aria-label="Less" onClick={() => setQty(p.id, -1, p.stock)} className="grid h-8 w-8 place-items-center border border-white/15 text-white"><Minus className="h-3.5 w-3.5" /></button>
                  <span className="w-7 text-center text-[14px] font-bold text-white">{s.q}</span>
                  <button type="button" aria-label="More" onClick={() => setQty(p.id, 1, p.stock)} className="grid h-8 w-8 place-items-center border border-white/15 text-white"><Plus className="h-3.5 w-3.5" /></button>
                </div>
                {p.options?.length > 0 && (
                  <div className="flex flex-wrap gap-1">
                    <span className="w-full text-[10.5px] font-bold tracking-wider text-slate-400">{(p.options_label || 'OPTION').toUpperCase()}</span>
                    {p.options.map((op) => <button key={op} type="button" className={chip(s.opt === op)} onClick={() => setSel((x) => ({ ...x, [p.id]: { ...x[p.id], opt: op } }))}>{op}</button>)}
                  </div>
                )}
              </div>
            )}
          </div>
        );
      })}
      <div className="fixed inset-x-0 bottom-0 z-10 border-t border-white/10 bg-[#0B0E14] p-2 pb-[max(8px,env(safe-area-inset-bottom))] lg:static lg:border-0 lg:bg-transparent lg:p-0">
        <button type="button" disabled={!chosen.length} onClick={() => onAdd(chosen.map((p) => ({ p, q: sel[p.id].q, opt: sel[p.id].opt })))}
          data-testid="picker-add" className="h-11 w-full bg-emerald-600 text-[13px] font-extrabold tracking-wide text-white disabled:opacity-50">
          {chosen.length ? `ADD ${chosen.length} PRODUCT${chosen.length > 1 ? 'S' : ''} · ${tk(sum)}` : 'CHOOSE A PRODUCT'}
        </button>
      </div>
    </div>
  );
};
