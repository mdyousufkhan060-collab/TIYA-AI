/**
 * 🔒 Dec 26 2026 10:11 (owner: sign in inside the video editor): /app?open=edit = he came from the editor's ME page to sign in.
 * After the sign-in (or at once if he is signed in already) he goes back to that page. The wish lives 15 minutes on this device. Own file; main.tsx imports it.
 */
import { supabase } from './supabase';

const K = 'mrbd_edit_return';
try {
  const q = new URLSearchParams(window.location.search);
  if (q.get('open') === 'edit') { window.localStorage.setItem(K, String(Date.now())); window.history.replaceState(null, '', window.location.pathname + window.location.hash); }
  if (Date.now() - Number(window.localStorage.getItem(K) || 0) < 15 * 60 * 1000) {
    supabase.auth.onAuthStateChange((_e, s) => {
      if (!s?.user || !window.localStorage.getItem(K)) return;
      window.localStorage.removeItem(K);
      window.location.replace('/edit/#me');
    });
  } else window.localStorage.removeItem(K);
} catch { /* no storage: he simply stays in ROSE */ }
