/**
 * 🔒 LOCKED (owner MD YOUSUF KHAN OK, Dec 4 2026 15:31, rose_contact_demo): 🌹 ROSE CONTACT in every shop admin
 * (demo admin, customers' own admin, inside ROSE) — under SHOP DETAILS. The shop owner's personal WhatsApp and email:
 * ROSE contacts the owner there (new orders, fake-order alerts, low stock, daily report). Never shown to customers.
 * Same number as Auto-pilot's "Your WhatsApp for alerts" (store_autopilot.owner_whatsapp) — one place, no double.
 * Saved with store_rose_contact_save (works on every plan; also sets stores.wa_owner_alert). Dec 4 16:05: e-mails go out by
 * themselves (rose-alerts: new order at once + 9 PM daily report; empty email = the login Gmail). Own file.
 */
import React, { useEffect, useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { supabase } from '../../lib/supabase';

const isPhone = (x: string) => /^01[3-9]\d{8}$/.test(x);
const isMail = (x: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(x);

export const RoseContactBox: React.FC<{ storeId: string }> = ({ storeId }) => {
  const [wa, setWa] = useState('');
  const [mail, setMail] = useState('');
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);
  const [login, setLogin] = useState('');
  useEffect(() => {
    void supabase.rpc('store_rose_contact_get', { p_store: storeId }).then(({ data }) => {
      const d = (data || {}) as { whatsapp?: string | null; email?: string | null; login_email?: string | null };
      setLogin(d.login_email || '');
      setWa(d.whatsapp || '');
      setMail(d.email || '');
    });
  }, [storeId]);
  const save = async () => {
    if (wa && !isPhone(wa)) return setMsg('WhatsApp: 11 digits, like 01XXXXXXXXX');
    if (mail && !isMail(mail.trim())) return setMsg('Please check the email.');
    setBusy(true);
    const { error } = await supabase.rpc('store_rose_contact_save', { p_store: storeId, p_whatsapp: wa, p_email: mail.trim() });
    setBusy(false);
    setMsg(error ? 'Could not save — try again.' : 'Saved ✓ ROSE will contact you here.');
  };
  const field = (label: string, v: string, set: (x: string) => void, ok: boolean, ph: string, mode?: 'numeric' | 'email') => (
    <label className="block text-[10.5px] font-bold tracking-wide text-slate-400">
      {label}
      <span className="mt-1 flex items-center border border-white/10 bg-black/30 px-2 py-2">
        <input className="min-w-0 flex-1 bg-transparent text-[13px] text-white outline-none" inputMode={mode} value={v} placeholder={ph} onChange={(e) => set(e.target.value)} />
        {ok && <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />}
      </span>
    </label>
  );
  return (
    <div className="space-y-2 border-2 border-pink-500/60 bg-pink-500/10 p-3" data-testid="rose-contact-box">
      <p className="text-[11px] font-extrabold tracking-wider text-pink-300">🌹 ROSE CONTACT · owner only, never shown</p>
      {field("Owner's personal WhatsApp", wa, (x) => setWa(x.replace(/\D/g, '').slice(0, 11)), isPhone(wa), '01XXXXXXXXX', 'numeric')}
      {field("Owner's email", mail, setMail, isMail(mail.trim()), login || 'you@gmail.com', 'email')}
      <p className="text-[11px] leading-relaxed text-pink-200">ROSE e-mails you every new order at once and a daily report at 9 PM (empty = your login Gmail). The WhatsApp number also gets order problems. Customers never see it.</p>
      <button type="button" disabled={busy} onClick={() => void save()} className="w-full bg-teal-600 py-2.5 text-[12.5px] font-extrabold tracking-wider text-white disabled:opacity-50">SAVE</button>
      {msg && <p className="text-[12px] text-teal-200">{msg}</p>}
    </div>
  );
};
