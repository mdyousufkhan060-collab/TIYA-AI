/**
 * 🔒 Dec 12 2026 (owner OK, return-mockup — "সুন্দর করে, ছড়ানো না, ইন্টারন্যাশনাল ভাবে") — own file. LOCKED.
 * RETURN RULE of a shop, the international way (Baymard / Shopify / Daraz): one rule for the whole shop (No return · 3 · 7 ·
 * 14 days), a product can differ (food, inner wear = No return), a short line near the price on the product page and the
 * full policy one tap away. The written policy starts from a ready Bangla text (DEMO_RETURN) that the shop edits freely.
 * Saved in stores.policies.return_days / .return (the same text as SHOP INFO › POLICIES › RETURN & REFUND) and
 * store_products.return_days (null = shop rule, 0 = no return).
 */
import React, { useState } from 'react';
import { supabase } from '../../lib/supabase';

const bn = (n: number) => String(n).replace(/\d/g, (d) => '০১২৩৪৫৬৭৮৯'[Number(d)]);
export const RETURN_CHOICES = [0, 3, 7, 14];
export const returnLabel = (d: number) => (d > 0 ? `${d} days` : 'No return');

/** the ready policy text every shop starts with (the shop edits it in its own words) */
export function DEMO_RETURN(days: number): string {
  if (!(days > 0)) {
    return [
      '↩ ফেরত ও রিফান্ড নীতিমালা',
      '',
      '• এই দোকানের পণ্য পছন্দ না হলে ফেরত নেওয়া হয় না।',
      '• তবে ভুল, ভাঙা বা ছবির সাথে না মেলা পণ্য পেলে ডেলিভারির সময়ই ডেলিভারিম্যানের সামনে খুলে দেখে জানান — আমরা খরচ ছাড়াই বদলে দেব।',
      '• যোগাযোগ: আমাদের WhatsApp বা ফোনে অর্ডার নম্বরসহ জানান।',
    ].join('\n');
  }
  return [
    '↩ ফেরত ও রিফান্ড নীতিমালা',
    '',
    `সংক্ষেপে: পণ্য হাতে পাওয়ার ${bn(days)} দিনের মধ্যে ফেরত বা বদল করা যাবে।`,
    '',
    '১. কখন ফেরত দেওয়া যাবে',
    `• পণ্য হাতে পাওয়ার ${bn(days)} দিনের মধ্যে ফেরত বা বদলের জন্য জানাতে হবে।`,
    '• পণ্যটি অব্যবহৃত, ট্যাগ ও আসল প্যাকেটসহ আগের মতো থাকতে হবে, সাথে ইনভয়েস বা অর্ডার নম্বর।',
    '',
    '২. ভুল বা ভাঙা পণ্য পেলে',
    '• ভুল, ভাঙা, অসম্পূর্ণ বা ছবির সাথে না মেলা পণ্য পেলে ডেলিভারির সময়ই ডেলিভারিম্যানের সামনে জানান। এক্ষেত্রে ফেরতের সব খরচ আমাদের।',
    '',
    '৩. সাইজ বা পছন্দ বদল',
    '• সাইজ বা পছন্দ বদলের কারণে ফেরত দিলে আসা-যাওয়ার ডেলিভারি চার্জ ক্রেতাকে দিতে হবে।',
    '',
    '৪. যে পণ্য ফেরত নেওয়া হয় না',
    '• খাবার, খোলা কসমেটিক্স ও ব্যক্তিগত ব্যবহারের পণ্য (যেমন আন্ডারওয়্যার), আর যে পণ্যের পাতায় "No return" লেখা আছে।',
    '',
    '৫. টাকা কীভাবে ফেরত পাবেন',
    '• পণ্য আমাদের কাছে পৌঁছানোর ৩–৫ কার্যদিবসের মধ্যে বিকাশ, নগদ বা যে মাধ্যমে পেমেন্ট করেছিলেন সেখানে টাকা ফেরত দেওয়া হবে।',
    '',
    '৬. কীভাবে ফেরত দেবেন',
    '• আমাদের WhatsApp বা ফোনে অর্ডার নম্বর আর পণ্যের ছবি পাঠান — আমরা পরের ধাপ জানিয়ে দেব।',
  ].join('\n');
}

const chip = (on: boolean) =>
  `rounded-full border px-3 py-1.5 text-[12px] font-bold transition ${on ? 'border-teal-500 bg-teal-600 text-white' : 'border-white/15 text-slate-300 hover:border-teal-500/60'}`;

