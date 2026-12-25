/**
 * LOCKED (owner MD YOUSUF KHAN, Nov 30 2026 — approved Beta-mockup): the APK's version / link / notes and the Messenger
 * tester group live in site_settings (beta_version, beta_apk_url, beta_notes, beta_force, tester_group_url), set in
 * Admin › BETA & UPDATE. Shared by HELP & FEEDBACK, APP UPDATE, the update pop-up, /beta and ROSE SUPPORT.
 */
import { supabase } from '../../lib/supabase';
import { isPlayApp } from '../../lib/playApp';

export type BetaInfo = { version: string; apk: string; notes: string; force: boolean; group: string };
export const BETA_KEYS = ['beta_version', 'beta_apk_url', 'beta_notes', 'beta_force', 'tester_group_url', 'play_version'];

/** 🔒 Dec 25 2026 21:46 (owner: UPDATE opened the Play Store, where the new version was not yet): the Google Play app compares with
 *  play_version (what is really on Play), the website APK with beta_version. raw = the admin's form, always beta_version. */
export async function loadBeta(raw = false): Promise<BetaInfo> {
  const { data } = await supabase.from('site_settings').select('key, value').in('key', BETA_KEYS);
  const v: Record<string, unknown> = {};
  ((data as Array<{ key: string; value: unknown }>) || []).forEach((r) => { v[r.key] = r.value; });
  const s = (k: string) => (typeof v[k] === 'string' ? String(v[k]) : '');
  return { version: !raw && isPlayApp() ? s('play_version') : s('beta_version'), apk: s('beta_apk_url'), notes: s('beta_notes'), force: v.beta_force === true, group: s('tester_group_url') };
}

/** the version of the ROSE Android app on this phone ('' in a browser) */
export function appVersion(): string {
  try {
    const n = (window as unknown as { TiyaNative?: { info?: () => string } }).TiyaNative;
    if (!n?.info) return '';
    return String((JSON.parse(n.info()) as { version?: string }).version || '');
  } catch {
    return '';
  }
}
export const isAndroidApp = () => Boolean((window as unknown as { TiyaNative?: unknown }).TiyaNative);

/** 1.0.10 > 1.0.9 */
export function newer(a: string, b: string): boolean {
  const pa = a.split(/[.-]/).map((x) => parseInt(x, 10) || 0);
  const pb = b.split(/[.-]/).map((x) => parseInt(x, 10) || 0);
  for (let i = 0; i < Math.max(pa.length, pb.length); i++) {
    if ((pa[i] || 0) !== (pb[i] || 0)) return (pa[i] || 0) > (pb[i] || 0);
  }
  return false;
}

type Nat = { updateApp?: (u: string, v: string) => void; updateInstall?: () => void };
const nat = () => (window as unknown as { TiyaNative?: Nat }).TiyaNative;

/** Nov 30 (owner): in the Android app (12.0.3+) ROSE downloads the APK herself with % shown, then Android's install
 *  screen opens; older apps / the browser open the link as before */
export function openApk(url: string, version = '') {
  if (!url) return;
  try { void supabase.rpc('log_beta_download', { p_version: version }).then(() => undefined, () => undefined); } catch { /* ignore */ }
  const n = nat();
  const st = updateNow().state;
  if (n?.updateInstall && (st === 'need_permission' || st === 'installing' || st === 'downloaded')) { n.updateInstall(); return; }
  if (n?.updateApp) { n.updateApp(url, version); return; }
  // older Android app (12.0.2 and before): a link to www.myrosebd.com stays inside ROSE, and an intent:// link to it
  // showed "Web page not available" (Dec 1). go.myrosebd.com is NOT kept inside, so the old app hands it to the phone's
  // browser; the browser follows its redirect to the same APK on www.myrosebd.com and downloads it (% in notifications)
  if (n && /^https:\/\/(www\.)?myrosebd\.com\//.test(url)) {
    window.location.href = url.replace(/^https:\/\/(www\.)?myrosebd\.com\//, 'https://go.myrosebd.com/');
    return;
  }
  window.location.href = url;
}

export type UpdateProgress = { state: '' | 'downloading' | 'downloaded' | 'installing' | 'need_permission' | 'error'; pct: number };
export function updateNow(): UpdateProgress {
  const u = (window as unknown as { __roseUpdate?: UpdateProgress }).__roseUpdate;
  return u && typeof u.pct === 'number' ? u : { state: '', pct: 0 };
}
/** the words on the UPDATE NOW button / APP UPDATE bar while an update is on its way */
export function updateLabel(p: UpdateProgress): string {
  if (p.state === 'downloading') return `DOWNLOADING ${p.pct}%`;
  if (p.state === 'downloaded' || p.state === 'installing') return 'TAP INSTALL';
  if (p.state === 'need_permission') return 'ALLOW, THEN TAP AGAIN';
  if (p.state === 'error') return 'TRY AGAIN';
  return '';
}
