/**
 * INBOX · phone side (Dec 7 2026, owner OK rose_business_inbox_mockup). Its own file.
 * The ROSE Android app (ROSE 39+) keeps the messages of the WhatsApp Business app and the Meta Business Suite app
 * (never personal WhatsApp / Messenger / SMS) in a small queue on the phone. This takes that queue every minute while
 * ROSE is open and saves it for the business (inbox_add_many — Business users only; others get nothing saved).
 */
import { supabase } from './supabase';

type Item = { channel: string; who: string; text: string; time: number };

async function takeQueue(): Promise<Item[]> {
  const nat = typeof window !== 'undefined' ? window.TiyaNative : undefined;
  if (!nat?.run) return [];
  try {
    const raw = await nat.run(JSON.stringify({ action: 'biz_inbox_take' }));
    const r = typeof raw === 'string' ? JSON.parse(raw) : raw;
    return Array.isArray((r as { items?: unknown }).items) ? ((r as { items: Item[] }).items) : [];
  } catch {
    return [];
  }
}

export function startBizInboxSync(): () => void {
  if (typeof window === 'undefined' || !window.TiyaNative?.run) return () => undefined;
  let busy = false;
  const tick = async () => {
    if (busy) return;
    busy = true;
    try {
      const items = await takeQueue();
      if (items.length) await supabase.rpc('inbox_add_many', { p_items: items });
    } finally {
      busy = false;
    }
  };
  void tick();
  const t = window.setInterval(() => void tick(), 60000);
  const vis = () => { if (document.visibilityState === 'visible') void tick(); };
  document.addEventListener('visibilitychange', vis);
  return () => { window.clearInterval(t); document.removeEventListener('visibilitychange', vis); };
}
