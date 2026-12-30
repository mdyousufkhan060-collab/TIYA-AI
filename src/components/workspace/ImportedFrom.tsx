// 🔒 Dec 30 2026 19:44 (owner OK on the picture): IMPORTED FROM, under IMPORT step 1. One line for each link or file: FIND NEW looks at that link again, REMOVE ALL takes out everything that came from it
// after a clear question. Owners only for REMOVE ALL (the server decides). Own file; ImportProducts.tsx only shows it. Words and rules: src/lib/importSources.ts.
import React, { useState } from 'react';
import { useBackHandler } from '../../lib/backStack';
import { toBn } from '../../hooks/useProductQuota';
import { removeSource, type Source } from '../../lib/importSources';

const btn = 'flex h-10 items-center justify-center border px-3.5 text-[12px] font-extrabold disabled:opacity-60';
const day = (s: string) => new Date(s).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });

const Ask: React.FC<{ s: Source; n: { remove: number; keep: number }; busy: boolean; onNo: () => void; onYes: () => void }> = ({ s, n, busy, onNo, onYes }) => {
  useBackHandler(true, () => { if (!busy) onNo(); }, 80);
  return (
    <div className="fixed inset-0 z-[120] flex items-end justify-center bg-black/60 lg:items-center" role="dialog" aria-modal="true" data-testid="source-ask" onClick={(e) => { if (e.target === e.currentTarget && !busy) onNo(); }}>
      <div className="w-full border-t-4 border-rose-600 bg-[#11151E] p-5 lg:max-w-lg">
        <p className="break-all text-[16px] font-extrabold text-white">{s.source}</p>
        <p className="mt-2 text-[14.5px] leading-relaxed text-white">{n.remove ? `এখান থেকে আনা ${toBn(n.remove)}টা পণ্য আর তাদের ছবি মুছে যাবে। ফেরত আনা যাবে না।` : 'এই পণ্যগুলোর সব কটাতে অর্ডার আছে, তাই একটাও মুছবে না। সব বন্ধ (OFF) হবে।'}</p>
        <p className="mt-1 text-[12.5px] leading-relaxed text-slate-400">{n.keep && n.remove ? `বাকি ${toBn(n.keep)}টা পণ্যে অর্ডার আছে, সেগুলো মুছবে না, শুধু বন্ধ (OFF) হবে। ` : ''}নিজের হাতে যোগ করা পণ্য আগের মতোই থাকবে।</p>
        <div className="mt-4 grid grid-cols-2 gap-2">
          <button type="button" disabled={busy} onClick={onNo} className={btn + ' h-11 border-slate-400 bg-slate-500/10 text-slate-100'} data-testid="source-no">CANCEL</button>
          <button type="button" disabled={busy} onClick={onYes} className={btn + ' h-11 border-transparent'} style={{ background: '#dc2626', color: '#fff' }} data-testid="source-yes">{busy ? 'REMOVING…' : n.remove ? `REMOVE ${n.remove}` : 'TURN ALL OFF'}</button>
        </div>
      </div>
    </div>
  );
};

export const ImportedFrom: React.FC<{ storeId: string; list: Source[]; busy: boolean; cap: string; onFind: (link: string) => void; onGone: () => void }> = ({ storeId, list, busy, cap, onFind, onGone }) => {
  const [ask, setAsk] = useState<{ s: Source; n: { remove: number; keep: number } } | null>(null);
  const [work, setWork] = useState(false);
  const [msg, setMsg] = useState('');
  const why = (c?: string) => (c === 'owner' ? 'একসাথে মুছতে পারবেন শুধু দোকানের মালিক।' : 'এখন করা গেল না। ইন্টারনেট দেখে আবার চেষ্টা করুন।');
  const open = async (s: Source) => { setMsg(''); setWork(true); const r = await removeSource(storeId, s.source, false); setWork(false); if (!r.ok) return setMsg(why(r.code)); setAsk({ s, n: { remove: r.remove || 0, keep: r.keep || 0 } }); };
  const yes = async () => {
    if (!ask) return; setWork(true); const r = await removeSource(storeId, ask.s.source, true); setWork(false); setAsk(null);
    if (!r.ok) return setMsg(why(r.code));
    setMsg(`${ask.s.source}: ${toBn(r.remove || 0)}টা পণ্য মুছে গেছে।${r.keep ? ` ${toBn(r.keep)}টা পণ্যে অর্ডার আছে, সেগুলো বন্ধ (OFF) আছে।` : ''}`); onGone();
  };
  if (!list.length && !msg) return null;
  return (
    <div className="adm-sec space-y-2 px-1 py-4" data-testid="imported-from">
      <p className={cap}>IMPORTED FROM</p>
      {list.length > 0 && (
        <div className="border border-white/[0.08] bg-[#11151E]">
          {list.map((s) => (
            <div key={s.source} className="border-b border-white/[0.06] p-3 last:border-b-0 lg:flex lg:items-center lg:gap-3" data-testid="source-row">
              <div className="flex min-w-0 flex-1 items-center gap-2.5">
                <span className="grid h-9 w-9 shrink-0 place-items-center text-[15px] font-extrabold" style={{ background: '#0f766e', color: '#fff' }}>{s.source.charAt(0).toUpperCase()}</span>
                <span className="min-w-0"><span className="block truncate text-[14px] font-bold text-white">{s.source}</span><span className="block text-[12px] text-slate-400">{s.count} product{s.count === 1 ? '' : 's'} · {day(s.at)}</span></span>
              </div>
              <div className="mt-2.5 flex gap-2 lg:mt-0">
                {s.link && <button type="button" disabled={busy || work} onClick={() => onFind(s.link)} className={btn + ' flex-1 border-slate-400 bg-slate-500/10 text-slate-100'} data-testid="source-find">FIND NEW</button>}
                <button type="button" disabled={busy || work} onClick={() => void open(s)} className={btn + ' flex-1'} style={{ borderColor: '#dc2626', color: '#dc2626' }} data-testid="source-remove">REMOVE ALL</button>
              </div>
            </div>
          ))}
        </div>
      )}
      {msg && <p className="border-l-4 border-amber-500 bg-amber-500/10 px-3 py-2 text-[12.5px] font-bold text-amber-200" role="status">{msg}</p>}
      {ask && <Ask s={ask.s} n={ask.n} busy={work} onNo={() => setAsk(null)} onYes={() => void yes()} />}
    </div>
  );
};
