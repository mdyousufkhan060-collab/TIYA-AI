/**
 * 🔒 Dec 30 2026 17:14 (owner MD YOUSUF KHAN: "প্রত্যেকটা দোকানে টোটাল তিনজন মালিক … একটা শেষ হলে আরেকটা থেকে কানেক্ট করে"): shop admin › STAFF › OWNERS, in every shop (SILKZO has its own TEAM page).
 * Three places: 1 = the Gmail the shop was made with (fixed), 2 and 3 = other owners, added by the first one. Each puts his own Gemini (voice) and Groq (writing) key into ROSE under his own
 * Gmail; the shop's MIRA uses them one after the other. Here stands only whether a key is in, never the key. Database: store_owners, add_store_staff (role full), store_owner_came. Own file.
 */
import React, { useCallback, useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';

type O = { email: string; name: string; main: boolean; came: boolean; gemini: boolean; groq: boolean };
type L = { mine: boolean; max: number; list: O[] };

/** an owner who was added has opened this admin himself: from now on his own key may serve the shop */
export const ownerCame = (storeId: string) => { void supabase.rpc('store_owner_came', { p_store: storeId }).then(() => undefined, () => undefined); };

export const OwnersBox: React.FC<{ storeId: string; box: string; input: string; btn: string; onChange?: () => void }> = ({ storeId, box, input, btn, onChange }) => {
  const [o, setO] = useState<L | null>(null);
  const [add, setAdd] = useState(0);
  const [mail, setMail] = useState('');
  const [name, setName] = useState('');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  const load = useCallback(async () => { const { data, error } = await supabase.rpc('store_owners', { p_store: storeId }); if (!error && data && Array.isArray((data as L).list)) setO(data as L); }, [storeId]);
  useEffect(() => { void load(); }, [load]);
  if (!o) return null;
  const done = async (error: { message: string } | null, ok: string) => { setBusy(false); setMsg(error ? error.message : ok); if (!error) { setAdd(0); setMail(''); setName(''); await load(); onChange?.(); } };
  const give = async () => { setBusy(true); const { error } = await supabase.rpc('add_store_staff', { p_store: storeId, p_email: mail, p_role: 'full', p_name: name.trim() || null, p_phone: null }); await done(error, 'Added. A mail with the link went to this Gmail.'); };
  const out = async (e: string) => { if (!window.confirm(`Remove ${e}? This Gmail can no longer open the shop, and its keys are not used any more.`)) return; setBusy(true); const { error } = await supabase.from('store_staff').delete().eq('store_id', storeId).eq('email', e); await done(error, 'Removed.'); };
  const key = (t: string, on: boolean) => <span className={'border px-1.5 py-0.5 text-[10.5px] font-bold ' + (on ? 'border-emerald-500/50 text-emerald-300' : 'border-white/15 text-slate-400')}>{t} {on ? 'ON' : 'NO KEY'}</span>;
  return (
    <div className={box + ' space-y-2'} data-testid="owners-box">
      <p className="text-[11px] font-bold tracking-wider text-teal-300">OWNERS · {o.list.length} / {o.max}</p>
      {Array.from({ length: Math.max(o.max, o.list.length) }, (_, i) => {
        const p = o.list[i];
        return (
          <div key={i} className="border border-white/10 bg-black/20 p-2.5" data-testid={`owner-${i + 1}`}>
            <div className="flex items-center gap-2.5">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-teal-600 text-[14px] font-bold text-white">{i + 1}</span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-[13.5px] font-bold text-white">{p ? p.name || p.email.split('@')[0] : 'Owner'}</p>
                <p className="truncate text-[12px] text-slate-400">{p ? p.email : 'empty'}</p>
              </div>
              {p?.main && <span className="text-[11px] font-bold text-teal-300">MAIN</span>}
              {p && !p.main && o.mine && <button type="button" disabled={busy} onClick={() => void out(p.email)} className="border border-rose-500/60 px-2.5 py-1.5 text-[11.5px] font-bold text-rose-300">REMOVE</button>}
              {!p && o.mine && i === o.list.length && <button type="button" onClick={() => { setAdd(add === i ? 0 : i); setMsg(''); }} aria-expanded={add === i} className="border border-teal-500/60 px-3 py-1.5 text-[11.5px] font-bold text-teal-300">＋ ADD</button>}
            </div>
            {p && <div className="mt-2 flex flex-wrap gap-1.5">{p.came ? <>{key('Voice · Gemini', p.gemini)}{key('Writing · Groq', p.groq)}</> : <span className="text-[11.5px] text-amber-300">Not signed in yet</span>}</div>}
            {!p && add === i && add > 0 && (
              <div className="mt-2 space-y-1.5">
                <input className={input} value={name} onChange={(e) => setName(e.target.value.slice(0, 60))} placeholder="Name (optional)" aria-label="Name" />
                <input className={input} value={mail} onChange={(e) => setMail(e.target.value.trim().toLowerCase())} placeholder="owner@gmail.com" type="email" autoCapitalize="off" aria-label="Gmail" data-testid="owner-mail" />
                <button type="button" disabled={busy || !mail} onClick={() => void give()} className={btn + ' w-full'}>ADD OWNER</button>
              </div>
            )}
          </div>
        );
      })}
      {msg && <p className="text-[12.5px] text-teal-200">{msg}</p>}
      <p className="font-['Hind_Siliguri'] text-[13px] leading-relaxed text-slate-300">প্রত্যেক মালিক নিজের ফোনে নিজের Gmail দিয়ে ROSE খুলে Settings › CONNECTIONS-এ নিজের key দেবেন। একজনের key শেষ হলে MIRA নিজে থেকেই পরের জনেরটা দিয়ে চলবে। key কেউ দেখতে পায় না।</p>
    </div>
  );
};
