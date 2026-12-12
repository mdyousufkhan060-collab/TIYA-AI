// LOCKED (owner MD YOUSUF KHAN, OK Dec 2 2026 16:38): ADMIN › SHOP INFO › POLICIES. The shop writes its own Delivery &
// courier, Return & refund, About us, Privacy and Terms; each shows on the storefront (footer HELP & POLICIES bar,
// product page, checkout). Saved in stores.policies; an empty box keeps the store's ready text. Own file — the same
// in the demo admin, every customer's shop admin and the shop admin inside ROSE (it sits inside COMPANY/SHOP DETAILS).
import React, { useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { supabase } from '../../lib/supabase';

type Pol = { delivery?: string; return?: string; about?: string; privacy?: string; terms?: string };

const ITEMS: Array<[keyof Pol, string, string, string]> = [
  ['delivery', 'DELIVERY & COURIER', 'Shows on: product page · checkout · footer', 'Inside Dhaka 60 Tk, outside 120 Tk · Steadfast / Pathao · delivery in 2–3 days'],
  ['return', 'RETURN & REFUND', 'Shows on: product page · checkout · footer', 'Return within 3 days of receiving the product, with the invoice…'],
  ['about', 'ABOUT US', 'Shows on: footer · About page', 'Who you are, what you sell, since when…'],
  ['privacy', 'PRIVACY', 'Shows on: footer · checkout', 'Leave empty and ROSE shows a ready privacy text'],
  ['terms', 'TERMS', 'Shows on: footer · checkout', 'Leave empty and ROSE shows a ready terms text'],
];

export const StorePolicies: React.FC<{ storeId: string; value?: Pol | null }> = ({ storeId, value }) => {
  const [open, setOpen] = useState(false);
  const [p, setP] = useState<Pol>(value || {});
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);
  const save = async () => {
    setBusy(true);
    // Dec 12 2026: keep the shop's return rule (return_days, set in DELIVERY & COURIER) when the texts are saved
    const { data: cur } = await supabase.from('stores').select('policies').eq('id', storeId).maybeSingle();
    const keep = ((cur as { policies?: Record<string, unknown> } | null)?.policies || {}) as Record<string, unknown>;
    const clean: Pol & Record<string, unknown> = {};
    Object.keys(keep).forEach((k) => { if (!ITEMS.some(([x]) => x === k)) clean[k] = keep[k]; });
    ITEMS.forEach(([k]) => { const v = (p[k] || '').trim(); if (v) clean[k] = v.slice(0, 4000); });
    const { error } = await supabase.from('stores').update({ policies: clean, updated_at: new Date().toISOString() }).eq('id', storeId);
    setBusy(false);
    setMsg(error ? error.message : 'Saved. Your store shows these policies now.');
  };
  return (
    <div className="rounded-xl border border-white/[0.08] bg-[#11151E]" data-testid="store-policies">
      <button type="button" onClick={() => setOpen(!open)} className="flex w-full items-center justify-between px-3 py-3 text-left" style={open ? { borderLeft: '4px solid #16a34a' } : undefined}>
        <span className="text-[12px] font-extrabold tracking-wider text-teal-300">📜 POLICIES</span>
        {open ? <ChevronUp className="h-4 w-4 text-slate-400" /> : <ChevronDown className="h-4 w-4 text-slate-400" />}
      </button>
      {open && (
        <div className="space-y-2 px-3 pb-3">
          {ITEMS.map(([k, label, where, ph]) => (
            <label key={k} className="block border border-white/[0.08] p-2.5">
              <span className="block text-[11.5px] font-extrabold tracking-wide text-white">{label}</span>
              <span className="block text-[10.5px] font-semibold text-emerald-400">{where}</span>
              <textarea
                className="mt-1.5 w-full rounded-lg border border-white/10 bg-black/30 px-3 py-2 text-[13px] text-white"
                rows={3}
                value={p[k] || ''}
                placeholder={ph}
                onChange={(e) => setP((x) => ({ ...x, [k]: e.target.value }))}
              />
            </label>
          ))}
          <button type="button" disabled={busy} onClick={() => void save()} className="flex h-10 w-full items-center justify-center rounded-lg bg-emerald-600 text-[12px] font-bold text-white disabled:opacity-60">
            {busy ? 'SAVING…' : 'SAVE'}
          </button>
          {msg && <p className="text-[12px] text-teal-200">{msg}</p>}
        </div>
      )}
    </div>
  );
};
