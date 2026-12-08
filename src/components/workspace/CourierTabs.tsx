/**
 * Dec 8 2026 (owner OK, courier_mock2): 05 DELIVERY & COURIER › COURIERS as tabs, like INVOICE & STICKER.
 * One row of courier tabs (logo + name + green dot when connected); the tapped courier opens below, full width:
 * its own boxes on the left (each courier asks for different things), "where to get these" on the right,
 * "default courier" switch and SAVE. The default courier's logo and name go on the sticker and the invoice
 * automatically (print_settings.courier). Keys are written to the server only (save_courier_fields) and are
 * never read back. Same file for the demo admin, the shop's own admin and the admin inside ROSE. LOCKED.
 */
import React, { useCallback, useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';

type Field = { k: string; label: string; ph: string; secret?: boolean; to: 'key' | 'secret' | 'extra' };
type Courier = { id: string; name: string; color: string; note: string; fields: Field[]; steps: string[] };

export const COURIER_LIST: Courier[] = [
  { id: 'steadfast', name: 'Steadfast', color: '#16a34a', note: 'Book parcels from ROSE (works now)',
    fields: [{ k: 'api_key', label: 'API Key', ph: 'API key', to: 'key' }, { k: 'secret_key', label: 'Secret Key', ph: '••••••••', secret: true, to: 'secret' }],
    steps: ['Log in to your Steadfast merchant panel (steadfast.com.bd)', 'Open API / Settings', 'Copy the API Key and the Secret Key here'] },
  { id: 'pathao', name: 'Pathao', color: '#e11d48', note: 'Save keys now, booking comes next',
    fields: [
      { k: 'client_id', label: 'Client ID', ph: 'Client ID', to: 'key' },
      { k: 'client_secret', label: 'Client Secret', ph: '••••••••', secret: true, to: 'secret' },
      { k: 'username', label: 'Merchant email', ph: 'you@shop.com', to: 'extra' },
      { k: 'password', label: 'Merchant password', ph: '••••••••', secret: true, to: 'extra' },
      { k: 'store_id', label: 'Store ID', ph: 'e.g. 148293', to: 'extra' },
    ],
    steps: ['Log in at merchant.pathao.com', 'Developers API → copy the Client ID and Client Secret', 'Use your merchant login email and password', 'Stores → copy your Store ID'] },
  { id: 'redx', name: 'RedX', color: '#dc2626', note: 'Save keys now, booking comes next',
    fields: [{ k: 'token', label: 'API Access Token', ph: 'token', secret: true, to: 'key' }, { k: 'pickup_store_id', label: 'Pickup store ID', ph: 'e.g. 1234', to: 'extra' }],
    steps: ['Log in to the RedX merchant panel', 'Developer API → create an API access token', 'Pickup stores → copy the ID of the store you send from'] },
  { id: 'paperfly', name: 'Paperfly', color: '#2563eb', note: 'Save keys now, booking comes next',
    fields: [{ k: 'username', label: 'Username', ph: 'API username', to: 'extra' }, { k: 'password', label: 'Password', ph: '••••••••', secret: true, to: 'secret' }, { k: 'api_key', label: 'API Key', ph: 'API key', to: 'key' }],
    steps: ['Ask Paperfly (your account manager or support) for API access', 'They send a Username, Password and API Key', 'Put all three here'] },
  { id: 'ecourier', name: 'eCourier', color: '#6d28d9', note: 'Save keys now, booking comes next',
    fields: [{ k: 'api_key', label: 'API Key', ph: 'API key', to: 'key' }, { k: 'api_secret', label: 'API Secret', ph: '••••••••', secret: true, to: 'secret' }, { k: 'user_id', label: 'User ID', ph: 'User ID', to: 'extra' }],
    steps: ['Log in to the eCourier merchant panel (ecourier.com.bd)', 'API section → copy the API Key, API Secret and User ID'] },
];

export const CourierLogo: React.FC<{ id: string; size?: number }> = ({ id, size = 28 }) => {
  const c = COURIER_LIST.find((x) => x.id === id);
  return (
    <span className="flex shrink-0 items-center justify-center overflow-hidden rounded-[6px] bg-white" style={{ width: size * 2.4, height: size }}>
      <img src={`/brand/${id}.png`} alt={c?.name || id} className="max-h-full max-w-full object-contain p-0.5"
        onError={(e) => { const p = e.currentTarget.parentElement; if (p) { p.style.background = c?.color || '#64748b'; p.innerHTML = `<b style="color:#fff;font-size:${Math.round(size / 2.6)}px">${(c?.name || id).slice(0, 2).toUpperCase()}</b>`; } }} />
    </span>
  );
};

type Status = { courier: string; is_default: boolean };

export const CourierTabs: React.FC<{ storeId: string; inputCls: string; onDefault: (id: string) => void }> = ({ storeId, inputCls, onDefault }) => {
  const [st, setSt] = useState<Status[]>([]);
  const [tab, setTab] = useState('steadfast');
  const [vals, setVals] = useState<Record<string, string>>({});
  const [def, setDef] = useState(false);
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);
  const load = useCallback(async () => {
    const { data } = await supabase.rpc('courier_status2', { p_store: storeId });
    const rows = ((data as Status[]) || []);
    setSt(rows);
    return rows;
  }, [storeId]);
  useEffect(() => { void load().then((rows) => { const d = rows.find((r) => r.is_default) || rows[0]; if (d) setTab(d.courier); }); }, [load]);
  const c = COURIER_LIST.find((x) => x.id === tab) || COURIER_LIST[0];
  const mine = st.find((x) => x.courier === c.id);
  useEffect(() => { setVals({}); setMsg(''); setDef(!!mine?.is_default || (!st.length)); }, [tab]); // eslint-disable-line react-hooks/exhaustive-deps
  const save = async () => {
    const miss = c.fields.find((f) => !(vals[f.k] || '').trim());
    if (miss) return setMsg(`Fill "${miss.label}".`);
    const get = (to: Field['to']) => c.fields.filter((f) => f.to === to).map((f) => vals[f.k].trim());
    const extra: Record<string, string> = {};
    c.fields.filter((f) => f.to === 'extra').forEach((f) => { extra[f.k] = vals[f.k].trim(); });
    setBusy(true);
    const { error } = await supabase.rpc('save_courier_fields', { p_store: storeId, p_courier: c.id, p_key: get('key')[0] || '', p_secret: get('secret')[0] || '', p_extra: extra, p_default: def });
    setBusy(false);
    if (error) return setMsg(error.message);
    setVals({}); setMsg(`${c.name} connected. The keys are kept on the server only.`);
    if (def) onDefault(c.id);
    void load();
  };
  const remove = async () => {
    if (!window.confirm(`Disconnect ${c.name}?`)) return;
    const { error } = await supabase.rpc('save_courier_keys', { p_store: storeId, p_courier: c.id, p_key: '', p_secret: '' });
    if (error) return setMsg(error.message);
    setMsg(`${c.name} disconnected.`);
    if (mine?.is_default) onDefault('');
    void load();
  };
  const makeDefault = async () => {
    const { error } = await supabase.rpc('set_default_courier', { p_store: storeId, p_courier: c.id });
    if (error) return setMsg(error.message);
    onDefault(c.id); setMsg(`${c.name} is now the default courier — its logo goes on stickers and invoices.`); void load();
  };
  return (
    <div className="border border-white/[0.08]" data-testid="courier-tabs">
      <div className="flex gap-1.5 overflow-x-auto border-b border-white/[0.08] p-2">
        {COURIER_LIST.map((x) => {
          const on = st.find((s) => s.courier === x.id);
          return (
            <button key={x.id} type="button" onClick={() => setTab(x.id)}
              className={`flex shrink-0 items-center gap-1.5 border px-2 py-1.5 text-[12px] font-bold ${tab === x.id ? 'border-teal-500 bg-teal-500/10 text-teal-300 shadow-[inset_0_-3px_0_#14b8a6]' : 'border-white/[0.1] text-slate-300'}`}>
              <CourierLogo id={x.id} size={20} />
              {x.name}
              <span className={`h-2 w-2 rounded-full ${on ? 'bg-emerald-500' : 'bg-slate-500/50'}`} title={on ? 'connected' : 'not connected'} />
              {on?.is_default && <span className="text-[9px] font-extrabold text-emerald-400">DEFAULT</span>}
            </button>
          );
        })}
      </div>
      <div className="grid gap-3 p-3 lg:grid-cols-[1.2fr_1fr]">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <CourierLogo id={c.id} size={28} />
            <b className="text-[15px] text-white">{c.name}</b>
            {mine
              ? <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-extrabold text-emerald-700">● CONNECTED{mine.is_default ? ' · DEFAULT' : ''}</span>
              : <span className="rounded-full bg-slate-500/15 px-2 py-0.5 text-[10px] font-extrabold text-slate-400">NOT CONNECTED</span>}
            <span className="text-[10.5px] text-slate-400">{c.note}</span>
          </div>
          {mine && <p className="text-[11px] text-slate-400">Saved keys are hidden. To change them, fill the boxes again and SAVE.</p>}
          <div className="grid gap-2 sm:grid-cols-2">
            {c.fields.map((f) => (
              <label key={f.k} className="block">
                <span className="mb-0.5 block text-[11px] font-bold text-slate-300">{f.label}</span>
                <input className={inputCls} type={f.secret ? 'password' : 'text'} autoComplete="off" value={vals[f.k] || ''} placeholder={mine ? 'saved · hidden' : f.ph}
                  onChange={(e) => setVals((v) => ({ ...v, [f.k]: e.target.value }))} />
              </label>
            ))}
          </div>
          <label className="flex items-center gap-2 text-[12px] text-slate-300">
            <input type="checkbox" checked={def} onChange={(e) => setDef(e.target.checked)} /> Use as default courier (its logo and name go on stickers and invoices)
          </label>
          <div className="flex flex-wrap items-center gap-2">
            <button type="button" disabled={busy} onClick={() => void save()} className="bg-teal-600 px-3 py-2 text-[12px] font-extrabold text-[#fff] disabled:opacity-50">SAVE {c.name.toUpperCase()}</button>
            {mine && !mine.is_default && <button type="button" onClick={() => void makeDefault()} className="border border-teal-600 px-3 py-2 text-[11px] font-extrabold text-teal-500">MAKE DEFAULT</button>}
            {mine && <button type="button" onClick={() => void remove()} className="ml-auto text-[11px] font-bold text-slate-400">DISCONNECT</button>}
          </div>
          {msg && <p className="text-[11.5px] font-bold text-teal-400">{msg}</p>}
          <p className="text-[10.5px] text-slate-400">You type the keys yourself. They are kept hidden on our server; nobody can read them back, not even staff.</p>
        </div>
        <div className="border border-white/[0.08] bg-black/10 p-3 text-[12px] text-slate-300">
          <b className="text-white">Where to get these ({c.name})</b>
          <ol className="mt-1 list-decimal space-y-1 pl-4">{c.steps.map((s) => <li key={s}>{s}</li>)}</ol>
          <p className="mt-2 text-[10.5px] text-slate-400">Each courier tab shows its own boxes and its own steps.</p>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-1.5 border-t border-white/[0.08] p-2 lg:grid-cols-5">
        {COURIER_LIST.map((x) => (
          <div key={x.id} className="border border-white/[0.08] px-2 py-1.5 text-[10.5px] text-slate-400"><b className="block text-[11.5px] text-slate-200">{x.name}</b>{x.fields.map((f) => f.label).join(' · ')}</div>
        ))}
      </div>
    </div>
  );
};
