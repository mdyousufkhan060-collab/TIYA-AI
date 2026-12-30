import { photoSrc } from '../../lib/photoSrc';
import React, { useEffect, useMemo, useState } from 'react';
import { supabase } from '../../lib/supabase';
import type { Draft } from './IncompleteOrders';

/**
 * 🔒 Dec 24 2026 (owner OK 22:52, Incomplete-orders-mockup): 3.2 INCOMPLETE ORDERS on a computer. Own file.
 * Numbers on top (waiting, money in carts, contacted, today) · search · a real table with product pictures · the customer's
 * details open on the right. The phone keeps its own look (IncompleteOrders.tsx). Same in every shop admin.
 */
const box: React.CSSProperties = { borderRadius: 0 };
const card = 'border border-white/[0.08] bg-[#11151E]';

export const IncompleteWide: React.FC<{
  storeId: string; rows: Draft[]; list: Draft[]; loaded: boolean; note: string; openId: string; onOpen: (id: string) => void;
  when: string; onWhen: (k: 'all' | 'today' | '7' | '30') => void; detail: React.ReactNode;
  tk: (n: number) => string; ago: (s: string) => string; phoneText: (p: string) => string;
}> = ({ storeId, rows, list, loaded, note, openId, onOpen, when, onWhen, detail, tk, ago, phoneText }) => {
  const [q, setQ] = useState('');
  const [pics, setPics] = useState<Record<string, { img: string; emoji: string }>>({});
  const names = useMemo(() => [...new Set(rows.flatMap((r) => (r.items || []).map((i) => i.name)))].slice(0, 200).sort(), [rows]);
  const key = names.join('|');
  useEffect(() => {
    if (!names.length) return;
    void supabase.from('store_products').select('name,images,emoji').eq('store_id', storeId).in('name', names).then(({ data }) => {
      const m: Record<string, { img: string; emoji: string }> = {};
      ((data as Array<{ name: string; images: string[] | null; emoji?: string | null }>) || []).forEach((p) => { m[p.name] = { img: (p.images || [])[0] || '', emoji: p.emoji || '' }; });
      setPics(m);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [storeId, key]);
  const s = q.trim().toLowerCase();
  const digits = s.replace(/\D/g, '');
  const shown = s ? list.filter((r) => (r.name || '').toLowerCase().includes(s) || (digits.length > 2 && r.phone.includes(digits)) || (r.items || []).some((i) => i.name.toLowerCase().includes(s))) : list;
  const day0 = new Date(new Date().setHours(0, 0, 0, 0)).getTime();
  const called = rows.filter((r) => r.contacted_at).length;
  const stat = (t: string, v: string, d: string) => (
    <div className={`${card} px-4 py-3.5`} style={box}><p className="text-[12.5px] text-slate-400">{t}</p><p className="mt-1 text-[23px] font-extrabold leading-tight text-white">{v}</p><p className="text-[12px] text-slate-400">{d}</p></div>
  );
  const th = 'px-3 py-2.5 text-left text-[11px] font-bold tracking-wider text-slate-400';
  return (
    <div className="grid items-start gap-4" style={{ gridTemplateColumns: openId ? 'minmax(0,1fr) 350px' : 'minmax(0,1fr)' }} data-testid="incomplete-wide">
      <div className="min-w-0 space-y-3">
        <div><h2 className="flex items-center gap-2.5 text-[23px] font-extrabold text-white">Incomplete orders <span className="bg-amber-500 px-2 py-0.5 text-[13px] text-black">{rows.length}</span></h2>
          <p className="mt-1 text-[13px] text-slate-400">Typed name / mobile at checkout but did not press Confirm. Call them, many still want to buy.</p></div>
        <div className="grid grid-cols-4 gap-3">
          {stat('Waiting', String(rows.length - called), 'not called yet')}
          {stat('Money in carts', tk(rows.reduce((a, r) => a + Number(r.total || 0), 0)), `${rows.length} cart${rows.length === 1 ? '' : 's'}`)}
          {stat('Contacted', String(called), `of ${rows.length}`)}
          {stat('Today', String(rows.filter((r) => new Date(r.updated_at).getTime() >= day0).length), 'new carts')}
        </div>
        <div className="flex items-center gap-2">
          {([['all', 'All'], ['today', 'Today'], ['7', '7 days'], ['30', '30 days']] as const).map(([k, t]) => (
            <button key={k} type="button" onClick={() => onWhen(k)} className={`border px-3.5 py-2 text-[12.5px] font-bold ${when === k ? 'text-white' : 'border-white/15 text-slate-300'}`} style={when === k ? { background: '#e11d48', borderColor: '#e11d48' } : undefined}>{t}</button>
          ))}
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search name, phone, product" aria-label="Search" className="ml-auto h-10 w-[260px] border border-white/15 bg-transparent px-3 text-[13px] text-white" data-testid="incomplete-search" />
        </div>
        {note && <p className="text-[12.5px] font-bold text-emerald-300">{note}</p>}
        <div className={`${card} overflow-x-auto`}>
          <table className="w-full border-collapse">
            <thead><tr className="border-b border-white/[0.08]"><th className={th}>CUSTOMER</th><th className={th}>WANTED</th><th className={th}>TOTAL</th><th className={th}>WHEN</th><th className={th}>STATUS</th><th className={th} aria-label="Call" /></tr></thead>
            <tbody>
              {shown.map((d) => (
                <tr key={d.id} tabIndex={0} onClick={() => onOpen(openId === d.id ? '' : d.id)} onKeyDown={(e) => { if (e.key === 'Enter') onOpen(d.id); }} data-testid="incomplete-row"
                  className="cursor-pointer border-b border-white/[0.08] last:border-b-0" style={openId === d.id ? { background: 'rgba(225,29,72,.09)', boxShadow: 'inset 3px 0 0 #e11d48' } : undefined}>
                  <td className="px-3 py-3">{d.name ? <b className="text-[14px] text-white">{d.name}</b> : <i className="text-[13px] text-slate-400">No name given</i>}<span className="block text-[12.5px] text-slate-400">{phoneText(d.phone)}</span></td>
                  <td className="px-3 py-3"><span className="flex gap-1.5">{(d.items || []).slice(0, 3).map((i, n) => {
                    const p = pics[i.name];
                    return p?.img ? <img key={n} src={photoSrc(p.img, 120)} alt={i.name} title={i.name} loading="lazy" className="h-10 w-10 border border-white/[0.12] object-cover" /> : <span key={n} title={i.name} className="grid h-10 w-10 place-items-center border border-white/[0.12] text-[18px] text-white">{p?.emoji || i.name.charAt(0)}</span>;
                  })}{(d.items || []).length > 3 && <span className="self-center text-[12px] text-slate-400">+{(d.items || []).length - 3}</span>}</span></td>
                  <td className="whitespace-nowrap px-3 py-3 text-[14px] font-bold text-white">{tk(Number(d.total || 0))}</td>
                  <td className="whitespace-nowrap px-3 py-3 text-[12.5px] text-slate-400">{ago(d.updated_at)}</td>
                  <td className="whitespace-nowrap px-3 py-3"><span className="px-2 py-1 text-[11px] font-bold" style={d.contacted_at ? { background: '#d1fae5', color: '#047857' } : { background: '#fef3c7', color: '#92400e' }}>{d.contacted_at ? 'CONTACTED ✓' : 'WAITING'}</span></td>
                  <td className="px-3 py-3 text-right"><a href={`tel:${d.phone}`} onClick={(e) => e.stopPropagation()} className="inline-block bg-emerald-600 px-3.5 py-2 text-[12px] font-bold text-white">CALL</a></td>
                </tr>
              ))}
            </tbody>
          </table>
          {loaded && !shown.length && <p className="p-5 text-[13px] text-slate-400">{rows.length ? 'Nothing found.' : 'No incomplete orders.'}</p>}
        </div>
      </div>
      {openId && <aside className="sticky top-3 space-y-2.5">{detail}</aside>}
    </div>
  );
};
