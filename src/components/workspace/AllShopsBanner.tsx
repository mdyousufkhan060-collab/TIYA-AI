import React, { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';

/**
 * ALL SHOPS BANNER (owner, Dec 1 2026 11:02 AM) — own file. LOCKED.
 * Thin banners the ROSE admin sets once (Admin › 30 ALL SHOPS BANNER, table shop_banners); every shop admin home shows
 * them, sliding by themselves. A link "tab:<bar>" opens that admin bar; "/…" or "https://…" opens the page.
 */
type Banner = { id: string; image_url: string; title: string; link: string };
const DEMO: Banner[] = [
  { id: 'd1', image_url: '/banners/designs.jpg', title: '12 ready designs', link: '/demos' },
  { id: 'd2', image_url: '/banners/rosechat.jpg', title: 'ROSE AI chat', link: '' },
  { id: 'd3', image_url: '/banners/adminapp.jpg', title: 'Admin app', link: '' },
];

export const AllShopsBanner: React.FC<{ demo?: boolean; onTab?: (tab: string) => void }> = ({ demo, onTab }) => {
  const [list, setList] = useState<Banner[]>(demo ? DEMO : []);
  const [i, setI] = useState(0);
  useEffect(() => {
    if (demo) return;
    void supabase.from('shop_banners').select('id,image_url,title,link').eq('active', true).order('sort').then(({ data }) => setList((data as Banner[]) || []));
  }, [demo]);
  useEffect(() => {
    if (list.length < 2) return;
    const t = window.setInterval(() => setI((x) => (x + 1) % list.length), 4500);
    return () => window.clearInterval(t);
  }, [list.length]);
  if (!list.length) return null;
  const b = list[i % list.length];
  const go = () => {
    const l = (b.link || '').trim();
    if (!l || demo) return;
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
