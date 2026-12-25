// 🔒 Dec 24 2026 (owner OK on mockup "product-photos-mockup"): PRODUCT IMAGES in the website admin (demo shops, customers'
// shops and ROSE's admin — one StorePanel). The selected photo shows BIG on top with 📷 camera, 🖼 gallery and ✕ on it and
// "1 / 12 photos" (Dec 24 11:30 owner: box 4:3, photo fills it edge to edge, not tall); the small photos below scroll left-right, tap one = it shows big; the first photo is MAIN, "MAKE MAIN"
// moves the big one first. Up to 200 photos (all colours of one product). Uploads 3 at a time, each shows as soon as ready.
// Own file; StorePanel only renders <ProductPhotos …/>.
import { useRef, useState } from 'react';
import { Loader2, Plus } from 'lucide-react';
import { onePhotoApp } from '../../lib/photoPick';

export const MAX_PRODUCT_PHOTOS = 200;
const bn = (n: number) => n.toLocaleString('bn-BD');

type Props = {
  images: string[];
  setImages: (fn: (old: string[]) => string[]) => void;
  /** one picked photo → its public link (fix + upload) */
  uploadOne: (f: File) => Promise<string>;
  thumb: (u: string, w: number) => string;
  onMsg: (m: string) => void;
  onDone?: () => void;
};

export default function ProductPhotos({ images, setImages, uploadOne, thumb, onMsg, onDone }: Props) {
  const list = images.filter(Boolean);
  const [cur, setCur] = useState(0);
  const [busy, setBusy] = useState(0);
  const camRef = useRef<HTMLInputElement>(null);
  const galRef = useRef<HTMLInputElement>(null);
  const i = Math.min(cur, Math.max(0, list.length - 1));

  const add = async (picked: FileList | null) => {
    const room = MAX_PRODUCT_PHOTOS - list.length;
    const files = Array.from(picked || []).slice(0, room);
    if (!files.length) { onMsg(room ? 'কোনো ছবি আসেনি। আবার চেষ্টা করুন; ROSE অ্যাপে থাকলে অ্যাপটা নতুন সংস্করণে আপডেট করুন।' : `সর্বোচ্চ ${bn(MAX_PRODUCT_PHOTOS)}টা ছবি দেওয়া যায়।`); return; }
    setBusy(files.length);
    onMsg('');
    const queue = files.slice();
    let failed = '';
    await Promise.all([0, 1, 2].map(async () => {
      while (queue.length) {
        const f = queue.shift() as File;
        try {
          const u = await uploadOne(f);
          setImages((old) => [...old.filter(Boolean), u].slice(0, MAX_PRODUCT_PHOTOS));
        } catch (e: any) {
          failed = String(e?.message || e);
        }
        setBusy((b) => Math.max(0, b - 1));
      }
    }));
    if (failed) onMsg(failed);
    onDone?.();
  };

  const remove = () => {
    if (!list.length) return;
    setImages((old) => old.filter(Boolean).filter((_, j) => j !== i));
    setCur((c) => Math.max(0, Math.min(c, list.length - 2)));
  };
  const makeMain = () => {
    if (!i) return;
    setImages((old) => { const l = old.filter(Boolean); return [l[i], ...l.filter((_, j) => j !== i)]; });
    setCur(0);
  };
  const btn = 'absolute flex h-11 w-11 items-center justify-center bg-white text-[19px] text-slate-900 shadow-md ring-1 ring-black/10';

  return (
    <div className="space-y-2" data-keep-page>
      <input ref={camRef} type="file" accept="image/*" capture="environment" hidden onChange={(e) => { const f = e.target.files; void add(f); e.target.value = ''; }} />
      <input ref={galRef} type="file" accept="image/*" multiple hidden onChange={(e) => { const f = e.target.files; void add(f); e.target.value = ''; }} />
      <div className="grid gap-3 lg:grid-cols-1">
        <div className="relative aspect-[4/3] w-full overflow-hidden border border-slate-300/40 bg-slate-500/10 lg:max-w-[560px]">
          {list.length ? (
            <img src={thumb(list[i], 900)} alt="" className="h-full w-full object-cover" />
          ) : (
            <button type="button" onClick={() => galRef.current?.click()} className="flex h-full w-full flex-col items-center justify-center gap-2 text-[12px] font-bold text-slate-400">
              <Plus className="h-8 w-8" /> ADD PHOTOS
            </button>
          )}
          {list.length > 0 && <span className="absolute left-2 top-2 bg-black/65 px-2 py-0.5 text-[12px] font-bold text-white">{bn(i + 1)} / {bn(list.length)} ছবি</span>}
          {list.length > 0 && (i === 0
            ? <span className="absolute bottom-2 left-2 bg-teal-600 px-2 py-0.5 text-[11px] font-bold text-white">MAIN</span>
            : <button type="button" onClick={makeMain} className="absolute bottom-2 left-2 bg-white px-2 py-1 text-[11px] font-bold text-slate-900 shadow-md">MAKE MAIN</button>)}
          {list.length > 0 && <button type="button" aria-label="Remove photo" onClick={remove} className={btn + ' right-2 top-2 text-rose-600'}>✕</button>}
          <button type="button" aria-label="Camera" onClick={() => camRef.current?.click()} className={btn + ' bottom-2 right-[60px]'}>📷</button>
          <button type="button" aria-label="Gallery" onClick={() => galRef.current?.click()} className={btn + ' bottom-2 right-2'}>🖼</button>
          {busy > 0 && <span className="absolute inset-x-0 top-1/2 mx-auto flex w-max -translate-y-1/2 items-center gap-2 bg-black/70 px-3 py-1.5 text-[12px] font-bold text-white"><Loader2 className="h-4 w-4 animate-spin" /> আরো {bn(busy)}টা ছবি আসছে…</span>}
        </div>
      </div>
      <div className="flex gap-2 overflow-x-auto pb-1" style={{ scrollbarWidth: 'none', touchAction: 'pan-x' }}>
        {list.map((u, j) => (
          <button key={u + j} type="button" onClick={() => setCur(j)} className={`relative h-[86px] w-[74px] shrink-0 overflow-hidden border-2 ${j === i ? 'border-teal-500' : 'border-transparent'}`}>
            <img src={thumb(u, 160)} alt="" loading={j > 8 ? 'lazy' : undefined} className="h-full w-full object-cover" />
            {j === 0 && <span className="absolute inset-x-0 bottom-0 bg-teal-600 text-center text-[9px] font-bold text-white">MAIN</span>}
          </button>
        ))}
        {list.length < MAX_PRODUCT_PHOTOS && (
          <button type="button" onClick={() => galRef.current?.click()} className="flex h-[86px] w-[74px] shrink-0 items-center justify-center border-2 border-dashed border-slate-400 text-slate-400" aria-label="Add photos">
            {busy ? <Loader2 className="h-5 w-5 animate-spin" /> : <Plus className="h-6 w-6" />}
          </button>
        )}
      </div>
      {onePhotoApp() && <p className="text-[12px] font-bold text-amber-500">আপনার ROSE অ্যাপটা আগের সংস্করণের, তাই একবারে একটা করে ছবি আসবে। আরেকটা দিতে আবার + চাপুন।</p>}
      <p className="text-[11px] text-slate-400">ডানে-বামে সরিয়ে সব ছবি দেখুন · ছোট ছবিতে চাপলে উপরে বড় দেখাবে · প্রথম ছবি = MAIN · সর্বোচ্চ {bn(MAX_PRODUCT_PHOTOS)}টা (এক পণ্যের সব কালার)</p>
    </div>
  );
}
