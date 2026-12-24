import React, { useCallback, useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';

/**
 * 🔒 EDITOR BANNERS (owner, Dec 24 2026 23:05) — own file; main admin › myrosebd.com site › Editor banners.
 * The big banners on top of MY ROSE BD Editing (/edit). Every banner has two pictures: PHONE 1080 × 1080 and COMPUTER
 * 1600 × 533. Any picture is made to that size by itself before it is saved (nothing is cut away: the rest is filled with
 * the same picture, blurred). Saved in site_settings 'editor_banners' (everyone reads, only admins write — RLS).
 */
type B = { id: string; on: boolean; phone: string; pc: string; link: string; title: string };
type Kind = 'phone' | 'pc';
const SIZE: Record<Kind, [number, number]> = { phone: [1080, 1080], pc: [1600, 533] };
const box = 'rounded-xl border border-white/[0.08] bg-[#11151E] p-3';
const input = 'w-full rounded-lg border border-white/10 bg-black/30 px-2.5 py-2 text-[13px] text-white';
const okLink = (u: string) => { try { return new URL(u).protocol === 'https:' && !/["'<>\s]/.test(u); } catch { return false; } };

async function fit(file: File, k: Kind): Promise<Blob> {
  const url = URL.createObjectURL(file);
  const img = await new Promise<HTMLImageElement>((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => rej(new Error('Could not read this picture.')); i.src = url; });
  const [W, H] = SIZE[k];
  const c = document.createElement('canvas');
  c.width = W; c.height = H;
  const x = c.getContext('2d')!;
  x.imageSmoothingQuality = 'high';
  const draw = (s: number, dy = 0.5) => x.drawImage(img, (W - img.width * s) / 2, (H - img.height * s) * dy, img.width * s, img.height * s);
  const cover = Math.max(W / img.width, H / img.height);
  const near = Math.abs(Math.log((img.width / img.height) / (W / H))) < 0.14;
  if (near) draw(cover);
  else {
    x.filter = 'blur(40px) brightness(.8)'; draw(cover * 1.15); x.filter = 'none';
    // phone: keep the whole picture above the two buttons (upper three quarters)
    if (k === 'phone') { const s = Math.min(W / img.width, (H * 0.74) / img.height); x.drawImage(img, (W - img.width * s) / 2, (H * 0.74 - img.height * s) / 2, img.width * s, img.height * s); } else draw(Math.min(W / img.width, H / img.height));
  }
  URL.revokeObjectURL(url);
  return new Promise((res, rej) => c.toBlob((b) => (b ? res(b) : rej(new Error('Could not convert the picture.'))), 'image/webp', 0.88));
}

export const AdminEditorBanners: React.FC = () => {
  const [rows, setRows] = useState<B[]>([]);
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState('');
  const [msg, setMsg] = useState('');
  const load = useCallback(async () => {
    const { data, error } = await supabase.from('site_settings').select('value').eq('key', 'editor_banners').maybeSingle();
    if (error) { setMsg(error.message); return; }
    let l = Array.isArray(data?.value) ? (data!.value as B[]) : null;
    if (!l) l = await fetch('/edit/data/home-banners.json').then((r) => r.json()).catch(() => []);
    setRows(l || []); setReady(true);
  }, []);
  useEffect(() => { void load(); }, [load]);

  const save = async (next: B[], done = 'Saved. The Editor shows it the next time it opens.') => {
    const before = rows;
    setRows(next);
    const { error } = await supabase.from('site_settings').upsert({ key: 'editor_banners', value: next, updated_at: new Date().toISOString() });
    if (error) { setRows(before); setMsg(error.message); } else setMsg(done);
  };
  const put = async (f: File, k: Kind) => {
    const blob = await fit(f, k);
    const path = `shop-banners/editor-${k}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}.webp`;
    const { error } = await supabase.storage.from('store-media').upload(path, blob, { contentType: 'image/webp', cacheControl: '31536000' });
    if (error) throw new Error(error.message);
    return supabase.storage.from('store-media').getPublicUrl(path).data.publicUrl;
  };
  const upload = async (f: File | undefined, k: Kind, id?: string) => {
    if (!f || busy) return;
    setBusy(id ? id + k : 'new'); setMsg('');
    try {
      const u = await put(f, k);
      if (id) await save(rows.map((r) => (r.id === id ? { ...r, [k]: u } : r)));
      else await save([{ id: `b${Date.now()}`, on: true, phone: u, pc: await put(f, 'pc'), link: 'https://www.myrosebd.com/start', title: '' }, ...rows], 'Banner added. Now give its link.');
    } catch (e) { setMsg(e instanceof Error ? e.message : String(e)); } finally { setBusy(''); }
  };
  const move = (i: number, d: number) => { const n = rows.slice(); const [r] = n.splice(i, 1); n.splice(i + d, 0, r); void save(n); };
  const pick = (k: Kind, r: B) => (
    <label className="block cursor-pointer">
      <span className="mb-1 block text-[11px] font-bold tracking-wider text-slate-400">{k === 'phone' ? 'PHONE · 1080 × 1080' : 'COMPUTER · 1600 × 533'}</span>
      <span className="relative block overflow-hidden bg-black/40" style={{ aspectRatio: k === 'phone' ? '1 / 1' : '3 / 1' }}>
        {(r[k] || r.phone) && <img src={r[k] || r.phone} alt={r.title} className="h-full w-full object-cover" />}
        {k === 'phone' && <span className="absolute inset-x-[4%] bottom-0 flex h-[23%] gap-[3%]" aria-hidden="true"><i className="flex flex-[1.6] items-center justify-center text-[10px] font-bold not-italic" style={{ background: 'rgba(255,255,255,.86)', color: '#0b0b0d' }}>New video</i><i className="flex flex-1 items-center justify-center text-[10px] font-bold not-italic" style={{ background: 'rgba(255,255,255,.86)', color: '#0b0b0d' }}>Edit photo</i></span>}
      </span>
      <span className="mt-1.5 flex h-9 items-center justify-center border border-white/20 text-[12px] font-bold text-white">{busy === r.id + k ? 'UPLOADING…' : 'CHANGE PICTURE'}</span>
      <input type="file" accept="image/*" className="hidden" disabled={Boolean(busy)} onChange={(e) => { void upload(e.target.files?.[0], k, r.id); e.target.value = ''; }} />
    </label>
  );
  return (
    <div className="space-y-3" data-testid="admin-editor-banners">
      <div className={box + ' space-y-2'}>
        <p className="text-[14px] font-bold text-white">Big banners on top of the Video Editor</p>
        <p className="text-[12.5px] leading-relaxed text-slate-400">Phone <b className="text-white">1080 × 1080</b> · Computer <b className="text-white">1600 × 533</b> · JPG, PNG or WebP. Another size is fitted by itself. Keep words in the upper three quarters: the two buttons cover the rest.</p>
        <label className={`flex h-11 w-full cursor-pointer items-center justify-center bg-emerald-600 text-[13px] font-extrabold text-white ${busy ? 'opacity-60' : ''}`}>
          {busy === 'new' ? 'UPLOADING…' : '+ UPLOAD NEW BANNER'}
          <input type="file" accept="image/*" className="hidden" disabled={Boolean(busy) || !ready || rows.length >= 10} onChange={(e) => { void upload(e.target.files?.[0], 'phone'); e.target.value = ''; }} />
        </label>
        {msg && <p className="text-[12.5px] font-bold text-teal-200" role="status">{msg}</p>}
        <a href="/edit" target="_blank" rel="noreferrer" className="inline-block text-[12px] font-bold text-teal-300 underline">Open the Editor</a>
      </div>
      <p className="px-1 text-[11px] font-bold tracking-wider text-slate-400">BANNERS · {rows.filter((r) => r.on !== false).length} ON · {rows.length} IN ALL (10 at most)</p>
      <div className="grid gap-3 lg:grid-cols-2">
        {rows.map((r, i) => (
          <div key={r.id} className={box + ' space-y-2.5'} data-testid="editor-banner">
            <div className="grid items-start gap-3" style={{ gridTemplateColumns: '2fr 3fr' }}>{pick('phone', r)}{pick('pc', r)}</div>
            <div className="flex gap-2">
              <input className={input} defaultValue={r.link} key={r.link} aria-label="Link" placeholder="https://…" autoCapitalize="off" onBlur={(e) => { const v = e.target.value.trim(); if (v === r.link) return; if (!okLink(v)) { setMsg('The link must start with https://'); return; } void save(rows.map((x) => (x.id === r.id ? { ...x, link: v } : x))); }} />
              <button type="button" aria-label="Move up" onClick={() => move(i, -1)} disabled={i === 0} className="bg-white/10 px-3 text-white disabled:opacity-30">▲</button>
              <button type="button" aria-label="Move down" onClick={() => move(i, 1)} disabled={i === rows.length - 1} className="bg-white/10 px-3 text-white disabled:opacity-30">▼</button>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button type="button" onClick={() => void save(rows.map((x) => (x.id === r.id ? { ...x, on: x.on === false } : x)))} className={`h-9 text-[12px] font-extrabold text-white ${r.on !== false ? 'bg-emerald-600' : 'bg-slate-600'}`}>{r.on !== false ? 'ON ✓' : 'OFF'}</button>
              <button type="button" onClick={() => { if (window.confirm('Delete this banner from the Editor?')) void save(rows.filter((x) => x.id !== r.id), 'Deleted.'); }} className="h-9 bg-rose-600 text-[12px] font-extrabold text-white">DELETE</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
