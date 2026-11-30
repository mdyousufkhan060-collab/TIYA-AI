/**
 * LOCKED (owner MD YOUSUF KHAN, Nov 30 2026 — approved Community-mockup): ROSE COMMUNITY on myrosebd.com only.
 * Real counts (total, Personal, Student, Business, Premium, Android app) and side-scrolling cards. A photo and short
 * name show ONLY for users who switched on SHOW ME IN ROSE COMMUNITY (07 MY ACCOUNT, off by default); everyone else is
 * "<city> থেকে একজন". Data: rpc rose_community (migration rose_community). On/off: Admin › 09 SITE SWITCHES.
 * Never on customers' shop sites. Its own file, so nothing else changes it.
 */
import React, { useEffect, useRef, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { HScroll } from '../ui/HScroll';

type Card = { name: string | null; photo: string | null; shown: boolean; city: string | null; mode: string; premium: boolean; runs: string };
type Data = { on: boolean; stats?: Record<string, number>; cards?: Card[] };

const MODE_COLOR: Record<string, string> = { PERSONAL: '#7dd3fc', STUDENT: '#c4b5fd', BUSINESS: '#fbbf24' };
const BG = ['#be185d', '#0e7490', '#4338ca', '#15803d', '#9a3412', '#7c3aed'];

export const RoseCommunity: React.FC = () => {
  const [d, setD] = useState<Data | null>(null);
  const row = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    void supabase.rpc('rose_community').then(({ data }) => setD((data as Data) || null));
  }, []);
  if (!d || !d.on || !d.stats) return null;
  const s = d.stats;
  const stats: Array<[string, number, string]> = [
    ['TOTAL USERS', s.total, '#f472b6'], ['PERSONAL', s.personal, '#38bdf8'], ['STUDENT', s.student, '#a78bfa'],
    ['BUSINESS', s.business, '#fbbf24'], ['PREMIUM', s.premium, '#34d399'], ['ANDROID APP', s.android, '#22d3ee'],
  ];
  return (
    <section id="community" className="mx-auto max-w-6xl px-5 pb-16 lg:px-10">
      <p className="text-xs font-bold tracking-[0.3em] text-pink-300">ROSE COMMUNITY</p>
      <h2 className="mt-2 text-3xl font-extrabold">যারা ROSE ব্যবহার করছেন</h2>
      <p className="mt-1 text-sm text-slate-400">সংখ্যাগুলো আসল — প্রতিদিন নিজে থেকে বদলায়</p>
      <div className="mt-5 grid grid-cols-3 gap-2 md:grid-cols-6">
        {stats.map(([t, n, c]) => (
          <div key={t} className="border border-white/10 px-2 py-3 text-center">
            <b className="block text-2xl font-extrabold" style={{ color: c }}>{n ?? 0}</b>
            <span className="text-[10px] font-bold tracking-[0.14em] text-slate-400">{t}</span>
          </div>
        ))}
      </div>
      {(d.cards || []).length > 0 && (
        <div className="relative mt-5">
          <HScroll innerRef={row} className="flex snap-x gap-3 overflow-x-auto pb-2 [scrollbar-width:none]">
            {(d.cards || []).map((c, i) => (
              <div key={i} className="w-40 flex-none snap-start rounded-2xl border border-white/10 bg-[#111827] px-2.5 py-4 text-center">
                <div className="relative mx-auto flex h-[72px] w-[72px] items-center justify-center rounded-full text-2xl font-extrabold text-white" style={{ background: c.shown ? BG[i % BG.length] : '#334155' }}>
                  {c.shown && c.photo ? <img src={c.photo} alt="" referrerPolicy="no-referrer" className="h-full w-full rounded-full object-cover" /> : c.shown ? (c.name || 'R')[0] : '🌹'}
                  {c.shown && <span className="absolute -bottom-0.5 -right-0.5 flex h-6 w-6 items-center justify-center rounded-full border-2 border-[#111827] bg-white text-[13px] font-black text-[#4285f4]">G</span>}
                </div>
                <p className="mt-2.5 truncate text-[13.5px] font-extrabold text-slate-100">{c.shown ? c.name : `${c.city || 'বাংলাদেশ'} থেকে একজন`}</p>
                <span className="mt-1.5 inline-block rounded-full px-2.5 py-1 text-[9.5px] font-extrabold tracking-[0.1em]" style={{ color: MODE_COLOR[c.mode] || '#7dd3fc', background: `${MODE_COLOR[c.mode] || '#7dd3fc'}22` }}>
                  {c.mode}{c.premium ? ' · PREMIUM' : ''}
                </span>
                <p className="mt-1.5 text-[10.5px] text-slate-400">{c.runs}</p>
              </div>
            ))}
          </HScroll>
        </div>
      )}
      <p className="mt-2 text-[11px] text-slate-500">ছবি আর নাম শুধু যারা নিজে রাজি হয়েছেন (ROSE › 07 MY ACCOUNT › SHOW ME IN ROSE COMMUNITY)।</p>
    </section>
  );
};

