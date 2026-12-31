// 🔒 Dec 13 2026 (owner OK 12:51, mockup verified_shop_badge_mockup): VERIFIED SHOP. No new bar.
// ShopVerifyBox: at the bottom of the shop's COMPANY INFO — the owner picks Trade licence / NID / Passport and uploads a
// photo (private bucket shop-licences, only the MY ROSE BD admin sees it). AdminShopVerify: in the main admin's shop
// page (under REFERRALS) — view, Approve / Reject; the photo is deleted after the decision, only the result is kept.
// Approved: stores.verified = true → the shop shows "Verified shop" (licence) or "Verified owner" (NID / passport).
import React, { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { VerifiedTick } from '../site/VerifiedTick'; // Dec 18 2026: the tick shown as an example while waiting

// Dec 13 2026 (owner): "scanner" — the photo is cleaned like a scan: turned upright by the browser, made at most 1600 px,
// and its light/dark stretched so the writing is clear. The owner sees it first, can retake, and sends only with SAVE.
async function scanPhoto(f: File): Promise<Blob> {
  const url = URL.createObjectURL(f);
  try {
    const img = await new Promise<HTMLImageElement>((ok, bad) => { const i = new Image(); i.onload = () => ok(i); i.onerror = bad; i.src = url; });
    const k = Math.min(1, 1600 / Math.max(img.naturalWidth, img.naturalHeight));
    const w = Math.round(img.naturalWidth * k), h = Math.round(img.naturalHeight * k);
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const g = c.getContext('2d'); if (!g) return f;
    g.drawImage(img, 0, 0, w, h);
    const d = g.getImageData(0, 0, w, h), px = d.data, hist = new Array(256).fill(0);
    for (let i = 0; i < px.length; i += 4) hist[Math.round(px[i] * 0.299 + px[i + 1] * 0.587 + px[i + 2] * 0.114)]++;
    const n = w * h; let lo = 0, hi = 255, acc = 0;
    for (let v = 0; v < 256; v++) { acc += hist[v]; if (acc > n * 0.02) { lo = v; break; } }
    acc = 0; for (let v = 255; v >= 0; v--) { acc += hist[v]; if (acc > n * 0.02) { hi = v; break; } }
    const span = Math.max(30, hi - lo);
    for (let i = 0; i < px.length; i += 4) for (let j = 0; j < 3; j++) px[i + j] = Math.max(0, Math.min(255, ((px[i + j] - lo) * 255) / span));
    g.putImageData(d, 0, 0);
    return await new Promise<Blob>((ok) => c.toBlob((b) => ok(b || f), 'image/jpeg', 0.88));
  } catch { return f; } finally { URL.revokeObjectURL(url); }
}

type V = { status: string; doc: string; path: string; note: string | null } | null;
// 🔒 Jan 1 2027 01:57 (owner): any one of these three; opens after 1 month (was 6)
const DOCS: Array<[string, string]> = [['nid', 'NID (voter ID)'], ['passport', 'Passport'], ['driving', 'Driving licence']];

export const ShopVerifyBox: React.FC<{ storeId: string; verified?: boolean }> = ({ storeId, verified }) => {
  const [v, setV] = useState<V>(null);
  const [doc, setDoc] = useState('nid');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  const load = () => void supabase.from('shop_verifications').select('status,doc,path,note').eq('store_id', storeId).maybeSingle().then(({ data }) => setV(data as V));
  useEffect(load, [storeId]);
  // Dec 13 2026 (owner): the badge opens only after the shop has run 1 month (Jan 1 2027, was 6)
  const [waitDays, setWaitDays] = useState(0);
  useEffect(() => { void supabase.from('stores').select('created_at').eq('id', storeId).maybeSingle().then(({ data }) => { const c = (data as { created_at?: string } | null)?.created_at; if (c) { const open = new Date(c); open.setMonth(open.getMonth() + 1); setWaitDays(Math.max(0, Math.ceil((open.getTime() - Date.now()) / 864e5))); } }); }, [storeId]);
  const demo = storeId === 'demo-store';
  const [shot, setShot] = useState<{ blob: Blob; url: string; pdf?: File } | null>(null);
  const pick = async (f: File) => {
    setMsg('');
    if (f.type === 'application/pdf') { if (f.size > 8 * 1024 * 1024) return setMsg('The file is too big (max 8 MB).'); return setShot({ blob: f, url: '', pdf: f }); }
    if (!/^image\//.test(f.type)) return setMsg('Send a photo or a PDF.');
    const b = await scanPhoto(f);
    setShot({ blob: b, url: URL.createObjectURL(b) });
  };
  const retake = () => { if (shot?.url) URL.revokeObjectURL(shot.url); setShot(null); setMsg(''); };
  const send = async () => {
    if (!shot) return;
    if (demo) return setMsg('Demo only: in a real shop this is sent to MY ROSE BD.');
    setBusy(true); setMsg('');
    const ext = shot.pdf ? 'pdf' : 'jpg';
    const path = `${storeId}/${Date.now()}-${doc}.${ext}`;
    const up = await supabase.storage.from('shop-licences').upload(path, shot.blob, { upsert: false, contentType: shot.pdf ? 'application/pdf' : 'image/jpeg' });
    if (up.error) { setBusy(false); return setMsg(up.error.message); }
    const { data } = await supabase.rpc('submit_shop_licence', { p_store: storeId, p_path: path, p_doc: doc });
    setBusy(false);
    setMsg((data as { message?: string } | null)?.message || '');
    retake();
    load();
  };
  const st = verified ? 'approved' : v?.status;
  return (
    <div className="mt-4 border-t border-white/10 pt-3" data-testid="shop-verify">
      <p className="text-[12px] font-extrabold tracking-wider text-teal-300">VERIFIED SHOP</p>
      {st === 'approved'
        ? <p className="mt-1 text-[13px] font-bold text-[#f43f5e]"><VerifiedTick size={15} /> Your shop is Verified. Customers see the badge.</p>
        : st === 'pending'
          ? <p className="mt-1 text-[13px] text-amber-300">Sent · waiting for MY ROSE BD to check.</p>
          : waitDays > 0 && !demo
            ? (
              // 🔒 Dec 18 2026 (owner): explain what Verified is while the month runs — the tick it brings, and that the
              // photo / scanner buttons appear here by themselves when the time is up (nothing to do now)
              <div className="mt-1 space-y-1.5 text-[12.5px] leading-snug text-slate-300" data-testid="shop-verify-wait">
                <p>Verified করতে চাইলে দোকান <b>১ মাস</b> চালানোর পর করতে পারবেন। তখন আপনার দোকানের নামের পাশে এরকম চিহ্ন আসবে:</p>
                <p className="inline-flex items-center gap-1 rounded-lg border border-white/15 bg-black/30 px-2.5 py-1 text-[13.5px] font-bold text-white">আপনার দোকানের নাম <VerifiedTick size={16} /></p>
                <p>১ মাস পূর্ণ হলে এখানে নিজে থেকেই NID, পাসপোর্ট বা ড্রাইভিং লাইসেন্সের ছবি তোলার (ক্যামেরা ও স্ক্যানার) বোতাম চলে আসবে। আর <b>{String(waitDays).replace(/\d/g, (d) => '০১২৩৪৫৬৭৮৯'[Number(d)])}</b> দিন বাকি।</p>
              </div>
            )
          : (
            <>
              <p className="mt-1 text-[12px] leading-snug text-slate-300">মালিকের NID, পাসপোর্ট বা ড্রাইভিং লাইসেন্স, যেকোনো একটার ছবি দিন। শুধু MY ROSE BD দেখবে, কাস্টমার দেখবে না। যাচাইয়ের পর ছবিটা মুছে ফেলা হয়।</p>
              {v?.status === 'rejected' && <p className="mt-1 text-[12px] text-rose-400">Not accepted{v.note ? `: ${v.note}` : ''}. Please send a clear photo again.</p>}
              {!shot ? (
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  <select value={doc} onChange={(e) => setDoc(e.target.value)} className="border border-white/20 bg-black/30 px-2 py-1.5 text-[12.5px] text-white">
                    {DOCS.map(([k, t]) => <option key={k} value={k}>{t}</option>)}
                  </select>
                  <label className="cursor-pointer border border-teal-400 bg-teal-500/10 px-3 py-1.5 text-[12.5px] font-bold text-teal-200">
                    📷 Take photo
                    <input type="file" accept="image/*" capture="environment" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) void pick(f); e.target.value = ''; }} />
                  </label>
                  <label className="cursor-pointer text-[12px] text-slate-400 underline">
                    or choose a file
                    <input type="file" accept="image/*,application/pdf" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) void pick(f); e.target.value = ''; }} />
                  </label>
                </div>
              ) : (
                <div className="mt-2 space-y-2" data-testid="shop-verify-preview">
                  {shot.url ? <img src={shot.url} alt="Scanned document" className="max-h-[320px] w-full border border-white/15 bg-white object-contain" /> : <p className="text-[12.5px] text-slate-200">📄 PDF ready to send</p>}
                  <p className="text-[12px] text-slate-300">লেখা পরিষ্কার পড়া যাচ্ছে? না হলে আবার তুলুন।</p>
                  <div className="flex gap-2">
                    <button type="button" onClick={retake} className="flex-1 border border-white/25 py-2 text-[12.5px] font-bold text-slate-100">↺ RETAKE</button>
                    <button type="button" disabled={busy} onClick={() => void send()} className="flex-1 bg-emerald-600 py-2 text-[12.5px] font-extrabold text-white disabled:opacity-50">{busy ? 'Sending…' : '✓ SAVE & SEND'}</button>
                  </div>
                </div>
              )}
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
  const docName = DOCS.find(([k]) => k === v.doc)?.[1] || (v.doc === 'licence' ? 'Trade licence' : 'Document');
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
