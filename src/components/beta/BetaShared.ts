/**
 * LOCKED (owner MD YOUSUF KHAN, Nov 30 2026 — approved Beta-mockup): the APK's version / link / notes and the Messenger
 * tester group live in site_settings (beta_version, beta_apk_url, beta_notes, beta_force, tester_group_url), set in
 * Admin › BETA & UPDATE. Shared by HELP & FEEDBACK, APP UPDATE, the update pop-up, /beta and ROSE SUPPORT.
 */
import { supabase } from '../../lib/supabase';

export type BetaInfo = { version: string; apk: string; notes: string; force: boolean; group: string };
export const BETA_KEYS = ['beta_version', 'beta_apk_url', 'beta_notes', 'beta_force', 'tester_group_url'];

export async function loadBeta(): Promise<BetaInfo> {
  const { data } = await supabase.from('site_settings').select('key, value').in('key', BETA_KEYS);
  const v: Record<string, unknown> = {};
  ((data as Array<{ key: string; value: unknown }>) || []).forEach((r) => { v[r.key] = r.value; });
  const s = (k: string) => (typeof v[k] === 'string' ? String(v[k]) : '');
  return { version: s('beta_version'), apk: s('beta_apk_url'), notes: s('beta_notes'), force: v.beta_force === true, group: s('tester_group_url') };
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

/** open the APK link (the Android app hands it to the phone's browser / downloader) */
export function openApk(url: string) {
  if (!url) return;
  try { void supabase.rpc('log_beta_download', { p_version: '' }); } catch { /* ignore */ }
  window.location.href = url;
}
