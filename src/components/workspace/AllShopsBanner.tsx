import React, { useEffect, useState } from 'react';
import { SUPABASE_PUBLISHABLE_KEY, SUPABASE_URL } from '../../lib/supabase';

/**
 * ALL SHOPS BANNER (owner, Dec 1 2026 11:02 AM) — own file. LOCKED.
 * Thin banners the ROSE admin sets once (Admin › 30 ALL SHOPS BANNER, table shop_banners); every shop admin home shows
 * them, sliding by themselves. A link "tab:<bar>" opens that admin bar; "/…" or "https://…" opens the page.
 */
type Banner = { id: string; image_url: string; title: string; link: string };
// Dec 1 11:28 AM (owner): the demo admins show the SAME banners as every real shop (read straight from the server, past the
// demo's sample data), so all admins look the same
async function loadBanners(): Promise<Banner[]> {
  try {
    const r = await fetch(`${SUPABASE_URL}/rest/v1/shop_banners?select=id,image_url,title,link&active=eq.true&order=sort`, { headers: { apikey: SUPABASE_PUBLISHABLE_KEY, Authorization: `Bearer ${SUPABASE_PUBLISHABLE_KEY}` } });
    return r.ok ? ((await r.json()) as Banner[]) : [];
  } catch {
    return [];
  }
}

export const AllShopsBanner: React.FC<{ demo?: boolean; onTab?: (tab: string) => void }> = ({ demo, onTab }) => {
  const [list, setList] = useState<Banner[]>([]);
  const [i, setI] = useState(0);
  useEffect(() => {
    void loadBanners().then(setList);
  }, []);
  useEffect(() => {
    if (list.length < 2) return;
    const t = window.setInterval(() => setI((x) => (x + 1) % list.length), 4500);
    return () => window.clearInterval(t);
  }, [list.length]);
  if (!list.length) return null;
  const b = list[i % list.length];
  const go = () => {
    const l = (b.link || '').trim();
    if (!l || (demo && l.startsWith('tab:'))) return;
    if (l.startsWith('tab:')) onTab?.(l.slice(4));
    else if (/^https?:\/\//.test(l)) window.open(l, '_blank', 'noopener');
    else window.open(l, '_blank');
  };
  return (
    <div data-testid="all-shops-banner">
      <button type="button" onClick={go} className="block w-full overflow-hidden rounded-xl bg-white/5" style={{ aspectRatio: '4 / 1' }}>
        <img src={b.image_url} alt={b.title} className="h-full w-full object-cover" />
      </button>
      {list.length > 1 && (
        <div className="mt-1.5 flex justify-center gap-1.5">
          {list.map((x, k) => (
            <button key={x.id} type="button" aria-label={`Banner ${k + 1}`} onClick={() => setI(k)} className={`h-1.5 rounded-full transition-all ${k === i % list.length ? 'w-5 bg-emerald-400' : 'w-1.5 bg-slate-500'}`} />
          ))}
        </div>
      )}
    </div>
  );
};
