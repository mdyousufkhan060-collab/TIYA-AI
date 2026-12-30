/** 🔒 Dec 30 2026 (owner OK): once a day, the signed-in person's browser number goes to our server, which looks in OUR visit book where they first came from (i_came_from). Nothing else is sent. */
import { supabase } from './supabase';
export function tellCameFrom(): void {
  try {
    const v = localStorage.getItem('rose_site_vid'), k = 'rose_came_told', today = new Date().toISOString().slice(0, 10);
    if (!v || localStorage.getItem(k) === today) return;
    void supabase.rpc('i_came_from', { p_visitor: v }).then(({ error }) => { if (!error) try { localStorage.setItem(k, today); } catch { /* ignore */ } }, () => undefined);
  } catch { /* never break the app */ }
}
