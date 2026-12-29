import { useEffect, useRef } from 'react';
import type { TiyaSettings } from '../types/tiya';

/**
 * 🔒 Dec 29 2026 17:19 (owner MD YOUSUF KHAN: "যার যার জিমেইলে কী না দেওয়া পর্যন্ত কাজ করবে না … ওদের এখানে জিরো দেখাবে, নতুন করে দিতে হবে ওদের জিমেইল দিয়ে").
 * An own free key (Settings › CONNECTIONS) belongs to ONE Gmail. It used to stay on the phone / PC when another Gmail signed in there: a manager or
 * moderator then saw READY, talked on the owner's key, and useShopKeySync could even copy it to that other Gmail. Now, when another Gmail signs in,
 * CONNECTIONS is empty for it; the first person's key waits under his own name on this device and is back when he signs in again.
 * Must stand BEFORE useShopKeySync in App.tsx. Own file; no key leaves the device here.
 */
const TAG = 'rose_key_owner', SLOT = 'rose_own_keys_';
type Keys = Pick<TiyaSettings, 'apiKey' | 'connectionStatus' | 'connectionMessage'> & { conns: TiyaSettings['providerConnections'] };
const get = (k: string) => { try { return localStorage.getItem(k); } catch { return null; } };
const put = (k: string, v: string) => { try { localStorage.setItem(k, v); } catch { /* private mode */ } };
const none = (c: TiyaSettings['providerConnections']) => Object.fromEntries(Object.keys(c).map((k) => [k, { apiKey: '', status: 'untested', message: '' }])) as unknown as TiyaSettings['providerConnections'];
const has = (s: Pick<TiyaSettings, 'apiKey' | 'providerConnections'>) => Boolean((s.apiKey || '').trim() || Object.values(s.providerConnections || {}).some((x) => (x?.apiKey || '').trim()));
const pack = (s: TiyaSettings): string => JSON.stringify({ apiKey: s.apiKey, connectionStatus: s.connectionStatus, connectionMessage: s.connectionMessage, conns: s.providerConnections } satisfies Keys);

/** a key from before this rule has no name on it: useShopKeySync left a short print of the key under the Gmail it was sent for */
async function whose(s: TiyaSettings, uid: string): Promise<string | null> {
  try {
    const t = `${(s.apiKey || '').trim()}|${(s.providerConnections?.groq?.apiKey || '').trim()}`;
    const fp = Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t)))).slice(0, 8).map((x) => x.toString(16).padStart(2, '0')).join('');
    if (localStorage.getItem('rose_shopkey2_' + uid) === fp) return uid;
    for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i) || ''; if (k.startsWith('rose_shopkey2_') && localStorage.getItem(k) === fp) return k.slice(14); }
  } catch { /* not readable */ }
  return null;
}

export function useKeyOwner(userId: string | null | undefined, settings: TiyaSettings, update: (p: Partial<TiyaSettings>) => void) {
  const now = useRef(settings); now.current = settings;
  const ready = useRef('');
  useEffect(() => {
    if (!userId) { ready.current = ''; return; }
    let gone = false;
    void (async () => {
      const s = now.current;
      const owner = get(TAG) || (has(s) ? (await whose(s, userId)) || userId : userId);
      if (gone) return;
      if (owner !== userId) {
        if (has(s)) put(SLOT + owner, pack(s));
        let mine: Keys | null = null;
        try { mine = JSON.parse(get(SLOT + userId) || 'null') as Keys | null; } catch { mine = null; }
        update(mine ? { apiKey: mine.apiKey || '', connectionStatus: mine.connectionStatus, connectionMessage: mine.connectionMessage, providerConnections: { ...none(s.providerConnections), ...mine.conns } }
          : { apiKey: '', connectionStatus: 'untested', connectionMessage: '', providerConnections: none(s.providerConnections) });
      }
      put(TAG, userId);
      window.setTimeout(() => { if (!gone) ready.current = userId; }, 0);
    })();
    return () => { gone = true; ready.current = ''; };
  }, [userId, update]);
  // what this Gmail writes in CONNECTIONS (or takes out) is kept under its own name
  const { apiKey, connectionStatus, providerConnections } = settings;
  useEffect(() => { if (userId && ready.current === userId && get(TAG) === userId) put(SLOT + userId, pack(now.current)); }, [userId, apiKey, connectionStatus, providerConnections]);
}
