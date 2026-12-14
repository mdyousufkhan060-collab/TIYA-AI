/**
 * 🔒 BELL TAP → THE RIGHT PLACE (owner MD YOUSUF KHAN OK, Dec 14 2026 10:41). Own file.
 * Tapping a bell item opens the page it is about: a new order → shop admin › ORDERS with that order found;
 * a message (WhatsApp / Page / Email / website chat) → shop admin › INBOX with that message open (MIRA's reply under it).
 * Only these fixed shapes are read; a bell item never opens an outside link.
 */
import type { NotificationItem } from '../types/tiya';
import { supabase } from './supabase';

export type Jump = { tab: 'orders' | 'inbox' | 'dashboard'; find?: string; open?: string } | null;

export function jumpOf(n: Pick<NotificationItem, 'title' | 'body'> & { link?: string | null }): Jump {
  const link = String(n.link || '');
  if (link === 'renew') return { tab: 'dashboard' }; // 🔒 Dec 14 2026: website plan ending → the shop admin (RENEW line on top)
  const m = link.match(/^inbox:([0-9a-f-]{36})$/i);
  if (m) return { tab: 'inbox', open: m[1] };
  const title = String(n.title || '');
  const o = title.match(/New order #(\d{1,9})/i);
  if (o) return { tab: 'orders', find: o[1] };
  if (/^New chat ·|^💬/.test(title)) return { tab: 'inbox' };
  return null;
}

/** open it: the shop admin bar first (or, for a Business user with no shop, WORKSPACE › INBOX / ORDERS), then the order / message */
export async function doJump(j: NonNullable<Jump>, open: (args: Record<string, string>) => void): Promise<void> {
  try {
    if (j.open) sessionStorage.setItem('rose_inbox_open', j.open);
  } catch { /* storage blocked: the INBOX still opens */ }
  let shop = true;
  try {
    const { data: u } = await supabase.auth.getUser();
    const { data } = await supabase.from('stores').select('id').eq('owner_id', u.user?.id || '').limit(1);
    shop = Boolean((data as unknown[] | null)?.length);
  } catch { /* keep the shop path */ }
  if (shop) open({ action: 'open', store_tab: j.tab });
  else if (j.tab !== 'dashboard') open({ action: 'open', page: 'workspace', subpage: j.tab === 'inbox' ? 'biz_inbox' : 'orders' });
  window.setTimeout(() => {
    if (shop && j.tab === 'orders' && j.find) window.dispatchEvent(new CustomEvent('rose-store-tab', { detail: 'orders:' + j.find }));
    if (j.tab === 'inbox' && j.open) window.dispatchEvent(new CustomEvent('rose-inbox-open', { detail: j.open }));
  }, 700);
}
