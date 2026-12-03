/**
 * LOCKED (owner MD YOUSUF KHAN OK, Dec 3 2026 1:25 PM, mockup approved): the PC SCREEN picture under ROSE's reply on
 * the phone — tap to enlarge; STOP · NEXT · REFRESH PICTURE · VOLUME (mute). Own file; ChatScreen shows it.
 */
import React, { useEffect, useState } from 'react';
import { capturePcShot, onPcShots, pcShots, type PcShot } from '../../lib/pcShot';
import { pcStep } from '../../lib/pcAgent';

/** the picture for this reply: the shot taken closest to the reply's time (within 60 s) */
export function shotFor(ts: number, allTs: number[]): PcShot | null {
  let best: PcShot | null = null;
  for (const s of pcShots()) {
    const mine = allTs.reduce((b, t) => (Math.abs(t - s.at) < Math.abs(b - s.at) ? t : b), allTs[0] ?? ts);
    if (mine === ts && Math.abs(ts - s.at) < 60000) best = s;
  }
  return best;
}

export const PcShotCard: React.FC<{ ts: number; allTs: number[] }> = ({ ts, allTs }) => {
  const [, tick] = useState(0);
  const [big, setBig] = useState(false);
  const [busy, setBusy] = useState('');
  useEffect(() => onPcShots(() => tick((n) => n + 1)), []);
  const s = shotFor(ts, allTs);
  if (!s) return null;
  const act = async (k: string, f: () => Promise<unknown>) => {
    setBusy(k);
    try { await f(); await capturePcShot(s.at, 1200); } finally { setBusy(''); }
  };
  const next = async () => {
    const scr = await pcStep('read_screen', {});
    if (/facebook|instagram|tiktok/i.test(String(scr?.result?.title || ''))) await pcStep('key', { keys: '{DOWN}' });
    else await pcStep('media', { action: 'next' });
  };
  const btn = 'rounded-lg border border-white/15 px-2 py-1.5 text-[11px] font-bold text-slate-100 disabled:opacity-50';
  return (
    <div className={`mt-1.5 ${big ? 'w-full' : 'w-[min(80vw,300px)]'} rounded-xl border border-cyan-400/25 bg-[#06122A]/80 p-2`}>
      <button type="button" onClick={() => setBig((b) => !b)} className="block w-full overflow-hidden rounded-lg border border-white/10" aria-label="Enlarge the PC screen picture">
        <img src={s.img} alt="PC screen" className="w-full" />
      </button>
      <div className="mt-1 flex items-center justify-between text-[10.5px] text-slate-400">
        <span className="truncate">PC SCREEN · {new Date(s.at).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}</span>
        <span className="shrink-0 text-teal-300">{big ? 'TAP TO MAKE SMALL' : 'TAP TO ENLARGE'}</span>
      </div>
      <div className="mt-1.5 grid grid-cols-2 gap-1.5">
        <button type="button" disabled={!!busy} className={btn} onClick={() => void act('stop', () => pcStep('media', { action: 'play' }))}>{busy === 'stop' ? '…' : '⏸ STOP'}</button>
        <button type="button" disabled={!!busy} className={btn} onClick={() => void act('next', next)}>{busy === 'next' ? '…' : '⏭ NEXT'}</button>
        <button type="button" disabled={!!busy} className={btn} onClick={() => void act('ref', async () => undefined)}>{busy === 'ref' ? '…' : '↻ REFRESH PICTURE'}</button>
        <button type="button" disabled={!!busy} className={btn} onClick={() => void act('vol', () => pcStep('volume', { action: 'mute' }))}>{busy === 'vol' ? '…' : '🔇 VOLUME'}</button>
      </div>
    </div>
  );
};
