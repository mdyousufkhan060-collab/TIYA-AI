/**
 * 🔒 Dec 22 2026 (owner OK on mockup "one INBOX"). Own file. The questions MIRA asked the owner (business_approvals that came
 * from a customer's message — discount, complaint, "not sure") now show at the top of INBOX too, with YES / NO, so all
 * customer talk is in one place. Same update as PAGE INBOX; fb-webhook's followup cron then writes the reply within a minute.
 * Hidden when nothing is waiting. Not shown to the admin looking at someone else's shop.
 */
import React, { useCallback, useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';

type Ask = { id: string; kind: string | null; requested_percent: number | null; message: string | null; created_at: string };

export const InboxAsks: React.FC<{ businessId: string }> = ({ businessId }) => {
  const [list, setList] = useState<Ask[]>([]);
  const [busy, setBusy] = useState('');
  const [note, setNote] = useState('');
  const load = useCallback(async () => {
    const { data } = await supabase.from('business_approvals').select('id,kind,requested_percent,message,created_at')
      .eq('business_id', businessId).eq('status', 'pending').not('source_message_id', 'is', null)
      .order('created_at', { ascending: false }).limit(10);
    setList((data as Ask[]) || []);
  }, [businessId]);
  useEffect(() => { void load(); }, [load]);
  useEffect(() => {
    const ch = supabase.channel(`inbox-asks-${businessId}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'business_approvals', filter: `business_id=eq.${businessId}` }, () => void load())
      .subscribe();
    return () => { void supabase.removeChannel(ch); };
  }, [businessId, load]);

  const decide = async (a: Ask, yes: boolean) => {
    setBusy(a.id);
    await supabase.from('business_approvals').update({ status: yes ? 'approved' : 'rejected', decided_via: 'app' }).eq('id', a.id).eq('status', 'pending');
    setBusy('');
    setNote(yes ? 'YES দেওয়া হলো — MIRA এক মিনিটের মধ্যে কাস্টমারকে জানিয়ে দেবে।' : 'NO দেওয়া হলো — MIRA ভদ্রভাবে কাস্টমারকে জানিয়ে দেবে।');
    void load();
  };

  if (!list.length && !note) return null;
  return (
    <div data-testid="inbox-asks" className="border border-red-500/50 px-3 py-2">
      {list.length > 0 && <p className="text-[11px] font-extrabold tracking-wider text-red-500">NEEDS YOUR YES / NO · {list.length}</p>}
      {list.map((a) => (
        <div key={a.id} className="mt-1.5 flex items-start gap-2 border-t border-current/10 pt-1.5">
          <p className="min-w-0 flex-1 font-['Hind_Siliguri'] text-[12px] leading-snug">
            {a.kind === 'discount' && a.requested_percent ? `${a.requested_percent}% ছাড় চাইছেন · ` : ''}{String(a.message || '').slice(0, 220)}
          </p>
          <button type="button" disabled={busy === a.id} onClick={() => void decide(a, true)} className="shrink-0 bg-green-600 px-2.5 py-1 text-[11px] font-extrabold text-white disabled:opacity-50">YES</button>
          <button type="button" disabled={busy === a.id} onClick={() => void decide(a, false)} className="shrink-0 border border-red-500 px-2.5 py-1 text-[11px] font-extrabold text-red-500 disabled:opacity-50">NO</button>
        </div>
      ))}
      {note && <p className="mt-1.5 font-['Hind_Siliguri'] text-[11.5px] text-green-600">{note}</p>}
    </div>
  );
};
