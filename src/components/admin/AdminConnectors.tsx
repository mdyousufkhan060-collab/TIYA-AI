/**
 * 🔒 Dec 30 2026 16:02 (owner OK, ROSE-Connectors-Design.jpg): main admin › Team › CONNECTORS. RESEARCH = the free places ROSE looks in when she researches, each with a
 * switch (off = she never looks there). MY APPS = which of his own apps are connected. Gmail, Calendar, Drive, YouTube and Notion need a sign-in that Google / Notion must
 * allow first, so they stand there as LATER and have no button that does nothing. Own file; AdminTeamPage shows it. Data: admin_connectors / admin_connector_set (admins only).
 */
import React, { useCallback, useEffect, useState } from 'react';
import { Activity, Banknote, BookOpen, Globe, Loader2 } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { BrandLogo } from '../brand/BrandLogo';

type Src = { id: string; on: boolean; uses: number; ok: string | null; err: string | null };
const T = (t: string) => <span className="text-[17px] font-bold text-slate-900">{t}</span>;
const SRC: Array<[string, string, string, React.ReactNode]> = [
  ['web', 'WEB SEARCH', 'ওয়েবসাইট, নিয়ম, দাম', <Globe key="w" className="h-5 w-5 text-slate-800" />],
  ['wikipedia', 'WIKIPEDIA', 'কে, কী, ইতিহাস', T('W')],
  ['papers', 'RESEARCH PAPERS', 'বিজ্ঞানের গবেষণা', T('𝜒')],
  ['health', 'HEALTH STUDIES', 'চিকিৎসার গবেষণা', <Activity key="h" className="h-5 w-5 text-slate-800" />],
  ['code', 'CODE', 'সফটওয়্যার, প্রোগ্রাম', T('</>')],
  ['trends', 'GOOGLE TRENDS', 'আজ মানুষ কী খুঁজছে', <BrandLogo key="g" k="google" size={20} />],
  ['money', 'MONEY RATES', 'ডলার, দেশের হিসাব', <Banknote key="m" className="h-5 w-5 text-slate-800" />],
  ['books', 'BOOKS', 'বই আর লেখক', <BookOpen key="b" className="h-5 w-5 text-slate-800" />],
];
const line = 'border-[#E3E3E8] dark:border-[#2A2A2F]', sub = 'text-slate-500 dark:text-slate-400';

export const AdminConnectors: React.FC = () => {
  const [d, setD] = useState<{ sources: Src[]; page: boolean; ads: boolean } | null>(null);
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState('');
  const load = useCallback(async () => {
    const { data, error } = await supabase.rpc('admin_connectors');
    if (error || !data) setErr('Could not load. Open the page again.'); else { setErr(''); setD(data as { sources: Src[]; page: boolean; ads: boolean }); }
  }, []);
  useEffect(() => { void load(); }, [load]);
  if (!d) return err ? <p className="px-3.5 py-4 text-[12.5px] font-bold text-rose-600 dark:text-rose-400">{err}</p> : <div className="flex justify-center py-6"><Loader2 className="h-5 w-5 animate-spin text-slate-400" /></div>;
  const of = (id: string) => d.sources.find((x) => x.id === id);
  const flip = async (id: string) => {
    const now = of(id); if (!now || busy) return;
    setBusy(id);
    const { data, error } = await supabase.rpc('admin_connector_set', { p_id: id, p_on: !now.on });
    setBusy('');
    if (error || data !== true) setErr('Could not change it. Try again.'); else void load();
  };
  const row = (n: number, icon: React.ReactNode, t: string, s: string, right: React.ReactNode, k: string) => (
    <div key={k} className={`flex items-center gap-3 border-t px-3 py-2.5 ${line}`} data-testid={`conn-${k}`}>
      <span className={`w-6 text-[11.5px] font-bold ${sub}`}>{String(n).padStart(2, '0')}</span>
      <span className={`grid h-10 w-10 shrink-0 place-items-center border bg-white ${line}`}>{icon}</span>
      <span className="min-w-0 flex-1"><b className="block text-[13.5px]">{t}</b><span className={`block font-['Hind_Siliguri'] text-[12.5px] ${sub}`}>{s}</span></span>
      {right}
    </div>
  );
  const head = (a: string, b: string) => <p className="flex items-baseline gap-2 px-3 py-2.5"><b className="text-[12.5px] tracking-[0.08em] text-rose-600 dark:text-rose-400">{a}</b><span className={`ml-auto font-['Hind_Siliguri'] text-[12.5px] ${sub}`}>{b}</span></p>;
  const yes = <span className="text-[11.5px] font-extrabold text-emerald-700 dark:text-emerald-400">CONNECTED</span>, no = <span className={`text-[11.5px] font-extrabold ${sub}`}>NOT YET</span>, later = <span className={`text-[11.5px] font-extrabold ${sub}`}>LATER</span>;
  const on = d.sources.filter((x) => x.on).length;
  return (
    <div data-testid="admin-connectors">
      {err && <p className="px-3 pt-2 text-[12px] font-bold text-rose-600 dark:text-rose-400">{err}</p>}
      <div className="grid gap-0 lg:grid-cols-2">
        <div className={`lg:border-r ${line}`}>
          {head('RESEARCH', `ফ্রি, লগইন লাগে না · ${String(on).replace(/\d/g, (x) => '০১২৩৪৫৬৭৮৯'[+x])}টা চালু`)}
          {SRC.map(([id, t, s, ic], i) => { const x = of(id); return row(i + 1, ic, t, x?.err ? `${s} · শেষবার সাড়া দেয়নি` : s, (
            <button type="button" role="switch" aria-checked={!!x?.on} aria-label={t} disabled={!x || busy === id} onClick={() => void flip(id)} className="relative h-7 w-[50px] shrink-0 disabled:opacity-50" style={{ background: x?.on ? '#16915a' : '#9ca3af' }}>
              <span className="absolute top-[3px] h-[22px] w-[22px] bg-white transition-all" style={{ left: x?.on ? 25 : 3 }} />
            </button>), id); })}
        </div>
        <div>
          {head('MY APPS', 'শুধু আপনার জন্য')}
          {row(1, <BrandLogo k="facebook" size={22} />, 'FACEBOOK PAGE', 'মেসেজ আর কমেন্ট', d.page ? yes : no, 'page')}
          {row(2, <BrandLogo k="facebook" size={22} />, 'META ADS', 'অ্যাড চালু, বন্ধ, বাজেট', d.ads ? yes : no, 'ads')}
          {row(3, <img src="/brand/social/gmail.svg" alt="" width={22} height={22} />, 'GMAIL', 'মেইল খোঁজা, পড়ে শোনানো', later, 'gmail')}
          {row(4, T('31'), 'GOOGLE CALENDAR', 'আজকের কাজ আর সময়', later, 'cal')}
          {row(5, T('△'), 'GOOGLE DRIVE', 'ফাইল খুঁজে পড়া', later, 'drive')}
          {row(6, <BrandLogo k="youtube" size={22} />, 'YOUTUBE', 'চ্যানেলের ভিউ আর কমেন্ট', later, 'yt')}
          {row(7, T('N'), 'NOTION', 'নোট পড়া, নোট রাখা', later, 'notion')}
        </div>
      </div>
      <p className={`border-t px-3 py-3 font-['Hind_Siliguri'] text-[12.5px] leading-relaxed ${line} ${sub}`}>সুইচ বন্ধ করলে ROSE আর ওখানে খুঁজবে না। LATER মানে Google বা Notion আগে অনুমতি দেবে, তারপর CONNECT বাটন আসবে।</p>
    </div>
  );
};
export default AdminConnectors;
