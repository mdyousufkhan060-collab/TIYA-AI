/**
 * EXTRA PRICE FOR AN OPTION (owner OK Dec 4 2026 20:54, LOCKED): under OPTIONS in the product form. "+ ADD EXTRA PRICE"
 * opens a row: pick an option (Black) and the taka added to the main price (+50). The shop page shows the new price
 * when that option is picked, and the server order (place_store_order_v2 · _opt_extra) charges the same.
 * Saved in store_products.option_prices as { "Black": 50 }. Same form in demo, customer and ROSE admins (StorePanel).
 */
import React from 'react';

export const OptionPrices: React.FC<{
  options: string[];
  value: Record<string, number>;
  price: number;
  onChange: (v: Record<string, number>) => void;
}> = ({ options, value, price, onChange }) => {
  const opts = options.filter(Boolean);
  const rows = Object.entries(value || {}).filter(([k]) => opts.includes(k));
  if (!opts.length) return null;
  const free = opts.filter((o) => !(o in (value || {})));
  const set = (next: Record<string, number>) => onChange(next);
  const tk = (n: number) => n.toLocaleString('en-IN');
  return (
    <div className="space-y-1.5 rounded-lg border border-white/10 bg-black/20 p-2">
      <p className="text-[10.5px] font-bold tracking-wide text-slate-300">EXTRA PRICE FOR AN OPTION (optional) · added to the main price</p>
      {rows.map(([k, v]) => (
        <div key={k} className="flex items-center gap-2">
          <select
            className="h-9 min-w-0 flex-1 border border-white/15 bg-black/40 px-2 text-[13px] text-white"
            value={k}
            onChange={(e) => {
              const n = { ...value };
              delete n[k];
              n[e.target.value] = v;
              set(n);
            }}
          >
            {[k, ...free].map((o) => <option key={o}>{o}</option>)}
          </select>
          <div className="flex h-9 w-[120px] items-center border border-white/15 bg-black/40 px-2 text-[13px] text-white">
            <span className="text-slate-400">+</span>
            <input
              className="w-full min-w-0 bg-transparent px-1 outline-none"
              inputMode="numeric"
              value={v ? String(v) : ''}
              placeholder="0"
              onChange={(e) => set({ ...value, [k]: Math.min(1000000, Number(e.target.value.replace(/[^\d]/g, '')) || 0) })}
            />
            <span className="text-slate-400">Tk</span>
          </div>
          <button
            type="button"
            aria-label={`Remove extra price for ${k}`}
            className="px-1 text-[15px] font-extrabold text-rose-300"
            onClick={() => {
              const n = { ...value };
              delete n[k];
              set(n);
            }}
          >
            ✕
          </button>
        </div>
      ))}
      {free.length > 0 && (
        <button
          type="button"
          onClick={() => set({ ...rows.reduce((a, [k, v]) => ({ ...a, [k]: v }), {} as Record<string, number>), [free[0]]: 0 })}
          className="w-full border border-dashed border-teal-400/60 py-2 text-[12px] font-extrabold text-teal-300"
        >
          ＋ ADD EXTRA PRICE
        </button>
      )}
      {rows.some(([, v]) => v > 0) && price > 0 && (
        <p className="text-[10.5px] text-slate-400">
          Main price {tk(price)} Tk → {opts.map((o) => `${o} ${tk(price + (Number((value || {})[o]) || 0))}`).join(' · ')}
        </p>
      )}
    </div>
  );
};

/** only options that still exist and have a price above 0 are saved */
export function cleanOptionPrices(options: string[], v?: Record<string, number>): Record<string, number> {
  const out: Record<string, number> = {};
  for (const [k, n] of Object.entries(v || {})) if (options.includes(k) && Number(n) > 0) out[k] = Math.round(Number(n));
  return out;
}
