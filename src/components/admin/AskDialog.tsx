/**
 * LOCKED (Dec 2 2026, owner: "DELETE GMAIL did nothing, twice"): the phone app (Android WebView) does not show the
 * browser's confirm / prompt / alert boxes, so they returned "no" and nothing happened. ROSE's own small dialog instead:
 * askYes(text) · askType(text, mustType) · tell(text). Own file; used by CUSTOMERS.
 */
import React, { useState, useSyncExternalStore } from 'react';

type Q = { text: string; type?: string; ok?: boolean; danger?: boolean; done: (v: string | boolean) => void } | null;
let cur: Q = null;
const subs = new Set<() => void>();
const set = (q: Q) => { cur = q; subs.forEach((f) => f()); };
const open = (q: Omit<NonNullable<Q>, 'done'>) => new Promise<string | boolean>((done) => set({ ...q, done }));

export const askYes = (text: string, danger = false) => open({ text, danger }).then((v) => v === true);
export const askType = (text: string, mustType: string) => open({ text, type: mustType, danger: true }).then((v) => (typeof v === 'string' ? v : ''));
export const tell = (text: string) => open({ text, ok: true }).then(() => undefined);

export const AskHost: React.FC = () => {
  const q = useSyncExternalStore((f) => { subs.add(f); return () => subs.delete(f); }, () => cur, () => cur);
  const [typed, setTyped] = useState('');
  if (!q) return null;
  const close = (v: string | boolean) => { const d = q.done; setTyped(''); set(null); d(v); };
  const match = q.type ? typed.trim().toLowerCase() === q.type.toLowerCase() : true;
  return (
    <div className="fixed inset-0 z-[200] grid place-items-center bg-black/50 p-4" role="dialog" aria-modal="true">
      <div className="w-full max-w-sm space-y-3 rounded-2xl bg-white p-4 text-slate-900 shadow-2xl">
        <p className="whitespace-pre-line text-[13.5px] font-semibold leading-snug">{q.text}</p>
        {q.type && (
          <input autoFocus value={typed} onChange={(e) => setTyped(e.target.value)} placeholder={q.type} data-testid="ask-type"
            className="h-11 w-full rounded-xl border-2 border-slate-300 px-3 text-[13px] font-bold text-slate-900" />
        )}
        <div className="flex gap-2">
          {!q.ok && <button type="button" onClick={() => close(false)} className="h-11 flex-1 rounded-xl border-2 border-slate-300 text-[12.5px] font-extrabold text-slate-700">CANCEL</button>}
          <button type="button" disabled={!match} data-testid="ask-yes" onClick={() => close(q.ok ? true : q.type ? typed.trim() : true)}
            className={`h-11 flex-1 rounded-xl text-[12.5px] font-extrabold text-white disabled:opacity-40 ${q.danger ? 'bg-rose-600' : 'bg-blue-600'}`}>
            {q.ok ? 'OK' : q.type ? 'DELETE' : 'YES'}
          </button>
        </div>
      </div>
    </div>
  );
};
