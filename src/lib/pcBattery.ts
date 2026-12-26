/**
 * 🔒 Dec 27 2026 (owner's reference video: the assistant herself says that the laptop's charge is nearly gone). On the PC app only: when the
 * charge falls to 15 % and to 7 % and no charger is in, she tells him once each on both devices (pc_low_battery → his own notification,
 * which useOwnerAlerts.ts says aloud). A charger or a refill starts it anew. Own file; App.tsx starts it once.
 */
import { inRoseDesktop } from '../components/desktop/DesktopAllow';
import { supabase } from './supabase';

type Bat = EventTarget & { level: number; charging: boolean };
let on = false;
export async function startPcBattery(): Promise<void> {
  const nav = navigator as Navigator & { getBattery?: () => Promise<Bat> };
  if (on || !inRoseDesktop() || !nav.getBattery) return;
  on = true;
  try {
    const b = await nav.getBattery();
    let told = 101;
    const look = () => {
      const p = Math.round(b.level * 100);
      if (b.charging || p > 20) { told = 101; return; }
      const step = p <= 7 ? 7 : p <= 15 ? 15 : 0;
      if (!step || told <= step || p < 1) return;
      told = step;
      void supabase.rpc('pc_low_battery', { p_level: p }).then(() => undefined, () => undefined);
    };
    b.addEventListener('levelchange', look); b.addEventListener('chargingchange', look);
    look();
  } catch { on = false; }
}
