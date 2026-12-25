/**
 * 🔒 Dec 25 2026 20:15 (owner OK): how many phones downloaded the ROSE app from our website.
 * countApp() on a download button · <AppCount /> = "120+ downloads" (the server gives nothing below 100) · <AdminAppCount /> = the real number, admin only.
 * One phone counts once; updates inside ROSE are not counted. The homepage uses public/home-new/app-count.js.
 */
import React, { useEffect, useState } from 'react';
import { Download } from 'lucide-react';
import { supabase } from '../../lib/supabase';

const KEY = 'mrbd-device';
function device(): string {
  try { let d = localStorage.getItem(KEY); if (!d) { d = crypto.randomUUID(); localStorage.setItem(KEY, d); } return d; } catch { return ''; }
}
export function countApp(src: string) {
  if (/ROSEAndroid/.test(navigator.userAgent)) return;
  try { void supabase.rpc('count_app_download', { p_device: device(), p_src: src }).then(() => undefined, () => undefined); } catch { /* the download goes on */ }
}

export const AppCount: React.FC = () => {
  const [n, setN] = useState<number | null>(null);
  useEffect(() => { void supabase.rpc('app_download_label').then(({ data }) => setN(typeof data === 'number' ? data : null), () => undefined); }, []);
  if (!n || n < 100) return null;
  return <span className="mt-2 inline-flex items-center gap-1.5 border border-emerald-500/60 px-2.5 py-1 text-[13px] font-extrabold text-emerald-500"><Download className="h-3.5 w-3.5" />{n.toLocaleString('en-US')}+ downloads</span>;
};

export const AdminAppCount: React.FC = () => {
  const [s, setS] = useState<{ total: number; today: number; week: number } | null>(null);
  useEffect(() => { void supabase.rpc('admin_app_downloads').then(({ data }) => setS((data as { total: number; today: number; week: number }) || null), () => undefined); }, []);
  if (!s) return null;
  return (
    <div className="mb-2 border border-slate-300 p-2 dark:border-white/15" data-testid="admin-app-count">
      <b className="block text-[10.5px] tracking-[0.12em] text-slate-500 dark:text-slate-400">NEW DOWNLOADS FROM WEBSITE</b>
      <div className="mt-1.5 grid grid-cols-3 gap-1.5 text-center text-[9.5px] font-bold text-slate-500 dark:text-slate-400">
        {([['TODAY', s.today], ['7 DAYS', s.week], ['TOTAL', s.total]] as Array<[string, number]>).map(([t, n]) => <div key={t} className="border border-slate-300 py-2 dark:border-white/15"><b className="block text-[17px] text-emerald-600 dark:text-emerald-400">{n}</b>{t}</div>)}
      </div>
      <p className="mt-1.5 text-[11px] text-slate-500 dark:text-slate-400">{s.total < 100 ? `Visitors see the number when it passes 100 (${100 - s.total} to go).` : 'Visitors see the number on the website now.'}</p>
    </div>
  );
};
