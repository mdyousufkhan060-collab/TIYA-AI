/**
 * 🔒 ADD / EDIT PRODUCT (owner MD YOUSUF KHAN, Dec 25 2026 12:43 — OK on his own 14-part picture + Demo-shops-1…4).
 * One form for the demo admin, customers' shops and the admin inside ROSE (StorePanel › PRODUCTS only wires it in).
 * What it asks follows the kind of shop (public/demos/stores.js › ROSE_KINDS[kind].form): medicine asks generic, strength,
 * expiry; clothes ask fabric, size. The all-products shop (kind "market") first asks what is being added and keeps the
 * answer in specs._kind. Same product fields as before — nothing new in the database; a box that is hidden for this kind
 * still shows when the product already has something saved in it.
 */
import React, { useState } from 'react';
import TypeRow from './TypeRow'; // 🔒 Dec 26 2026: one row, pull left and right
import { MinOrder } from './MinOrder'; // 🔒 Jan 1 2027: minimum order
import './product-form.css';

type Spec = [string, string, string, string, string?];
type KForm = { details: string; stock: string; ship: string; more: Spec[]; sw: Array<[string, string, string]>; hide: string[] };
type KOpt = { labels: string[]; sets: Array<[string, string[]]>; quick: Record<string, string[]> };
export type PKind = { tabs: Array<[string, string, string]>; specs: Spec[]; form?: KForm; opt?: KOpt };
/* eslint-disable @typescript-eslint/no-explicit-any */
type P = Record<string, any>;

const W = () => window as any;
export const shopKindKey = (template: string): string => (W().ROSE_KIND_OF || {})[template] || 'fashion';
/** the kind of THIS product: its own (all-products shop) or the shop's */
export const productKind = (template: string, specs?: Record<string, string>): PKind | null => {
  const K = W().ROSE_KINDS || {}, shop = shopKindKey(template);
  const own = shop === 'market' || ((W().ROSE_KIND_TYPES || {})[shop] || []).some((t: string[]) => t[2] === specs?._kind); // 🔒 Dec 25 2026: furniture shop = Furniture / Handmade
  return K[(own && specs?._kind) || shop] || null;
};
/** every text box of a kind, for PASTE FULL DETAILS */
export const pasteFields = (k: PKind | null): any[] => (k ? [...k.specs, ...(k.form?.more || [])].map((f) => f.slice(0, 4)) : []);

const NOFORM: KForm = { details: 'Product Details', stock: 'Stock quantity', ship: 'Shipping & Return', more: [], sw: [], hide: [] };
const num = (v: string) => v.replace(/[^\d.]/g, '');
const tk = (n: number) => `৳${Math.round(n).toLocaleString('en-IN')}`;

const Sec: React.FC<{ n: number; t: string; id?: string; children: React.ReactNode }> = ({ n, t, id, children }) => (
  <section className="pf-s" style={{ order: n }} data-testid={id}>
    <h3><s>{n}</s>{t}</h3>
    {children}
  </section>
);
const F: React.FC<{ t: string; must?: boolean; right?: string; children: React.ReactNode }> = ({ t, must, right, children }) => (
  <label className="pf-f"><span>{t}{must && <b> *</b>}{right && <i>{right}</i>}</span>{children}</label>
);
const Sw: React.FC<{ t: string; on: boolean; set: (v: boolean) => void }> = ({ t, on, set }) => (
  <button type="button" role="switch" aria-checked={on} className="pf-sw" onClick={() => set(!on)}><i className={on ? 'on' : ''} />{t}</button>
);
const Chips: React.FC<{ list: string[]; set: (v: string[]) => void; label: string; max?: number }> = ({ list, set, label, max = 60 }) => {
  const [v, setV] = useState('');
  const put = () => {
    const add = v.split(',').map((x) => x.trim()).filter((x, i, a) => x && !list.includes(x) && a.indexOf(x) === i);
    if (add.length) set([...list, ...add].slice(0, max));
    setV('');
  };
  return (
    <div className="pf-chips">
      {list.map((x, i) => <q key={x + i}>{x}<button type="button" aria-label={`Remove ${x}`} onClick={() => set(list.filter((_, j) => j !== i))}>✕</button></q>)}
      <input value={v} aria-label={label} placeholder="Write, then ADD" onChange={(e) => setV(e.target.value)} onBlur={put} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); put(); } }} />
      <button type="button" className="pf-add" onClick={put}>＋ ADD</button>
    </div>
  );
};

