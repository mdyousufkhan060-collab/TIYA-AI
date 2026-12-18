/**
 * Dec 18 2026 (owner OK, Business-menu-mockup): MY WEBSITE shows only for a user who has joined his OWN other website
 * (ext_sites via my_ext_sites, or a store admin key in store_admin_links — both read under the owner's own RLS).
 * Remembered in localStorage `rose_other_site` so the menu does not jump; checked again on open and when the window
 * gets focus (after connecting on the CONNECT page the bar appears by itself). Own file.
 */
import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';

const KEY = 'rose_other_site';
const read = () => { try { return localStorage.getItem(KEY) === '1'; } catch { return false; } };

export function useOtherSite(enabled = true): boolean {
  const [on, setOn] = useState<boolean>(read);
  useEffect(() => {
    if (!enabled) return;
    let gone = false;
    const check = async () => {
      const [a, b] = await Promise.all([
        supabase.rpc('my_ext_sites'),
        supabase.from('store_admin_links').select('id', { count: 'exact', head: true }),
      ]);
      if (gone) return;
      if (a.error && b.error) return; // offline: keep the last answer
      const has = (Array.isArray(a.data) && a.data.length > 0) || (b.count || 0) > 0;
      setOn(has);
      try { localStorage.setItem(KEY, has ? '1' : '0'); } catch { /* ignore */ }
    };
    void check();
    const onFocus = () => void check();
    window.addEventListener('focus', onFocus);
    return () => { gone = true; window.removeEventListener('focus', onFocus); };
  }, [enabled]);
  return on;
}
