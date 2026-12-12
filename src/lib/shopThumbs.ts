import { supabase } from './supabase';

/**
 * 🔒 Dec 12 2026 09:45 (owner: "ছবি যত বড়ই দিক, নিজে থেকেই ছোট হবে, ফেটে যাবে না, প্রত্যেক দোকানে চালু থাকবে") — own file. LOCKED.
 * Every shop photo gets a SMALL COPY next to it (same name + "-s", 480 px, WebP) for product cards, category tiles,
 * cart and lists, where a phone shows the picture small. The big photo (1200 px) stays for the product page and zoom,
 * so nothing looks broken. Shop pages use the small copy and fall back to the big one if a small copy is missing.
 * Photos uploaded before this day get their small copy by themselves the next time the shop team opens the admin.
 */
const BUCKET = 'store-media';
const SMALL = 480;

/** "…/name.webp" or "…/name.jpg" → "…/name-s.webp" (the address rule the shop pages use too) */
export const smallPath = (p: string) => p.replace(/\.(?:webp|jpe?g)$/i, '-s.webp');
const isSmall = (p: string) => /-s\.webp$/i.test(p);

/** A sharp small WebP from any picture: halves step by step, then the final size; never made bigger. */
export async function shrink(src: Blob, max = SMALL): Promise<Blob | null> {
  const url = URL.createObjectURL(src);
  try {
    const img = await new Promise<HTMLImageElement>((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => rej(new Error('read')); i.src = url; });
    const k = Math.min(1, max / Math.max(img.width, img.height));
    if (k >= 1) return null; // already small: the shop uses the original
    const W = Math.max(1, Math.round(img.width * k));
    const H = Math.max(1, Math.round(img.height * k));
    let s: CanvasImageSource = img;
    let w = img.width;
    let h = img.height;
    while (w / 2 > W && h / 2 > H) {
      const c2 = document.createElement('canvas');
      c2.width = Math.round(w / 2); c2.height = Math.round(h / 2);
      const x2 = c2.getContext('2d')!; x2.imageSmoothingQuality = 'high'; x2.drawImage(s, 0, 0, c2.width, c2.height);
      s = c2; w = c2.width; h = c2.height;
    }
    const c = document.createElement('canvas');
    c.width = W; c.height = H;
    const x = c.getContext('2d')!; x.imageSmoothingQuality = 'high'; x.drawImage(s, 0, 0, W, H);
    const b = await new Promise<Blob | null>((res) => c.toBlob(res, 'image/webp', 0.8));
    return b && b.type === 'image/webp' ? b : null; // a browser that cannot save WebP: no small copy (big one is used)
  } catch { return null; } finally { URL.revokeObjectURL(url); }
}

/** Saves the small copy of a photo just uploaded (never stops the upload if it fails). */
export async function saveSmallCopy(path: string, blob: Blob): Promise<void> {
  try {
    if (!/\.(?:webp|jpe?g)$/i.test(path) || isSmall(path)) return;
    const b = await shrink(blob);
    if (b) await supabase.storage.from(BUCKET).upload(smallPath(path), b, { contentType: 'image/webp', upsert: true, cacheControl: '31536000' });
  } catch { /* the big photo still works */ }
}

const done = new Set<string>();
/** Older photos of this shop without a small copy get one, a few at a time, in the background. */
export async function backfillSmallCopies(storeId: string): Promise<void> {
  if (!storeId || done.has(storeId)) return;
  done.add(storeId);
  try {
    const { data } = await supabase.storage.from(BUCKET).list(storeId, { limit: 1000 });
    const names = (data || []).map((f) => f.name).filter((n) => /\.(?:webp|jpe?g)$/i.test(n));
    const have = new Set(names.filter(isSmall));
    const todo = names.filter((n) => !isSmall(n) && !have.has(smallPath(n)));
    for (const n of todo.slice(0, 60)) {
      const path = `${storeId}/${n}`;
      const r = await fetch(supabase.storage.from(BUCKET).getPublicUrl(path).data.publicUrl).catch(() => null);
      if (!r || !r.ok) continue;
      await saveSmallCopy(path, await r.blob());
      await new Promise((ok) => setTimeout(ok, 150)); // gentle on a slow phone
    }
  } catch { /* try again next time */ done.delete(storeId); }
}
