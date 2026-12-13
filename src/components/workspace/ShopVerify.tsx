// 🔒 Dec 13 2026 (owner OK 12:51, mockup verified_shop_badge_mockup): VERIFIED SHOP. No new bar.
// ShopVerifyBox: at the bottom of the shop's COMPANY INFO — the owner picks Trade licence / NID / Passport and uploads a
// photo (private bucket shop-licences, only the MY ROSE BD admin sees it). AdminShopVerify: in the main admin's shop
// page (under REFERRALS) — view, Approve / Reject; the photo is deleted after the decision, only the result is kept.
// Approved: stores.verified = true → the shop shows "Verified shop" (licence) or "Verified owner" (NID / passport).
import React, { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';

type V = { status: string; doc: string; path: string; note: string | null } | null;
const DOCS: Array<[string, string]> = [['licence', 'Trade licence'], ['nid', 'NID (voter ID)'], ['passport', 'Passport']];

export const ShopVerifyBox: React.FC<{ storeId: string; verified?: boolean }> = ({ storeId, verified }) => {
  const [v, setV] = useState<V>(null);
  const [doc, setDoc] = useState('licence');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  const load = () => void supabase.from('shop_verifications').select('status,doc,path,note').eq('store_id', storeId).maybeSingle().then(({ data }) => setV(data as V));
  useEffect(load, [storeId]);
  // Dec 13 2026 (owner): the badge opens only after the shop has run 6 months
  const [waitDays, setWaitDays] = useState(0);
  useEffect(() => { void supabase.from('stores').select('created_at').eq('id', storeId).maybeSingle().then(({ data }) => { const c = (data as { created_at?: string } | null)?.created_at; if (c) { const open = new Date(c); open.setMonth(open.getMonth() + 6); setWaitDays(Math.max(0, Math.ceil((open.getTime() - Date.now()) / 864e5))); } }); }, [storeId]);
  if (storeId === 'demo-store') return null;
  const send = async (f: File) => {
    if (!/^image\//.test(f.type) && f.type !== 'application/pdf') return setMsg('Send a photo or a PDF.');
    if (f.size > 8 * 1024 * 1024) return setMsg('The file is too big (max 8 MB).');
    setBusy(true); setMsg('');
    const path = `${storeId}/${Date.now()}-${doc}.${(f.name.split('.').pop() || 'jpg').toLowerCase()}`;
    const up = await supabase.storage.from('shop-licences').upload(path, f, { upsert: false });
    if (up.error) { setBusy(false); return setMsg(up.error.message); }
    const { data } = await supabase.rpc('submit_shop_licence', { p_store: storeId, p_path: path, p_doc: doc });
    setBusy(false);
    setMsg((data as { message?: string } | null)?.message || '');
    load();
  };
  const st = verified ? 'approved' : v?.status;
  return (
    <div className="mt-4 border-t border-white/10 pt-3" data-testid="shop-verify">
      <p className="text-[12px] font-extrabold tracking-wider text-teal-300">VERIFIED SHOP</p>
      {st === 'approved'
        ? <p className="mt-1 text-[13px] font-bold text-emerald-400">✓ Your shop is Verified. Customers see the badge.</p>
        : st === 'pending'
          ? <p className="mt-1 text-[13px] text-amber-300">Sent · waiting for MY ROSE BD to check.</p>
          : waitDays > 0
            ? <p className="mt-1 text-[12.5px] leading-snug text-slate-300">দোকান ৬ মাস চালানোর পর Verified ব্যাজের জন্য আবেদন করা যাবে। আর <b>{waitDays}</b> দিন বাকি।</p>
          : (
            <>
              <p className="mt-1 text-[12px] leading-snug text-slate-300">ট্রেড লাইসেন্স, অথবা মালিকের NID বা পাসপোর্টের ছবি দিন। শুধু MY ROSE BD দেখবে, কাস্টমার দেখবে না। যাচাইয়ের পর ছবিটা মুছে ফেলা হয়।</p>
              {v?.status === 'rejected' && <p className="mt-1 text-[12px] text-rose-400">Not accepted{v.note ? `: ${v.note}` : ''}. Please send a clear photo again.</p>}
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <select value={doc} onChange={(e) => setDoc(e.target.value)} className="border border-white/20 bg-black/30 px-2 py-1.5 text-[12.5px] text-white">
                  {DOCS.map(([k, t]) => <option key={k} value={k}>{t}</option>)}
                </select>
                <label className={`cursor-pointer border border-teal-400 px-3 py-1.5 text-[12.5px] font-bold text-teal-200 ${busy ? 'opacity-50' : ''}`}>
                  {busy ? 'Sending…' : 'Upload photo'}
                  <input type="file" accept="image/*,application/pdf" className="hidden" disabled={busy} onChange={(e) => { const f = e.target.files?.[0]; if (f) void send(f); e.target.value = ''; }} />
                </label>
              </div>
            </>
          )}
      {msg && <p className="mt-1 text-[12px] text-slate-300">{msg}</p>}
    </div>
  );
};

export const AdminShopVerify: React.FC<{ storeId: string; box: string }> = ({ storeId, box }) => {
  const [v, setV] = useState<V>(null);
  const [url, setUrl] = useState('');
  const [done, setDone] = useState('');
  useEffect(() => {
    void supabase.from('shop_verifications').select('status,doc,path,note').eq('store_id', storeId).maybeSingle().then(async ({ data }) => {
      const r = data as V; setV(r);
      if (r?.path) { const s = await supabase.storage.from('shop-licences').createSignedUrl(r.path, 600); setUrl(s.data?.signedUrl || ''); }
    });
  }, [storeId]);
  if (!v) return null;
  const decide = async (ok: boolean) => {
    const note = ok ? null : (window.prompt('Why not accepted? (the shop owner sees this)') || null);
    const path = v.path;
    const { error } = await supabase.rpc('admin_verify_shop', { p_store: storeId, p_ok: ok, p_note: note });
    if (error) return setDone(error.message);
    if (path) await supabase.storage.from('shop-licences').remove([path]);
    setV({ ...v, status: ok ? 'approved' : 'rejected', path: '' }); setUrl(''); setDone(ok ? 'Approved ✓ · photo deleted' : 'Rejected · photo deleted');
  };
  const docName = DOCS.find(([k]) => k === v.doc)?.[1] || 'Document';
  return (
    <div className={box} data-testid="admin-shop-verify">
      <p className="mb-1 flex text-[11px] font-bold tracking-wider text-teal-300"><span className="flex-1">VERIFIED SHOP · {docName.toUpperCase()}</span><span>{v.status.toUpperCase()}</span></p>
      {v.status === 'pending' && (
        <div className="flex items-center gap-2">
          {url ? <a href={url} target="_blank" rel="noreferrer" className="flex-1 text-[12.5px] font-bold text-sky-300 underline">View photo ›</a> : <span className="flex-1 text-[12px] text-slate-400">Loading…</span>}
          <button type="button" onClick={() => void decide(false)} className="border border-rose-400 px-3 py-1 text-[12px] font-bold text-rose-300">Reject</button>
          <button type="button" onClick={() => void decide(true)} className="bg-emerald-600 px-3 py-1 text-[12px] font-bold text-white">Approve</button>
        </div>
      )}
      {done && <p className="mt-1 text-[12px] text-slate-300">{done}</p>}
    </div>
  );
};
