/**
 * 🔒 LOCKED (owner MD YOUSUF KHAN, Dec 9 2026 13:00 — mockup shop_google_report_mockup OK): GOOGLE REPORT at the top of
 * the existing Website › SEO bar (no new bar). Shows what gsc-sync brings every week for a shop on its own domain:
 * connected to Google (pages sent, Bing told), clicks, times seen on Google, average position (last 28 days) and the
 * searches people typed. The shop owner presses nothing and needs no Google account. Same in every shop admin. Own file.
 */
import React, { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';

type Row = {
  domain: string;
  verified_at: string | null;
  sitemap_at: string | null;
  report: { at: string; clicks: number; impressions: number; position: number | null; queries: Array<{ q: string; clicks: number; impressions: number }> } | null;
};

const n = (v: number) => Number(v || 0).toLocaleString('en-IN');

export const GoogleReportBox: React.FC<{ storeId: string; ownDomain: boolean; box: string }> = ({ storeId, ownDomain, box }) => {
  const [row, setRow] = useState<Row | null>(null);
  const [pages, setPages] = useState<number | null>(null);
  const [loaded, setLoaded] = useState(false);
  useEffect(() => {
    void supabase.from('shop_seo').select('domain,verified_at,sitemap_at,report').eq('store_id', storeId).maybeSingle()
      .then(({ data }) => { setRow((data as Row) || null); setLoaded(true); });
    void supabase.from('store_products').select('id', { count: 'exact', head: true }).eq('store_id', storeId).eq('active', true)
      .then(({ count }) => setPages((count || 0) + 1));
  }, [storeId]);
  if (!loaded) return null;
  const rep = row?.report;
  const ready = Boolean(row?.verified_at && row?.sitemap_at);
  return (
    <div className={box + ' space-y-2'} style={{ borderColor: 'rgba(45,212,191,.45)' }} data-testid="google-report">
      <p className="text-[11px] font-bold tracking-wider text-teal-300">GOOGLE REPORT · LAST 28 DAYS</p>
      {!ownDomain ? (
        <p className="text-[12px] text-emerald-300">✓ Google reads your shop through MY ROSE BD · Bing ✓</p>
      ) : ready ? (
        <p className="text-[12px] text-emerald-300">✓ Connected to Google{pages ? ` · ${pages} pages sent` : ''} · Bing ✓</p>
      ) : (
        <p className="text-[12px] text-amber-300">⏳ Connecting to Google… ROSE finishes this by itself within a day.</p>
      )}
      {ownDomain && ready && (
        <>
          <div className="grid grid-cols-3 gap-1.5">
            {([['Clicks', rep ? n(rep.clicks) : '–'], ['Seen on Google', rep ? n(rep.impressions) : '–'], ['Avg position', rep?.position ? `#${rep.position}` : '–']] as Array<[string, string]>).map(([l, v]) => (
              <div key={l} className="bg-[#0B0E14] p-2 text-center">
                <div className="text-[17px] font-extrabold text-white">{v}</div>
                <div className="text-[10.5px] text-slate-400">{l}</div>
              </div>
            ))}
          </div>
          {rep && rep.queries.length > 0 ? (
            <div>
              <p className="text-[10.5px] font-bold text-slate-400">PEOPLE SEARCHED</p>
              {rep.queries.slice(0, 5).map((q) => (
                <div key={q.q} className="flex justify-between border-b border-white/[0.06] py-1 text-[12px] last:border-0">
                  <span className="min-w-0 truncate text-slate-200">{q.q}</span>
                  <span className="shrink-0 pl-2 text-slate-400">{n(q.clicks)} clicks</span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-[11.5px] text-slate-400">Google sends its first numbers a few days after a shop joins.</p>
          )}
        </>
      )}
      <p className="text-[11px] text-slate-400">ROSE updates this every week by itself. You need no Google account.</p>
    </div>
  );
};
