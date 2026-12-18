/**
 * 🔒 LOCKED (owner MD YOUSUF KHAN OK, Dec 4 2026 15:31, ads_bar_demo + rose_contact_demo): admin bar 07 · myrosebd.com · Ads
 * — MY ROSE BD's OWN website, tracking and ads (not customers' shops). One file:
 *  7.1 Business info: what the website shows (site_settings, public) + SOCIAL LINKS (footer logos) + 🌹 ROSE CONTACT (site_private, admins only, never
 *      shown): the owner's personal WhatsApp and email — ROSE contacts him there.
 *  7.2 Tracking & Pixels (Dec 4 15:48 owner: ONE bar, Facebook · TikTok · Google one under another, one SAVE): IDs (public, used by sitePixel.ts on myrosebd.com) + tokens/secrets that go once
 *      to the server (site_tracking_save) and are never shown again. Live ✓ per box, nothing required, one SAVE.
 *  7.3 Analysis (admin_ads_stats) · 7.4 Campaigns (Dec 5 2026: MetaAdsBox — CONNECT ADS, report, NEW VIDEO AD; money only with YES)
 *  7.5 Leads (admin_ads_leads: shops opened but not paid) with a WhatsApp button.
 */
import { BrandLogo } from '../brand/BrandLogo'; // Dec 18 2026 (owner): real logos
import React, { useCallback, useEffect, useState } from 'react';
import { CheckCircle2, ExternalLink, Loader2, MessageCircle } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { MetaAdsBox } from '../workspace/MetaAdsBox';

type F = { k: string; label: string; ph: string; ok: (x: string) => boolean; where: 'pub' | 'priv' | 'secret'; up?: boolean; how?: string; logo?: string };
const card = 'border border-white/10 bg-white/[0.03] p-3';
const inp = 'mt-1 flex w-full items-center border border-white/10 bg-black/30 px-2 py-2 text-[13px] text-white outline-none';
const lbl = 'block text-[10.5px] font-bold tracking-wide text-slate-400';
const btn = 'w-full bg-pink-600 py-3 text-[13px] font-extrabold tracking-wider text-white disabled:opacity-50';

