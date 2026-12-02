/**
 * SMART CARE on the PC — LOCKED (owner MD YOUSUF KHAN OK on smart-care-demo, Dec 2 2026 21:47; built 22:34).
 * Inside the ROSE Windows app only. Every minute ROSE looks at the window in front (its title). A video / game /
 * social window for longer than his minutes + something coming (his TASKS & REMINDERS, 36 h) → ROSE comes to the front
 * with a caring card (পড়তে বসি / ১০ মিনিট পরে). Late at night (00:00–05:00) with "নিজে থেকে পিসি বন্ধ করতে পারবে" ON,
 * the card counts 30 s and then shuts the PC down; "না, আরেকটু" stops it. One card per 30 minutes at most.
 */
import { useEffect, useRef, useState } from 'react';
import { CareItem, loadCare, upcomingCare } from '../../lib/smartCare';
import { inRoseDesktop } from './DesktopAllow';

type TauriCore = { invoke: (cmd: string, args?: Record<string, unknown>) => Promise<unknown> };
const core = (): TauriCore | null => ((window as unknown as { __TAURI__?: { core?: TauriCore } }).__TAURI__?.core) || null;
const FUN = /youtube|netflix|facebook|tiktok|instagram|twitch|prime video|hoichoi|bioscope|pubg|free ?fire|valorant|minecraft|roblox|fortnite|gta|fifa|efootball|steam|epic games|game|video player|vlc|movie|গান/i;

export function PcCare() {
  const [card, setCard] = useState<{ line: string; count: number | null } | null>(null);
  const since = useRef<{ title: string; at: number }>({ title: '', at: Date.now() });
  const quietUntil = useRef(0);

  useEffect(() => {
    if (!inRoseDesktop()) return;
    const tick = async () => {
      const c = loadCare();
      const t = core();
      if (!t || !c.on || !c.pc) return;
      const title = String(await t.invoke('fg_window').catch(() => ''));
      const fun = FUN.test(title) && !/ROSE/.test(title);
      if (!fun) { since.current = { title: '', at: Date.now() }; return; }
      if (since.current.title === '') since.current = { title, at: Date.now() };
      const mins = Math.round((Date.now() - since.current.at) / 60000);
      if (mins < c.minutes || Date.now() < quietUntil.current) return;
      const items: CareItem[] = await upcomingCare().catch(() => []);
      if (!items.length) return;
      const app = /youtube/i.test(title) ? 'YouTube' : /facebook/i.test(title) ? 'Facebook' : /netflix/i.test(title) ? 'Netflix' : 'গেম/ভিডিও';
      const line = items[0].line.replace('{m}', String(mins)).replace('{app}', app);
      const h = Number(new Date().toLocaleString('en-US', { timeZone: 'Asia/Dhaka', hour: 'numeric', hour12: false }));
      quietUntil.current = Date.now() + 30 * 60000;
      void t.invoke('care_show').catch(() => undefined);
      setCard({ line, count: c.pcShutdown && h >= 0 && h < 5 ? 30 : null });
    };
    const id = window.setInterval(() => void tick(), 60000);
    return () => window.clearInterval(id);
  }, []);

  // the 30-second count before the shutdown
  useEffect(() => {
    if (!card || card.count === null) return;
    if (card.count <= 0) { void core()?.invoke('care_shutdown').catch(() => undefined); setCard(null); return; }
    const t = window.setTimeout(() => setCard((x) => (x && x.count !== null ? { ...x, count: x.count - 1 } : x)), 1000);
    return () => window.clearTimeout(t);
  }, [card]);

  if (!card) return null;
  const later = () => { quietUntil.current = Date.now() + 10 * 60000; setCard(null); };
  return (
    <div className="fixed inset-0 z-[9998] grid place-items-center bg-black/60 p-6" data-testid="pc-care">
      <div className="w-full max-w-[380px] rounded-3xl bg-white p-6 text-center shadow-2xl">
        <img src="/icons/icon-192.png" alt="" className="mx-auto h-16 w-16 rounded-full" />
        <p className="mt-3 text-[16px] leading-relaxed text-slate-900">“{card.line}”</p>
        {card.count !== null && <p className="mt-2 text-[52px] font-extrabold text-pink-600">00:{String(card.count).padStart(2, '0')}</p>}
        <div className="mt-4 flex gap-3">
          <button type="button" onClick={later} className="h-12 flex-1 rounded-full border border-slate-300 font-bold text-slate-700">{card.count !== null ? 'না, আরেকটু' : '১০ মিনিট পরে'}</button>
          <button type="button" onClick={() => { if (card.count !== null) void core()?.invoke('care_shutdown'); setCard(null); }} className="h-12 flex-1 rounded-full bg-pink-600 font-bold text-white">{card.count !== null ? 'ঠিক আছে' : 'পড়তে বসি'}</button>
        </div>
      </div>
    </div>
  );
}
