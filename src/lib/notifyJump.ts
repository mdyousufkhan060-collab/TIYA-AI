/**
 * 🔒 BELL TAP → THE RIGHT PLACE (owner MD YOUSUF KHAN OK, Dec 14 2026 10:41). Own file.
 * Tapping a bell item opens the page it is about: a new order → shop admin › ORDERS with that order found;
 * a message (WhatsApp / Page / Email / website chat) → shop admin › INBOX with that message open (MIRA's reply under it).
 * Only these fixed shapes are read; a bell item never opens an outside link.
 */
import type { NotificationItem } from '../types/tiya';

export type Jump = { tab: 'orders' | 'inbox'; find?: string; open?: string } | null;

export function jumpOf(n: Pick<NotificationItem, 'title' | 'body'> & { link?: string | null }): Jump {
  const link = String(n.link || '');
  const m = link.match(/^inbox:([0-9a-f-]{36})$/i);
  if (m) return { tab: 'inbox', open: m[1] };
  const title = String(n.title || '');
  const o = title.match(/New order #(\d{1,9})/i);
  if (o) return { tab: 'orders', find: o[1] };
  if (/^New chat ·|^💬/.test(title)) return { tab: 'inbox' };
  return null;
}

/** open it: the shop admin bar first, then the order search / the message */
export function doJump(j: NonNullable<Jump>, openStoreTab: (tab: string) => void): void {
  try {
    if (j.open) sessionStorage.setItem('rose_inbox_open', j.open);
  } catch { /* storage blocked: the INBOX still opens */ }
  openStoreTab(j.tab);
  window.setTimeout(() => {
    if (j.tab === 'orders' && j.find) window.dispatchEvent(new CustomEvent('rose-store-tab', { detail: 'orders:' + j.find }));
    if (j.tab === 'inbox' && j.open) window.dispatchEvent(new CustomEvent('rose-inbox-open', { detail: j.open }));
  }, 700);
}
