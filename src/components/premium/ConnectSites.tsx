/**
 * LOCKED (owner MD YOUSUF KHAN, Nov 30 2026): CONNECT OTHER WEBSITES.
 * - ConnectMySite: the user's own page (WORKSPACE › CONNECT MY WEBSITE, ROSE PREMIUM): add a site → one line of code →
 *   paste it on the site → ROSE sees visitors; save the Facebook Pixel ID / Google Analytics ID here and ROSE adds them.
 * - AdminExtSites: Admin › 08 CONNECT OTHER WEBSITES › 8.1 CONNECTED SITES / 8.2 SETUP CODE & GUIDE / 8.3 PIXEL & ANALYTICS.
 * DB: ext_sites, ext_site_visits, RPCs ext_site_* / my_ext_sites / admin_ext_sites / log_ext_visit (migration
 * connect_other_websites). Script: public/connect.js. Its own file, so nothing else changes it.
 * Dec 2 2026 (owner OK): READ MY WEBSITE box under each of the user's sites — SiteReader.tsx (own file).
 */
import React, { useCallback, useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { SiteReader } from './SiteReader';

type Site = { id: string; code: string; url: string; name: string | null; pixel_id: string | null; ga_id: string | null; active: boolean; last_seen: string | null; today?: number; week?: number; people_week?: number; owner?: string; premium?: boolean; top_sources?: Array<{ src: string; n: number }>; top_pages?: Array<{ p: string; n: number }> };

export const snippet = (code: string) => `<script src="https://www.myrosebd.com/connect.js" data-site="${code}" async></script>`;
const ago = (s: string | null) => {
  if (!s) return 'NOT SEEN YET';
  const m = Math.round((Date.now() - new Date(s).getTime()) / 60000);
  return m < 60 ? `${m} MIN AGO` : m < 1440 ? `${Math.round(m / 60)} H AGO` : `${Math.round(m / 1440)} DAYS AGO`;
};
const inp = 'h-10 w-full border border-slate-300 bg-white px-3 text-[13px] text-slate-900 dark:border-white/15 dark:bg-[#0b1220] dark:text-white';
const lbl = 'mb-1 block text-[10.5px] font-bold tracking-[0.14em] text-slate-500 dark:text-slate-400';
const btn = 'h-10 px-4 text-[11.5px] font-extrabold tracking-[0.12em] text-white disabled:opacity-50';

function CodeBox({ code }: { code: string }) {
  const [done, setDone] = useState(false);
  return (
    <div>
      <div className="break-all rounded-lg border border-slate-200 bg-slate-100 p-2.5 font-mono text-[11.5px] text-slate-800 dark:border-white/15 dark:bg-slate-950 dark:text-cyan-200" /* Dec 18 2026 (owner): light in the light look */>{snippet(code)}</div>
      <button type="button" onClick={() => { void navigator.clipboard?.writeText(snippet(code)); setDone(true); window.setTimeout(() => setDone(false), 1500); }}
        className={btn + ' mt-1.5 w-full'} style={{ background: '#0e7490' }}>{done ? 'COPIED ✓' : 'COPY CODE'}</button>
    </div>
  );
}

export function SetupGuide() {
  return (
    <div className="space-y-2 text-[12.5px] leading-relaxed text-slate-700 dark:text-slate-200">
      <p><b>যেকোনো ওয়েবসাইট:</b> কোডটা সাইটের প্রতিটা পাতার <code>&lt;head&gt;</code>-এর ভেতরে (বা <code>&lt;/body&gt;</code>-এর ঠিক আগে) একবার বসান।</p>
      <p><b>WordPress:</b> Plugins › Add New › "WPCode" (Insert Headers and Footers) ইনস্টল করুন › Code Snippets › Header &amp; Footer › Header-এ কোড পেস্ট › Save।</p>
      <p><b>Shopify:</b> Online Store › Themes › … › Edit code › theme.liquid › <code>&lt;/head&gt;</code>-এর আগে পেস্ট › Save।</p>
      <p><b>Wix / Squarespace / Blogger:</b> Settings › Custom code (Tracking / Header code) › পেস্ট › Save।</p>
      <p><b>যাচাই:</b> নিজের সাইটটা একবার খুলুন। এখানে কয়েক মিনিটের মধ্যে "LAST SEEN" আর ভিজিটর দেখা গেলে কোড ঠিকমতো বসেছে।</p>
      <p><b>Pixel / Analytics:</b> সাইটে আগে থেকে Facebook Pixel বা Google Analytics থাকলে ROSE আবার বসায় না। না থাকলে এখানে ID দিন, ROSE নিজেই বসাবে।</p>
    </div>
  );
}

function SiteCard({ s, onSaved, admin }: { s: Site; onSaved: () => void; admin?: boolean }) {
  const [px, setPx] = useState(s.pixel_id || '');
  const [ga, setGa] = useState(s.ga_id || '');
  const [nm, setNm] = useState(s.name || '');
  const [msg, setMsg] = useState('');
  const save = async (active = s.active) => {
    const { data, error } = await supabase.rpc('ext_site_update', { p_id: s.id, p_name: nm, p_pixel: px, p_ga: ga, p_active: active });
    setMsg(error ? error.message : (data as { ok?: boolean })?.ok ? 'SAVED ✓' : String((data as { message?: string })?.message || ''));
    onSaved();
  };
  const del = async () => {
    if (!window.confirm(`${s.url} সরিয়ে দেবেন? এর ভিজিটরের হিসাবও মুছে যাবে।`)) return;
    await supabase.rpc('ext_site_delete', { p_id: s.id });
    onSaved();
  };
  return (
    <div className="space-y-2 border border-slate-300 p-3 dark:border-white/15">
      <div className="flex items-center justify-between gap-2">
        <b className="truncate text-[13px] text-slate-900 dark:text-white">{s.name || s.url}</b>
        <span className="text-[10px] font-bold tracking-[0.1em]" style={{ color: s.last_seen ? '#34d399' : '#f59e0b' }}>{s.last_seen ? 'CODE OK · ' : ''}{ago(s.last_seen)}</span>
      </div>
      <p className="truncate text-[11.5px] text-slate-500">{s.url} · {s.code}{admin && s.owner ? ` · ${s.owner}` : ''}{admin && s.premium === false ? ' · PREMIUM OFF' : ''}</p>
      <div className="flex gap-1.5 text-center text-[10px] font-bold text-slate-500">
        <div className="flex-1 border border-slate-300 py-1.5 dark:border-white/15"><b className="block text-[16px] text-cyan-500">{s.today ?? 0}</b>TODAY</div>
        <div className="flex-1 border border-slate-300 py-1.5 dark:border-white/15"><b className="block text-[16px] text-emerald-500">{s.week ?? 0}</b>7 DAYS</div>
        {s.people_week !== undefined && <div className="flex-1 border border-slate-300 py-1.5 dark:border-white/15"><b className="block text-[16px] text-amber-500">{s.people_week}</b>PEOPLE</div>}
      </div>
      {s.top_sources && s.top_sources.length > 0 && <p className="text-[11.5px] text-slate-600 dark:text-slate-300">FROM: {s.top_sources.map((x) => `${x.src} ${x.n}`).join(' · ')}</p>}
      {s.top_pages && s.top_pages.length > 0 && <p className="truncate text-[11.5px] text-slate-600 dark:text-slate-300">PAGES: {s.top_pages.map((x) => `${x.p} ${x.n}`).join(' · ')}</p>}
      {!admin && <CodeBox code={s.code} />}
      {!admin && <SiteReader siteId={s.id} url={s.url} />}
      <span className={lbl}>NAME</span>
      <input className={inp} value={nm} onChange={(e) => setNm(e.target.value)} />
      <div className="flex gap-2">
        <div className="flex-1"><span className={lbl}>FACEBOOK PIXEL ID</span><input className={inp} inputMode="numeric" placeholder="1234567890" value={px} onChange={(e) => setPx(e.target.value)} /></div>
        <div className="flex-1"><span className={lbl}>GOOGLE ANALYTICS ID</span><input className={inp} placeholder="G-XXXXXXX" value={ga} onChange={(e) => setGa(e.target.value)} /></div>
      </div>
      <div className="flex gap-2">
        <button type="button" onClick={() => save()} className={btn + ' flex-1'} style={{ background: '#059669' }}>SAVE</button>
        <button type="button" onClick={() => save(!s.active)} className={btn} style={{ background: s.active ? '#64748b' : '#0e7490' }}>{s.active ? 'PAUSE' : 'TURN ON'}</button>
        <button type="button" onClick={del} className={btn} style={{ background: '#be123c' }}>REMOVE</button>
      </div>
      {msg && <p className="text-[12px] font-bold text-teal-600 dark:text-teal-300">{msg}</p>}
    </div>
  );
}

export const ConnectMySite: React.FC = () => {
  const [sites, setSites] = useState<Site[] | null>(null);
  const [url, setUrl] = useState('');
  const [name, setName] = useState('');
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);
  const load = useCallback(async () => {
    const { data } = await supabase.rpc('my_ext_sites');
    setSites((data as Site[]) || []);
  }, []);
  useEffect(() => { void load(); }, [load]);
  const add = async () => {
    setBusy(true); setMsg('');
    const { data, error } = await supabase.rpc('ext_site_create', { p_url: url, p_name: name });
    setBusy(false);
    if (error || !(data as { ok?: boolean })?.ok) { setMsg(error?.message || String((data as { message?: string })?.message || '')); return; }
    setUrl(''); setName(''); void load();
  };
  return (
    <div className="space-y-4 pb-6">
      <div className="space-y-2">
        <span className={lbl}>ADD MY WEBSITE (MADE ANYWHERE: WORDPRESS, SHOPIFY, WIX…)</span>
        <input className={inp} placeholder="https://myshop.com" value={url} onChange={(e) => setUrl(e.target.value)} />
        <input className={inp} placeholder="Name (optional)" value={name} onChange={(e) => setName(e.target.value)} />
        <button type="button" disabled={busy || !url.trim()} onClick={add} className={btn + ' w-full'} style={{ background: '#0e7490' }}>GET MY CODE</button>
        {msg && <p className="text-[12px] font-bold text-rose-500">{msg}</p>}
      </div>
      {sites === null && <p className="text-[12px] text-slate-500">Loading…</p>}
      {sites?.map((s) => <SiteCard key={s.id} s={s} onSaved={load} />)}
      <div><span className={lbl}>HOW TO PUT THE CODE ON YOUR SITE</span><SetupGuide /></div>
    </div>
  );
};

