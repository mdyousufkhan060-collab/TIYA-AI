import React, { useState } from 'react';
import { splitDetails, type PasteResult, type SpecField } from '../../lib/pasteDetails';

/**
 * 🔒 PASTE FULL DETAILS (owner MD YOUSUF KHAN, Dec 18 2026 — mockup Paste-details-mockup OK, "টোকেন খরচ হবে কিনা মাথায় রেখে").
 * ADD / EDIT PRODUCT, above the photos: one big box for the whole product text; FILL WITH ROSE puts each part in its box
 * (lib/pasteDetails.ts, free — no AI, no tokens). Price and stock are never touched. Same everywhere StorePanel runs
 * (demo admin, customers' shop admin, the admin inside ROSE). Own file; wired into StorePanel with one line.
 */
type Props = { fields: SpecField[]; inputCls: string; onFill: (r: PasteResult) => void };

export function PasteDetails({ fields, inputCls, onFill }: Props) {
  const [open, setOpen] = useState(false);
  const [text, setText] = useState('');
  const [done, setDone] = useState('');
  const fill = () => {
    const r = splitDetails(text, fields);
    onFill(r);
    const got = [r.name && 'name', r.short && 'short', r.full && 'full description', Object.keys(r.specs).length && `product info (${Object.keys(r.specs).length})`, r.options?.length && 'sizes'].filter(Boolean);
    setDone(got.length ? `✓ Filled: ${got.join(' · ')}. Check them, add price & stock, then SAVE.` : 'Nothing found to fill. Put the product name on the first line.');
    if (got.length) { setOpen(false); setText(''); }
  };
  return (
    <div className="space-y-2 px-1 pt-3">
      <button type="button" onClick={() => { setOpen((o) => !o); setDone(''); }}
        className="flex w-full items-center gap-3 rounded-xl bg-gradient-to-r from-violet-600 to-pink-600 p-3 text-left text-white shadow-lg">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white/20 text-lg">📋</span>
        <span className="min-w-0 flex-1">
          <b className="block text-[13px] tracking-wide">PASTE FULL DETAILS</b>
          <small className="block text-[11.5px] opacity-90">Paste all the text — ROSE puts each part in its box</small>
        </span>
        <span className="text-lg">{open ? '▴' : '▾'}</span>
      </button>
      {open && (
        <div className="space-y-2">
          <textarea className={inputCls} rows={10} value={text} onChange={(e) => setText(e.target.value)}
            placeholder={'Product name on the first line\nThen the description\nFabric: 100% cotton\nGSM: 180\nSize: M, L, XL'} />
          <button type="button" disabled={!text.trim()} onClick={fill}
            className="flex h-10 w-full items-center justify-center gap-1.5 rounded-lg bg-violet-600 text-[12px] font-bold text-white disabled:opacity-50">✨ FILL WITH ROSE</button>
          <p className="text-center text-[10.5px] text-slate-500">Free · no tokens · price and stock stay yours</p>
        </div>
      )}
      {done && <p className="rounded-lg bg-emerald-500/10 px-3 py-2 text-[11.5px] font-semibold text-emerald-600">{done}</p>}
    </div>
  );
}
