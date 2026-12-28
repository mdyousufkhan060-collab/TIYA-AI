/**
 * 🔒 Dec 28 2026 10:45 (owner OK on Copy-Memory-Design.jpg): ☰ › Chats › MEMORY › MY COPY. COPY MEMORY = one press, one file. BRING BACK = choose that
 * file, see how many lines are new, YES. Square, ☀/🌙. All the work is in lib/memoryCopy.ts. Own file; ChatsList.tsx shows it with one line.
 */
import React, { useEffect, useRef, useState } from 'react';
import { ArrowDownToLine, ArrowUpFromLine } from 'lucide-react';
import { bringBack, CopyItem, fileName, fileText, onlyNew, parseCopy, readMemory, saveCopy } from '../../lib/memoryCopy';
import { brainContext } from '../../lib/brain';
import { companionGet } from '../../lib/companionMemory';

const bn = (n: number) => String(n).replace(/\d/g, (d) => '০১২৩৪৫৬৭৮৯'[+d]);
export const MemoryCopyCard: React.FC<{ C: { card: string; line: string; ink: string; mute: string }; light: boolean; onAdded?: (n: number) => void }> = ({ C, light, onAdded }) => {
  const [n, setN] = useState<number | null>(null);
  const [busy, setBusy] = useState<'' | 'copy' | 'read' | 'add'>('');
  const [saved, setSaved] = useState<{ name: string; phone: boolean } | null>(null);
  const [ask, setAsk] = useState<{ all: number; fresh: CopyItem[] } | null>(null);
  const [note, setNote] = useState<{ ok: boolean; t: string } | null>(null);
  const file = useRef<HTMLInputElement>(null);
  useEffect(() => { let on = true; void readMemory().then((x) => on && setN(x.length)).catch(() => undefined); return () => { on = false; }; }, []);

  const copy = async () => {
    setBusy('copy'); setNote(null); setAsk(null); setSaved(null);
    try {
      const items = await readMemory(); setN(items.length);
      if (!items.length) setNote({ ok: false, t: 'এখনো মনে রাখার মতো কিছু নেই। ROSE-এর সাথে কথা বলুন, তারপর কপি করবেন।' });
      else { const name = fileName(); setSaved({ name, phone: saveCopy(name, fileText(items)) === 'phone' }); }
    } catch { setNote({ ok: false, t: 'কপি করা গেল না। ইন্টারনেট দেখে আবার চাপুন।' }); }
    setBusy('');
  };
  const choose = async (f?: File) => {
    if (!f) return;
    setBusy('read'); setNote(null); setSaved(null); setAsk(null);
    try {
      if (f.size > 2_000_000) throw new Error('big');
      const items = parseCopy(await f.text()), have = await readMemory(), fresh = onlyNew(items, have);
      if (!fresh.length) setNote({ ok: true, t: `ফাইলের ${bn(items.length)}টা কথাই ROSE-এর মনে আছে। নতুন কিছু বসানোর নেই।` });
      else setAsk({ all: items.length, fresh });
    } catch (e) { setNote({ ok: false, t: /big|not_ours/.test(String((e as Error)?.message)) ? 'এটা ROSE-এর মেমোরির ফাইল না। ROSE-Memory নামের ফাইলটা বাছুন।' : 'ফাইলটা পড়া গেল না। আবার চেষ্টা করুন।' }); }
    setBusy('');
    if (file.current) file.current.value = '';
  };
  const add = async () => {
    if (!ask) return;
    setBusy('add');
    try { const k = await bringBack(ask.fresh); setAsk(null); setNote({ ok: true, t: `✓ ${bn(k)}টা কথা ROSE-এর মনে বসে গেছে।` }); setN((x) => (x ?? 0) + k); onAdded?.(k); void brainContext(true).catch(() => undefined); void companionGet(true).catch(() => undefined); }
    catch { setNote({ ok: false, t: 'বসানো গেল না। ইন্টারনেট দেখে আবার চেষ্টা করুন।' }); }
    setBusy('');
  };
  const btn = (t: string, on: () => void, red = true) => (
    <button type="button" disabled={!!busy} onClick={on} className="shrink-0 px-3.5 py-2 text-[12px] font-bold disabled:opacity-60" style={red ? { background: '#E11D48', color: '#fff', border: '1px solid #E11D48' } : { border: `1px solid ${C.line}`, color: C.ink }}>{t}</button>
  );
  const row = (icon: React.ReactNode, t: string, s: string, end: React.ReactNode) => (
    <div className="flex items-center gap-3 px-3.5 py-2.5">
      <span className="shrink-0 text-[#E11D48]">{icon}</span>
      <div className="min-w-0 flex-1"><p className="text-[13.5px] font-bold" style={{ color: C.ink }}>{t}</p><p className="text-[12px] leading-snug" style={{ color: C.mute }}>{s}</p></div>
      {end}
    </div>
  );
  const ok = light ? { background: '#ECFBF1', color: '#15803d' } : { background: '#0f2417', color: '#4ade80' };
  return (
    <div data-testid="memory-copy">
      <p className="mb-1 px-0.5 text-[10.5px] tracking-[0.12em]" style={{ color: C.mute }}>MY COPY</p>
      <div className="border" style={{ background: C.card, borderColor: C.line }}>
        {row(<ArrowDownToLine className="h-5 w-5" />, 'COPY MEMORY', n === null ? 'এক চাপে একটা ফাইলে' : `${bn(n)}টা কথা, এক চাপে একটা ফাইলে`, btn(busy === 'copy' ? 'COPYING…' : 'COPY', () => void copy()))}
        {saved && (
          <div className="mx-3.5 mb-3 px-3 py-2.5 text-[12.5px] leading-relaxed" style={ok} data-testid="memory-copied">
            <b>✓ কপি হয়ে গেছে</b>
            <p className="break-all" style={{ color: C.ink }}>{saved.phone ? `Download › ROSE › Memory › ${saved.name}` : saved.name}</p>
            <p style={{ color: C.mute }}>{saved.phone ? '' : 'ফাইলটা Downloads-এ আছে। '}নিজের কাছে রাখুন, কাউকে দেবেন না।</p>
          </div>
        )}
        <div style={{ borderTop: `1px solid ${C.line}` }}>
          {row(<ArrowUpFromLine className="h-5 w-5" />, 'BRING BACK', 'আগের কপি থেকে মেমোরি বসান', btn(busy === 'read' ? 'READING…' : 'CHOOSE FILE', () => file.current?.click(), false))}
        </div>
        <input ref={file} type="file" accept=".json,application/json" className="hidden" data-testid="memory-file" onChange={(e) => void choose(e.target.files?.[0])} />
        {ask && (
          <div className="mx-3.5 mb-3 border border-[#E11D48] px-3 py-2.5 text-[12.5px] leading-relaxed" style={{ color: C.ink }} data-testid="memory-ask">
            <b>ফাইলে {bn(ask.all)}টা কথা আছে</b>
            <p style={{ color: C.mute }}>{ask.all > ask.fresh.length ? `${bn(ask.all - ask.fresh.length)}টা আগে থেকেই আছে, ` : ''}নতুন {bn(ask.fresh.length)}টা বসবে। কিছু মুছবে না।</p>
            <div className="mt-2 flex gap-2">{btn(busy === 'add' ? 'ADDING…' : `YES, ADD ${ask.fresh.length}`, () => void add())}{btn('CANCEL', () => setAsk(null), false)}</div>
          </div>
        )}
        {note && <p className="mx-3.5 mb-3 px-3 py-2 text-[12.5px]" style={note.ok ? ok : { border: `1px solid ${C.line}`, color: C.ink }}>{note.t}</p>}
      </div>
    </div>
  );
};
