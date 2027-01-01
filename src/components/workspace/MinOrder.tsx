/**
 * 🔒 Jan 1 2027 20:37 (owner: "কমপক্ষে বক্সের নিয়ম"): MINIMUM ORDER in the product form › Inventory, for every shop. Own file.
 * Saved in the product's own details (specs._min, _minUnit, _minFor, _minMix); the shop reads it in public/demos/minorder.js and the server checks it again (_min_order_guard).
 * Empty or 1 = no rule, everything as before.
 */
import React from 'react';
type P = { specs: Record<string, string>; setSpec: (k: string, v: string) => void; options: string[] };
export const MinOrder: React.FC<P> = ({ specs, setSpec, options }) => {
  const on = Number(specs._min) > 1, opts = options.filter(Boolean), only = (specs._minFor || '').split('|').filter((x) => opts.includes(x));
  const flip = (o: string) => { const l = only.includes(o) ? only.filter((x) => x !== o) : [...only, o]; setSpec('_minFor', l.length === opts.length ? '' : l.join('|')); };
  return (
    <div data-testid="min-order" style={{ marginTop: 10 }}>
      <div className="pf-2">
        <label className="pf-f"><span>Minimum order</span><input data-testid="min-order-n" value={specs._min || ''} onChange={(e) => setSpec('_min', e.target.value.replace(/[^\d]/g, '').slice(0, 2))} placeholder="No minimum" inputMode="numeric" /></label>
        {on && <label className="pf-f"><span>Counted in</span><input value={specs._minUnit || ''} onChange={(e) => setSpec('_minUnit', e.target.value.replace(/[<>|]/g, '').slice(0, 12))} placeholder="pcs, box, বক্স" /></label>}
      </div>
      {on && opts.length > 1 && (
        <div className="pf-q" style={{ marginTop: 8 }} role="group" aria-label="Only for these sizes">
          {opts.map((o) => <button key={o} type="button" aria-pressed={!only.length || only.includes(o)} onClick={() => flip(o)} style={!only.length || only.includes(o) ? { borderStyle: 'solid', borderColor: '#12a594', color: '#12a594', fontWeight: 800 } : { opacity: 0.6 }}>{!only.length || only.includes(o) ? '✓ ' : ''}{o}</button>)}
        </div>
      )}
      {on && <label style={{ display: 'flex', gap: 8, alignItems: 'center', marginTop: 8, fontSize: 13 }}><input type="checkbox" checked={specs._minMix !== 'no'} onChange={(e) => setSpec('_minMix', e.target.checked ? '' : 'no')} style={{ width: 18, height: 18 }} /> Customers can mix products with the same minimum</label>}
      <p className="pf-h">{on ? 'With fewer, the shop does not take the order.' : 'e.g. 5 = the customer must take at least 5.'}</p>
    </div>
  );
};
