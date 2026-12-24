import React, { useCallback, useEffect, useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useBackHandler } from '../../lib/backStack';
import { AddOrderForm, type OrderPrefill } from './AddOrderForm';
import { IncompleteWide } from './IncompleteWide'; // 🔒 Dec 24 2026: the computer look

/**
 * 🔒 Dec 21 2026 (owner OK, incomplete_orders_mockup): 03 ORDERS › 3.2 INCOMPLETE ORDERS.
 * Customers who typed their name / mobile / e-mail at checkout but left without pressing Confirm
 * (store_checkout_drafts, saved by store-app.js). List only — nothing is typed or changed here except:
 *   📞 CALL / WhatsApp, MARK CONTACTED (turns CONTACTED ✓), CREATE ORDER (opens ADD ORDER filled in; when saved the
 *   order is in ALL ORDERS and the row leaves by itself — the same database trigger that removes it when the
 *   customer orders with that number). Same in demo shops, customers' own admin and the admin inside ROSE.
 */
type Item = { name: string; q: number; opt?: string; price?: number };
export type Draft = {
  id: string; phone: string; name: string; district: string; address: string; items: Item[]; total: number;
  email?: string; gmail?: string; contacted_at?: string | null; updated_at: string; created_at?: string;
};
type StoreLite = { id: string; delivery_inside: number; delivery_outside: number; pay_numbers?: Record<string, string> };

const tk = (n: number) => `${Math.round(n).toLocaleString('en-IN')} ৳`;
const dateText = (s: string) => new Date(s).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
const timeText = (s: string) => new Date(s).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
const ago = (s: string) => {
  const m = Math.max(0, Math.round((Date.now() - new Date(s).getTime()) / 60000));
  if (m < 1) return 'just now';
  if (m < 60) return `${m} min ago`;
  if (m < 24 * 60) return `${Math.round(m / 60)} h ago`;
  const d = Math.round(m / 1440);
  return d === 1 ? 'Yesterday' : `${d} days ago`;
};
const phoneText = (p: string) => (p.length === 11 ? `${p.slice(0, 5)}-${p.slice(5)}` : p);
const DAY = 864e5;
const card = 'border border-white/[0.08] bg-[#11151E]';

const Field: React.FC<{ k: string; v?: string }> = ({ k, v }) => (
  <div className="flex items-start justify-between gap-3 border-b border-white/[0.08] px-3 py-2.5 text-[13px] last:border-b-0">
    <span className="flex-none text-slate-400">{k}</span>
    {v ? <b className="min-w-0 break-words text-right text-white">{v}</b> : <i className="text-right text-slate-500">Not given</i>}
  </div>
);

