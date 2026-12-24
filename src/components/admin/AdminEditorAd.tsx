import React, { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';

/**
 * EDITOR AD (owner, Dec 24 2026) — own file; Site settings › Editor ad.
 * The video people see in MY ROSE BD Editing (/edit) when they tap ✕ on the small "Made with…" mark.
 * Saved in site_settings 'editor_ad' (everyone reads, only admins write — RLS). OFF or no link = ✕ removes the mark at once.
 */
type Ad = { on: boolean; video: string; skip: number; btn: string; link: string };
const EMPTY: Ad = { on: false, video: '', skip: 5, btn: 'Learn more', link: '' };
const input = 'w-full rounded-lg border border-white/10 bg-black/30 px-2.5 py-2 text-[13px] text-white';
const label = 'block text-[11px] font-bold tracking-wider text-slate-400';
const isHttps = (u: string) => { try { return new URL(u).protocol === 'https:'; } catch { return false; } };

export const AdminEditorAd: React.FC = () => {
  const [ad, setAd] = useState<Ad>(EMPTY);
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(true);
  useEffect(() => {
    void supabase.from('site_settings').select('value').eq('key', 'editor_ad').maybeSingle().then(({ data, error }) => {
      if (error) setMsg(error.message);
      if (data?.value) setAd({ ...EMPTY, ...(data.value as Partial<Ad>) });
      setBusy(false);
    });
  }, []);
  const save = async (next: Ad) => {
    const v: Ad = { on: next.on, video: next.video.trim(), skip: Math.max(0, Math.min(120, Math.round(Number(next.skip) || 0))), btn: next.btn.trim().slice(0, 30) || 'Learn more', link: next.link.trim() };
    if (v.on && !isHttps(v.video)) { setMsg('Give a video link that starts with https:// first.'); return; }
    if (v.link && !isHttps(v.link)) { setMsg('The website link must start with https://'); return; }
    setBusy(true);
    const { error } = await supabase.from('site_settings').upsert({ key: 'editor_ad', value: v, updated_at: new Date().toISOString() });
    setBusy(false);
    if (error) { setMsg(error.message); return; }
    setAd(v);
    setMsg(v.on ? 'Saved. The ad is ON in the editor.' : 'Saved. The ad is OFF: ✕ removes the mark at once.');
  };
  const set = (p: Partial<Ad>) => setAd((a) => ({ ...a, ...p }));
  return (
    <div className="space-y-3 rounded-xl border border-white/[0.08] bg-[#11151E] p-3" data-testid="admin-editor-ad">
      <p className="text-[12px] text-slate-300">Shown in MY ROSE BD Editing when someone taps ✕ on “Made with MY ROSE BD Editing”.</p>
      <div className="flex items-center justify-between">
        <span className="text-[13px] font-bold text-white">Ad video</span>
        <button type="button" disabled={busy} onClick={() => void save({ ...ad, on: !ad.on })} className={`h-9 w-20 rounded-lg text-[12px] font-extrabold text-white ${ad.on ? 'bg-emerald-600' : 'bg-slate-600'}`}>{ad.on ? 'ON ✓' : 'OFF'}</button>
      </div>
      <label className={label}>VIDEO LINK (YouTube or .mp4)
        <input className={input} value={ad.video} onChange={(e) => set({ video: e.target.value })} placeholder="https://youtu.be/…" autoCapitalize="off" inputMode="url" /></label>
      <label className={label}>SKIP AFTER (SECONDS)
        <input className={input} type="number" min={0} max={120} value={ad.skip} onChange={(e) => set({ skip: Number(e.target.value) })} /></label>
      <label className={label}>BUTTON TEXT
        <input className={input} value={ad.btn} maxLength={30} onChange={(e) => set({ btn: e.target.value })} placeholder="Learn more" /></label>
      <label className={label}>BUTTON OPENS (WEBSITE LINK)
        <input className={input} value={ad.link} onChange={(e) => set({ link: e.target.value })} placeholder="https://myrosebd.com" autoCapitalize="off" inputMode="url" /></label>
      <button type="button" disabled={busy} onClick={() => void save(ad)} className="h-11 w-full rounded-lg bg-emerald-600 text-[13px] font-extrabold text-white disabled:opacity-60">SAVE</button>
      {msg && <p className="text-[12px] text-teal-200">{msg}</p>}
    </div>
  );
};
