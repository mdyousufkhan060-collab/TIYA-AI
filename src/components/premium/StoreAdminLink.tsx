/**
 * LOCKED (owner MD YOUSUF KHAN, Dec 7 2026 08:38): CONNECT STORE ADMIN. Own file.
 * MY WEBSITE › CONNECT STORE ADMIN — a business with its own other website gives ROSE a read-only "key" (API key) of its
 * store admin (never the password). ROSE brings orders and customers into Orders & customers by herself (every 15 min).
 * Edge function store-admin (connect / sync / cron / ?hook= for "Other" sites). Table store_admin_links — keys are
 * write-only (the app can never read them back).
 */
import React, { useCallback, useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';

type Plat = 'woocommerce' | 'shopify' | 'wix' | 'other';
type LinkRow = { id: string; platform: Plat; store_url: string | null; hook_token: string; active: boolean; last_sync: string | null; last_error: string | null; orders_count: number; customers_count: number; last_order_at: string | null };

const inp = 'h-10 w-full border border-slate-300 bg-white px-3 text-[13px] text-slate-900 dark:border-white/15 dark:bg-[#0b1220] dark:text-white';
const lbl = 'mb-1 block text-[10.5px] font-bold tracking-[0.14em] text-slate-500 dark:text-slate-400';
const btn = 'h-10 px-4 text-[11.5px] font-extrabold tracking-[0.12em] text-white disabled:opacity-50';
const ago = (s: string | null) => {
  if (!s) return '—';
  const m = Math.round((Date.now() - new Date(s).getTime()) / 60000);
  return m < 1 ? 'just now' : m < 60 ? `${m} min ago` : m < 1440 ? `${Math.round(m / 60)} h ago` : `${Math.round(m / 1440)} days ago`;
};
const HOOK = 'https://ukgwipazzjstjkdfaozg.supabase.co/functions/v1/store-admin?hook=';

const PLATS: { k: Plat; t: string }[] = [
  { k: 'woocommerce', t: 'WordPress' }, { k: 'shopify', t: 'Shopify' }, { k: 'wix', t: 'Wix' }, { k: 'other', t: 'Other' },
];
const HOW: Record<Plat, string> = {
  woocommerce: 'WordPress অ্যাডমিন › WooCommerce › Settings › Advanced › REST API › Add key। Description-এ "ROSE" লিখুন, Permissions: Read, তারপর Generate API key। Consumer key আর Consumer secret কপি করে নিচে বসান।',
  shopify: 'Shopify অ্যাডমিন › Settings › Apps and sales channels › Develop apps › Create an app ("ROSE")। Configuration-এ read_orders, read_customers, read_products টিক দিন › Install app › Admin API access token কপি করে নিচে বসান।',
  wix: 'Wix Dashboard › Settings › Advanced › API Keys › Generate API Key ("ROSE"), Wix Stores / eCommerce-এ Read অনুমতি দিন। API key আর Site ID (সাইটের ড্যাশবোর্ড লিংকে থাকে) নিচে বসান।',
  other: 'নিজে বানানো সাইট: CONNECT চাপলে ROSE একটা লিংক দেবে। আপনার ডেভেলপার প্রতিটা নতুন অর্ডার সেই লিংকে পাঠানোর ব্যবস্থা করবেন (নিচে নমুনা থাকবে)।',
};

export const StoreAdminLink: React.FC = () => {
  const [links, setLinks] = useState<LinkRow[] | null>(null);
  const [plat, setPlat] = useState<Plat>('woocommerce');
  const [url, setUrl] = useState('');
  const [k1, setK1] = useState('');
  const [k2, setK2] = useState('');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');

  const load = useCallback(async () => {
    const { data } = await supabase.from('store_admin_links').select('id,platform,store_url,hook_token,active,last_sync,last_error,orders_count,customers_count,last_order_at').order('created_at');
    setLinks((data as LinkRow[]) || []);
  }, []);
  useEffect(() => { void load(); }, [load]);

  const call = async (body: Record<string, unknown>) => {
    const { data, error } = await supabase.functions.invoke('store-admin', { body });
    if (error) return { ok: false, error: 'সংযোগ হয়নি, আবার চেষ্টা করুন' };
    return data as { ok: boolean; error?: string; added?: number };
  };
  const connect = async () => {
    setBusy(true); setMsg('');
    const r = await call({ action: 'connect', platform: plat, store_url: url.trim(), key1: k1.trim(), key2: k2.trim() });
    setBusy(false);
    if (!r?.ok) { setMsg(r?.error || 'হয়নি'); return; }
    setK1(''); setK2('');
    setMsg(plat === 'other' ? 'লিংক তৈরি হয়েছে ✓' : `CONNECTED ✓ ${r.added ?? 0}টা অর্ডার এসেছে`);
    void load();
  };
  const sync = async (id: string) => {
    setBusy(true); setMsg('');
    const r = await call({ action: 'sync', id });
    setBusy(false);
    setMsg(r?.ok ? `SYNCED ✓ নতুন ${r.added ?? 0}টা` : r?.error || 'হয়নি');
    void load();
  };
  const remove = async (id: string) => {
    await supabase.from('store_admin_links').delete().eq('id', id);
    void load();
  };

  const need1 = plat === 'shopify' ? 'ADMIN API ACCESS TOKEN' : plat === 'wix' ? 'API KEY' : 'CONSUMER KEY';
  const need2 = plat === 'wix' ? 'SITE ID' : 'CONSUMER SECRET';
  const ready = plat === 'other' || (k1.trim() && (plat === 'shopify' || k2.trim()) && (plat === 'wix' || url.trim()));

  return (
    <div className="space-y-4 pb-8">
      <div className="space-y-2 border border-sky-500/40 bg-sky-50 p-3 text-[13px] leading-relaxed text-slate-800 dark:bg-sky-500/10 dark:text-slate-100">
        <b className="block text-sky-700 dark:text-sky-300">এই বারটা কিসের জন্য</b>
        <p>আপনার ওয়েবসাইটের অর্ডার, কাস্টমার আর স্টক সাইটের অ্যাডমিনের ভেতরে থাকে, বাইরে থেকে ROSE দেখতে পায় না। এখানে আপনার সাইটের একটা "চাবি" (API key) দিলে ROSE নিজেই নতুন অর্ডার আনবে, কাস্টমার আর স্টক জানবে, আর সব Orders &amp; customers-এ দেখাবে। কিছু হাতে লিখতে হবে না।</p>
        <p><b>পাসওয়ার্ড দেবেন না।</b> চাবিতে শুধু দেখার (Read) অনুমতি থাকে, যেকোনো সময় নিজের সাইট থেকে বন্ধ করা যায়। চাবি ROSE-এর সার্ভারে লুকানো থাকে, একবার দিলে আর কেউ দেখতে পারে না।</p>
        <p>ROSE প্রতি ১৫ মিনিটে নিজে থেকে নতুন অর্ডার আনে। অর্ডারে কিছু বদলানো (কুরিয়ার, বাতিল) আপনার "হ্যাঁ" ছাড়া ROSE করে না।</p>
      </div>

      {links && links.length > 0 && (
        <div className="space-y-2">
          <span className={lbl}>CONNECTED</span>
          {links.map((l) => (
            <div key={l.id} className="space-y-1.5 border border-slate-300 p-3 text-[12.5px] dark:border-white/15">
              <div className="flex items-center gap-2">
                <b className="flex-1 truncate">{PLATS.find((p) => p.k === l.platform)?.t} · {l.store_url || 'website'}</b>
                <span className={`text-[10.5px] font-extrabold ${l.last_error ? 'text-rose-500' : 'text-emerald-500'}`}>{l.last_error ? 'PROBLEM' : 'CONNECTED'}</span>
              </div>
              {l.last_error && <p className="text-rose-500">{l.last_error}</p>}
              <p className="text-slate-500">last sync {ago(l.last_sync)} · last order {ago(l.last_order_at)} · {l.orders_count} orders · {l.customers_count} customers</p>
              {l.platform === 'other' && (
                <div className="space-y-1">
                  <span className={lbl}>SEND EACH NEW ORDER TO (POST, JSON)</span>
                  <div className="break-all bg-slate-950 p-2 font-mono text-[11px] text-cyan-200">{HOOK + l.hook_token}</div>
                  <div className="break-all bg-slate-950 p-2 font-mono text-[11px] text-slate-300">{'{"id":"1001","name":"Rahim","phone":"01…","address":"Dhaka","items":[{"name":"T-shirt","qty":2,"price":450}],"total":900,"status":"pending"}'}</div>
                  <button type="button" onClick={() => void navigator.clipboard?.writeText(HOOK + l.hook_token)} className={btn + ' w-full'} style={{ background: '#0e7490' }}>COPY LINK</button>
                </div>
              )}
              <div className="flex gap-1.5">
                {l.platform !== 'other' && <button type="button" disabled={busy} onClick={() => void sync(l.id)} className={btn + ' flex-1'} style={{ background: '#2563eb' }}>SYNC NOW</button>}
                <button type="button" disabled={busy} onClick={() => void remove(l.id)} className={btn + ' flex-1'} style={{ background: '#64748b' }}>DISCONNECT</button>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="space-y-2">
        <span className={lbl}>YOUR WEBSITE IS MADE WITH</span>
        <div className="grid grid-cols-2 gap-1.5">
          {PLATS.map((p) => (
            <button key={p.k} type="button" onClick={() => { setPlat(p.k); setMsg(''); }}
              className={`h-10 border text-[12px] font-bold ${plat === p.k ? 'border-sky-500 bg-sky-500/15 text-sky-600 dark:text-sky-300' : 'border-slate-300 text-slate-600 dark:border-white/15 dark:text-slate-300'}`}>{p.t}</button>
          ))}
        </div>
        <span className={lbl}>HOW TO GET THE KEY</span>
        <p className="text-[12.5px] leading-relaxed text-slate-700 dark:text-slate-200">{HOW[plat]}</p>
        {plat !== 'wix' && <input className={inp} placeholder={plat === 'shopify' ? 'yourshop.myshopify.com' : 'https://myshop.com'} value={url} onChange={(e) => setUrl(e.target.value)} />}
        {plat !== 'other' && <input className={inp} placeholder={need1} value={k1} onChange={(e) => setK1(e.target.value)} autoComplete="off" />}
        {(plat === 'woocommerce' || plat === 'wix') && <input className={inp} placeholder={need2} value={k2} onChange={(e) => setK2(e.target.value)} autoComplete="off" />}
        <button type="button" disabled={busy || !ready} onClick={() => void connect()} className={btn + ' w-full'} style={{ background: '#0e7490' }}>{busy ? 'CHECKING…' : 'CONNECT'}</button>
        {msg && <p className={`text-[12.5px] font-bold ${/✓/.test(msg) ? 'text-emerald-500' : 'text-rose-500'}`}>{msg}</p>}
      </div>
    </div>
  );
};
