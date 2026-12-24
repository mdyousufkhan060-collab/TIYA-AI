// 🔒 Dec 13 2026 14:54 (owner OK, mockup-8-9): ZAYAN's automatic product-photo fix — no button.
// Every product photo becomes square (nothing is cut: the short sides get white), a dark photo is brightened a little,
// and a photo under 500 px is flagged (Google and Facebook show bigger photos better). Background removal is NOT done
// (it can cut the product). The result goes on to uploadImage (resize + WebP) as before.

export type FixedPhoto = { file: File; small: boolean; size: number; lifted?: boolean };

export async function fixProductPhoto(file: File): Promise<FixedPhoto> {
  if (file.type && !/^image\//.test(file.type)) return { file, small: false, size: 0 }; // Dec 24 2026: a photo with no type is tried too
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((res, rej) => {
      const i = new Image();
      i.onload = () => res(i);
      i.onerror = () => rej(new Error('Could not read the photo'));
      i.src = url;
    });
    const w = img.naturalWidth;
    const h = img.naturalHeight;
    const longSide = Math.max(w, h);
    const small = longSide < 500;
    // how bright is it? (small sample)
    const sc = document.createElement('canvas');
    sc.width = 48;
    sc.height = 48;
    const sx = sc.getContext('2d', { willReadFrequently: true })!;
    sx.drawImage(img, 0, 0, 48, 48);
    const d = sx.getImageData(0, 0, 48, 48).data;
    let sum = 0;
    for (let i = 0; i < d.length; i += 4) sum += 0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2];
    const mean = sum / (d.length / 4) / 255;
    const lift = mean < 0.42 ? Math.min(1.35, 0.5 / Math.max(mean, 0.15)) : 1; // only dark photos, never above +35%
    // square canvas, white sides, photo in the middle (capped at 1600 px, uploadImage makes it smaller anyway)
    const S = Math.min(1200, longSide); // Dec 24 2026 (owner: too slow): same size uploadImage keeps, so the photo is not shrunk twice
    const k = S / longSide;
    const dw = Math.round(w * k);
    const dh = Math.round(h * k);
    const c = document.createElement('canvas');
    c.width = S;
    c.height = S;
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, S, S);
    ctx.imageSmoothingQuality = 'high';
    if (lift > 1 && 'filter' in ctx) ctx.filter = `brightness(${lift.toFixed(2)}) contrast(1.04)`;
    ctx.drawImage(img, Math.round((S - dw) / 2), Math.round((S - dh) / 2), dw, dh);
    ctx.filter = 'none';
    const blob = await new Promise<Blob | null>((res) => c.toBlob(res, 'image/jpeg', 0.92));
    if (!blob) return { file, small, size: longSide };
    return { file: new File([blob], (file.name || 'photo').replace(/\.\w+$/, '') + '.jpg', { type: 'image/jpeg' }), small, size: longSide, lifted: lift > 1 };
  } catch {
    return { file, small: false, size: 0 };
  } finally {
    URL.revokeObjectURL(url);
  }
}

/** The short line shown under the photos after an upload. */
export function zayanNote(fixed: FixedPhoto[]): string {
  const n = fixed.length;
  const lifted = fixed.some((f) => f.lifted);
  const small = fixed.filter((f) => f.small && f.size).map((f) => f.size);
  let t = `✓ ZAYAN ${n > 1 ? `${n}টা ছবি` : 'ছবিটা'} বর্গাকার করেছে, পাশে সাদা দিয়েছে${lifted ? ', একটু উজ্জ্বল করেছে' : ''}।`;
  if (small.length) t += ` ⚠ ${small.length > 1 ? `${small.length}টা` : 'একটা'} ছবি ছোট (${Math.min(...small)}px) — 500px-এর বেশি হলে Google-এ ভালো দেখায়।`;
  return t;
}
