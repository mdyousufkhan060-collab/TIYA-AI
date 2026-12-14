import React, { useEffect, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { supabase } from '../../lib/supabase';

/**
 * 🔒 AUTO REPLIES for a website-only shop (owner MD YOUSUF KHAN, Dec 14 2026 12:56: "যারা শুধু দোকান নিবে… মিরা অথবা জায়ান
 * কেউ যেন না যায়, শুধু অটোমেটিক… উনারা চালু করবে, ওইখান থেকে মেসেজ যাবে"). Own file; StoreChatTab only shows it.
 * A shop without ROSE has NO AI in its chat. The owner writes a welcome and answers for common questions; when a
 * customer's message has one of the topic's words, that answer goes by itself (store_auto_answer, plain match, no AI,
 * no cost). Anything else waits for the owner in LIVE CHAT / INBOX. With ROSE Business this box is not shown (MIRA answers).
 * Who can change it: the shop owner, FULL ACCESS and staff with LIVE CHAT (RLS on store_auto_replies).
 */
type Item = { key: string; title: string; words: string; answer: string; on?: boolean };

const defaults = (s: { delivery_inside?: number; delivery_outside?: number; address?: string; city?: string }): Item[] => [
  { key: 'delivery', title: 'Delivery charge & time', words: 'ডেলিভারি,ডেলিভেরি,delivery,deliveri,চার্জ,charge,কতদিন,কবে পাব,kobe pabo,koto din', answer: `ঢাকার ভেতরে ডেলিভারি চার্জ ${s.delivery_inside ?? 60} টাকা, ঢাকার বাইরে ${s.delivery_outside ?? 120} টাকা।` },
  { key: 'order', title: 'How to order', words: 'অর্ডার,order,কিভাবে নিব,কীভাবে কিনব,কিভাবে কিনব,kivabe,kinbo,nibo,কিনতে চাই', answer: 'পণ্যের ছবিতে চাপ দিন, তারপর Order Now চেপে নাম, মোবাইল নম্বর আর ঠিকানা দিন। ক্যাশ অন ডেলিভারি।' },
  { key: 'payment', title: 'Payment', words: 'পেমেন্ট,payment,বিকাশ,bkash,নগদ,nagad,ক্যাশ অন,cash on,টাকা কিভাবে', answer: 'ক্যাশ অন ডেলিভারি আছে — পণ্য হাতে পেয়ে টাকা দিন।' },
  { key: 'return', title: 'Return & exchange', words: 'রিটার্ন,return,ফেরত,বদল,exchange,change,চেঞ্জ', answer: '' },
  { key: 'location', title: 'Shop address', words: 'ঠিকানা,address,কোথায়,location,শোরুম,showroom,দোকান কোথায়', answer: s.address || s.city ? `আমাদের ঠিকানা: ${s.address || s.city}।` : '' },
  { key: 'price', title: 'Price', words: 'দাম,price,dam,কত টাকা,koto taka,প্রাইস', answer: 'প্রতিটা পণ্যের দাম ছবির নিচেই লেখা আছে। কোন পণ্যটা দেখছেন লিখলে জানিয়ে দিচ্ছি।' },
];

export const ShopAutoReplies: React.FC<{ store: { id: string; name: string; delivery_inside?: number; delivery_outside?: number; address?: string; city?: string } }> = ({ store }) => {
  const [on, setOn] = useState(true);
  const [welcome, setWelcome] = useState('');
  const [items, setItems] = useState<Item[]>([]);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState('');
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    void supabase.from('store_auto_replies').select('is_on,welcome,items').eq('store_id', store.id).maybeSingle().then(({ data }) => {
      const r = data as { is_on?: boolean; welcome?: string; items?: Item[] } | null;
      setOn(r ? r.is_on !== false : true);
      setWelcome(r?.welcome ?? `হ্যালো! 👋 ${store.name}-এ স্বাগতম। কী জানতে চান লিখুন, আমরা উত্তর দিচ্ছি।`);
      setItems(r?.items?.length ? r.items : defaults(store));
      setLoaded(true);
    });
  }, [store]);

  const save = async () => {
    setBusy(true); setNote('');
    const clean = items.map((i) => ({ key: i.key, title: i.title.slice(0, 60), words: i.words.slice(0, 400), answer: i.answer.slice(0, 1000), on: i.on !== false })).slice(0, 20);
    const { error } = await supabase.from('store_auto_replies').upsert({ store_id: store.id, is_on: on, welcome: welcome.slice(0, 600), items: clean, updated_at: new Date().toISOString() });
    setBusy(false);
    setNote(error ? 'Not saved: ' + error.message : 'Saved ✓ — customers get these answers now.');
  };
  const set = (i: number, k: keyof Item, v: string | boolean) => setItems((l) => l.map((x, j) => (j === i ? { ...x, [k]: v } : x)));

  if (!loaded) return <p className="px-1 text-[11px] text-slate-400">Loading…</p>;
  return (
    <div className="space-y-2 border border-teal-500/30 bg-teal-500/[0.05] p-3" data-testid="shop-auto-replies">
      <div className="flex items-center gap-2">
        <div className="min-w-0 flex-1">
          <p className="text-[12px] font-extrabold tracking-wider text-white">AUTO REPLIES</p>
          <p className="text-[10.5px] leading-snug text-slate-400">Your own answers go to customers by themselves. No AI, no cost. Other questions wait for you below.</p>
        </div>
        <button type="button" role="switch" aria-checked={on} aria-label="Auto replies" onClick={() => setOn(!on)} className={`relative h-6 w-11 shrink-0 rounded-full ${on ? 'bg-teal-500' : 'bg-slate-500'}`}>
          <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white transition-all ${on ? 'left-[22px]' : 'left-0.5'}`} />
        </button>
      </div>
      <label className="block">
        <span className="text-[10.5px] font-bold tracking-wider text-teal-300">WELCOME</span>
        <textarea value={welcome} onChange={(e) => setWelcome(e.target.value)} rows={2} maxLength={600} className="mt-0.5 w-full border border-white/10 bg-black/20 p-2 text-[12px] text-slate-100" />
      </label>
      {items.map((it, i) => (
        <div key={it.key + i} className="border border-white/10 bg-black/10 p-2">
          <div className="flex items-center gap-2">
            <input value={it.title} onChange={(e) => set(i, 'title', e.target.value)} maxLength={60} className="min-w-0 flex-1 bg-transparent text-[11.5px] font-bold text-white" aria-label="Topic" />
            <button type="button" aria-label="Remove" onClick={() => setItems((l) => l.filter((_, j) => j !== i))} className="p-1 text-slate-500"><Trash2 className="h-3.5 w-3.5" /></button>
          </div>
          <textarea value={it.answer} onChange={(e) => set(i, 'answer', e.target.value)} rows={2} maxLength={1000} placeholder="Write the answer customers get…" className="mt-1 w-full border border-white/10 bg-black/20 p-2 text-[12px] text-slate-100" />
          <input value={it.words} onChange={(e) => set(i, 'words', e.target.value)} maxLength={400} className="mt-1 w-full bg-transparent text-[10.5px] text-slate-400" aria-label="Words that bring this answer" title="Words that bring this answer, with commas" />
        </div>
      ))}
      <div className="flex flex-wrap gap-2">
        {items.length < 20 && (
          <button type="button" onClick={() => setItems((l) => [...l, { key: 'c' + Date.now().toString(36), title: 'New question', words: '', answer: '' }])} className="flex h-9 items-center gap-1 border border-white/20 px-3 text-[11px] font-bold text-slate-200"><Plus className="h-3.5 w-3.5" /> ADD</button>
        )}
        <button type="button" disabled={busy} onClick={() => void save()} className="h-9 flex-1 bg-teal-600 text-[11px] font-extrabold text-white">{busy ? 'SAVING…' : 'SAVE'}</button>
      </div>
      {note && <p className="text-[11px] text-amber-300">{note}</p>}
      <p className="text-[10px] text-slate-500">With ROSE Business, MIRA answers every question by herself instead.</p>
    </div>
  );
};
