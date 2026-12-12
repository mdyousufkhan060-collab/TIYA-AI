/**
 * 🔒 Dec 12 2026 (owner: "অই আমাকে বলছে বিল টা স্ক্রিনে আছে কিন্তু বিলটা আসলে স্ক্রিনে নাই … ভয়েসে কথা বলছি").
 * window.open from voice is blocked (no tap), so ROSE now shows the A4 bill INSIDE the app: a full-screen sheet with the bill.
 * ✕ / the phone back button close it and return to the same page. "Download PDF" opens it in the browser (a real tap).
 * Own file. LOCKED. Opened with: window.dispatchEvent(new CustomEvent('rose:show-bill', { detail: { link, no } }))
 */
import React, { useEffect, useState } from 'react';

type Bill = { link: string; no?: string };

export function showBill(link: string, no?: string) {
  window.dispatchEvent(new CustomEvent('rose:show-bill', { detail: { link, no } }));
}

export const BillViewer: React.FC = () => {
  const [bill, setBill] = useState<Bill | null>(null);

  useEffect(() => {
    const on = (e: Event) => {
      const d = (e as CustomEvent<Bill>).detail;
      if (!d?.link) return;
      setBill(d);
      try { window.history.pushState({ roseBill: true }, ''); } catch { /* still opens */ }
    };
    window.addEventListener('rose:show-bill', on);
    return () => window.removeEventListener('rose:show-bill', on);
  }, []);

  useEffect(() => {
    if (!bill) return;
    const back = () => setBill(null);
    window.addEventListener('popstate', back);
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') close(); };
    window.addEventListener('keydown', esc);
    return () => { window.removeEventListener('popstate', back); window.removeEventListener('keydown', esc); };
  }, [bill]);

  const close = () => {
    if ((window.history.state as { roseBill?: boolean } | null)?.roseBill) window.history.back();
    else setBill(null);
  };

  if (!bill) return null;
  return (
    <div className="fixed inset-0 z-[120] flex flex-col bg-black/80 backdrop-blur-sm" data-testid="bill-viewer">
      <div className="flex items-center gap-2 border-b border-white/10 bg-[#0b0e14] px-3 py-2 text-slate-100">
        <button type="button" onClick={close} className="rounded-lg bg-slate-800 px-3 py-1.5 text-[13px] font-extrabold" aria-label="Back">← Back</button>
        <p className="min-w-0 flex-1 truncate text-[12px] font-extrabold tracking-widest text-teal-300">BILL{bill.no ? ` · ${bill.no}` : ''}</p>
        <a href={bill.link} target="_blank" rel="noopener noreferrer" className="rounded-lg bg-teal-600 px-3 py-1.5 text-[12.5px] font-extrabold text-white">Download PDF</a>
        <button type="button" onClick={close} className="rounded-lg bg-slate-800 px-2.5 py-1.5 text-[13px] font-extrabold" aria-label="Close">✕</button>
      </div>
      <iframe title="Bill" src={bill.link} className="w-full flex-1 border-0 bg-white" />
    </div>
  );
};

export default BillViewer;
