/**
 * LOCKED (owner, Nov 29 2026 3:05 PM): ONE shop's ADMIN PANEL look, made by ROSE in Admin → 13 SITE STUDIO.
 * stores.admin_studio (live) / admin_studio_draft (only the ROSE admin sees it). Only the bar list changes:
 * order, name, icon, colour, hide. What a bar does inside and who may open it (staff rules) never change here.
 * Used by StorePanel (the same WEBSITE ADMIN in ROSE, on the website and in the demos) and by the studio preview.
 * Its own file, so nothing else changes it.
 */
export type AdminBarLook = { title?: string; icon?: string; color?: string; hide?: boolean };
export type AdminStudio = { bars?: Record<string, AdminBarLook>; order?: string[] };
export type AdminBar = [boolean, string, string, string, string, string];

/** every bar of the shop admin: key, name, icon, colour (the order the owner sees by default) */
export const ADMIN_BARS: Array<[string, string, string, string]> = [
  ['dashboard', 'DASHBOARD', '📊', '#1d4ed8'], ['plan', 'PLAN & PAYMENT', '⭐', '#f59e0b'], ['orders', 'ORDERS', '🧾', '#7c3aed'],
  ['shield', 'ORDER SHIELD', '🛡️', '#dc2626'], ['products', 'PRODUCTS', '📦', '#0d9488'], ['categories', 'CATEGORIES', '🗂️', '#ca8a04'],
  ['banners', 'BANNERS', '🖼️', '#db2777'], ['design', 'DESIGN & COLOUR', '🎨', '#db2777'], ['customers', 'CUSTOMERS', '👥', '#2563eb'], ['offers', 'OFFERS & COUPONS', '🏷️', '#ea580c'],
  ['reviews', 'REVIEWS', '⭐', '#eab308'], ['chat', 'LIVE CHAT', '💬', '#059669'], ['autopilot', 'AUTO-PILOT', '🤖', '#be185d'],
  ['payments', 'ACCOUNTS', '💳', '#4f46e5'], ['delivery', 'DELIVERY & COURIER', '🚚', '#b45309'], ['print', 'INVOICE & STICKER', '🏷️', '#e11d48'],
  ['pixels', 'TRACKING & PIXELS', '📈', '#0284c7'], ['seo', 'SEO', '🔍', '#16a34a'], ['staff', 'STAFF', '👤', '#9333ea'],
  ['domain', 'DOMAIN', '🌐', '#0891b2'], ['reports', 'REPORTS', '📑', '#64748b'],
];

const hex = (v?: string) => (/^#[0-9a-f]{3}([0-9a-f]{3})?$/i.test(v || '') ? v! : '');

/** the shop's bars with its own look on top (dashboard can never be hidden, so the admin always opens) */
export function applyAdminStudio(bars: AdminBar[], st: AdminStudio | null | undefined): AdminBar[] {
  if (!st || typeof st !== 'object') return bars;
  const look = st.bars && typeof st.bars === 'object' ? st.bars : {};
  let out = bars
    .filter((b) => b[1] === 'dashboard' || !look[b[1]]?.hide)
    .map((b) => {
      const l = look[b[1]];
      if (!l) return b;
      const title = typeof l.title === 'string' && l.title.trim() ? l.title.replace(/[<>{}]/g, '').trim().toUpperCase().slice(0, 32) : b[2];
      const icon = typeof l.icon === 'string' && l.icon.trim() ? [...l.icon.trim()].slice(0, 2).join('') : b[3];
      return [b[0], b[1], title, icon, hex(l.color) || b[4], b[5]] as AdminBar;
    });
  if (Array.isArray(st.order) && st.order.length) {
    const pos = (k: string) => {
      const i = st.order!.indexOf(k);
      return i < 0 ? 1000 + bars.findIndex((b) => b[1] === k) : i;
    };
    out = [...out].sort((a, b) => pos(a[1]) - pos(b[1]));
  }
  return out;
}
