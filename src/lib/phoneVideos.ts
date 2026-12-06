/**
 * LOCKED (owner MD YOUSUF KHAN, Dec 6 2026 — ROSE 35): ROSE finds the video on his PHONE by herself (NEW VIDEO AD).
 * The Android app lists the newest gallery videos (action ad_videos) and sends the chosen one straight to the upload
 * link (action ad_video_upload) — the file never passes through the page. Needs ROSE 35+; older apps answer
 * "unknown" and the page keeps the normal GALLERY picker. Own file.
 */
export type PhoneVideo = { name: string; path: string; size: number; at: number };
type Native = { run: (json: string) => string };
const native = (): Native | null => {
  const n = (window as unknown as { TiyaNative?: Native }).TiyaNative;
  return n && typeof n.run === 'function' ? n : null;
};
let rid = 0;
function ask(body: Record<string, unknown>, ms: number): Promise<Record<string, any>> {
  const n = native();
  if (!n) return Promise.resolve({ success: false, message: 'not the Android app' });
  const id = `pv${Date.now()}${rid++}`;
  return new Promise((resolve) => {
    const done = (raw: string) => {
      window.clearTimeout(t);
      window.removeEventListener('rose-native-result', on as EventListener);
      try { resolve(JSON.parse(raw)); } catch { resolve({ success: false, message: raw }); }
    };
    const on = (e: Event) => { const d = (e as CustomEvent<{ rid?: string; result?: string }>).detail; if (d?.rid === id) done(String(d.result || '')); };
    const t = window.setTimeout(() => done('{"success":false,"message":"timeout"}'), ms);
    window.addEventListener('rose-native-result', on as EventListener);
    try {
      const r = n.run(JSON.stringify({ ...body, async: true, rid: id }));
      if (typeof r === 'string' && !/"pending"/.test(r)) done(r);
    } catch (e) { done(JSON.stringify({ success: false, message: String(e) })); }
  });
}
export const inAndroidApp = () => Boolean(native());
/** newest videos on the phone (null = this app version cannot) */
export async function phoneVideos(): Promise<{ files: PhoneVideo[] | null; message: string }> {
  const r = await ask({ action: 'ad_videos' }, 15000);
  if (r.success && Array.isArray(r.files)) return { files: r.files as PhoneVideo[], message: '' };
  return { files: null, message: String(r.message || '') };
}
/** sends phone video "phone:N" to the signed upload link */
export async function uploadPhoneVideo(path: string, url: string): Promise<{ ok: boolean; message: string }> {
  const r = await ask({ action: 'ad_video_upload', index: Number(path.replace('phone:', '')), url }, 15 * 60000);
  return { ok: Boolean(r.success), message: String(r.message || '') };
}
