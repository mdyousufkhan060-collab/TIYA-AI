/**
 * 🔒 LOCKED (owner MD YOUSUF KHAN OK, Dec 9 2026 11:10): ROSE PC (Windows app) updates — own file.
 * The PC app's own version (Tauri), the newest Store version + PC notes (site_settings pc_version / pc_notes, set in
 * Admin › BETA & UPDATE), and one button that opens ROSE's page in the Microsoft Store (Update is pressed there; a Store
 * app cannot replace itself). Used by APP UPDATE (PC), the update notice at the bottom of Settings and ABOUT ROSE.
 */
import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';

export const PC_PFN = 'MYROSEBD.ROSE-BanglaAIAssistant_nzwjk1aapfawt';
export const PC_STORE_URI = `ms-windows-store://pdp/?PFN=${PC_PFN}`;
export type PcInfo = { version: string; notes: string };

export async function loadPc(): Promise<PcInfo> {
  const { data } = await supabase.from('site_settings').select('key, value').in('key', ['pc_version', 'pc_notes']);
  const v: Record<string, unknown> = {};
  ((data as Array<{ key: string; value: unknown }>) || []).forEach((r) => { v[r.key] = r.value; });
  return { version: typeof v.pc_version === 'string' ? v.pc_version : '', notes: typeof v.pc_notes === 'string' ? v.pc_notes : '' };
}

/** this PC app's version ('' when not the ROSE Windows app) */
export function usePcVersion(): string {
  const [v, setV] = useState('');
  useEffect(() => {
    const app = (window as unknown as { __TAURI__?: { app?: { getVersion?: () => Promise<string> } } }).__TAURI__?.app;
    if (app?.getVersion) void app.getVersion().then((x) => setV(String(x || ''))).catch(() => undefined);
  }, []);
  return v;
}

/** opens ROSE's page in the Microsoft Store app */
export function openPcStore(): void {
  try {
    const a = document.createElement('a');
    a.href = PC_STORE_URI;
    a.rel = 'noopener';
    document.body.appendChild(a);
    a.click();
    a.remove();
  } catch {
    try { window.location.href = PC_STORE_URI; } catch { /* ignore */ }
  }
}
