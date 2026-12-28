/**
 * 🔒 Dec 28 2026 (owner 16:48, MY ROSE FASHION): wholesale price of a product — own file. Shown only in the shop that sells both ways.
 * Kept in the product's own specs (_wp = price of one piece, _wm = from how many pieces, _sc = size chart written by hand, else public/fashion/sizes.js makes it from the sizes, _en / _den = name and details in English), so nothing new to save or guard;
 * the order's price is worked out again by the database (trigger a_wholesale_price).
 */
import React from 'react';

type P = Record<string, any>;
export const sellsWholesale = (s: unknown): boolean => { const x = s as { slug?: string; design?: { wholesale?: string } | null }; return x?.slug === 'my-rose-fashion' || x?.design?.wholesale === '1'; };
const taka = (n: number) => `৳${n.toLocaleString('en-US')}`;

export const WholesaleBox: React.FC<{ edit: P; setEdit: (fn: (e: P | null) => P) => void }> = ({ edit, setEdit }) => {
  const s: Record<string, string> = edit.specs || {}, w = Number(s._wp) || 0, m = Number(s._wm) || 0, sale = Number(edit.price) || 0, buy = Number(edit.cost_price) || 0;
  const set = (k: string, v: string) => setEdit((e) => { const n = { ...((e?.specs as Record<string, string>) || {}) }; if (v) n[k] = v; else delete n[k]; return { ...(e || {}), specs: n }; });
  const price = (v: string) => { set('_wp', v.replace(/[^\d.]/g, '').slice(0, 9)); if (v && !s._wm) set('_wm', '6'); };
  return (
    <div data-testid="wholesale-box">
      <div className="pf-2">
        <label className="pf-f"><span>Wholesale price (1 piece)</span><input data-testid="pf-wp" value={s._wp || ''} onChange={(e) => price(e.target.value)} placeholder="৳" inputMode="decimal" /></label>
        <label className="pf-f"><span>From how many pieces</span><input data-testid="pf-wm" value={s._wm || ''} onChange={(e) => set('_wm', e.target.value.replace(/\D/g, '').slice(0, 3))} placeholder="6" inputMode="numeric" /></label>
      </div>
      {w > 0 && sale > 0 && (w >= sale ? <p className="pf-h">The wholesale price must be less than the sale price.</p>
        : m < 2 ? <p className="pf-h">Write from how many pieces (2 or more).</p>
        : <p className="pf-ok">{m} pieces or more: {taka(w)} each{buy > 0 ? ` · ${w >= buy ? 'Profit' : 'Loss'} ${taka(Math.abs(w - buy))} a piece` : ''}</p>)}
      <label className="pf-f"><span>Size chart: fills by itself from the sizes</span><textarea data-testid="pf-sc" rows={2} value={s._sc || ''} onChange={(e) => set('_sc', e.target.value.slice(0, 600))} placeholder={'Leave empty. Only if yours is different: M 17.5 38 27 8 (shoulder chest length sleeve)'} /></label>
      <label className="pf-f"><span>Name in English</span><input data-testid="pf-en" value={s._en || ''} onChange={(e) => set('_en', e.target.value.slice(0, 160))} placeholder="Shown when a customer chooses English" /></label>
      <label className="pf-f"><span>Details in English</span><textarea data-testid="pf-den" rows={3} value={s._den || ''} onChange={(e) => set('_den', e.target.value.slice(0, 3000))} placeholder="Optional" /></label>
      <p className="pf-h">All sizes of this product count together. Leave empty when you sell it only retail.</p>
    </div>
  );
};
