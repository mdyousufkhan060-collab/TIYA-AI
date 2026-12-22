/**
 * 🔒 Dec 22 2026 (owner MD YOUSUF KHAN: "এডমিনে একটি বোতাম রাখো এবং রাফিকে যেন মুখ দিয়ে বললে বন্ধ করতে পারে"):
 * the STOP-ALL switch for every automatic customer message (Facebook comment replies, Messenger replies, follow-ups).
 * site_settings "emergency_stop" — fb-webhook reads it (supabase/functions/_shared/emergencyStop.ts).
 * Voice: shop_control actions stop_all / resume_all / stop_status (RAFI or ROSE, admin only — RLS lets only the admin change it).
 * Stopping needs no YES (it only makes things safer); starting again needs his YES (confirmed=true).
 */
import { supabase } from './supabase';

export async function stopAllStatus(): Promise<boolean> {
  const { data } = await supabase.from('site_settings').select('value').eq('key', 'emergency_stop').maybeSingle();
  return data?.value === true || data?.value === 'true';
}

export async function setStopAll(on: boolean): Promise<{ ok: boolean; on?: boolean }> {
  const { data: adm } = await supabase.rpc('is_admin');
  if (adm !== true) return { ok: false };
  const { data, error } = await supabase.from('site_settings').update({ value: on }).eq('key', 'emergency_stop').select('value');
  if (error || !data?.length) return { ok: false };
  return { ok: true, on };
}

export async function runStopAllVoice(args: { action?: string; confirmed?: boolean }): Promise<Record<string, unknown>> {
  const a = String(args?.action || '');
  try {
    if (a === 'stop_status') {
      const on = await stopAllStatus();
      return { ok: true, stopped: on, instruction: on ? 'Say in one Bangla line: সব অটো-মেসেজ এখন বন্ধ আছে।' : 'Say in one Bangla line: অটো-মেসেজ চালু আছে, সব স্বাভাবিক।' };
    }
    if (a === 'resume_all' && args?.confirmed !== true) {
      return { ok: false, need_yes: true, instruction: 'Ask him in one Bangla line: "সব অটো-মেসেজ আবার চালু করব?" Only after his yes call again with confirmed=true.' };
    }
    const r = await setStopAll(a === 'stop_all');
    if (!r.ok) return { ok: false, instruction: 'Say in one Bangla line that only the main admin can do this.' };
    return { ok: true, stopped: r.on, instruction: r.on ? 'Say in one Bangla line: ঠিক আছে বস, সব অটো-মেসেজ বন্ধ করে দিলাম। আবার চালু করতে বললেই চালু করব।' : 'Say in one Bangla line: সব অটো-মেসেজ আবার চালু হলো।' };
  } catch {
    return { ok: false, instruction: 'Say in one Bangla line that it could not be changed right now; try the STOP ALL button in the main admin.' };
  }
}
