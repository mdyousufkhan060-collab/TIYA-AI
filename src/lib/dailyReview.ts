/**
 * LOCKED (owner MD YOUSUF KHAN, Dec 6 2026 17:57): "সব চেক করো / আজকের রিভিউ দাও / ব্যবসার অবস্থা কী" → ROSE gathers the REAL
 * numbers (shop orders today + 7 days, new orders waiting, ads today + 7 days) — read only — and answers with the method
 * in roseFiles/dailyReview.ts. Business users + admin. Own file; used by App.tsx (typed) and usePremiumVoice.ts (voice).
 */
import { runShopTool } from './shopTool';
import { adsAnswer } from './adsIntent';
import { DAILY_REVIEW } from '../utils/roseFiles/dailyReview';

const ASK = /রিভিউ দাও|রিভিউ কর|সব চেক|সবকিছু চেক|সব কিছু চেক|আজকের অবস্থা|ব্যবসার অবস্থা|ব্যবসা কেমন|দিনের হিসাব|আজকের হিসাব|ডেইলি রিপোর্ট|daily report|business review|অর্ডার আর অ্যাড|অ্যাড আর অর্ডার|অর্ডার ও অ্যাড/i;

export function isReviewAsk(text: string): boolean {
  const t = String(text || '');
  return ASK.test(t) && !/কীভাবে|কিভাবে|কেমনে/.test(t);
}

/** the review method + the real data, as one system message (kept under the server's 12k limit) */
export async function reviewContext(): Promise<string> {
  const safe = <T,>(p: Promise<T>) => p.catch(() => null);
  const [today, week, waiting, adsToday, adsWeek] = await Promise.all([
    safe(runShopTool({ action: 'summary', days: 1 })),
    safe(runShopTool({ action: 'summary', days: 7 })),
    safe(runShopTool({ action: 'list_orders', status: 'new' })),
    safe(adsAnswer({ days: 1, run: false })),
    safe(adsAnswer({ days: 7, run: false })),
  ]);
  const shop = (r: any) => (r && r.ok !== false ? JSON.stringify({ shop: r.shop, period: r.period, orders: r.orders, sales: r.sales, new_waiting: r.new_orders_waiting, low_stock: r.low_stock, website: r.website }) : 'no shop data');
  const data = [
    'REAL DATA (read just now):',
    `SHOP TODAY: ${shop(today)}`,
    `SHOP 7 DAYS: ${shop(week)}`,
    `NEW ORDERS WAITING: ${Array.isArray((waiting as any)?.orders) ? ((waiting as any).orders.join(' | ') || 'none') : 'no data'}`,
    `ADS TODAY: ${adsToday || 'no data'}`,
    `ADS 7 DAYS: ${adsWeek || 'no data'}`,
  ].join('\n');
  return `${DAILY_REVIEW}\n\n${data}`.slice(0, 11800);
}
