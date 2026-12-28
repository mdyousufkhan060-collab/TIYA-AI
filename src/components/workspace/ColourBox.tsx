/**
 * 🔒 Dec 28 2026 19:56 (owner, MY ROSE FASHION): colours of a product. Every picture of the product stands here; a colour's name written under it makes it a
 * colour the customer can choose by its picture. Kept in the product's own specs (_col = [["নীল","picture"], …]), shown by public/fashion/colours.js. Own file.
 */
import React from 'react';
import { pic } from './fashionParts';

type P = Record<string, any>;
const NAMES = ['কালো', 'সাদা', 'লাল', 'নীল', 'আকাশি', 'নেভি', 'সবুজ', 'হলুদ', 'কমলা', 'গোলাপি', 'বেগুনি', 'মেরুন', 'বাদামি', 'ধূসর', 'ক্রিম', 'অলিভ'];
const read = (v: unknown): Array<[string, string]> => { try { const l = JSON.parse(String(v || '[]')); return Array.isArray(l) ? l.filter((c) => Array.isArray(c) && c[0] && c[1]) : []; } catch { return []; } };

export const ColourBox: React.FC<{ edit: P; setEdit: (fn: (e: P | null) => P) => void }> = ({ edit, setEdit }) => {
  const imgs: string[] = (edit.images || []).filter(Boolean).slice(0, 30), map = new Map(read(edit.specs?._col).map(([n, u]) => [u, n]));
  const name = (u: string, v: string) => setEdit((e) => {
    const m = new Map(read(e?.specs?._col).map(([n, x]) => [x, n])); const t = v.replace(/[·"<>]/g, '').slice(0, 20); if (t.trim()) m.set(u, t); else m.delete(u);
    const l = ((e?.images || []) as string[]).filter((x) => m.has(x)).map((x) => [m.get(x), x]), sp = { ...(e?.specs || {}) }; if (l.length) sp._col = JSON.stringify(l); else delete sp._col; return { ...(e || {}), specs: sp };
  });
  return (
    <div className="pf-f" data-testid="colour-box"><span>Colours: write the name under its picture</span>
      {!imgs.length && <p className="pf-h">Add the pictures first, one for each colour.</p>}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(92px,1fr))', gap: 10 }}>{imgs.map((u) => <label key={u} style={{ display: 'block', minWidth: 0 }}><img src={pic(u, 200)} alt="" loading="lazy" style={{ width: '100%', aspectRatio: '1', objectFit: 'cover', display: 'block', outline: map.get(u) ? '2px solid var(--red)' : '1px solid var(--ln)' }} />
        <input list="pf-colours" value={map.get(u) || ''} onChange={(e) => name(u, e.target.value)} placeholder="Colour" aria-label="Colour name" style={{ width: '100%', marginTop: 5, height: 38, padding: '0 8px', fontSize: 14, border: '1px solid var(--ln)', background: 'var(--in)', color: 'var(--fg)' }} /></label>)}</div>
      <datalist id="pf-colours">{NAMES.map((n) => <option key={n} value={n} />)}</datalist></div>
  );
};
