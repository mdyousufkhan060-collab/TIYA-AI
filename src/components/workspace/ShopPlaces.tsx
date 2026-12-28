// LOCKED (owner MD YOUSUF KHAN OK, Dec 8 2026 17:13, mockup shop_details_showroom_collapse_v4): three bars in
// SHOP DETAILS, side by side on PC, one under another on the phone:
//   OWNER NAME  — for the admin only (ROSE never tells customers; owner-name questions get the manager, see
//                 supabase/functions/_shared/shopManager.ts).
//   SHOWROOM    — ＋ adds a full-address box (grows while typing); tapping outside folds the bar to
//                 "SHOWROOM · 2 ▾", tapping ▾ opens it again to read / edit / add. ROSE always reads every address.
//   ONLINE SHOP — one tap on / off. A shop can have both.
// Saved with the SHOP DETAILS SAVE button (stores.owner_name, stores.showrooms, stores.online_shop).
// Used by the demo admin, every shop's own admin and the admin inside ROSE (all use StorePanel › CompanyTab).
import React, { useEffect, useRef, useState } from 'react';
import { SavedTick } from './SavedTick';

export type Places = { owner_name: string; showrooms: string[]; online_shop: boolean };

const Grow: React.FC<{ value: string; placeholder: string; onChange: (v: string) => void; className: string; autoFocus?: boolean }> = ({ value, placeholder, onChange, className, autoFocus }) => {
  const ref = useRef<HTMLTextAreaElement>(null);
  useEffect(() => {
    const t = ref.current;
    if (!t) return;
    t.style.height = 'auto';
    t.style.height = `${t.scrollHeight}px`;
  }, [value]);
  return <textarea ref={ref} rows={1} autoFocus={autoFocus} value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} className={className + ' resize-none overflow-hidden'} />;
};

export const ShopPlaces: React.FC<{ value: Places; onChange: (v: Places) => void; input: string; saved?: string }> = ({ value, onChange, input, saved }) => {
  const filled = value.showrooms.filter((x) => x.trim()).length;
  const [open, setOpen] = useState(filled === 0);
  const [focusLast, setFocusLast] = useState(false);
  const boxRef = useRef<HTMLDivElement>(null);
  // tap anywhere outside the SHOWROOM bar = fold it (addresses stay inside)
  useEffect(() => {
    if (!open) return;
    const h = (e: MouseEvent) => { // Dec 29 2026: on the finished tap, not on its start: folding moved the SAVE button away under the finger and the tap was lost
      if (boxRef.current && !boxRef.current.contains(e.target as Node)) {
        setOpen(false);
        onChange({ ...value, showrooms: value.showrooms.filter((x) => x.trim()) });
      }
    };
    document.addEventListener('click', h);
    return () => document.removeEventListener('click', h);
  }, [open, value, onChange]);
  const bar = 'min-w-0 rounded-lg border-2 border-teal-500/70 bg-black/20 p-2';
  const lbl = 'text-[10.5px] font-bold tracking-wide text-slate-400';
  return (
    <div className="grid grid-cols-1 items-start gap-2 lg:grid-cols-3" data-testid="shop-places">
      <label className={bar + ' block'}>
        <span className={lbl}>OWNER NAME</span>
        <span className="relative block"><SavedTick on={Boolean(value.owner_name.trim()) && value.owner_name === saved} /><input style={{ paddingRight: 34 }} className={input + ' mt-1 h-10'} value={value.owner_name} placeholder="optional · only you see it" onChange={(e) => onChange({ ...value, owner_name: e.target.value.slice(0, 80) })} data-testid="shop-owner-name" /></span>
      </label>
      <div ref={boxRef} className={bar}>
        <button type="button" onClick={() => setOpen((o) => !o)} className="flex w-full items-center justify-between text-left" data-testid="showroom-toggle">
          <span className={lbl}>SHOWROOM{!open && <span className="text-teal-300"> · {filled}</span>}</span>
          <span className="text-[13px] text-slate-300">{open ? '▴' : '▾'}</span>
        </button>
        {open && (
          <div className="mt-1 space-y-1.5">
            {value.showrooms.map((a, i) => (
              <div key={i} className="flex items-start gap-1">
                <Grow
                  className={input + ' min-h-[34px] flex-1 py-1.5 text-[12.5px] leading-snug'}
                  value={a}
                  autoFocus={focusLast && i === value.showrooms.length - 1}
                  placeholder={`Showroom ${i + 1}: house, road, area, thana, district`}
                  onChange={(v) => onChange({ ...value, showrooms: value.showrooms.map((x, j) => (j === i ? v.slice(0, 400) : x)) })}
                />
                <button type="button" aria-label="Remove showroom" className="h-8 w-8 shrink-0 rounded-md bg-white/10 text-[13px] text-rose-300" onClick={() => onChange({ ...value, showrooms: value.showrooms.filter((_, j) => j !== i) })}>✕</button>
              </div>
            ))}
            {value.showrooms.length < 20 && (
              <button type="button" data-testid="showroom-add" className="h-8 w-full rounded-md bg-white/10 text-[12px] font-bold text-teal-200" onClick={() => { setFocusLast(true); onChange({ ...value, showrooms: [...value.showrooms, ''] }); }}>＋ ADD SHOWROOM</button>
            )}
          </div>
        )}
      </div>
      <button type="button" onClick={() => onChange({ ...value, online_shop: !value.online_shop })} className={bar + ' text-left'} data-testid="online-shop-toggle">
        <span className="flex items-center justify-between">
          <span className={lbl}>ONLINE SHOP</span>
          <span className={'relative h-[18px] w-[32px] rounded-full ' + (value.online_shop ? 'bg-teal-500' : 'bg-white/20')}>
            <span className={'absolute top-[2px] h-[14px] w-[14px] rounded-full bg-white transition-all ' + (value.online_shop ? 'left-[16px]' : 'left-[2px]')} />
          </span>
        </span>
        <span className="mt-1 block text-[11px] text-slate-400">{value.online_shop ? 'ON · orders online' : 'OFF · tap to turn on'}</span>
      </button>
    </div>
  );
};

export default ShopPlaces;
