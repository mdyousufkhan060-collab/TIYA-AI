import React, { useCallback, useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';

/**
 * 30 ALL SHOPS BANNER (owner, Dec 1 2026 11:02 AM) — own file. LOCKED.
 * The thin banners every shop admin home shows (AllShopsBanner.tsx). Upload a picture (best 1600 × 533, 3:1), give a
 * link (tab:domain, tab:plan, tab:chat … opens that admin bar; /demos or https://… opens a page), order, ON / OFF.
 */
type Row = { id: string; image_url: string; title: string; link: string; sort: number; active: boolean };
const box = 'rounded-xl border border-white/[0.08] bg-[#11151E] p-3';
const input = 'w-full rounded-lg border border-white/10 bg-black/30 px-2.5 py-2 text-[13px] text-white';

async function toWebp(file: File): Promise<Blob> {
  const url = URL.createObjectURL(file);
  const img = await new Promise<HTMLImageElement>((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => rej(new Error('Could not read the picture')); i.src = url; });
  const k = Math.min(1, 1600 / img.width);
  const c = document.createElement('canvas');
  c.width = Math.round(img.width * k);
  c.height = Math.round(img.height * k);
  c.getContext('2d')!.drawImage(img, 0, 0, c.width, c.height);
  URL.revokeObjectURL(url);
  return new Promise((res, rej) => c.toBlob((b) => (b ? res(b) : rej(new Error('Could not convert'))), 'image/webp', 0.88));
}

export const AdminShopBanners: React.FC = () => {
  const [rows, setRows] = useState<Row[]>([]);
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);
  const [title, setTitle] = useState('');
  const [link, setLink] = useState('');
  const load = useCallback(async () => {
    const { data, error } = await supabase.from('shop_banners').select('*').order('sort');
    if (error) setMsg(error.message);
    setRows((data as Row[]) || []);
  }, []);
  useEffect(() => { void load(); }, [load]);
  const upload = async (f: File | undefined) => {
    if (!f) return;
    setBusy(true);
    setMsg('');
    try {
      const blob = await toWebp(f);
      const path = `shop-banners/${Date.now()}-${Math.random().toString(36).slice(2, 7)}.webp`;
      const { error } = await supabase.storage.from('store-media').upload(path, blob, { contentType: 'image/webp', cacheControl: '31536000' });
      if (error) throw new Error(error.message);
      const image_url = supabase.storage.from('store-media').getPublicUrl(path).data.publicUrl;
      const sort = rows.length ? Math.max(...rows.map((r) => r.sort)) + 1 : 1;
      const { error: e2 } = await supabase.from('shop_banners').insert({ image_url, title: title.trim(), link: link.trim(), sort, active: true });
      if (e2) throw new Error(e2.message);
      setTitle('');
      setLink('');
      setMsg('Banner added. It shows in every shop admin now.');
      void load();
    } catch (e) {
      setMsg(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  };
  const patch = async (r: Row, p: Partial<Row>) => {
    const { error } = await supabase.from('shop_banners').update(p).eq('id', r.id);
    if (error) setMsg(error.message);
    void load();
  };
  const move = async (i: number, d: -1 | 1) => {
    const a = rows[i];
    const b = rows[i + d];
    if (!a || !b) return;
    await supabase.from('shop_banners').update({ sort: b.sort }).eq('id', a.id);
    await supabase.from('shop_banners').update({ sort: a.sort }).eq('id', b.id);
    void load();
  };
  return (
    <div className="space-y-3" data-testid="admin-shop-banners">
      <div className={box + ' space-y-2'}>
        <p className="text-[11px] font-bold tracking-wider text-teal-300">ADD A BANNER · best size 1600 × 533 (3:1)</p>
        <input className={input} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Name (only for you), e.g. Eid offer" />
        <input className={input} value={link} onChange={(e) => setLink(e.target.value)} placeholder="Link: tab:plan · tab:domain · tab:chat · /demos · https://…" autoCapitalize="off" />
        <label className={`flex h-11 w-full cursor-pointer items-center justify-center rounded-lg bg-emerald-600 text-[13px] font-extrabold text-white ${busy ? 'opacity-60' : ''}`}>
          {busy ? 'UPLOADING…' : '+ UPLOAD BANNER PICTURE'}
          <input type="file" accept="image/*" className="hidden" disabled={busy} onChange={(e) => void upload(e.target.files?.[0])} />
        </label>
        {msg && <p className="text-[12px] text-teal-200">{msg}</p>}
      </div>
      <p className="px-1 text-[11px] font-bold tracking-wider text-slate-400">BANNERS · {rows.filter((r) => r.active).length} ON · {rows.length} IN ALL</p>
      <div className="grid items-start gap-3" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 420px), 1fr))' }}>{/* Dec 30 2026: side by side on PC */}
      {rows.map((r, i) => (
        <div key={r.id} className={box + ' space-y-2'}>
          <img src={r.image_url} alt={r.title} className="w-full rounded-lg object-cover" style={{ aspectRatio: '3 / 1' }} />
          <div className="flex items-center gap-2 text-[12px] text-slate-300">
            <span className="min-w-0 flex-1 truncate">{r.title || '—'} · <span className="text-slate-500">{r.link || 'no link'}</span></span>
            <button type="button" onClick={() => void move(i, -1)} disabled={i === 0} className="rounded bg-white/10 px-2 py-1 disabled:opacity-30">▲</button>
            <button type="button" onClick={() => void move(i, 1)} disabled={i === rows.length - 1} className="rounded bg-white/10 px-2 py-1 disabled:opacity-30">▼</button>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <button type="button" onClick={() => void patch(r, { active: !r.active })} className={`h-9 rounded-lg text-[12px] font-extrabold text-white ${r.active ? 'bg-emerald-600' : 'bg-slate-600'}`}>{r.active ? 'ON ✓' : 'OFF'}</button>
            <button type="button" onClick={() => { if (window.confirm('Delete this banner from every shop?')) void supabase.from('shop_banners').delete().eq('id', r.id).then(() => load()); }} className="h-9 rounded-lg bg-rose-600 text-[12px] font-extrabold text-white">DELETE</button>
          </div>
        </div>
      ))}
      </div>
    </div>
  );
};
