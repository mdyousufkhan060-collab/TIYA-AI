/**
 * 🔒 Dec 18 2026 (owner MD YOUSUF KHAN: "যখন আমাকে এই ইনফরমেশনটা দিবে তখন অটোমেটিক ভাসবে… যেভাবে আগে দেখাইতো"):
 * when IRIS has NEW agent-upgrade proposals the owner has not seen yet, IRIS comes by himself — the same entrance and big
 * floating stage as when ROSE calls him — and the AGENT UPGRADES panel is already open on the right (AgentUpgrades.tsx).
 * Once per new batch (the ids seen are kept on this device), a few seconds after the app opens. Owner only (IrisButton).
 */
import { supabase } from '../../lib/supabase';

const KEY = 'iris-upgrades-seen';
export function floatUpgradesIfNew(): () => void {
  const t = window.setTimeout(() => {
    void supabase.from('agent_upgrades').select('id').eq('status', 'new').gte('created_at', new Date(Date.now() - 2 * 86400000).toISOString()).limit(10).then(({ data }) => {
      const ids = (data || []).map((x: { id: string }) => x.id);
      if (!ids.length) return;
      let seen: string[] = [];
      try { seen = JSON.parse(localStorage.getItem(KEY) || '[]'); } catch { seen = []; }
      if (ids.every((id) => seen.includes(id))) return;
      if ((window as unknown as { __roseVoiceOn?: boolean }).__roseVoiceOn) return; // 🔒 Dec 26 2026: never in the middle of a talk
      try { localStorage.setItem(KEY, JSON.stringify([...new Set([...seen, ...ids])].slice(-60))); } catch { /* private mode */ }
      window.dispatchEvent(new Event('iris-call'));
    });
  }, 4000);
  return () => window.clearTimeout(t);
}