export const ProductForm: React.FC<{
  edit: P; setEdit: (fn: (e: P | null) => P) => void; template: string; shopName: string; host: string; msg: string; seoBusy: string;
  stockText: string; catName: string; slugify: (s: string) => string;
  paste: React.ReactNode; photos: React.ReactNode; videos: React.ReactNode; icon: React.ReactNode; category: React.ReactNode; priceCheck: React.ReactNode;
  extraPrice: React.ReactNode; sizeKg: React.ReactNode; returns: React.ReactNode;
  onAutoSeo: () => void; onCatalogPic: () => void; onCancel: () => void; onSave: () => void; onDelete?: () => void;
}> = (p) => {
  const { edit, setEdit } = p;
  const specs: Record<string, string> = edit.specs || {};
  const seo: P = edit.seo || {};
  const shopKind = shopKindKey(p.template), few: Array<[string, string, string]> | undefined = (W().ROSE_KIND_TYPES || {})[shopKind];
  const all = shopKind === 'market' || !!few;
  const kind = productKind(p.template, specs);
  const f = kind?.form || NOFORM;
  const opt: KOpt = kind?.opt || { labels: ['Size', 'Colour'], sets: [], quick: {} };
  const types: Array<[string, string, string]> = few || W().ROSE_TYPES || [];
  const typeNow = specs._kind || shopKind;

  const set = (k: string, v: unknown) => setEdit((e) => ({ ...(e || {}), [k]: v }));
  const setSeo = (k: string, v: unknown) => setEdit((e) => ({ ...(e || {}), seo: { ...(e?.seo || {}), [k]: v } }));
  const setSpec = (k: string, v: string) => setEdit((e) => {
    const s = { ...(e?.specs || {}) };
    if (v) s[k] = v; else delete s[k];
    return { ...(e || {}), specs: s };
  });
  const pickType = (t: string) => setEdit((e) => {
    const s = { ...(e?.specs || {}), _kind: t }, o = (W().ROSE_KINDS || {})[t]?.opt as KOpt | undefined;
    return { ...(e || {}), specs: s, ...(o && !(e?.options || []).filter(Boolean).length ? { options_label: o.labels[0] } : {}) };
  });

  const options: string[] = (edit.options || []).filter(Boolean);
  const label = edit.options_label || opt.labels[0];
  const labels = opt.labels.includes(label) ? opt.labels : [...opt.labels, label];
  const quick = (opt.quick[label] || []).filter((x) => !options.includes(x));
  const sale = Number(edit.price) || 0, reg = Number(edit.old_price) || 0, buy = Number(edit.cost_price) || 0;
  const hide = (k: string, has: boolean) => f.hide.includes(k) && !has;
  const box = (s: Spec) => (
    <F key={s[0]} t={s[1]}><input data-spec={s[0]} value={specs[s[0]] || ''} placeholder={s[3] ? `e.g. ${s[3]}` : "Optional"} maxLength={400} onChange={(e) => setSpec(s[0], e.target.value)} /></F>
  );
  const main = (kind?.specs || []).filter((s) => s[4]), rest = (kind?.specs || []).filter((s) => !s[4]);
  const showRx = kind === (W().ROSE_KINDS || {}).pharmacy || Boolean(edit.rx);

  return (
    <div className="pf" data-testid="product-form">
      <div className="pf-t">
        <b>{edit.id ? 'Edit Product' : 'Add Product'}</b>
        <button type="button" onClick={p.onCancel}>← BACK</button>
        <button type="button" className="s" onClick={p.onSave}>SAVE</button>
      </div>
      {p.paste}
      {all && types.length > 0 && (
        <section className="pf-s" data-testid="product-type">
          <h3>What are you adding?</h3>
          <TypeRow types={types} now={typeNow} pick={pickType} />
          <p className="pf-h">Swipe to see all. Tap one, the boxes below change to fit it.</p>
        </section>
      )}
      <div className="pf-m">
        <div className="pf-c">
          <Sec n={1} t="Product Images & Video">{p.photos}{p.videos}</Sec>
          <Sec n={2} t="Name & Code">
            <div className="pf-nm">{p.icon}<F t="Product name" must><input value={edit.name || ''} onChange={(e) => set('name', e.target.value)} placeholder="Enter product name…" /></F></div>
            <F t="Product code (SKU)"><input value={edit.sku || ''} onChange={(e) => set('sku', e.target.value.toUpperCase().slice(0, 24))} placeholder="Made by itself when empty" /></F>
          </Sec>
          <Sec n={4} t="Pricing">
            <div className="pf-3">
              <F t="Buying price"><input data-testid="pf-cost" value={edit.cost_price || ''} onChange={(e) => set('cost_price', num(e.target.value))} placeholder="৳" inputMode="decimal" /></F>
              <F t="Regular price"><input data-testid="pf-old" value={edit.old_price ?? ''} onChange={(e) => set('old_price', num(e.target.value))} placeholder="৳" inputMode="decimal" /></F>
              <F t="Sale price" must><input data-testid="pf-price" value={edit.price || ''} onChange={(e) => set('price', num(e.target.value))} placeholder="৳" inputMode="decimal" /></F>
            </div>
            {sale > 0 && (buy > 0 || reg > sale) && (
              <p className="pf-ok">{[buy > 0 && (sale >= buy ? `Profit ${tk(sale - buy)}` : `Loss ${tk(buy - sale)}`), reg > sale && `Customer saves ${tk(reg - sale)} (${Math.round(((reg - sale) / reg) * 100)}%)`].filter(Boolean).join(' · ')}</p>
            )}
            {sale > 0 && reg > 0 && reg <= sale && <p className="pf-h">The regular price is crossed out on the shop, so it should be more than the sale price.</p>}
            {p.priceCheck}
            <p className="pf-h">Customers pay the sale price. Only you see the buying price.</p>
          </Sec>
          <Sec n={6} t="Options & Price">
            <div className="pf-2">
              <F t="Option"><select value={label} onChange={(e) => set('options_label', e.target.value)}>{labels.map((x) => <option key={x}>{x}</option>)}</select></F>
              <F t="Quick pick"><select value="" onChange={(e) => { const s = opt.sets[Number(e.target.value)]; if (s) set('options', s[1]); }}><option value="">Choose…</option>{opt.sets.map((s, i) => <option key={s[0]} value={i}>{s[0]}</option>)}</select></F>
            </div>
            <Chips list={options} set={(v) => set('options', v)} label="Add an option" />
            {quick.length > 0 && <div className="pf-q">{quick.map((x) => <button key={x} type="button" onClick={() => set('options', [...options, x])}>+ {x}</button>)}</div>}
            {p.extraPrice}
            {p.sizeKg}
          </Sec>
          <Sec n={9} t="Description">
            <F t="Short description" right={`${(edit.short_description || '').length} / 160`}><textarea rows={2} maxLength={160} value={edit.short_description || ''} onChange={(e) => set('short_description', e.target.value)} placeholder="Shown next to the price" /></F>
            <F t="Full description"><textarea rows={6} value={edit.description || ''} onChange={(e) => set('description', e.target.value)} placeholder="Everything a customer wants to know (helps Google)" /></F>
          </Sec>
        </div>
        <div className="pf-c">
          <Sec n={3} t="Category">{p.category}</Sec>
          <Sec n={5} t={/seat/i.test(f.stock) ? 'Seats' : 'Inventory'}>
            <div className="pf-2">
              <F t={f.stock}><input data-testid="pf-stock" value={edit.stock ?? ''} onChange={(e) => set('stock', e.target.value.replace(/[^\d]/g, ''))} placeholder="0" inputMode="numeric" /></F>
              <div className="pf-f"><span>Availability</span><p className="pf-ro">{p.stockText}</p></div>
            </div>
            <MinOrder specs={specs} setSpec={setSpec} options={edit.options || []} />
          </Sec>
          <Sec n={7} t={f.details} id="product-details">
            <div className="pf-2">{main.map(box)}{rest.map(box)}</div>
            <p className="pf-h">Fill what you know. Empty boxes are not shown to customers.</p>
          </Sec>
          <Sec n={8} t={f.ship}>
            {!hide('weight', Number(edit.weight_kg) > 0) && (
              <div>
                <F t="Weight of one piece with the box (kg)"><input value={edit.weight_kg || ''} onChange={(e) => set('weight_kg', num(e.target.value))} placeholder="e.g. 0.5 = 500 g" inputMode="decimal" /></F>
                <div className="pf-q">{([['250 g', 0.25], ['500 g', 0.5], ['1 kg', 1], ['2 kg', 2], ['5 kg', 5], ['10 kg', 10]] as Array<[string, number]>).map(([l, v]) => <button key={l} type="button" onClick={() => set('weight_kg', String(v))}>{l}</button>)}</div>
                <p className="pf-h">The courier charge comes from this.</p>
              </div>
            )}
            {f.more.length > 0 && <div className="pf-2">{f.more.map(box)}</div>}
            {(f.sw.length > 0 || showRx) && (
              <div className="pf-sws">
                {showRx && <Sw t="Needs prescription (Rx)" on={Boolean(edit.rx)} set={(v) => set('rx', v)} />}
                {f.sw.map((s) => <Sw key={s[0]} t={s[1]} on={specs[s[0]] === 'Yes'} set={(v) => setSpec(s[0], v ? 'Yes' : '')} />)}
              </div>
            )}
            {!hide('return', edit.return_days != null || Boolean(edit.return_note)) && p.returns}
          </Sec>
          <Sec n={10} t="SEO & Marketing">
            <button type="button" className="pf-seo" disabled={p.seoBusy === 'seo'} onClick={p.onAutoSeo}>{p.seoBusy === 'seo' ? 'WORKING…' : '✨ AUTO SEO WITH ROSE'}</button>
            <F t="Google title" right={`${(seo.title || '').length} / 60`}><input maxLength={60} value={seo.title || ''} onChange={(e) => setSeo('title', e.target.value)} placeholder={`${edit.name || 'Product name'} | ${p.shopName}`} /></F>
            <F t="Google description" right={`${(seo.description || '').length} / 160`}><textarea rows={3} maxLength={160} value={seo.description || ''} onChange={(e) => setSeo('description', e.target.value)} placeholder="What it is, price, cash on delivery, order now" /></F>
            <F t={`Page link · ${p.host}/?p=`}><input value={seo.slug || ''} onChange={(e) => setSeo('slug', p.slugify(e.target.value))} placeholder={p.slugify(edit.name || 'product-name')} /></F>
            <div className="pf-f"><span>Search tags</span><Chips list={seo.tags || []} set={(v) => setSeo('tags', v)} label="Add a search tag" max={12} /></div>
            <F t="Photo text for Google (alt)"><input value={seo.alt || ''} onChange={(e) => setSeo('alt', e.target.value.slice(0, 120))} placeholder={`${edit.name || 'Product name'}, front view`} /></F>
            <div className="pf-g">
              <small>Google preview</small>
              <small>{p.host} › {seo.slug || p.slugify(edit.name || 'product')}</small>
              <strong>{seo.title || `${edit.name || 'Product name'} | ${p.shopName}`}</strong>
              <span>{tk(sale)} · {p.stockText} · {seo.description || edit.short_description || 'Write a description or press AUTO SEO WITH ROSE.'}</span>
            </div>
            <div className="pf-sws">
              <Sw t="Show in OFFERS page" on={Boolean(edit.on_offer)} set={(v) => set('on_offer', v)} />
              <Sw t="Facebook Catalog" on={seo.catalog !== false} set={(v) => setSeo('catalog', v)} />
            </div>
            {seo.catalog !== false && (
              <>
                <div className="pf-2">
                  <F t="Catalog brand"><input value={seo.brand ?? p.shopName} onChange={(e) => setSeo('brand', e.target.value)} /></F>
                  <F t="Condition"><select value={seo.condition || 'new'} onChange={(e) => setSeo('condition', e.target.value)}><option value="new">New</option><option value="refurbished">Refurbished</option><option value="used">Used</option></select></F>
                  <F t="Product type"><input value={seo.ptype ?? p.catName} onChange={(e) => setSeo('ptype', e.target.value)} placeholder="Main type > smaller type" /></F>
                </div>
                <div className="pf-cp">
                  {seo.catalog_image ? <img src={seo.catalog_image} alt="" /> : <span>none</span>}
                  <button type="button" disabled={p.seoBusy === 'pic'} onClick={p.onCatalogPic}>{p.seoBusy === 'pic' ? 'MAKING…' : 'MAKE CATALOG PICTURE'}<small>1080 × 1080, from the main photo</small></button>
                </div>
              </>
            )}
          </Sec>
          <Sec n={11} t="Publish">
            <Sw t={edit.active !== false ? 'ON · customers see it in the shop' : 'OFF · hidden from customers'} on={edit.active !== false} set={(v) => set('active', v)} />
          </Sec>
        </div>
      </div>
      {p.msg && <p className="pf-msg" role="status">{p.msg}</p>}
      <div className="pf-b">
        <button type="button" onClick={p.onCancel}>CANCEL</button>
        <button type="button" className="s" onClick={p.onSave}>SAVE PRODUCT</button>
      </div>
      {edit.id && p.onDelete && <button type="button" className="pf-del" onClick={p.onDelete}>DELETE PRODUCT</button>}
    </div>
  );
};
