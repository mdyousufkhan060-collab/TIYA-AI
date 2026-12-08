/**
 * MORNING REPORT — LOCKED (owner MD YOUSUF KHAN, Dec 8 2026, rose_four_free_features_mockup).
 * A shop owner who switched it on (shop admin › 07 ROSE › CONNECTIONS › MORNING REPORT) gets ROSE's shop review once a
 * day, the first time ROSE is open after the chosen time. It reuses the daily review (dailyReview.ts: orders, deliveries,
 * returns, visitors, ads) by sending ROSE the same words he would say. Own file; started from App.tsx.
 */
import { supabase } from './supabase';

const ASK = 'সকালের রিপোর্ট দাও: গতকাল আর আজকের অর্ডার, ডেলিভারি, রিটার্ন আর বিজ্ঞাপনের খরচ বলো';
const today = () => { const d = new Date(Date.now() + 6 * 3600e3); return d.toISOString().slice(0, 10); }; // Dhaka day
const nowHM = () => { const d = new Date(Date.now() + 6 * 3600e3); return d.toISOString().slice(11, 16); };

async function due(): Promise<boolean> {
  const key = 'rose_morning_report_' + today();
  try { if (localStorage.getItem(key)) return false; } catch { return false; }
  const { data: u } = await supabase.auth.getUser();
  const uid = u?.user?.id;
  if (!uid) return false;
  const { data: shops } = await supabase.from('stores').select('id').eq('owner_id', uid).limit(10);
  const ids = ((shops as Array<{ id: string }>) || []).map((x) => x.id);
  if (!ids.length) return false;
  const { data: rows } = await supabase.from('store_autopilot').select('morning_on,morning_time').in('store_id', ids);
  const on = ((rows as Array<{ morning_on: boolean; morning_time: string }>) || []).filter((r) => r.morning_on);
  if (!on.length) return false;
  const at = on.map((r) => r.morning_time || '09:00').sort()[0];
  if (nowHM() < at) return false;
  try { localStorage.setItem(key, '1'); } catch { /* ignore */ }
  return true;
}

/** checks now and every 10 minutes while ROSE is open; returns a stop function */
export function startMorningReport(): () => void {
  let stop = false;
  const tick = async () => {
    if (stop) return;
    try { if (await due()) window.dispatchEvent(new CustomEvent('rose-send-chat', { detail: { text: ASK } })); } catch { /* never breaks ROSE */ }
  };
  const first = setTimeout(() => void tick(), 8000);
  const iv = setInterval(() => void tick(), 10 * 60e3);
  return () => { stop = true; clearTimeout(first); clearInterval(iv); };
}
