// LOCKED (owner MD YOUSUF KHAN, OK Dec 2 2026 16:47): two boxes in ADMIN › EDIT PRODUCT.
// 1. YOUTUBE VIDEO LINKS — any number; the shop shows them first in the product gallery (one tap plays there, two taps
//    open YouTube). 2. SIZE → KG — for size options (M, L, XL…) the customer sees who can wear it (M 45–52 kg …),
//    filled by itself from the standard table; the owner may change any range. The same table lives in
//    public/demos/store.html (SIZE_KG). Own file; the demo admin, shop admins and ROSE all use it.
import React, { useState } from 'react';

export const SIZE_KG: Record<string, string> = {
  XS: '35–40', S: '40–45', M: '45–52', L: '52–60', XL: '60–67', '2XL': '67–75', '3XL': '75–85', '4XL': '85–95',
  '5XL': '95–105', '6XL': '105–115', '7XL': '115–125', '8XL': '125–130', '9XL': '130–140',
};
export const normSize = (v: string) => {
  const s = v.trim().toUpperCase().replace(/\s+/g, '');
  const x = s.match(/^(X+)L$/);
  if (x && x[1].length > 1) return `${x[1].length}XL`;
  return s;
};
export const ytId = (u: string) => {
  const m = u.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/|live\/))([\w-]{11})/);
  return m ? m[1] : /^[\w-]{11}$/.test(u.trim()) ? u.trim() : '';
};

const card = 'space-y-2 rounded-xl border border-white/[0.08] bg-[#11151E] p-3';
const cap = 'text-[11px] font-bold tracking-wider text-teal-300';
const input = 'w-full rounded-lg border border-white/10 bg-black/30 px-3 py-2 text-sm text-white';

export const VideoLinks: React.FC<{ value: string[]; onChange: (v: string[]) => void }> = ({ value, onChange }) => {
  const [add, setAdd] = useState('');
  const [msg, setMsg] = useState('');
  const put = () => {
    const id = ytId(add);
    if (!id) return setMsg('Paste a YouTube link (youtube.com/watch…, youtu.be/…, or a Shorts link).');
    if (!value.some((x) => ytId(x) === id)) onChange([...value, add.trim()]);
    setAdd(''); setMsg('');
  };
  return (
    <div className={card} data-testid="product-videos">
      <p className={cap}>YOUTUBE VIDEO LINKS (optional)</p>
      {value.map((u, i) => (
        <div key={u + i} className="flex items-center gap-2 rounded-lg border border-white/10 bg-black/30 p-1.5">
          <img src={`https://img.youtube.com/vi/${ytId(u)}/default.jpg`} alt="" className="h-9 w-12 shrink-0 object-cover" />
          <span className="min-w-0 flex-1 truncate text-[12px] text-slate-200">{u}</span>
          <button type="button" aria-label="Remove video" onClick={() => onChange(value.filter((_, j) => j !== i))} className="h-7 w-7 shrink-0 rounded bg-white/10 text-[11px] text-white">✕</button>
        </div>
      ))}
      <div className="flex gap-2">
        <input className={input} value={add} onChange={(e) => setAdd(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); put(); } }} placeholder="https://youtube.com/watch?v=…" />
        <button type="button" onClick={put} className="shrink-0 rounded-lg bg-emerald-600 px-3 text-[11px] font-bold text-white">＋ ADD</button>
      </div>
      {msg && <p className="text-[11px] text-amber-300">{msg}</p>}
      <p className="text-[10px] text-slate-400">The videos come first in the product pictures. One tap plays it on the page, two taps open YouTube.</p>
    </div>
  );
};

export const SizeKg: React.FC<{ options: string[]; label: string; value: Record<string, string>; onChange: (v: Record<string, string>) => void }> = ({ options, label, value, onChange }) => {
  const sizes = options.filter(Boolean);
  const known = sizes.filter((s) => SIZE_KG[normSize(s)] || value[s]);
  if (!/size|সাইজ/i.test(label || '') || !known.length) return null;
  return (
    <div className={card} data-testid="product-size-kg">
      <p className={cap}>SIZE → WHO CAN WEAR IT (kg)</p>
      <div className="grid grid-cols-3 gap-1.5">
        {sizes.map((s) => (
          <label key={s} className="block rounded-lg border border-white/10 bg-black/30 px-2 py-1.5">
            <span className="block text-[11px] font-bold text-white">{s}</span>
            <input
              className="w-full bg-transparent text-[12px] text-teal-200 outline-none"
              value={value[s] ?? SIZE_KG[normSize(s)] ?? ''}
              placeholder="e.g. 45–52"
              onChange={(e) => onChange({ ...value, [s]: e.target.value.slice(0, 12) })}
            />
          </label>
        ))}
      </div>
      <p className="text-[10px] text-slate-400">Filled by itself from the usual Bangladesh sizes. Change any box if your sizes are different. The customer sees it under each size.</p>
    </div>
  );
};
