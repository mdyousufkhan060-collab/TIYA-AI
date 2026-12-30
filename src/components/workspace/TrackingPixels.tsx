/**
 * 🔒 LOCKED (owner MD YOUSUF KHAN OK, Dec 4 2026 12:36, tracking_demo): TRACKING & PIXELS of a shop — the same in the ROSE
 * admin, customers' own website admin and the demo admin (one file, StorePanel › PixelsTab).
 *  - Meta: Pixel ID (was here) + CAPI Access Token + Test Event Code · TikTok: Pixel ID (was here) + Events API Access Token
 *    + Test Event Code · Google Analytics 4: Measurement ID (was here) + API Secret · a Server-side tracking switch.
 *  - Every box checks itself while typing: right → a green ✓ by it. Nothing is required: whatever is filled and right is
 *    saved, empty boxes are simply left as they are (no error). One SAVE saves all.
 *  - Tokens / secrets go once to the server (store_tracking_save) and are NEVER shown again — only "saved ✓". The Meta
 *    token is then checked against the Pixel on Meta (store-track › verify). Orders are sent by store-track.
 */
import { RealSalesBox } from './RealSalesBox';
import { BrandLogo } from '../brand/BrandLogo';
import React, { useCallback, useEffect, useState } from 'react';
import { CheckCircle2, Loader2 } from 'lucide-react';
import { supabase } from '../../lib/supabase';

type Status = { meta_token: boolean; meta_ok: boolean | null; tiktok_token: boolean; ga4_secret: boolean; today: Record<string, number>; failed_today: number };
type Field = { k: string; label: string; ph: string; ok: (x: string) => boolean; secret?: boolean; how?: string; up?: boolean };
type Platform = { id: 'meta' | 'tiktok' | 'ga4'; name: string; logo: string; color: string; idKey: string; fields: Field[] };

const PLATFORMS: Platform[] = [
  { id: 'meta', name: 'Meta (Facebook)', logo: 'f', color: '#1877f2', idKey: 'fb', fields: [
    { k: 'fb', label: 'Meta Pixel ID', ph: '2303456490511135', ok: (x) => /^\d{10,20}$/.test(x), how: 'Events Manager → Data sources → your Pixel → copy the number' },
    { k: 'meta_token', label: 'CAPI Access Token', ph: 'paste token…', ok: (x) => /^[A-Za-z0-9_-]{40,}$/.test(x), secret: true, how: 'Events Manager → your Pixel → Settings → Conversions API → Generate access token' },
    { k: 'fb_test', label: 'Test Event Code (only while testing)', ph: 'TEST12345', ok: (x) => /^TEST[A-Z0-9]{2,20}$/.test(x), up: true },
  ] },
  { id: 'tiktok', name: 'TikTok', logo: '♪', color: '#111111', idKey: 'tiktok', fields: [
    { k: 'tiktok', label: 'TikTok Pixel ID', ph: 'CXXXXXXXXXXXXXXXXXXX', ok: (x) => /^[A-Z0-9]{10,30}$/.test(x), up: true, how: 'ads.tiktok.com → Tools → Events → Web events → your Pixel → copy the ID' },
    { k: 'tiktok_token', label: 'Events API Access Token', ph: 'paste token…', ok: (x) => /^[A-Za-z0-9_-]{20,}$/.test(x), secret: true, how: 'TikTok Events Manager → your Pixel → Settings → Events API → Generate access token' },
    { k: 'tt_test', label: 'Test Event Code (only while testing)', ph: 'TEST12345', ok: (x) => /^TEST[A-Z0-9]{2,20}$/.test(x), up: true },
  ] },
  { id: 'ga4', name: 'Google Analytics 4', logo: 'G', color: '#f9ab00', idKey: 'ga4', fields: [
    { k: 'ga4', label: 'GA4 Measurement ID', ph: 'G-XXXXXXXXXX', ok: (x) => /^G-[A-Z0-9]{4,15}$/.test(x), up: true, how: 'analytics.google.com → Admin → Data streams → Web → Measurement ID' },
    { k: 'ga4_secret', label: 'API Secret', ph: 'paste secret…', ok: (x) => /^[A-Za-z0-9_-]{10,}$/.test(x), secret: true, how: 'GA4 → Admin → Data streams → Web → Measurement Protocol API secrets → Create' },
  ] },
];
const SECRET_SAVED: Record<string, keyof Status> = { meta_token: 'meta_token', tiktok_token: 'tiktok_token', ga4_secret: 'ga4_secret' };