const isPhone = (x: string) => /^01[3-9]\d{8}$/.test(x);
const isMail = (x: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(x);
const isUrl = (x: string) => /^https:\/\/\S+$/.test(x);

async function loadKeys(pub: string[], priv: string[]): Promise<Record<string, string>> {
  const out: Record<string, string> = {};
  if (pub.length) {
    const { data } = await supabase.from('site_settings').select('key, value').in('key', pub);
    ((data as Array<{ key: string; value: unknown }>) || []).forEach((r) => { if (typeof r.value === 'string') out[r.key] = r.value; });
  }
  if (priv.length) {
    const { data } = await supabase.from('site_private').select('key, value').in('key', priv);
    ((data as Array<{ key: string; value: string }>) || []).forEach((r) => { if (r.value) out[r.key] = r.value; });
  }
  return out;
}

/** Saves the right boxes; an emptied box is removed; a wrong box is skipped (no error). */
async function saveKeys(fields: F[], v: Record<string, string>): Promise<{ saved: number; skipped: string[]; secrets: Record<string, string> }> {
  let saved = 0;
  const skipped: string[] = [];
  const secrets: Record<string, string> = {};
  const now = new Date().toISOString();
  for (const f of fields) {
    const x = (f.up ? (v[f.k] || '').toUpperCase() : v[f.k] || '').trim();
    if (f.where === 'secret') { if (x && f.ok(x)) secrets[f.k] = x; else if (x) skipped.push(f.label); continue; }
    if (x && !f.ok(x)) { skipped.push(f.label); continue; }
    if (f.where === 'pub') {
      if (x) await supabase.from('site_settings').upsert({ key: f.k, value: x, updated_at: now });
      else await supabase.from('site_settings').delete().eq('key', f.k);
    } else {
      if (x) await supabase.from('site_private').upsert({ key: f.k, value: x, updated_at: now });
      else await supabase.from('site_private').delete().eq('key', f.k);
    }
    if (x) saved++;
  }
  return { saved, skipped, secrets };
}

const Box: React.FC<{ f: F; v: string; set: (x: string) => void; saved?: boolean }> = ({ f, v, set, saved }) => {
  const x = (f.up ? v.toUpperCase() : v).trim();
  const good = x !== '' && f.ok(x);
  return (
    <label className="block">
      <span className={lbl + (f.logo ? ' flex items-center gap-1.5' : '')}>{f.logo && <BrandLogo k={f.logo} size={16} style={{ background: '#fff' }} />}{f.label}</span>
      <span className={inp}>
        <input
          className="min-w-0 flex-1 bg-transparent outline-none"
          type={f.where === 'secret' ? 'password' : 'text'}
          autoComplete="off"
          value={v}
          placeholder={f.where === 'secret' && saved ? 'saved ✓ — paste a new one to replace' : f.ph}
          onChange={(e) => set(e.target.value)}
        />
        {good && <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />}
        {!good && f.where === 'secret' && saved && <span className="shrink-0 text-[10px] font-bold text-emerald-400">saved ✓</span>}
      </span>
      {f.how && <span className="mt-0.5 block text-[10px] text-slate-500">{f.how}</span>}
    </label>
  );
};

/** A form of boxes in groups with one SAVE. */
const KeyForm: React.FC<{ groups: Array<{ title: string; pink?: boolean; note?: string; fields: F[]; logo?: string }>; status?: Record<string, boolean>; onSecrets?: (s: Record<string, string>) => Promise<void> }> = ({ groups, status, onSecrets }) => {
  const all = groups.flatMap((g) => g.fields);
  const [v, setV] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  useEffect(() => {
    void loadKeys(all.filter((f) => f.where === 'pub').map((f) => f.k), all.filter((f) => f.where === 'priv').map((f) => f.k)).then(setV);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const save = async () => {
    setBusy(true);
    setMsg('');
    try {
      const r = await saveKeys(all, v);
      if (Object.keys(r.secrets).length && onSecrets) await onSecrets(r.secrets);
      setV((o) => { const n = { ...o }; all.filter((f) => f.where === 'secret').forEach((f) => { delete n[f.k]; }); return n; });
      setMsg(`Saved ✓${r.skipped.length ? ` — not saved (please check): ${r.skipped.join(', ')}` : ''}`);
    } catch (e) {
      setMsg((e as Error).message || 'Could not save — try again.');
    }
    setBusy(false);
  };
  return (
    <div className="space-y-2">
      {groups.map((g) => (
        <div key={g.title} className={g.pink ? 'border-2 border-pink-500/60 bg-pink-500/10 p-3' : card}>
          <p className={`mb-1 flex items-center gap-2 text-[11px] font-extrabold tracking-wider ${g.pink ? 'text-pink-300' : 'text-teal-300'}`}>{g.logo && <BrandLogo k={g.logo} size={22} style={{ background: '#fff' }} />}{g.title}</p>
          <div className="space-y-2">
            {g.fields.map((f) => <Box key={f.k} f={f} v={v[f.k] || ''} set={(x) => setV((o) => ({ ...o, [f.k]: x }))} saved={status?.[f.k]} />)}
          </div>
          {g.note && <p className={`mt-2 text-[11px] leading-relaxed ${g.pink ? 'text-pink-200' : 'text-slate-400'}`}>{g.note}</p>}
        </div>
      ))}
      <button type="button" className={btn} disabled={busy} onClick={() => void save()}>{busy ? <Loader2 className="mx-auto h-4 w-4 animate-spin" /> : 'SAVE'}</button>
      {msg && <p className="px-1 text-[12px] text-teal-200">{msg}</p>}
    </div>
  );
};

/* 7.1 Business info */
export const AdsBusinessInfo: React.FC = () => (
  <KeyForm groups={[
    { title: 'SHOWN ON THE WEBSITE', fields: [
      { k: 'biz_name', label: 'Business name', ph: 'MY ROSE BD', ok: (x) => x.length >= 2 && x.length <= 60, where: 'pub' },
      { k: 'biz_email', label: 'Main email', ph: 'info@myrosebd.com', ok: isMail, where: 'pub' },
      { k: 'biz_whatsapp', logo: 'whatsapp', label: 'Business WhatsApp (customers)', ph: '01XXXXXXXXX', ok: isPhone, where: 'pub' },
      { k: 'biz_address', label: 'Address', ph: 'House, road, area, Dhaka', ok: (x) => x.length >= 5 && x.length <= 160, where: 'pub' },
    ] },
    { title: 'SOCIAL LINKS · shown as logos on the website', note: 'Empty = that logo stays pale on the website.', fields: [
      { k: 'site_fb_page', logo: 'facebook', label: 'Facebook Page', ph: 'https://www.facebook.com/myrosebd.official', ok: isUrl, where: 'pub' },
      { k: 'site_social_youtube', logo: 'youtube', label: 'YouTube channel', ph: 'https://www.youtube.com/@myrosebd', ok: isUrl, where: 'pub' },
      { k: 'site_tiktok_account', logo: 'tiktok', label: 'TikTok', ph: 'https://www.tiktok.com/@myrosebd', ok: isUrl, where: 'pub' },
      { k: 'site_social_instagram', logo: 'instagram', label: 'Instagram', ph: 'https://www.instagram.com/myrosebd', ok: isUrl, where: 'pub' },
    ] },
    { title: '🌹 ROSE CONTACT · only for ROSE, never shown', pink: true, note: 'ROSE contacts you on this number and email — new sales, sign-ups, problems and the daily report. It is never shown to customers.', fields: [
      { k: 'rose_contact_whatsapp', label: 'Your personal WhatsApp', ph: '01XXXXXXXXX', ok: isPhone, where: 'priv' },
      { k: 'rose_contact_email', label: 'Your email for ROSE', ph: 'you@gmail.com', ok: isMail, where: 'priv' },
    ] },
  ]} />
);

/* 7.2–7.4 platforms */
const PLAT: Record<'meta' | 'tiktok' | 'google', { title: string; fields: F[]; open?: string }> = {
  meta: { title: 'META (FACEBOOK) · myrosebd.com', open: 'https://business.facebook.com/events_manager2', fields: [
    { k: 'site_pixel_meta', label: 'Meta Pixel ID', ph: '2363643251125495', ok: (x) => /^\d{10,20}$/.test(x), where: 'pub', how: 'Business settings → Datasets & pixels → copy the ID' },
    { k: 'meta_token', label: 'CAPI Access Token (you paste it)', ph: 'paste token…', ok: (x) => /^[A-Za-z0-9_-]{40,}$/.test(x), where: 'secret', how: 'Events Manager → MY ROSE BD Pixel → Settings → Conversions API → Generate access token' },
    { k: 'site_pixel_meta_test', label: 'Test Event Code (only while testing)', ph: 'TEST12345', ok: (x) => /^TEST[A-Z0-9]{2,20}$/.test(x), where: 'pub', up: true },
    { k: 'fb_business_id', label: 'Business portfolio ID', ph: '3011768202326567', ok: (x) => /^\d{8,20}$/.test(x), where: 'priv' },
    { k: 'fb_ad_account_id', label: 'Ad account ID', ph: '4679690045649759', ok: (x) => /^\d{8,20}$/.test(x), where: 'priv' },
  ] },
  tiktok: { title: 'TIKTOK · myrosebd.com', open: 'https://ads.tiktok.com/i18n/events_manager', fields: [
    { k: 'site_pixel_tiktok', label: 'TikTok Pixel ID', ph: 'CXXXXXXXXXXXXXXXXXXX', ok: (x) => /^[A-Z0-9]{10,30}$/.test(x), where: 'pub', up: true, how: 'ads.tiktok.com → Tools → Events → Web events → copy the ID' },
    { k: 'tiktok_token', label: 'Events API Access Token (you paste it)', ph: 'paste token…', ok: (x) => /^[A-Za-z0-9_-]{20,}$/.test(x), where: 'secret', how: 'TikTok Events Manager → your Pixel → Settings → Events API → Generate access token' },
    { k: 'site_tiktok_test', label: 'Test Event Code (only while testing)', ph: 'TEST12345', ok: (x) => /^TEST[A-Z0-9]{2,20}$/.test(x), where: 'pub', up: true },
  ] },
  google: { title: 'GOOGLE · myrosebd.com', open: 'https://analytics.google.com', fields: [
    { k: 'site_ga4', label: 'GA4 Measurement ID', ph: 'G-XXXXXXXXXX', ok: (x) => /^G-[A-Z0-9]{4,15}$/.test(x), where: 'pub', up: true, how: 'analytics.google.com → Admin → Data streams → Web → Measurement ID' },
    { k: 'ga4_secret', label: 'GA4 API Secret (you paste it)', ph: 'paste secret…', ok: (x) => /^[A-Za-z0-9_-]{10,}$/.test(x), where: 'secret', how: 'GA4 → Admin → Data streams → Web → Measurement Protocol API secrets → Create' },
    { k: 'site_gads', label: 'Google Ads Conversion ID (optional)', ph: 'AW-123456789', ok: (x) => /^AW-\d{6,15}$/.test(x), where: 'pub', up: true },
    { k: 'site_gads_label', label: 'Google Ads Conversion Label (optional)', ph: 'AbCdEf12345', ok: (x) => /^[A-Za-z0-9_-]{6,40}$/.test(x), where: 'pub' },
    { k: 'site_gsc', label: 'Search Console verification code', ph: 'content="…" code only', ok: (x) => /^[A-Za-z0-9_-]{20,80}$/.test(x), where: 'pub', how: 'Search Console → Add property → URL prefix → HTML tag → copy only the content="…" text' },
  ] },
};

/** 7.2 Tracking & Pixels: Facebook · TikTok · Google one under another in ONE page, one SAVE (like a shop's Tracking & Pixels). */
export const AdsTracking: React.FC = () => {
  const [st, setSt] = useState<Record<string, boolean>>({});
  useEffect(() => { void supabase.rpc('site_tracking_status').then(({ data }) => { if (data) setSt(data as Record<string, boolean>); }); }, []);
  const onSecrets = async (s: Record<string, string>) => {
    const { data, error } = await supabase.rpc('site_tracking_save', { p_meta_token: s.meta_token || null, p_tiktok_token: s.tiktok_token || null, p_ga4_secret: s.ga4_secret || null });
    if (error) throw error;
    if (data) setSt(data as Record<string, boolean>);
  };
  return (
    <div className="space-y-2">
      <p className="px-1 text-[11px] text-slate-400">Facebook · TikTok · Google for myrosebd.com. Nothing is required — what is right gets saved. Tokens and secrets go only to the server and are never shown again.</p>
      <KeyForm groups={[
        { title: '1 · ' + PLAT.meta.title, fields: PLAT.meta.fields, logo: 'facebook' },
        { title: '2 · ' + PLAT.tiktok.title, fields: PLAT.tiktok.fields, logo: 'tiktok' },
        { title: '3 · ' + PLAT.google.title, fields: PLAT.google.fields, logo: 'google' },
      ]} status={st} onSecrets={onSecrets} />
      <div className="grid grid-cols-3 gap-1">
        {(['meta', 'tiktok', 'google'] as const).map((k) => (
          <a key={k} href={PLAT[k].open} target="_blank" rel="noreferrer" className="flex items-center justify-center gap-1 border border-white/10 py-2 text-[11px] font-bold text-slate-300"><BrandLogo k={k === 'meta' ? 'facebook' : k} size={16} style={{ background: '#fff' }} /> {k === 'meta' ? 'Meta' : k === 'tiktok' ? 'TikTok' : 'Google'}</a>
        ))}
      </div>
    </div>
  );
};

export const AdsPlatform: React.FC<{ p: 'meta' | 'tiktok' | 'google' }> = ({ p }) => {
  const P = PLAT[p];
  const [st, setSt] = useState<Record<string, boolean>>({});
  const load = useCallback(async () => {
    const { data } = await supabase.rpc('site_tracking_status');
    if (data) setSt(data as Record<string, boolean>);
  }, []);
  useEffect(() => { void load(); }, [load]);
  const onSecrets = async (s: Record<string, string>) => {
    const { data, error } = await supabase.rpc('site_tracking_save', { p_meta_token: s.meta_token || null, p_tiktok_token: s.tiktok_token || null, p_ga4_secret: s.ga4_secret || null });
    if (error) throw error;
    if (data) setSt(data as Record<string, boolean>);
  };
  return (
    <div className="space-y-2">
      <KeyForm key={p} groups={[{ logo: p === 'meta' ? 'facebook' : p, title: P.title, note: 'Nothing is required — what is right gets saved. Tokens and secrets go only to the server and are never shown again.', fields: P.fields }]} status={st} onSecrets={onSecrets} />
      {P.open && <a href={P.open} target="_blank" rel="noreferrer" className="flex items-center justify-center gap-1 border border-white/10 py-2 text-[12px] font-bold text-slate-300"><ExternalLink className="h-3.5 w-3.5" /> OPEN {p === 'google' ? 'GOOGLE ANALYTICS' : 'EVENTS MANAGER'}</a>}
    </div>
  );
};

/* 7.5 Analysis */
type Stats = { visits: number; by_source: Record<string, number>; shops_new: number; users_new: number; web_paid: number; web_bdt: number; rose_paid: number; rose_bdt: number };
const SRC: Record<string, [string, string]> = { facebook: ['Facebook', '#1877f2'], tiktok: ['TikTok', '#e8ecf3'], google: ['Google', '#f9ab00'], youtube: ['YouTube', '#ff3b3b'], whatsapp: ['WhatsApp', '#25d366'], direct: ['Direct', '#3fae7a'] };
const bdt = (n: number) => `৳${Math.round(n).toLocaleString('en-IN')}`;

export const AdsAnalysis: React.FC = () => {
  const [days, setDays] = useState(30);
  const [s, setS] = useState<Stats | null>(null);
  const [err, setErr] = useState('');
  useEffect(() => {
    setS(null);
    void supabase.rpc('admin_ads_stats', { p_days: days }).then(({ data, error }) => { if (error) setErr(error.message); else setS(data as Stats); });
  }, [days]);
  const src = Object.entries(s?.by_source || {}).sort((a, b) => b[1] - a[1]);
  const max = Math.max(1, ...src.map((x) => x[1]));
  const paid = (s?.web_paid || 0) + (s?.rose_paid || 0);
  const tip = !s ? '' : s.visits < 20
    ? 'এখনো ভিজিট কম — আজ থেকে গোনা শুরু হয়েছে। ২–৩ সপ্তাহ পর এখানে আসল ছবি দেখা যাবে।'
    : paid === 0
      ? 'মানুষ আসছে কিন্তু কেউ টাকা দেয়নি। 7.5 Leads-এ যারা দোকান খুলেছে, তাদের WhatsApp-এ নিজে একবার কথা বলুন।'
      : `সবচেয়ে বেশি মানুষ আসছে ${SRC[src[0]?.[0]]?.[0] || src[0]?.[0] || 'Direct'} থেকে। বিজ্ঞাপনের টাকা আগে সেখানেই বাড়ানো ভালো — বাড়ানোর আগে আপনার YES লাগবে।`;
  return (
    <div className="space-y-2">
      <div className="flex gap-1">
        {[7, 30, 90].map((d) => <button key={d} type="button" onClick={() => setDays(d)} className={`flex-1 py-1.5 text-[12px] font-bold ${days === d ? 'bg-teal-600 text-white' : 'bg-white/10 text-slate-300'}`}>{d} days</button>)}
      </div>
      {err && <p className="text-[12px] text-rose-300">{err}</p>}
      {!s && !err && <Loader2 className="mx-auto h-5 w-5 animate-spin text-slate-400" />}
      {s && (
        <>
          <div className="grid grid-cols-3 gap-1.5 text-center">
            {[[s.visits, 'visitors'], [s.shops_new, 'shops opened'], [paid, 'paid']].map(([n, t]) => (
              <div key={String(t)} className={card}><b className="block text-[20px] text-white">{n}</b><span className="text-[10.5px] text-slate-400">{t}</span></div>
            ))}
          </div>
          <div className={card}>
            <p className="mb-1 text-[12.5px] font-bold text-white">Where visitors came from</p>
            {src.length === 0 && <p className="text-[11.5px] text-slate-400">No visits yet — counting started Dec 4 2026.</p>}
            {src.map(([k, n]) => (
              <div key={k} className="mt-1.5 flex items-center gap-2 text-[12px] text-slate-200">
                <span className="w-20 shrink-0">{SRC[k]?.[0] || k}</span>
                <span className="h-2.5 rounded" style={{ width: `${Math.max(6, (n / max) * 100)}%`, maxWidth: '60%', background: SRC[k]?.[1] || '#9aa7bb' }} />
                <span>{n}</span>
              </div>
            ))}
          </div>
          <div className={card + ' space-y-1 text-[12.5px] text-slate-200'}>
            <p className="font-bold text-white">What sold</p>
            <div className="flex">🌐 Website plans<span className="ml-auto">{s.web_paid} · {bdt(s.web_bdt)}</span></div>
            <div className="flex">🌹 ROSE Premium<span className="ml-auto">{s.rose_paid} · {bdt(s.rose_bdt)}</span></div>
            <div className="flex">👤 New ROSE users<span className="ml-auto">{s.users_new}</span></div>
            <div className="flex text-slate-400">💸 Ad cost / sale<span className="ml-auto">after 7.4 Campaigns turns on</span></div>
          </div>
          <div className="border border-pink-500/40 bg-pink-500/10 p-3 text-[12px] leading-relaxed text-pink-100">🌹 ROSE: {tip}</div>
        </>
      )}
    </div>
  );
};

/* 7.4 Campaigns — Dec 5 2026 22:17 (owner OK): the "SOON" card is replaced by the SAME META BUSINESS & ADS box as the shop
   admin (MetaAdsBox: CONNECT ADS · AD ACCOUNT · AD REPORT · NEW VIDEO AD). One Facebook connection, so connecting here or in
   a shop admin is the same. No new bar. ROSE never adds a card or pays; a new ad starts only after his YES. */
export const AdsCampaigns: React.FC = () => {
  const [act, setAct] = useState('');
  useEffect(() => { void loadKeys([], ['fb_ad_account_id']).then((v) => setAct(v.fb_ad_account_id || '')); }, []);
  return (
    <div className="space-y-2">
      <MetaAdsBox box={card} input="border border-white/10 bg-black/30 px-2 py-2 text-[13px] text-white outline-none" btn="bg-pink-600 px-3 py-2 text-[12px] font-extrabold tracking-wider text-white disabled:opacity-50" link="https://www.myrosebd.com" />
      <a href={`https://adsmanager.facebook.com/adsmanager/manage/campaigns${act ? `?act=${act}` : ''}`} target="_blank" rel="noreferrer" className="flex items-center justify-center gap-1 bg-[#1877f2] py-3 text-[13px] font-extrabold text-white"><ExternalLink className="h-4 w-4" /> OPEN ADS MANAGER</a>
    </div>
  );
};

/* 7.7 Leads */
type Lead = { id: string; name: string; slug: string; whatsapp: string | null; email: string | null; created_at: string; plan: string | null };
export const AdsLeads: React.FC = () => {
  const [rows, setRows] = useState<Lead[] | null>(null);
  const [err, setErr] = useState('');
  useEffect(() => { void supabase.rpc('admin_ads_leads').then(({ data, error }) => { if (error) setErr(error.message); else setRows((data as Lead[]) || []); }); }, []);
  const wa = (n: string) => `https://wa.me/88${n.replace(/\D/g, '').replace(/^88/, '')}`;
  return (
    <div className="space-y-2">
      <p className="px-1 text-[11px] text-slate-400">Shops opened but not paid yet (trial or no plan). Tap WhatsApp to talk to them yourself.</p>
      {err && <p className="text-[12px] text-rose-300">{err}</p>}
      {!rows && !err && <Loader2 className="mx-auto h-5 w-5 animate-spin text-slate-400" />}
      {rows?.length === 0 && <p className={card + ' text-[12px] text-slate-400'}>No leads right now.</p>}
      {rows?.map((r) => (
        <div key={r.id} className={card + ' flex items-center gap-2'}>
          <div className="min-w-0 flex-1">
            <p className="truncate text-[13px] font-bold text-white">{r.name || r.slug}</p>
            <p className="truncate text-[11px] text-slate-400">{r.email || '—'} · {new Date(r.created_at).toLocaleDateString('en-GB')} · {r.plan || 'no plan'}</p>
          </div>
          {r.whatsapp && <a href={wa(r.whatsapp)} target="_blank" rel="noreferrer" className="flex shrink-0 items-center gap-1 bg-emerald-600 px-2.5 py-2 text-[11px] font-bold text-white"><MessageCircle className="h-3.5 w-3.5" /> WhatsApp</a>}
        </div>
      ))}
    </div>
  );
};
