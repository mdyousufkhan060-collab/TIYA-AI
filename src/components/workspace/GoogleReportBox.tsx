/**
 * 🔒 LOCKED (owner MD YOUSUF KHAN, Dec 9 2026 13:00 — mockup shop_google_report_mockup OK): GOOGLE REPORT at the top of
 * the existing Website › SEO bar (no new bar). Shows what gsc-sync brings every week for a shop on its own domain:
 * connected to Google (pages sent, Bing told), clicks, times seen on Google, average position (last 28 days) and the
 * searches people typed. The shop owner presses nothing and needs no Google account. Same in every shop admin. Own file.
 *
 * 🔒 Dec 12 2026 10:18 (owner OK, google-report-mockup-3 — SEO "8"): one tidy card in four parts —
 * ON GOOGLE (seen · clicks · CTR · position) · PEOPLE SEARCHED (bars) · IN YOUR SHOP (left at once · pages per visit ·
 * orders, from the shop's own visitor log: rpc store_google_visits) · PAGES THEY OPENED (green GOOD / pink FIX ›;
 * FIX opens that product in PRODUCTS, or DESIGN for the home page, with ROSE's one-line tip). Nothing for the shop to set up.
 */
import React, { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';

type Row = {
  domain: string;
  verified_at: string | null;
  sitemap_at: string | null;
  report: { at: string; clicks: number; impressions: number; position: number | null; queries: Array<{ q: string; clicks: number; impressions: number }> } | null;
};
type Visits = { visitors: number; left_pct: number | null; pages_per: number | null; orders: number; amount: number; pages: Array<{ path: string; n: number; left: number; name: string | null }> };

const n = (v: number) => Number(v || 0).toLocaleString('en-IN');
const tk = (v: number) => (v >= 1000 ? `৳${(v / 1000).toFixed(v >= 10000 ? 0 : 1)}k` : `৳${n(v)}`);
const sec = 'flex items-center gap-2 pt-2 text-[10px] font-extrabold tracking-[0.14em] text-slate-500 after:h-px after:flex-1 after:bg-white/[0.07] after:content-[""]';
const tile = 'rounded-[10px] bg-[#0B0E14] px-1 py-2.5 text-center';

/** a page's name, and where FIX takes the shop team (+ ROSE's one-line tip) */
function pageInfo(p: Visits['pages'][number]): { label: string; go: string; product?: string; tip: string } {
  const h = p.path || '#/';
  if (/^#\/p\//.test(h)) return { label: p.name || 'A product page', go: 'products', product: p.name || undefined, tip: 'Add more photos, sizes and a clear price' };
  if (/^#\/c\//.test(h)) return { label: `Category: ${decodeURIComponent(h.slice(4)).replace(/\//g, ' › ')}`, go: 'products', tip: 'Show more products here with good photos' };
  if (h === '#/' || h === '#') return { label: 'Home page', go: 'design', tip: 'Put a banner and best products on top' };
  if (/^#\/(all|categories|offers)/.test(h)) return { label: h.slice(2).replace(/^\w/, (c) => c.toUpperCase()), go: 'design', tip: 'Put your best products first' };
  return { label: h.replace(/^#\//, '').replace(/\//g, ' › ') || 'Home page', go: 'design', tip: 'Make this page simple and clear' };
}

export const GoogleReportBox: React.FC<{ storeId: string; ownDomain: boolean; box: string; onGo?: (tab: string) => void }> = ({ storeId, ownDomain, box, onGo }) => {
  const [row, setRow] = useState<Row | null>(null);
  const [pages, setPages] = useState<number | null>(null);
  const [vis, setVis] = useState<Visits | null>(null);
  const [loaded, setLoaded] = useState(false);
  useEffect(() => {
    void supabase.from('shop_seo').select('domain,verified_at,sitemap_at,report').eq('store_id', storeId).maybeSingle()
      .then(({ data }) => { setRow((data as Row) || null); setLoaded(true); });
    void supabase.from('store_products').select('id', { count: 'exact', head: true }).eq('store_id', storeId).eq('active', true)
      .then(({ count }) => setPages((count || 0) + 1));
    void supabase.rpc('store_google_visits', { p_store: storeId, p_days: 28 }).then(({ data }) => setVis((data as Visits) || null));
  }, [storeId]);
  if (!loaded) return null;
  const rep = row?.report;
  const ready = Boolean(row?.verified_at && row?.sitemap_at);
  const ctr = rep && rep.impressions > 0 ? `${((rep.clicks / rep.impressions) * 100).toFixed(1)}%` : '–';
  const qMax = Math.max(1, ...(rep?.queries || []).slice(0, 5).map((q) => q.clicks || 0));
  const fix = (p: Visits['pages'][number]) => {
    const i = pageInfo(p);
    if (i.product) { try { sessionStorage.setItem('rose_open_product', i.product); } catch { /* ignore */ } }
    onGo?.(i.go);
  };
  return (
    <div className={box + ' space-y-2'} style={{ borderColor: 'rgba(45,212,191,.4)' }} data-testid="google-report">
      <div className="flex items-center gap-2">
        <span className="grid h-6 w-6 place-items-center rounded-[7px] bg-white text-[14px] font-black text-[#ea4335]">G</span>
        <p className="text-[12px] font-extrabold tracking-[0.12em] text-teal-300">GOOGLE REPORT</p>
        <span className="ml-auto text-[10.5px] text-slate-400">last 28 days</span>
      </div>
      {!ownDomain ? (
        <p className="text-[11.5px] text-emerald-300">✓ Google reads your shop through MY ROSE BD · Bing</p>
      ) : ready ? (
        <p className="text-[11.5px] text-emerald-300">✓ Connected to Google{pages ? ` · ${pages} pages sent` : ''} · Bing</p>
      ) : (
        <p className="text-[11.5px] text-amber-300">⏳ Connecting to Google… ROSE finishes this by itself within a day.</p>
      )}

      {ownDomain && ready && (
        <>
          <p className={sec}>ON GOOGLE</p>
          <div className="grid grid-cols-4 gap-1.5">
            {([['Seen', rep ? n(rep.impressions) : '–'], ['Clicks', rep ? n(rep.clicks) : '–'], ['CTR', ctr], ['Position', rep?.position ? `#${rep.position}` : '–']] as Array<[string, string]>).map(([l, v]) => (
              <div key={l} className={tile}>
                <div className="text-[16px] font-extrabold text-white">{v}</div>
                <div className="text-[10px] text-slate-400">{l}</div>
              </div>
            ))}
          </div>
          <p className={sec}>PEOPLE SEARCHED</p>
          {rep && rep.queries.length > 0 ? (
            rep.queries.slice(0, 5).map((q) => (
              <div key={q.q} className="flex items-center gap-2 py-0.5 text-[12.5px]">
                <span className="max-w-[45%] truncate text-slate-200">{q.q}</span>
                <span className="h-[5px] flex-1 overflow-hidden rounded-full bg-white/[0.06]"><span className="block h-full rounded-full bg-teal-400" style={{ width: `${Math.max(6, (q.clicks / qMax) * 100)}%` }} /></span>
                <span className="w-[58px] shrink-0 text-right text-[11px] text-slate-400">{n(q.clicks)} clicks</span>
              </div>
            ))
          ) : (
            <p className="text-[11.5px] text-slate-400">Google sends its first numbers a few days after a shop joins.</p>
          )}
        </>
      )}

      <p className={sec}>IN YOUR SHOP</p>
      {vis && vis.visitors > 0 ? (
        <>
          <div className="grid grid-cols-3 gap-1.5">
            <div className={tile}><div className={`text-[16px] font-extrabold ${Number(vis.left_pct) >= 60 ? 'text-rose-400' : Number(vis.left_pct) >= 40 ? 'text-amber-300' : 'text-emerald-400'}`}>{vis.left_pct ?? '–'}%</div><div className="text-[10px] text-slate-400">Left at once</div></div>
            <div className={tile}><div className="text-[16px] font-extrabold text-white">{vis.pages_per ?? '–'}</div><div className="text-[10px] text-slate-400">Pages / visit</div></div>
            <div className={tile}><div className={`text-[16px] font-extrabold ${vis.orders ? 'text-emerald-400' : 'text-white'}`}>{n(vis.orders)}</div><div className="text-[10px] text-slate-400">Orders{vis.amount ? ` · ${tk(vis.amount)}` : ''}</div></div>
          </div>
          {vis.pages.length > 0 && <p className={sec}>PAGES THEY OPENED</p>}
          {vis.pages.map((p) => {
            const i = pageInfo(p);
            const bad = p.left >= 60;
            const mid = !bad && p.left >= 40;
            return (
              <div key={p.path} className="rounded-[10px] bg-[#0B0E14] p-2.5">
                <div className="flex items-center gap-2">
                  <span className="h-2 w-2 shrink-0 rounded-full" style={{ background: bad ? '#f43f5e' : mid ? '#fbbf24' : '#4ade80' }} />
                  <span className="min-w-0 flex-1 truncate text-[13px] font-bold text-white">{i.label}</span>
                  {bad || mid ? (
                    <button type="button" onClick={() => fix(p)} className="shrink-0 rounded-full bg-[#db2777] px-3 py-1 text-[11px] font-extrabold text-white">FIX ›</button>
                  ) : (
                    <span className="shrink-0 text-[11px] font-extrabold text-emerald-400">✓ GOOD</span>
                  )}
                </div>
                <p className="mt-0.5 pl-4 text-[11px] text-slate-400">{n(p.n)} visits · {p.left}% left</p>
                {(bad || mid) && <p className="mt-1 pl-4 text-[11px] text-pink-300">🌹 {i.tip}</p>}
              </div>
            );
          })}
        </>
      ) : (
        <p className="text-[11.5px] text-slate-400">When people come from Google, ROSE shows here what they did in your shop.</p>
      )}
      <p className="pt-1 text-center text-[10.5px] text-slate-500">ROSE updates this by itself · no Google account needed</p>
    </div>
  );
};