/** once a day: where ROSE runs (ANDROID / PC / WEB) and the city, for the community cards (never the exact place) */
export function pingCommunity(): void {
  try {
    const day = new Date().toISOString().slice(0, 10);
    // own day-mark (Nov 30 fix): the phone registration below runs even if the community ping already ran today
    if (localStorage.getItem('rose_community_ping2') === day) return;
    localStorage.setItem('rose_community_ping2', day);
  } catch {
    /* ignore */
  }
  const w = window as unknown as { TiyaNative?: unknown };
  const standalone = typeof window.matchMedia === 'function' && window.matchMedia('(display-mode: standalone)').matches;
  const platform = w.TiyaNative ? 'ANDROID' : standalone && !/android|iphone|ipad/i.test(navigator.userAgent) ? 'PC · WINDOWS' : 'WEB';
  // Nov 30 (owner): the ROSE Android app registers this phone (platform + real app version) for ANDROID APP counts and APP UPDATE
  if (w.TiyaNative) {
    let id = '';
    try {
      id = localStorage.getItem('rose_device_id') || '';
      if (!id) { id = 'and-' + Math.random().toString(36).slice(2) + Date.now().toString(36); localStorage.setItem('rose_device_id', id); }
    } catch { /* ignore */ }
    let ver = '';
    try { ver = String((JSON.parse((w.TiyaNative as { info?: () => string }).info?.() || '{}') as { version?: string }).version || ''); } catch { /* ignore */ }
    if (id) void supabase.rpc('register_tiya_device', { p_device_id: id, p_platform: 'android', p_model: navigator.userAgent.match(/;\s*([^;)]+)\s+Build/)?.[1] || null, p_app_version: ver || null });
  }
  void fetch('/api/geo')
    .then((r) => r.json())
    .catch(() => ({ city: '' }))
    .then((j: { city?: string }) => supabase.rpc('community_ping', { p_platform: platform, p_city: j?.city || '' }));
}

/** 07 MY ACCOUNT: SHOW ME IN ROSE COMMUNITY (off by default) */
export const CommunityToggle: React.FC = () => {
  const [on, setOn] = useState<boolean | null>(null);
  useEffect(() => {
    void supabase.rpc('community_me').then(({ data }) => setOn(Boolean((data as { show?: boolean } | null)?.show)));
  }, []);
  if (on === null) return null;
  const flip = async () => {
    const next = !on;
    setOn(next);
    const { error } = await supabase.rpc('community_set', { p_show: next });
    if (error) setOn(!next);
  };
  return (
    <div>
      <button type="button" role="switch" aria-checked={on} onClick={() => void flip()} data-testid="community-toggle" className="rose-bar" style={{ ['--c' as string]: '#a78bfa' }}>
        <span className="rb-ic">👥</span>
        <span className="rb-t">SHOW ME IN ROSE COMMUNITY</span>
        <span className={`relative h-6 w-11 flex-none rounded-full ${on ? 'bg-violet-500' : 'bg-slate-500'}`}>
          <span className={`absolute top-1 h-4 w-4 rounded-full bg-white transition-all ${on ? 'left-6' : 'left-1'}`} />
        </span>
      </button>
      <p className="mt-1 px-1 text-[11px] text-slate-500 dark:text-slate-400">চালু করলে myrosebd.com-এ আপনার Google ছবি, নামের প্রথম অংশ আর প্ল্যান দেখাবে। শুরুতে বন্ধ, যেকোনো সময় বন্ধ করা যায়।</p>
    </div>
  );
};
