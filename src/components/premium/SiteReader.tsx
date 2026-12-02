/**
 * LOCKED (owner MD YOUSUF KHAN, Dec 2 2026): READ MY WEBSITE. Own file.
 * Inside BUSINESS › CONNECT MY WEBSITE, under each site: READ MY WEBSITE → the edge function site-reader opens the
 * site like a visitor and finds products + prices + stock, phone / email / address, About / return / delivery / FAQ
 * pages and social links. FOUND (green) / NOT ON SITE (amber). SAVE FOR ROSE → ROSE answers from it (modeContext)
 * and reads it again by itself every day (cron site-reader-daily). Table ext_site_reads.
 */
import React, { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { getTiyaMode, refreshModeContext } from '../../utils/modeContext';

type P = { name: string; price: number | null; stock: string | null };
type R = {
  products?: P[]; product_count?: number; product_source?: string; product_busy?: boolean; phones?: string[]; emails?: string[]; address?: string;
  about?: string; pages?: Record<string, string>; social?: Record<string, string>;
};
type Row = { data: R; read_at: string; rose_use: boolean; error: string | null };

const ago = (s: string) => {
  const m = Math.round((Date.now() - new Date(s).getTime()) / 60000);
  return m < 1 ? 'just now' : m < 60 ? `${m} min ago` : m < 1440 ? `${Math.round(m / 60)} h ago` : `${Math.round(m / 1440)} days ago`;
};
const sec = 'mt-2 mb-1 text-[10.5px] font-bold tracking-[0.14em] text-slate-500 dark:text-slate-400';
const btn = 'h-10 w-full text-[11.5px] font-extrabold tracking-[0.12em] text-white disabled:opacity-50';

function Line({ label, ok }: { label: string; ok: boolean }) {
  return (
    <div className="flex items-center gap-2 border-b border-slate-200 py-1.5 text-[12px] text-slate-800 dark:border-white/10 dark:text-slate-100">
      <span className="min-w-0 flex-1 truncate">{label}</span>
      <span className="shrink-0 px-2 py-0.5 text-[9.5px] font-extrabold tracking-[0.08em]" style={ok ? { background: '#E1F5EE', color: '#085041' } : { background: '#FAEEDA', color: '#633806' }}>{ok ? 'FOUND' : 'NOT ON SITE'}</span>
    </div>
  );
}

export const SiteReader: React.FC<{ siteId: string; url: string }> = ({ siteId, url }) => {
  const [row, setRow] = useState<Row | null>(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  const load = async () => {
    const { data } = await supabase.from('ext_site_reads').select('data,read_at,rose_use,error').eq('site_id', siteId).maybeSingle();
    setRow((data as Row) || null);
  };
  useEffect(() => { void load(); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [siteId]);

  const read = async () => {
    setBusy(true); setMsg('');
    const { data, error } = await supabase.functions.invoke('site-reader', { body: { action: 'read', site_id: siteId } });
    setBusy(false);
    if (error || !data?.ok) setMsg(String(data?.message || error?.message || 'Could not read'));
    await load();
  };
  const use = async (on: boolean) => {
    const { data, error } = await supabase.rpc('ext_site_read_use', { p_site: siteId, p_use: on });
    if (error || !(data as { ok?: boolean })?.ok) { setMsg(error?.message || String((data as { message?: string })?.message || '')); return; }
    await load();
    // ROSE knows it at once (no restart)
    try {
      const { data: u } = await supabase.auth.getUser();
      const m = getTiyaMode();
      if (u?.user && (m === 'business' || m === 'admin')) await refreshModeContext(m, u.user.id);
    } catch { /* next open */ }
  };

  const d = row?.data || {};
  const prods = d.products || [];
  const soc = d.social || {};
  const pages = d.pages || {};
  const host = url.replace(/^https?:\/\//, '').replace(/\/$/, '');
  return (
    <div className="space-y-1.5 border-t border-slate-200 pt-2 dark:border-white/10" data-testid="site-reader">
      <button type="button" disabled={busy} onClick={read} className={btn} style={{ background: '#0d9488' }}>{busy ? 'READING…' : row ? 'READ AGAIN' : 'READ MY WEBSITE'}</button>
      {msg && <p className="text-[12px] font-bold text-rose-500">{msg}</p>}
      {row && !row.error && (
        <div>
          <b className="block text-[12.5px] text-slate-900 dark:text-white">✓ Read {host} · {ago(row.read_at)}</b>
          <div className={sec}>PRODUCTS · {d.product_count ? `${d.product_count} FOUND${d.product_source ? ` (${d.product_source.toUpperCase()})` : ''}` : 'NONE FOUND'}</div>
          {prods.slice(0, 3).map((p, i) => <Line key={i} label={`${p.name}${p.price != null ? ` · ${p.price.toLocaleString('en-US')} Tk` : ''}${p.stock === 'out of stock' ? ' · OUT OF STOCK' : ''}`} ok />)}
          {(d.product_count || 0) > 3 && <Line label={`… ${(d.product_count || 0) - 3} more`} ok />}
          {!d.product_count && (d.product_busy
            ? <p className="py-1.5 text-[12px] font-bold text-amber-600">The website said "too busy" — tap READ AGAIN in a few minutes.</p>
            : <Line label="Products and prices" ok={false} />)}
          <div className={sec}>CONTACT</div>
          <Line label={`Phone${d.phones?.length ? `: ${d.phones.join(', ')}` : ''}`} ok={!!d.phones?.length} />
          <Line label={`Email${d.emails?.length ? `: ${d.emails.join(', ')}` : ''}`} ok={!!d.emails?.length} />
          <Line label={`Address${d.address ? `: ${d.address}` : ''}`} ok={!!d.address} />
          <div className={sec}>PAGES</div>
          {([['about', 'About'], ['return', 'Return policy'], ['delivery', 'Delivery'], ['faq', 'FAQ']] as const).map(([k, l]) => <Line key={k} label={l} ok={!!pages[k] || (k === 'about' && !!d.about)} />)}
          <div className={sec}>SOCIAL LINKS</div>
          {([['facebook', 'Facebook'], ['youtube', 'YouTube'], ['instagram', 'Instagram'], ['tiktok', 'TikTok'], ['whatsapp', 'WhatsApp']] as const).map(([k, l]) => <Line key={k} label={l} ok={!!soc[k]} />)}
          {row.rose_use ? (
            <div className="mt-2 flex items-center gap-2">
              <p className="flex-1 text-[11.5px] font-bold text-emerald-600 dark:text-emerald-400">✓ SAVED FOR ROSE · ROSE reads it again by itself every day</p>
              <button type="button" onClick={() => void use(false)} className="h-8 px-2.5 text-[10px] font-extrabold tracking-[0.1em] text-white" style={{ background: '#64748b' }}>STOP</button>
            </div>
          ) : (
            <button type="button" onClick={() => void use(true)} className={btn + ' mt-2'} style={{ background: '#2563eb' }}>SAVE FOR ROSE</button>
          )}
          <p className="mt-1 text-[11px] text-slate-500">NOT ON SITE = fill it yourself in BUSINESS (or add it to your website).</p>
        </div>
      )}
      {row?.error && <p className="text-[12px] font-bold text-rose-500">Could not read: {row.error}</p>}
    </div>
  );
};