export const AdminExtSites: React.FC<{ mode: 'sites' | 'code' | 'pixel' }> = ({ mode }) => {
  const [sites, setSites] = useState<Site[] | null>(null);
  const [err, setErr] = useState('');
  const load = useCallback(async () => {
    const { data, error } = await supabase.rpc('admin_ext_sites');
    if (error) { setErr(error.message); return; }
    setSites(((data as { sites?: Site[] })?.sites) || []);
  }, []);
  useEffect(() => { void load(); }, [load]);
  if (err) return <p className="p-3 text-[13px] text-rose-500">{err}</p>;
  if (!sites) return <p className="p-3 text-[13px] text-slate-500">Loading…</p>;
  const ok = sites.filter((s) => s.last_seen && Date.now() - new Date(s.last_seen).getTime() < 3 * 86400000).length;
  const today = sites.reduce((a, s) => a + (s.today || 0), 0);
  const head = (
    <div className="mb-3 flex gap-1.5 text-center text-[10px] font-bold text-slate-500">
      <div className="flex-1 border border-slate-300 py-2 dark:border-white/15"><b className="block text-[18px] text-teal-500">{sites.length}</b>SITES</div>
      <div className="flex-1 border border-slate-300 py-2 dark:border-white/15"><b className="block text-[18px] text-emerald-500">{ok}</b>CODE OK</div>
      <div className="flex-1 border border-slate-300 py-2 dark:border-white/15"><b className="block text-[18px] text-sky-500">{today}</b>VISITS TODAY</div>
    </div>
  );
  if (mode === 'code') return (
    <div className="space-y-3 pb-6">
      {head}
      <p className="text-[12.5px] text-slate-700 dark:text-slate-200">কাস্টমার WORKSPACE › CONNECT MY WEBSITE-এ নিজের সাইটের ঠিকানা দিয়ে GET MY CODE চাপলে এরকম কোড পায় (প্রতিটা সাইটের আলাদা RC- নম্বর):</p>
      <CodeBox code="RC-123456" />
      <SetupGuide />
    </div>
  );
  const list = mode === 'pixel' ? sites.filter((s) => s.pixel_id || s.ga_id) : sites;
  return (
    <div className="space-y-3 pb-6">
      {head}
      {mode === 'pixel' && <p className="text-[12px] text-slate-500">যেসব সাইটে Facebook Pixel বা Google Analytics ROSE থেকে চালু ({list.length})।</p>}
      {list.length === 0 && <p className="text-[12px] text-slate-500">এখনো কিছু নেই।</p>}
      {list.map((s) => <SiteCard key={s.id} s={s} onSaved={load} admin />)}
    </div>
  );
};
