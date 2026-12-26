/**
 * LOCKED (owner MD YOUSUF KHAN, Dec 4 2026 9:51 AM, mockup OK): WHATSAPP AUTO CONFIRM card on top of Admin › Orders.
 * ON = every new order gets a WhatsApp message from the owner's own phone (ROSE Android app) and a "হ্যাঁ" reply confirms it.
 * The engine is src/lib/waConfirm.ts. Same card in the demo admin, the customer's admin and the admin inside ROSE (StorePanel).
 */
import React, { useState } from 'react';
import { supabase } from '../../lib/supabase';
import { WA_DEFAULT_TEMPLATE, waMessage } from '../../lib/waConfirm';
import { inRoseDesktop } from '../desktop/DesktopAllow';

type Props = { store: { id: string; name: string; wa_auto_on?: boolean; wa_template?: string | null; wa_owner_alert?: string | null }; readOnly?: boolean; onSaved?: () => void };

export const WaAutoConfirm: React.FC<Props> = ({ store, readOnly, onSaved }) => {
  const [on, setOn] = useState(Boolean(store.wa_auto_on));
  const [tpl, setTpl] = useState(store.wa_template || WA_DEFAULT_TEMPLATE);
  const [edit, setEdit] = useState(false);
  const [msg, setMsg] = useState('');
  const [alertNo, setAlertNo] = useState(store.wa_owner_alert || '');
  const isPhone = Boolean((window as any).TiyaNative);
  const isPc = inRoseDesktop();

  const save = async (patch: Record<string, unknown>, done: string) => {
    const { error } = await supabase.from('stores').update({ ...patch, updated_at: new Date().toISOString() }).eq('id', store.id);
    setMsg(error ? error.message : done);
    if (!error) {
      window.dispatchEvent(new Event('rose-wa-auto-changed'));
      onSaved?.();
    }
    return !error;
  };
  const flip = async () => {
    if (readOnly) return;
    const next = !on;
    if (await save({ wa_auto_on: next }, next ? 'ON. New orders get a WhatsApp message from your phone.' : 'OFF. No WhatsApp messages will be sent.')) setOn(next);
  };
  const sample = waMessage(
    { id: '', store_id: store.id, order_no: 1042, customer_name: 'Rahima', phone: '01712345678', address: 'House 12, Road 5, Mirpur 10', upazila: 'Mirpur', district: 'Dhaka', items: [{ name: 'Product name', q: 1, price: 1250 }], total: 1380, payment_method: 'cod', status: 'new' },
    { id: store.id, name: store.name, wa_template: tpl },
  );

  return (
    <div data-testid="wa-auto-confirm" className="mb-2 border border-white/10 bg-white/[0.04] p-3">
      <div className="flex items-center gap-2.5">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#25d366] text-lg text-white">💬</span>
        <div className="min-w-0 flex-1">
          <p className="text-[12px] font-extrabold tracking-wider text-white">WHATSAPP AUTO CONFIRM</p>
          <p className="text-[11px] text-slate-400">New order → message → "হ্যাঁ" → Confirmed</p>
        </div>
        <button type="button" role="switch" aria-checked={on} disabled={readOnly} onClick={() => void flip()}
          className={`relative h-6 w-11 shrink-0 rounded-full transition ${on ? 'bg-emerald-500' : 'bg-slate-600'}`}>
          <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white transition-all ${on ? 'left-[22px]' : 'left-0.5'}`} />
        </button>
      </div>
      {on && (
        <div className="mt-2 flex flex-wrap gap-1.5 text-[10.5px] font-bold">
          <span className={`px-2 py-0.5 ${isPhone || isPc ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}`}>{isPhone ? 'This phone sends' : isPc ? 'This PC sends (WhatsApp Web)' : 'Keep ROSE open on your phone or PC'}</span>
          <span className="bg-slate-200 px-2 py-0.5 text-slate-700">ROSE Access + Notification access ON</span>
          <span className="bg-slate-200 px-2 py-0.5 text-slate-700">45 s gap</span>
        </div>
      )}
      {on && !readOnly && (
        <div className="mt-2 flex items-center gap-1.5">
          <span className="shrink-0 text-[10.5px] font-bold text-slate-300">OWNER ALERT WHATSAPP</span>
          <input value={alertNo} onChange={(e) => setAlertNo(e.target.value.replace(/[^\d+]/g, ''))} placeholder="01XXXXXXXXX" inputMode="tel"
            className="min-w-0 flex-1 border border-white/10 bg-black/30 px-2 py-1 text-[12px] text-white" />
          <button type="button" onClick={() => void save({ wa_owner_alert: alertNo }, 'Saved. Replies and problems also go to this WhatsApp.')} className="bg-teal-600 px-2.5 py-1 text-[11px] font-bold text-white">SAVE</button>
        </div>
      )}
      {!readOnly && (
        <button type="button" onClick={() => setEdit(!edit)} className="mt-2 text-[11px] font-bold text-teal-300">{edit ? 'CLOSE' : 'EDIT MESSAGE'}</button>
      )}
      {edit && (
        <div className="mt-1.5 space-y-1.5">
          <textarea value={tpl} onChange={(e) => setTpl(e.target.value)} rows={7} className="w-full border border-white/10 bg-black/30 p-2 text-[12px] text-white" />
          <p className="text-[10.5px] text-slate-400">{'{name} {shop} {no} {items} {total} {pay} {address} {check}'} are filled in by ROSE. {'{check}'} asks for a missing house / road / thana.</p>
          <p className="text-[10.5px] font-bold text-slate-300">PREVIEW</p>
          <pre className="whitespace-pre-wrap border border-white/10 bg-black/20 p-2 font-sans text-[11.5px] text-slate-200">{sample}</pre>
          <div className="flex gap-2">
            <button type="button" onClick={() => void save({ wa_template: tpl }, 'Message saved.')} className="bg-teal-600 px-3 py-1.5 text-[12px] font-bold text-white">SAVE</button>
            <button type="button" onClick={() => setTpl(WA_DEFAULT_TEMPLATE)} className="border border-white/15 px-3 py-1.5 text-[12px] font-bold text-slate-200">DEFAULT</button>
          </div>
        </div>
      )}
      {msg && <p className="mt-1.5 text-[11.5px] text-teal-200">{msg}</p>}
    </div>
  );
};