export const IncompleteOrders: React.FC<{ store: StoreLite; readOnly?: boolean; onCreated?: (no: number) => void }> = ({ store, readOnly, onCreated }) => {
  const [rows, setRows] = useState<Draft[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [when, setWhen] = useState<'all' | 'today' | '7' | '30'>('all');
  const [openId, setOpenId] = useState('');
  const [creating, setCreating] = useState<Draft | null>(null);
  const [note, setNote] = useState('');

  const load = useCallback(() => {
    void supabase.from('store_checkout_drafts').select('*').eq('store_id', store.id).order('updated_at', { ascending: false }).limit(300)
      .then(({ data }) => { setRows((data as Draft[]) || []); setLoaded(true); });
  }, [store.id]);
  useEffect(() => { load(); }, [load]);
  // phone / browser back: the order form → the details → the list (one rule for the whole app, backStack.ts)
  useBackHandler(Boolean(openId) && !creating, () => setOpenId(''), 11);
  useBackHandler(Boolean(creating), () => setCreating(null), 12);

  const markContacted = async (d: Draft) => {
    const on = !d.contacted_at;
    const { data, error } = await supabase.rpc('draft_mark_contacted', { p_id: d.id, p_on: on });
    if (error) { setNote('Could not save. Please try again.'); return; }
    const t = (data as string | null) ?? (on ? new Date().toISOString() : null);
    setRows((rs) => rs.map((r) => (r.id === d.id ? { ...r, contacted_at: t } : r)));
  };

  if (creating) {
    const pre: OrderPrefill = { name: creating.name, phone: creating.phone, district: creating.district, address: creating.address, items: creating.items || [] };
    return (
      <AddOrderForm
        store={store}
        prefill={pre}
        onClose={() => setCreating(null)}
        onSaved={(no) => {
          // a website trigger removes the draft of this phone; remove it here too (the demo has no trigger)
          void supabase.from('store_checkout_drafts').delete().eq('id', creating.id).then(() => undefined);
          setCreating(null); setOpenId(''); load();
          if (onCreated) onCreated(no); else setNote(no ? `Order #${no} created — it is in All orders now.` : 'Order created — it is in All orders now.');
        }}
      />
    );
  }

  const since = when === 'today' ? new Date(new Date().setHours(0, 0, 0, 0)).getTime() : when === '7' ? Date.now() - 7 * DAY : when === '30' ? Date.now() - 30 * DAY : 0;
  const list = rows.filter((r) => new Date(r.updated_at).getTime() >= since);
  const open = rows.find((r) => r.id === openId) || null;

  const detail = (d: Draft) => (
    <div className="space-y-2.5" data-testid="incomplete-detail">
      <div className="flex items-center gap-2 border border-amber-500/50 bg-amber-500/10 px-3 py-2 text-[12.5px] text-amber-100">
        <span>⏳</span>
        <span><b>INCOMPLETE</b> · did not press Confirm · {dateText(d.updated_at)} {timeText(d.updated_at)}</span>
      </div>
      <div className={card}>
        <p className="border-b border-white/[0.08] px-3 py-2 text-[11px] font-extrabold tracking-wider text-slate-400">CUSTOMER</p>
        <Field k="Name" v={d.name} />
        <Field k="Mobile" v={phoneText(d.phone)} />
        <div className="flex gap-2 border-b border-white/[0.08] px-3 py-2.5">
          <a href={`tel:${d.phone}`} className="flex-1 bg-emerald-600 py-2.5 text-center text-[13px] font-extrabold text-white" data-testid="incomplete-call">📞 CALL NOW</a>
          <a href={`https://wa.me/88${d.phone}`} target="_blank" rel="noreferrer" style={{ background: '#128c4a' }} className="flex-1 py-2.5 text-center text-[13px] font-extrabold text-white">WhatsApp</a>
        </div>
        <Field k="Login Gmail" v={d.gmail} />
        <Field k="Email" v={d.email} />
        <Field k="Address" v={d.address} />
        <Field k="District" v={d.district} />
      </div>
      <div className={card}>
        <p className="border-b border-white/[0.08] px-3 py-2 text-[11px] font-extrabold tracking-wider text-slate-400">WANTED TO ORDER ({(d.items || []).length})</p>
        {(d.items || []).map((i, n) => (
          <div key={n} className="flex items-center gap-3 border-b border-white/[0.08] px-3 py-2.5">
            <div className="min-w-0 flex-1">
              <p className="truncate text-[13.5px] font-bold text-white">{i.name}{i.opt ? ` (${i.opt})` : ''}</p>
              <p className="text-[11.5px] text-slate-400">Qty {i.q}{i.price ? ` × ${tk(Number(i.price))}` : ''}</p>
            </div>
            {i.price ? <b className="text-[13.5px] text-white">{tk(Number(i.price) * Number(i.q || 1))}</b> : null}
          </div>
        ))}
        <div className="flex justify-between px-3 py-2.5 text-[14.5px] font-extrabold text-white"><span>Cart total</span><span>{tk(Number(d.total || 0))}</span></div>
      </div>
      <p className="px-1 text-[11.5px] text-slate-400">Delivery charge and payment were not chosen yet. When this number orders on the website, it leaves this list by itself.</p>
      {!readOnly && (
        <div className="space-y-2">
          <button type="button" onClick={() => void markContacted(d)} data-testid="incomplete-contacted"
            className={`w-full border py-2.5 text-[13px] font-extrabold ${d.contacted_at ? 'border-emerald-500 bg-emerald-600 text-white' : 'border-white/20 text-white'}`}>
            {d.contacted_at ? `CONTACTED ✓ · ${dateText(d.contacted_at)} ${timeText(d.contacted_at)}` : 'MARK CONTACTED'}
          </button>
          <button type="button" onClick={() => setCreating(d)} data-testid="incomplete-create"
            style={{ background: '#e11d48' }} className="w-full py-3 text-[14px] font-extrabold text-white">＋ CREATE ORDER</button>
        </div>
      )}
    </div>
  );

  const listView = (
    <div className="space-y-2" data-testid="incomplete-list">
      <div className="flex items-center gap-2 px-1">
        <h2 className="text-[17px] font-extrabold text-white">Incomplete orders</h2>
        <span className="bg-amber-500 px-1.5 py-0.5 text-[11px] font-extrabold text-black">{rows.length}</span>
      </div>
      <p className="px-1 text-[12px] text-slate-400">Typed name / mobile at checkout but did not press Confirm. Call them — many still want to buy.</p>
      <div className="flex gap-1.5 px-1">
        {([['all', 'All'], ['today', 'Today'], ['7', '7 days'], ['30', '30 days']] as const).map(([k, t]) => (
          <button key={k} type="button" onClick={() => setWhen(k)}
            className={`border px-2.5 py-1 text-[11.5px] font-bold ${when === k ? 'text-white' : 'border-white/15 text-slate-300'}`} style={when === k ? { background: '#e11d48', borderColor: '#e11d48' } : undefined}>{t}</button>
        ))}
      </div>
      {note && <p className="px-1 text-[12px] font-bold text-emerald-300">{note}</p>}
      {loaded && list.length === 0 && <p className={`${card} p-4 text-[12.5px] text-slate-400`}>No incomplete orders.</p>}
      {list.map((d) => (
        <div key={d.id} role="button" tabIndex={0} onClick={() => setOpenId(d.id)} onKeyDown={(e) => { if (e.key === 'Enter') setOpenId(d.id); }}
          className={`${card} flex cursor-pointer items-center gap-3 p-3`} style={{ borderLeft: '3px solid #f59e0b', outline: openId === d.id ? '2px solid #f59e0b' : undefined /* no ring class: the light look then made the name white on white */ }}>
          <div className="grid h-9 w-9 flex-none place-items-center border border-white/[0.12] text-[15px] font-extrabold text-white">{d.name ? d.name.trim()[0] : '?'}</div>
          <div className="min-w-0 flex-1">
            {d.name ? <b className="block truncate text-[14px] text-white">{d.name}</b> : <i className="block text-[13px] text-slate-400">No name given</i>}
            <p className="text-[12px] text-slate-300">📱 {phoneText(d.phone)}</p>
            <p className="truncate text-[11px] text-slate-400">{(d.items || []).length} item{(d.items || []).length === 1 ? '' : 's'} · {(d.items || []).map((i) => i.name).join(', ')}</p>
            {d.contacted_at && <p className="text-[10.5px] font-bold text-emerald-400">CONTACTED ✓</p>}
          </div>
          <div className="flex-none text-right">
            <b className="block text-[13.5px] text-white">{tk(Number(d.total || 0))}</b>
            <span className="block text-[10.5px] text-slate-400">{ago(d.updated_at)}</span>
            <a href={`tel:${d.phone}`} onClick={(e) => e.stopPropagation()} className="mt-1 inline-block bg-emerald-600 px-2 py-1 text-[10.5px] font-extrabold text-white">📞 CALL</a>
          </div>
        </div>
      ))}
    </div>
  );

  return (
    <>
      <div className="hidden lg:block">
        <IncompleteWide storeId={store.id} rows={rows} list={list} loaded={loaded} note={note} openId={open ? openId : ''} onOpen={setOpenId} when={when} onWhen={setWhen} tk={tk} ago={ago} phoneText={phoneText}
          detail={open && (<>
            <div className="flex items-center justify-between"><h2 className="text-[19px] font-extrabold text-white">{open.name || 'No name given'}</h2><button type="button" aria-label="Close" onClick={() => setOpenId('')} className="h-9 w-9 text-[17px] text-slate-400">✕</button></div>
            {detail(open)}
          </>)} />
      </div>
      <div className="lg:hidden">
        {open ? (
          <div>
            <button type="button" onClick={() => setOpenId('')} className="mb-2 flex items-center gap-1 text-[12.5px] font-bold text-slate-300"><ArrowLeft className="h-4 w-4" /> Incomplete orders</button>
            {detail(open)}
          </div>
        ) : listView}
      </div>
    </>
  );
};

/** how many incomplete orders a shop has (for the 3.2 bar tag) */
export const useIncompleteCount = (storeId?: string) => {
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!storeId) return;
    void supabase.from('store_checkout_drafts').select('id', { count: 'exact', head: true }).eq('store_id', storeId)
      .then(({ count }) => setN(count || 0));
  }, [storeId]);
  return n;
};