/** typed number of days (1–90) beside the chips — "Other" */
const DaysBox: React.FC<{ value: number | null; onChange: (d: number) => void }> = ({ value, onChange }) => {
  const other = value !== null && !RETURN_CHOICES.includes(value);
  return (
    <label className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[12px] font-bold ${other ? 'border-teal-500 bg-teal-600/20 text-white' : 'border-white/15 text-slate-300'}`}>
      <input type="number" min={1} max={90} inputMode="numeric" aria-label="Return days" placeholder="__" className="h-7 w-12 bg-transparent text-center outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none" value={other ? String(value) : ''}
        onChange={(e) => { const n = Math.round(Number(e.target.value)); if (n >= 1 && n <= 90) onChange(n); }} />
      days
    </label>
  );
};

/** PRODUCTS › ADD / EDIT: this product follows the shop rule unless changed; its own return text is optional.
 *  Dec 12 2026 11:47 (owner): typed days (e.g. 10) + the return text box, filled in already; what the shop writes there shows on this product. */
export const ProductReturnPick: React.FC<{
  value: number | null | undefined; note: string | null | undefined; shopDays: number; shopText: string;
  onChange: (v: number | null) => void; onNote: (t: string | null) => void; capCls: string; inputCls: string;
}> = ({ value, note, shopDays, shopText, onChange, onNote, capCls, inputCls }) => {
  const cur = value === undefined ? null : value;
  const eff = cur === null ? shopDays : cur;
  const ready = cur === null && shopText.trim() ? shopText : DEMO_RETURN(eff);
  const own = note != null; // '' = the owner cleared it to write fresh (saved as the ready text if left empty)
  return (
    <div className="space-y-1.5" data-testid="product-return">
      <p className={capCls}>↩ RETURN · ফেরত</p>
      <div className="flex flex-wrap items-center gap-1.5">
        <button type="button" className={chip(cur === null)} onClick={() => onChange(null)}>Shop rule · {returnLabel(shopDays)}</button>
        {RETURN_CHOICES.map((d) => (
          <button key={d} type="button" className={chip(cur === d)} onClick={() => onChange(d)}>{returnLabel(d)}</button>
        ))}
        <DaysBox value={cur} onChange={onChange} />
      </div>
      <textarea data-testid="product-return-note" className={inputCls + ' min-h-[130px] text-[12.5px] leading-relaxed'} maxLength={4000}
        value={own ? (note as string) : ready} onChange={(e) => onNote(e.target.value === ready ? null : e.target.value)} />
      <div className="flex flex-wrap items-center gap-3 text-[10.5px] text-slate-400">
        <span>{own ? (note!.trim() ? 'This product shows your own text.' : 'Write your own text — left empty, the ready text shows.') : 'Ready text — edit or replace it; what you write shows on this product.'}</span>
        {own && <button type="button" className="font-bold underline" onClick={() => onNote(null)}>Use the ready text again</button>}
      </div>
    </div>
  );
};

type Pol = Record<string, unknown> & { return_days?: number; return?: string };

/** DELIVERY & COURIER: the shop's return rule + its written policy (one box) */
export const ShopReturnBox: React.FC<{ storeId: string; policies: Pol | null | undefined; box: string; input: string; btn: string; onSaved: () => void }> = ({ storeId, policies, box, input, btn, onSaved }) => {
  const start = Number(policies?.return_days);
  const [days, setDays] = useState<number>(Number.isFinite(start) && policies?.return_days !== undefined ? start : 7);
  const [text, setText] = useState<string>(String(policies?.return || '').trim() || DEMO_RETURN(Number.isFinite(start) && policies?.return_days !== undefined ? start : 7));
  const [touched, setTouched] = useState(Boolean(String(policies?.return || '').trim()));
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);
  const pick = (d: number) => { setDays(d); if (!touched) setText(DEMO_RETURN(d)); };
  const save = async () => {
    setBusy(true);
    const { data } = await supabase.from('stores').select('policies').eq('id', storeId).maybeSingle();
    const cur = ((data as { policies?: Pol } | null)?.policies || {}) as Pol;
    const next: Pol = { ...cur, return_days: days, return: text.trim().slice(0, 4000) };
    const { error } = await supabase.from('stores').update({ policies: next, updated_at: new Date().toISOString() }).eq('id', storeId);
    setBusy(false);
    setMsg(error ? error.message : 'Saved. Every product page shows it now.');
    if (!error) { setTouched(true); onSaved(); }
  };
  return (
    <div className={box + ' space-y-2'} data-testid="shop-return">
      <p className="text-[11px] font-bold tracking-wider text-teal-300">↩ RETURN RULE · ALL PRODUCTS</p>
      <div className="flex flex-wrap items-center gap-1.5">
        {RETURN_CHOICES.map((d) => (
          <button key={d} type="button" className={chip(days === d)} onClick={() => pick(d)}>{returnLabel(d)}</button>
        ))}
        <DaysBox value={days} onChange={pick} />
      </div>
      <p className="text-[10.5px] text-slate-400">Most shops in Bangladesh give 3–7 days; big marketplaces give 14. A product can have its own rule (PRODUCTS → edit → RETURN).</p>
      <p className="pt-1 text-[11px] font-bold tracking-wider text-teal-300">RETURN &amp; REFUND POLICY · ready text, edit freely</p>
      <textarea className={input + ' min-h-[190px] text-[12.5px] leading-relaxed'} value={text} maxLength={4000} onChange={(e) => { setText(e.target.value); setTouched(true); }} />
      <div className="flex flex-wrap items-center gap-2">
        <button type="button" disabled={busy} className={btn} onClick={() => void save()}>SAVE RETURN RULE</button>
        <button type="button" className="text-[11px] font-bold text-slate-400 underline" onClick={() => { setText(DEMO_RETURN(days)); setTouched(false); }}>Use the ready text again</button>
        {msg && <span className="text-[11.5px] text-teal-200">{msg}</span>}
      </div>
      <p className="text-[10.5px] text-slate-400">Customers see a short line near the price ("↩ ৭ দিনে ফেরত"), the full text one tap away, on checkout and in the footer. Same text as SHOP INFO › POLICIES › RETURN &amp; REFUND.</p>
    </div>
  );
};
