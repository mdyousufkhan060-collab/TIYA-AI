import { useEffect, useRef } from 'react';
import { supabase } from '../lib/supabase';

/**
 * 🔒 Dec 14 2026 21:10 (owner MD YOUSUF KHAN: "যারা কি দিবে… অটোমেটিক যেন সার্ভারে চলে যায়"): a shop owner's own free
 * key from Settings › CONNECTIONS (Gemini, and Groq if any) is copied to the server by itself, so MIRA answers that
 * owner's website chat with it even when the phone is off. No button, no question. The server keeps it in Supabase Vault
 * (set_my_shop_ai_key: only owners of a shop/business, nobody can read it back). Sent only when the key changes; an empty
 * key clears it. The key itself is never written to localStorage here — only a short fingerprint. Own file.
 */
async function print(t: string): Promise<string> {
  try {
    const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t));
    return Array.from(new Uint8Array(b)).slice(0, 8).map((x) => x.toString(16).padStart(2, '0')).join('');
  } catch {
    return String(t.length);
  }
}

export function useShopKeySync(userId?: string | null, gemini?: string, groq?: string) {
  /* 🔒 Jan 2 2027 18:14 (owner: "কি গুলো সরে গেছে"): an EMPTY box may clear the server's key only when this same Gmail really had a key here a moment ago and took it out.
     Signing in on another app or phone (where no key was ever pasted) used to clear it, and MIRA then answered nobody. */
  const had = useRef('');
  useEffect(() => {
    if (!userId) { had.current = ''; return; }
    const g = String(gemini || '').trim();
    const q = String(groq || '').trim();
    const slot = `rose_shopkey2_${userId}`; // 🔒 Dec 27 2026: sent once more, the server threw Google's new AQ. keys away before
    let stop = false;
    const t = window.setTimeout(async () => {
      if (!stop && (g || q)) had.current = userId;
      const fp = await print(`${g}|${q}`);
      let old: string | null = null;
      try { old = localStorage.getItem(slot); } catch { /* private mode */ }
      if (stop || old === fp) return;
      if (!g && !q && (old === null || had.current !== userId)) return; // never had a key here: nothing to clear
      const { data, error } = await supabase.rpc('set_my_shop_ai_key', { p_gemini: g, p_groq: q });
      // not a shop owner yet (false) → try again next time, so a new shop gets the key by itself
      if (!error && (data === true || (!g && !q))) { try { localStorage.setItem(slot, fp); } catch { /* ignore */ } }
    }, 4000); // wait until typing in CONNECTIONS has finished
    return () => { stop = true; window.clearTimeout(t); };
  }, [userId, gemini, groq]);
}