export const TrackingPixels: React.FC<{ storeId: string; pixels: Record<string, string> | null; onSaved: () => void }> = ({ storeId, pixels, onSaved }) => {
  const [v, setV] = useState<Record<string, string>>(() => ({ ...(pixels || {}) }));
  const [status, setStatus] = useState<Status | null>(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  const load = useCallback(async () => {
    const { data } = await supabase.rpc('store_tracking_status', { p_store: storeId });
    if (data) setStatus(data as Status);
  }, [storeId]);
  useEffect(() => { void load(); }, [load]);
  const serverOn = (v.server || 'on') !== 'off';
  const norm = (f: Field, x: string) => (f.up ? x.trim().toUpperCase() : x.trim());

  const save = async () => {
    setBusy(true);
    setMsg('');
    // IDs and test codes (not secret) → stores.pixels; only the right ones, empty ones are left out (no error)
    const clean: Record<string, string> = { server: serverOn ? 'on' : 'off', ...(pixels?.fb_verify ? { fb_verify: pixels.fb_verify } : {}) }; // Dec 30 2026: Meta's domain code (put in by ARIN) stays
    for (const p of PLATFORMS) for (const f of p.fields) {
      if (f.secret) continue;
      const x = norm(f, v[f.k] || '');
      if (x && f.ok(x)) clean[f.k] = x;
    }
    const { error } = await supabase.from('stores').update({ pixels: clean, updated_at: new Date().toISOString() }).eq('id', storeId);
    // tokens / secrets → server only, and only the ones typed now and right
    const sec = (k: string) => { const f = PLATFORMS.flatMap((p) => p.fields).find((x) => x.k === k)!; const x = norm(f, v[k] || ''); return x && f.ok(x) ? x : null; };
    const typed = { p_meta_token: sec('meta_token'), p_tiktok_token: sec('tiktok_token'), p_ga4_secret: sec('ga4_secret') };
    if (typed.p_meta_token || typed.p_tiktok_token || typed.p_ga4_secret) {
      const r = await supabase.rpc('store_tracking_save', { p_store: storeId, ...typed });
      if (r.error && !error) { setBusy(false); setMsg(r.error.message); return; }
    }
    if (typed.p_meta_token || (clean.fb && status?.meta_token)) await supabase.functions.invoke('store-track', { body: { action: 'verify', store_id: storeId } }).catch(() => undefined);
    setV((o) => ({ ...o, meta_token: '', tiktok_token: '', ga4_secret: '' }));
    await load();
    setBusy(false);
    setMsg(error ? error.message : 'Saved ✓ Everything you filled in is on. Open your shop once, then see Test Events (Facebook / TikTok) or Realtime (Google).');
    if (!error) onSaved();
  };
  const removeSecret = async (k: string) => {
    if (!window.confirm('Remove this token? Server sending for it stops.')) return;
    await supabase.rpc('store_tracking_save', { p_store: storeId, p_meta_token: k === 'meta_token' ? '-' : null, p_tiktok_token: k === 'tiktok_token' ? '-' : null, p_ga4_secret: k === 'ga4_secret' ? '-' : null });
    void load();
  };

  // soft navy in dark, warm paper in light (the admin's ☀ switch)
  const light = typeof document !== 'undefined' && Boolean(document.querySelector('.adm-light'));
  const card = light ? 'rounded-2xl border border-[#e5dfd2] bg-white p-3 text-[#1f2433]' : 'rounded-2xl border border-slate-700/60 bg-[#182032] p-3 text-[#e8ecf3]';
  const field = light ? 'bg-[#f7f4ee] text-[#1f2433] placeholder:text-slate-400' : 'bg-[#121a29] text-white placeholder:text-slate-500';
  return (
    <div className="space-y-2.5" data-testid="tracking-pixels">
      <div className={`${card} flex items-center gap-3`}>
        <div className="min-w-0 flex-1">
          <p className="text-[14px] font-bold">Server-side tracking</p>
          <p className="text-[11px] text-slate-400">Orders are sent from ROSE's server too — ad blockers can't stop it. Works for the platforms with a token.</p>
        </div>
        <button type="button" role="switch" aria-checked={serverOn} onClick={() => setV((o) => ({ ...o, server: serverOn ? 'off' : 'on' }))} data-testid="tracking-server"
          className={`relative h-7 w-12 shrink-0 rounded-full transition ${serverOn ? 'bg-emerald-500' : 'bg-slate-600'}`}>
          <span className={`absolute top-1 h-5 w-5 rounded-full bg-white transition-all ${serverOn ? 'right-1' : 'left-1'}`} />
        </button>
      </div>

      {PLATFORMS.map((p) => {
        const idNow = norm(p.fields[0], v[p.idKey] || '');
        const idOk = !!idNow && p.fields[0].ok(idNow);
        const secretKey = p.fields.find((f) => f.secret)!.k;
        const secretSaved = Boolean(status?.[SECRET_SAVED[secretKey]]);
        const sent = status?.today?.[p.id] || 0;
        const chip = !idOk ? ['Not set', 'bg-rose-500/20 text-rose-300']
          : p.id === 'meta' && secretSaved && status?.meta_ok === false ? ['Token not accepted', 'bg-amber-500/20 text-amber-300']
          : ['Connected ✓', 'bg-emerald-500/20 text-emerald-300'];
        return (
          <div key={p.id} className={card} data-testid={`tracking-${p.id}`}>
            <div className="mb-1 flex items-center gap-2.5">
              {/* 🔒 Dec 18 2026 (owner OK): the companies' own logos (BrandLogo.tsx) */}
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-white" style={{ border: '1px solid rgba(127,127,127,.25)' }}><BrandLogo k={p.id === 'meta' ? 'facebook' : p.id === 'ga4' ? 'google' : 'tiktok'} size={26} /></span>
              <b className="flex-1 text-[15px]">{p.name}</b>
              <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${chip[1]}`}>{chip[0]}</span>
            </div>
            {idOk && (
              <p className="mb-1 text-[10.5px] text-slate-400">Browser ✓{secretSaved ? ` · Server ✓${sent ? ` · ${sent} orders sent today` : ''}` : ' · add the token below to send from the server too'}</p>
            )}
            {p.fields.map((f) => {
              const x = norm(f, v[f.k] || '');
              const good = !!x && f.ok(x);
              const saved = f.secret && secretSaved;
              return (
                <label key={f.k} className="mt-2 block">
                  <span className="mb-1 flex items-center gap-1.5 text-[10.5px] font-bold text-slate-400">
                    {f.label}
                    {good && <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" aria-label="looks right" />}
                    {x && !good && <span className="text-rose-300">· check it</span>}
                  </span>
                  <div className="relative">
                    <input
                      type={f.secret ? 'password' : 'text'}
                      autoComplete="off"
                      value={v[f.k] || ''}
                      onChange={(e) => setV((o) => ({ ...o, [f.k]: e.target.value.trim() }))}
                      placeholder={saved ? '•••••••••••• saved — paste a new one to change' : f.ph}
                      data-testid={`tracking-${f.k}`}
                      className={`h-10 w-full rounded-xl border px-3 pr-20 text-[13px] ${field} ${good ? 'border-emerald-500/70' : x ? 'border-rose-400/60' : 'border-slate-600/60'}`}
                    />
                    {saved && !x && (
                      <span className="absolute top-1/2 right-2 flex -translate-y-1/2 items-center gap-1.5 text-[10.5px] font-bold text-emerald-300">
                        saved ✓ <button type="button" onClick={(e) => { e.preventDefault(); void removeSecret(f.k); }} className="text-slate-400 underline">remove</button>
                      </span>
                    )}
                  </div>
                  {f.how && <span className="mt-0.5 block text-[10.5px] text-slate-500">{f.how}</span>}
                </label>
              );
            })}
            {p.id === 'meta' && <RealSalesBox storeId={storeId} />}{/* 🔒 Dec 13 2026 (owner OK): REAL SALES → META */}
          </div>
        );
      })}

      <button type="button" disabled={busy} onClick={() => void save()} data-testid="tracking-save" className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-pink-600 text-[14px] font-extrabold text-white disabled:opacity-60">
        {busy && <Loader2 className="h-4 w-4 animate-spin" />} SAVE
      </button>
      {msg && <p className="px-1 text-[12px] text-teal-200">{msg}</p>}
      <p className="px-1 text-[10.5px] text-slate-400">🔒 Tokens & secrets are kept only on the server for this shop and never shown again. Your shop sends: PageView, ViewContent, AddToCart, InitiateCheckout, Purchase (BDT). Purchase also goes from the server with the same id, so it counts once.{status?.failed_today ? ` · ${status.failed_today} sends failed today — check the token.` : ''}</p>
    </div>
  );
};
