/**
 * 🔒 Dec 14 2026 (owner OK, mockup zayan_new_product_facebook_post_mockup — video/social = ZAYAN's lane): right after a
 * NEW product is saved in the shop admin (Products › ADD PRODUCT › SAVE), this card shows a ready Facebook post: the
 * product's first photo + a caption ZAYAN builds from the real facts (name, price, old price, sizes, cash on delivery,
 * the product link). No AI, no cost. The owner may edit the text. YES, POST → his connected Page (fb-page "photo_post",
 * owner only, his own shop photo only). No Page connected → COPY TEXT + OPEN FACEBOOK. NOT NOW → nothing is posted.
 * Same in demo, customers' admin and ROSE (one StorePanel). Own file.
 */
import React, { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { shopSite } from '../../lib/shopSite'; // Jan 1 2027: the address that really opens

export type NewPost = { name: string; price: number; old_price?: number | null; options?: string[]; image?: string; key: string };
type Page = { page_id: string; name: string };
const BN = /[ঀ-৿]/;

export function zayanCaption(p: NewPost, link: string): string {
  const bn = BN.test(p.name);
  const old = p.old_price && p.old_price > p.price ? (bn ? ` (আগে ৳${p.old_price})` : ` (was ৳${p.old_price})`) : '';
  const sizes = (p.options || []).filter(Boolean);
  return bn
    ? [`নতুন এসেছে! ${p.name}`, sizes.length ? `সাইজ/অপশন: ${sizes.join(', ')}` : '', `দাম ৳${p.price}${old}`, 'সারা দেশে ক্যাশ অন ডেলিভারি।', `অর্ডার করুন: ${link}`].filter(Boolean).join('\n')
    : [`New arrival! ${p.name}`, sizes.length ? `Sizes: ${sizes.join(', ')}` : '', `Price ৳${p.price}${old}`, 'Cash on delivery all over Bangladesh.', `Order: ${link}`].filter(Boolean).join('\n');
}

export const ZayanPostCard: React.FC<{ store: { id: string; slug?: string; custom_domain?: string | null; domain_ready?: boolean; subdomain_ready?: boolean }; post: NewPost; onClose: () => void }> = ({ store, post, onClose }) => {
  const base = store.custom_domain && store.domain_ready ? `${store.custom_domain}` : `${shopSite(store)}`;
  const [text, setText] = useState(() => zayanCaption(post, `${base}/?p=${encodeURIComponent(post.key)}`));
  const [pages, setPages] = useState<Page[] | null>(null);
  const [page, setPage] = useState('');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  useEffect(() => {
    void supabase.rpc('my_fb_pages').then(({ data }) => {
      const l = ((data as Array<{ page_id?: string; id?: string; name: string }>) || []).map((x) => ({ page_id: String(x.page_id || x.id || ''), name: x.name })).filter((x) => x.page_id);
      setPages(l);
      if (l[0]) setPage(l[0].page_id);
    });
  }, []);
  const post_ = async () => {
    setBusy(true); setMsg('');
    try {
      const { data, error } = await supabase.functions.invoke('fb-page', { body: { action: 'photo_post', store_id: store.id, page_id: page, image_url: post.image, message: text } });
      let r = data as { ok?: boolean; message?: string; page?: string } | null;
      if (error) { try { r = (await (error as { context?: { json?: () => Promise<unknown> } }).context?.json?.()) as typeof r; } catch { /* keep */ } }
      if (r?.ok) { setMsg(`✓ ${r.page || 'Page'}-এ পোস্ট হয়েছে`); setTimeout(onClose, 2500); }
      else setMsg(r?.message || 'পোস্ট হলো না');
    } finally { setBusy(false); }
  };
  const copyOpen = async () => {
    try { await navigator.clipboard.writeText(text); } catch { /* ignore */ }
    window.open('https://www.facebook.com/', '_blank', 'noopener');
    setMsg('লেখা কপি হয়েছে — Facebook-এ পেস্ট করুন');
  };
  return (
    <div className="border border-pink-400/40 bg-pink-500/[0.05] p-3 text-[12.5px]" data-testid="zayan-post">
      <p className="mb-2 text-[11px] font-extrabold tracking-wider text-pink-300">ZAYAN · FACEBOOK POST</p>
      <div className="flex gap-2.5">
        {post.image ? <img src={post.image} alt="" className="h-[72px] w-[72px] shrink-0 object-cover" /> : null}
        <textarea value={text} onChange={(e) => setText(e.target.value.slice(0, 2000))} rows={5} className="min-w-0 flex-1 resize-y rounded-md border border-white/10 bg-black/30 p-2 text-[12.5px] text-slate-100" />
      </div>
      {pages && pages.length > 1 && (
        <select value={page} onChange={(e) => setPage(e.target.value)} className="mt-2 w-full rounded-md border border-white/10 bg-black/30 p-1.5 text-[12px] text-slate-100">
          {pages.map((p) => <option key={p.page_id} value={p.page_id}>{p.name}</option>)}
        </select>
      )}
      {pages && pages.length === 1 && <p className="mt-1.5 text-[11px] text-slate-400">Page: {pages[0].name}</p>}
      <div className="mt-2 flex gap-2">
        {pages && pages.length && post.image ? (
          <button type="button" disabled={busy || !text.trim()} onClick={() => void post_()} className="flex-1 rounded-full bg-pink-600 py-2 font-extrabold text-white disabled:opacity-60">{busy ? '…' : 'YES, POST'}</button>
        ) : (
          <button type="button" onClick={() => void copyOpen()} className="flex-1 rounded-full bg-pink-600 py-2 font-extrabold text-white">COPY TEXT + OPEN FACEBOOK</button>
        )}
        <button type="button" onClick={onClose} className="flex-1 rounded-full border border-white/20 py-2 font-bold text-slate-200">NOT NOW</button>
      </div>
      {msg && <p className="mt-1.5 text-[11.5px] text-slate-200">{msg}</p>}
    </div>
  );
};
