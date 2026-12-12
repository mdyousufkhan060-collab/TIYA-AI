/**
 * Admin › Shops › All inbox (owner MD YOUSUF KHAN OK, Dec 7 2026 19:47, mockup rose_business_inbox_mockup). Own file.
 * Every business as one numbered bar with its new WhatsApp / Page / e-mail messages; tapping a bar opens that
 * business's INBOX right under it (the same page the owner sees). Looking here does not mark anything as seen.
 */
import React, { useEffect, useState } from 'react';
import { ChevronDown, ChevronUp, Loader2 } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { BusinessInbox } from '../workspace/BusinessInbox';

type Row = { business_id: string; name: string; owner_email: string | null; wa_new: number; page_new: number; mail_new: number; total: number; last_at: string | null };

// Dec 12 2026 (owner: pages slow): the last list shows at once while a fresh one loads
let INBOX_CACHE: Row[] | null = null;
export const AdminInbox: React.FC = () => {
  const [rows, setRows] = useState<Row[] | null>(INBOX_CACHE);
  const [open, setOpen] = useState('');
  const [err, setErr] = useState('');
  useEffect(() => {
    void supabase.rpc('admin_inbox_overview').then(({ data, error }) => {
      if (error) setErr(error.message);
      INBOX_CACHE = (data as Row[]) || [];
      setRows(INBOX_CACHE);
    });
  }, []);
  if (!rows) return <div className="grid h-24 place-items-center"><Loader2 className="h-5 w-5 animate-spin text-teal-300" /></div>;
  const allNew = rows.reduce((a, r) => a + r.wa_new + r.page_new + r.mail_new, 0);
  return (
    <div className="space-y-1.5">
      <p className="px-1 text-[12px] text-slate-400">{rows.length} business{rows.length === 1 ? '' : 'es'} · {allNew} new message{allNew === 1 ? '' : 's'} · WhatsApp · Page · e-mail</p>
      {err && <p className="px-1 text-[12px] text-rose-300">{err}</p>}
      {rows.map((r, i) => {
        const isOpen = open === r.business_id;
        const n = r.wa_new + r.page_new + r.mail_new;
        return (
          <div key={r.business_id}>
            <button type="button" onClick={() => setOpen(isOpen ? '' : r.business_id)} className={`flex min-h-[54px] w-full items-center gap-2.5 rounded-2xl border px-2.5 py-1.5 text-left ${isOpen ? 'border-teal-400 bg-teal-500/10' : 'border-[#243049] bg-[#182032]'}`} style={{ borderLeft: '4px solid #0f766e' }}>
              <span className="shrink-0 rounded-md bg-[#121a29] px-1.5 py-0.5 text-[10px] font-bold tabular-nums text-[#9aa7bb]">{String(i + 1).padStart(2, '0')}</span>
              <span className="min-w-0 flex-1">
                <b className="block truncate text-[14px] font-bold text-[#e8ecf3]">{r.name}</b>
                <small className="mt-0.5 block truncate text-[10.5px] text-[#9aa7bb]">
                  {n ? `${n} new · WhatsApp ${r.wa_new} · Page ${r.page_new} · Email ${r.mail_new}` : r.total ? `${r.total} messages · no new` : 'no messages yet'}{r.owner_email ? ` · ${r.owner_email}` : ''}
                </small>
              </span>
              {n > 0 && <span className="shrink-0 rounded-full bg-sky-500 px-2 text-[11px] font-bold text-white">{n}</span>}
              {isOpen ? <ChevronUp className="h-4 w-4 shrink-0 text-teal-300" /> : <ChevronDown className="h-4 w-4 shrink-0 text-teal-300" />}
            </button>
            {isOpen && <div className="mt-1.5"><BusinessInbox businessId={r.business_id} admin /></div>}
          </div>
        );
      })}
      {!rows.length && <p className="px-1 text-[12px] text-slate-400">No business yet.</p>}
    </div>
  );
};
