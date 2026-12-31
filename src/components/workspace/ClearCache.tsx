/**
 * 🔒 Dec 29 2026 (owner OK 21:06, Clear-Cache-Mockup.png): CLEAR CACHE in every shop's admin (since Dec 31 2026: Settings › the shop's name, at the end). Asks once, then the shop's saved
 * pages are thrown away on the server (api/_clear_cache.js, only this person's own shop) and the old files saved on this phone or computer. Never touches products,
 * orders, photos, the login or anything the person wrote. Own dialog: the phone app does not show the browser's confirm box. Own file.
 */
import React, { useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { supabase } from '../../lib/supabase';

async function clearHere(url: string) { // old files on this device; the login (localStorage) stays
  try { if ('caches' in window) for (const k of await caches.keys()) if (!k.startsWith('rose-offline')) await caches.delete(k); } catch { /* not allowed here */ }
  try { await fetch(url, { cache: 'reload', mode: 'no-cors' }); } catch { /* the shop opens fresh anyway */ }
}

export const ClearCache: React.FC<{ storeId: string; url: string; light: boolean; className: string }> = ({ storeId, url, light, className }) => {
  const [ask, setAsk] = useState(false);
  const [busy, setBusy] = useState(false);
  const [said, setSaid] = useState<{ ok: boolean; t: string } | null>(null);
  const go = async () => {
    setBusy(true); setSaid(null);
    try {
      const { data } = await supabase.auth.getSession();
      const r = await fetch('/api/clear-cache', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${data.session?.access_token || ''}` }, body: JSON.stringify({ store: storeId }) });
      const d = await r.json().catch(() => ({ ok: false }));
      if (d.ok) await clearHere(url);
      setSaid(d.ok ? { ok: true, t: '✓ পরিষ্কার হয়েছে। দোকানের নতুন পাতা এখন সবাই দেখবে।' } : { ok: false, t: d.why === 'wait' ? 'একটু আগেই করা হয়েছে। ২০ সেকেন্ড পরে আবার চাপুন।' : r.status === 401 || r.status === 403 ? 'এই কাজটা শুধু দোকানের মালিক করতে পারেন।' : 'এখন হলো না। একটু পরে আবার চাপুন।' });
    } catch { setSaid({ ok: false, t: 'ইন্টারনেট পাওয়া যাচ্ছে না। আবার চাপুন।' }); }
    setBusy(false); setAsk(false);
  };
  const b = 'h-10 border px-4 text-[12px] font-bold disabled:opacity-60';
  return (
    <>
      <button type="button" className={`${className} bg-white/10`} disabled={busy} onClick={() => setAsk(true)} data-testid="clear-cache"><RefreshCw className={`h-3.5 w-3.5 ${busy ? 'animate-spin' : ''}`} /> CLEAR CACHE</button>
      {said && <p role="status" className={`col-span-2 font-['Hind_Siliguri'] text-[13.5px] font-semibold ${said.ok ? 'text-emerald-600' : 'text-rose-600'}`}>{said.t}</p>}
      {ask && (
        <div className="fixed inset-0 z-[200] grid place-items-center bg-black/50 p-4" role="dialog" aria-modal="true" aria-label="Clear cache" onClick={() => !busy && setAsk(false)}>
          <div className="w-full max-w-sm border p-4 font-['Hind_Siliguri']" style={{ background: light ? '#ffffff' : '#000000', color: light ? '#111111' : '#f3f3f3', borderColor: light ? '#d4d4da' : '#3a3a40' }} onClick={(e) => e.stopPropagation()}>
            <p className="text-[16px] font-bold">CLEAR CACHE?</p>
            <p className="mt-1 text-[14.5px]">জমে থাকা পুরনো পাতা মুছে নতুন করে আসবে।</p>
            <p className="mt-1 text-[14.5px] font-semibold" style={{ color: light ? '#0f7a43' : '#4ade80' }}>✓ পণ্য, অর্ডার, ছবি আর লগইন কিছুই মুছবে না</p>
            <div className="mt-4 flex justify-end gap-2">
              <button type="button" className={b} style={{ borderColor: light ? '#d4d4da' : '#3a3a40', background: 'transparent', color: 'inherit' }} disabled={busy} onClick={() => setAsk(false)}>CANCEL</button>
              <button type="button" className={b} style={{ borderColor: '#c8102e', background: '#c8102e', color: '#ffffff' }} disabled={busy} onClick={() => void go()} data-testid="clear-cache-yes">{busy ? 'CLEARING…' : 'CLEAR'}</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
export default ClearCache;
