/**
 * 🔒 Dec 14 2026 16:45 (owner MD YOUSUF KHAN OK): the app follows the SERVER AI master switch
 * (admin › Money › Prices & AI keys). OFF = nobody runs on the ROSE server; every Gmail (the admin too) uses its own
 * free key from Settings › CONNECTIONS by itself. ON = Premium / admin Gmails use the server again, as before.
 * premiumSwitch.ts asks serverAiOn(); App.tsx calls useServerAiSwitch() so it updates by itself. Own file.
 */
import { useEffect, useState } from 'react';
import { supabase } from './supabase';

const KEY = 'rose_server_ai';
export const SERVER_AI_CHANGED = 'rose-server-ai-changed';
let on: boolean = (() => {
  try {
    return localStorage.getItem(KEY) === 'on';
  } catch {
    return false;
  }
})();

export const serverAiOn = () => on;

export async function loadServerAiSwitch(): Promise<boolean> {
  try {
    const { data, error } = await supabase.from('site_settings').select('value').eq('key', 'server_ai_on').maybeSingle();
    if (error) return on;
    const next = data?.value === true;
    if (next !== on) {
      on = next;
      try {
        localStorage.setItem(KEY, next ? 'on' : 'off');
      } catch {
        /* private mode */
      }
      window.dispatchEvent(new Event(SERVER_AI_CHANGED));
    }
  } catch {
    /* offline: keep the last known state */
  }
  return on;
}

/** re-renders when the switch changes; checks again when the app comes back to the front */
export function useServerAiSwitch(): boolean {
  const [v, setV] = useState(on);
  useEffect(() => {
    const sync = () => setV(on);
    const wake = () => {
      if (document.visibilityState === 'visible') void loadServerAiSwitch();
    };
    window.addEventListener(SERVER_AI_CHANGED, sync);
    document.addEventListener('visibilitychange', wake);
    void loadServerAiSwitch().then(sync);
    return () => {
      window.removeEventListener(SERVER_AI_CHANGED, sync);
      document.removeEventListener('visibilitychange', wake);
    };
  }, []);
  return v;
}
