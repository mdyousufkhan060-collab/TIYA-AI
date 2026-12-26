import React, { useEffect, useMemo, useState } from 'react';
import { supabase } from '../../lib/supabase';

/**
 * 🔒 Dec 27 2026 01:09, 01:44 (owner MD YOUSUF KHAN: "মেনলি ক্যাটাগরি লিখে ওই প্রোডাক্টটা আপলোড দিতে পারে, অটোমেটিক সেকশনে অ্যাড হয়ে যাবে"; mockup shown):
 * ADD PRODUCT › Category: write a name or tap one. A new name becomes a category of this shop when the product is saved
 * (newCategoryId), a name that is already there is used again, so nothing is doubled. The shop page shows every category
 * by itself. Who may do it: the database's own rules (owner, or staff with the categories right). Own file.
 */
export type WCat = { id: string; name: string; icon: string; parent_id?: string | null };
const same = (s: string) => s.toLowerCase().replace(/\s+/g, ' ').trim();
export const cleanCat = (s: string) => s.replace(/[<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, 60);

export const CategoryWrite: React.FC<{
  cats: WCat[]; labels: Array<{ id: string; icon: string; label: string }>; value: string | null | undefined; fresh: string;
  onPick: (id: string | null, icon?: string) => void; onFresh: (name: string) => void; inputCls: string;
}> = ({ cats, labels, value, fresh, onPick, onFresh, inputCls }) => {
  const nameOf = (id?: string | null) => cats.find((c) => c.id === id)?.name || '';
  const [text, setText] = useState(fresh || nameOf(value));
  const [open, setOpen] = useState(false);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { if (value) setText(nameOf(value)); else if (!fresh) setText(''); }, [value, cats.length]);
  const write = (t: string) => {
    setText(t); setOpen(true);
    const hit = cats.find((c) => same(c.name) === same(t));
    if (hit) { onFresh(''); onPick(hit.id, hit.icon); } else { onPick(null); onFresh(cleanCat(t)); }
  };
  const pick = (id: string, icon: string) => { onFresh(''); onPick(id, icon); setText(nameOf(id)); setOpen(false); };
  const near = useMemo(() => { const q = same(text); return open && q && !value ? labels.filter((l) => same(l.label).includes(q)).slice(0, 5) : []; }, [text, open, value, labels]);
  const row = 'flex w-full items-center gap-2 border-x-2 border-b-2 border-teal-600 px-3 py-2 text-left text-[13px]';
  return (
    <div data-testid="cat-write">
      <input className={inputCls} value={text} maxLength={60} placeholder="Write a category or choose below" aria-label="Category" autoComplete="off"
        onChange={(e) => write(e.target.value)} onFocus={() => setOpen(true)} />
      {near.map((l) => (
        <button key={l.id} type="button" className={row} onClick={() => pick(l.id, l.icon)}>
          <b className="border border-current px-1.5 text-[10px]">HAVE</b><span className="min-w-0 truncate">{l.icon} {l.label}</span>
        </button>
      ))}
      {fresh && !value && (
        <p className={row} data-testid="cat-new"><b className="bg-teal-600 px-1.5 text-[10px] text-white">NEW</b><span className="min-w-0 truncate">“{fresh}” · made when you save</span></p>
      )}
      {labels.length > 0 && (
        <div className="mt-1.5 flex gap-1.5 overflow-x-auto pb-1">
          {labels.map((l) => (
            <button key={l.id} type="button" onClick={() => (value === l.id ? (onPick(null), setText('')) : pick(l.id, l.icon))} aria-pressed={value === l.id}
              className={`shrink-0 border px-2 py-1 text-[12px] ${value === l.id ? 'border-teal-600 bg-teal-600 font-bold text-white' : 'border-slate-500/40'}`}>{l.icon} {l.label}</button>
          ))}
        </div>
      )}
    </div>
  );
};

/** at SAVE: the id of the written category (made once if it is new). Throws a plain message if this person may not make one. */
export async function newCategoryId(storeId: string, fresh: string, iconFor: (n: string) => string): Promise<string | null> {
  const name = cleanCat(fresh);
  if (!name) return null;
  const { data: have } = await supabase.from('store_categories').select('id,name').eq('store_id', storeId);
  const list = (have as Array<{ id: string; name: string }>) || [];
  const hit = list.find((c) => same(c.name) === same(name));
  if (hit) return hit.id;
  const { data, error } = await supabase.from('store_categories').insert({ store_id: storeId, name, icon: iconFor(name), sort: list.length }).select('id').single();
  if (error || !data) throw new Error('This category could not be made. Choose one from the list, or ask the shop owner.');
  return (data as { id: string }).id;
}
