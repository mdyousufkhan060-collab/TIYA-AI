/**
 * 🔒 Dec 12 2026 (owner OK, bill-mockup ①) — 30 minutes after a paid plan, ROSE asks ONLY the admin (phone + PC):
 * "… বিল পাঠিয়ে দেব?"  হ্যাঁ, পাঠাও → the bill goes to the buyer's Gmail · দেখাও → the A4 bill · না → skipped.
 * Own file. LOCKED. Shown only when App mounts it for an admin; the RPC itself also checks is_admin().
 */
import React, { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { sendBill } from './AdminBills';
import { showBill } from './BillViewer';

type Ask = { id: string; no: string; token: string; name: string | null; email: string | null; account_label: string | null; total: number; method: string };
const bn = (n: number) => String(Math.round(n).toLocaleString('en-IN')).replace(/\d/g, (d) => '০১২৩৪৫৬৭৮৯'[Number(d)]);

export const AdminBillAsk: React.FC = () => {
  const [ask, setAsk] = useState<Ask | null>(null);
  const [msg, setMsg] = useState('');
  useEffect(() => {
    let stop = false;
    const check = async () => {
      if (document.visibilityState !== 'visible' || ask) return;
      const { data } = await supabase.rpc('admin_invoices_to_ask');
      const a = ((data as Ask[]) || [])[0];
      if (!stop && a) {
        setAsk(a);
        await supabase.from('admin_invoices').update({ asked_at: new Date().toISOString() }).eq('id', a.id);
      }
    };
    void check();
    const t = window.setInterval(() => void check(), 120000);
    return () => { stop = true; window.clearInterval(t); };
  }, [ask]);
  if (!ask) return null;
  const done = (m: string) => { setMsg(m); window.setTimeout(() => { setAsk(null); setMsg(''); }, 2500); };
  return (
    <div className="fixed bottom-24 right-3 z-[80] w-[min(360px,calc(100vw-24px))] rounded-2xl border border-teal-500/40 bg-[#0b0e14]/95 p-3 text-[13.5px] text-slate-100 shadow-2xl" data-testid="bill-ask">
      <p className="mb-1 text-[10.5px] font-extrabold tracking-widest text-teal-300">ROSE · ADMIN · BILL</p>
      <p className="leading-relaxed">ইউসুফ, <b>{ask.name || ask.email}</b> {ask.account_label} নিয়েছেন — ৳{bn(ask.total)}। ওনার Gmail-এ বিল ({ask.no}) পাঠিয়ে দেব?</p>
      {msg ? <p className="mt-2 text-teal-200">{msg}</p> : (
        <div className="mt-2 grid grid-cols-3 gap-1.5 text-[12.5px] font-extrabold">
          <button type="button" className="rounded-lg bg-teal-600 py-2 text-white" onClick={() => void sendBill(ask.id).then((r) => done(r.ok ? `পাঠানো হয়েছে — ${r.to}` : `পাঠানো গেল না: ${r.error}`))}>হ্যাঁ, পাঠাও</button>
          <button type="button" className="rounded-lg bg-slate-700 py-2 text-center text-white" onClick={() => showBill(`https://www.myrosebd.com/i/${ask.token}`, ask.no)}>দেখাও</button>
          <button type="button" className="rounded-lg bg-slate-800 py-2 text-slate-300" onClick={() => void supabase.from('admin_invoices').update({ status: 'skipped' }).eq('id', ask.id).then(() => done('ঠিক আছে, পাঠাচ্ছি না। ADMIN › Money › Bills-এ থাকল।'))}>না</button>
        </div>
      )}
    </div>
  );
};

export default AdminBillAsk;
