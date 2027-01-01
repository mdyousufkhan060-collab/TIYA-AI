/**
 * LOCKED (owner MD YOUSUF KHAN, Dec 2 2026 12:07 PM). Own file.
 * One small line at the top of BUSINESS for owners of a ROSE shop: "✓ taken from <site> · N min ago · SYNC NOW".
 * ROSE reads the shop's details live (profile, products, prices, stock, delivery, payment numbers, social links, licence,
 * about text) — nothing is typed twice. SYNC NOW refreshes ROSE's business knowledge at once after a change in the shop.
 */
import React, { useEffect, useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { refreshModeContext } from '../../utils/modeContext';
import { shopSite } from '../../lib/shopSite'; // Jan 1 2027: the address that really opens

const KEY = 'rose_site_sync_at';
const ago = (t: number) => {
  const m = Math.round((Date.now() - t) / 60000);
  return m < 1 ? 'just now' : m < 60 ? `${m} min ago` : `${Math.round(m / 60)} h ago`;
};

export const SiteSyncLine: React.FC<{ userId: string; compact?: boolean }> = ({ userId, compact = false }) => {
  const [site, setSite] = useState('');
  const [at, setAt] = useState<number>(() => Number(localStorage.getItem(KEY)) || 0);
  const [busy, setBusy] = useState(false);
  const sync = async () => {
    setBusy(true);
    try { await refreshModeContext('business', userId); } catch { /* keep */ }
    const t = Date.now();
    try { localStorage.setItem(KEY, String(t)); } catch { /* ignore */ }
    setAt(t);
    setBusy(false);
  };
  useEffect(() => {
    void supabase.from('stores').select('slug,custom_domain,domain_ready').eq('owner_id', userId).limit(1).maybeSingle().then(({ data }) => {
      const s = data as { slug?: string; custom_domain?: string; domain_ready?: boolean } | null;
      if (!s) return;
      setSite(s.custom_domain && s.domain_ready ? s.custom_domain : `${shopSite(s)}`);
      if (!at || Date.now() - at > 10 * 60000) void sync(); // taken by itself when it is older than 10 minutes
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId]);
  if (!site) return compact ? <>from the shop · FAQ · WhatsApp</> : null;
  // Dec 7 2026 08:22 (owner OK): no green box — the small line of WHAT ROSE KNOWS; ↻ syncs at once (the bar still opens)
  if (compact)
    return (
      <span data-testid="site-sync-line">
        from the shop · synced {at ? ago(at) : '…'}{' '}
        <span role="button" tabIndex={0} aria-label="Sync now" onClick={(e) => { e.stopPropagation(); if (!busy) void sync(); }}
          onKeyDown={(e) => { if (e.key === 'Enter') { e.stopPropagation(); if (!busy) void sync(); } }}
          className="inline-flex items-center gap-0.5 font-bold text-emerald-500">
          <RefreshCw className={`inline h-3 w-3 ${busy ? 'animate-spin' : ''}`} /> sync
        </span>
      </span>
    );
  return (
    <div className="flex items-center gap-2 rounded-xl border border-emerald-600/50 bg-emerald-50 px-3 py-2 text-[11.5px] text-emerald-800" data-testid="site-sync-line">
      <span className="min-w-0 flex-1">✓ Taken from <b>{site}</b> · {at ? ago(at) : '…'}<span className="block text-[10.5px] text-emerald-700">Change it in the shop — ROSE takes it by itself.</span></span>
      <button type="button" disabled={busy} onClick={() => void sync()} className="flex h-8 shrink-0 items-center gap-1 rounded-lg bg-emerald-600 px-2.5 text-[10.5px] font-extrabold text-white disabled:opacity-60">
        <RefreshCw className={`h-3.5 w-3.5 ${busy ? 'animate-spin' : ''}`} /> SYNC NOW
      </button>
    </div>
  );
};
