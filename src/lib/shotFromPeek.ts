/**
 * 🔒 PC SCREENSHOT ON THE ROSE HE HAS NOW (owner MD YOUSUF KHAN, Dec 26 2026 20:27). ROSE for Windows before 1.8.8 cannot take a screenshot
 * file, but it can show ROSE a picture of the screen ("peek", since 1.5; up to 1600 wide) and put a file in Downloads\ROSE
 * ("fetch_file"). Both together = a screenshot, today, without an update. The picture travels through his own private pc-transfer
 * folder with a link that lives 5 minutes, and is removed there at once. Bank / password windows: the PC app refuses the picture. Own file.
 */
import { supabase } from './supabase';
import { pcStep } from './pcAgent';

export const PRIVATE_PC = /ব্যাংক|পাসওয়ার্ড|নিরাপত্তা/;

export async function shotFromPeek(): Promise<{ b64: string; path: string } | null> {
  const r = await pcStep('peek', { w: 1600 });
  const b64 = r?.status === 'done' ? String(r.result?.img || '') : '';
  if (!b64) return null;
  let path = '';
  try {
    const { data: u } = await supabase.auth.getUser();
    if (u?.user) {
      const bin = supabase.storage.from('pc-transfer');
      const d = new Date(), p2 = (n: number) => String(n).padStart(2, '0');
      const name = `screenshot ${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())} ${p2(d.getHours())}-${p2(d.getMinutes())}-${p2(d.getSeconds())}.jpg`;
      const key = `${u.user.id}/shot-${Date.now()}.jpg`;
      const bytes = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
      const up = await bin.upload(key, new Blob([bytes], { type: 'image/jpeg' }), { contentType: 'image/jpeg' });
      if (!up.error) {
        try {
          const { data } = await bin.createSignedUrl(key, 300);
          const f = data?.signedUrl ? await pcStep('fetch_file', { url: data.signedUrl, name }) : null;
          if (f?.status === 'done') path = String(f.result?.path || `Downloads\\ROSE\\${name}`);
        } finally { void bin.remove([key]); }
      }
    }
  } catch { /* the picture itself is still there */ }
  return { b64, path };
}
