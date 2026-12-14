/**
 * 🔒 PHONE PUSH · page side (owner MD YOUSUF KHAN OK, Dec 14 2026 — step 4, ROSE 59+). Own file.
 * On the ROSE Android app: the phone's key is registered for the signed-in user (push_register; only its hash is kept),
 * so the phone can show new orders / messages while ROSE is closed (ShopPush.kt). A tapped notification opens the page
 * it is about through lib/notifyJump.ts. Older apps without push_key simply skip this.
 */
import { supabase } from './supabase';
import { doJump, jumpOf } from './notifyJump';

type Nat = { run: (a: string) => unknown };
const nat = (): Nat | null => (typeof window !== 'undefined' && (window as unknown as { TiyaNative?: Nat }).TiyaNative?.run ? (window as unknown as { TiyaNative: Nat }).TiyaNative : null);
const call = async (a: Record<string, unknown>): Promise<Record<string, unknown>> => {
  const n = nat();
  if (!n) return {};
  try { const raw = await n.run(JSON.stringify(a)); return (typeof raw === 'string' ? JSON.parse(raw || '{}') : (raw || {})) as Record<string, unknown>; } catch { return {}; }
};

export function startPushBridge(userId: string, open: (args: Record<string, string>) => void): () => void {
  if (!nat()) return () => undefined;
  void (async () => {
    const r = await call({ action: 'push_key' });
    const key = String(r.key || '');
    if (key.length < 32) return; // an older ROSE app: no phone push
    const mark = `rose_push_reg_${userId}`;
    try { if (localStorage.getItem(mark) === key.slice(0, 12)) return; } catch { /* register again */ }
    const { data } = await supabase.rpc('push_register', { p_key: key });
    if (data === true) { try { localStorage.setItem(mark, key.slice(0, 12)); } catch { /* ignore */ } }
  })();
  const take = async () => {
    const r = await call({ action: 'push_jump_take' });
    const j = r.jump as { title?: string; link?: string } | null | undefined;
    if (!j || !j.title) return;
    const to = jumpOf({ title: j.title, body: '', link: j.link || null });
    if (to) void doJump(to, open);
  };
  void take();
  const on = () => void take();
  const vis = () => { if (document.visibilityState === 'visible') void take(); };
  window.addEventListener('rose-push-jump', on);
  document.addEventListener('visibilitychange', vis);
  return () => { window.removeEventListener('rose-push-jump', on); document.removeEventListener('visibilitychange', vis); };
}
