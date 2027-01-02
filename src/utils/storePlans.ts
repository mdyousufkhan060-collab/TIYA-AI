/** ROSE Store Builder plans (separate from ROSE text / voice credits). */
export type StorePlanId = 'trial' | 'starter' | 'pro' | 'business';

// LOCKED (owner, Nov 28 2026 8:36 PM): website plans with ROSE. Do not change unless the owner asks.
//   🔒 Dec 25 2026 09:28 (owner): the names are 1 SHOP / 3 SHOPS — the old ones sounded like ROSE's own plans.
//   1 SHOP ('starter'): 1m 1,500 · 3m 4,200 · 6m 7,800 · 9m 11,250 · 12m 14,400 Tk (Dec 14 2026, owner OK).
//   3 SHOPS ('business'): twice the 1 SHOP price; only this plan can change the website design.
//   Free trial: 7 days (before Jan 2 2027: 15). A bought plan starts on the day it is bought (unused trial days are not added).
//   'pro' stays only for older accounts and the LIFETIME website; it is not sold any more.
export const STORE_PLANS: Record<
  StorePlanId,
  { label: string; monthly: number; stores: number; products: number; storageGb: number; staff: number; aiChats: number; ownDomain: boolean }
> = {
  trial: { label: '7-DAY FREE TRIAL', monthly: 0, stores: 1, products: 50, storageGb: 1, staff: 0, aiChats: 100, ownDomain: false },
  starter: { label: '1 SHOP', monthly: 1500, stores: 1, products: 100000, storageGb: 10, staff: 3, aiChats: 3000, ownDomain: true },
  pro: { label: 'PRO', monthly: 1999, stores: 1, products: 100000, storageGb: 10, staff: 3, aiChats: 3000, ownDomain: true },
  business: { label: '3 SHOPS', monthly: 3000, stores: 3, products: 100000, storageGb: 25, staff: 10, aiChats: 10000, ownDomain: true },
};

/** Plans that can be bought now (in this order). */
export const SELL_PLANS: StorePlanId[] = ['starter', 'business'];
export const TRIAL_DAYS = 7;
export const BUSINESS_EXTRA = 1500;

/** Months you can buy and the discount for each (worked out against 1,500 Tk a month). */
export const STORE_DURATIONS: Array<{ months: number; off: number }> = [
  { months: 3, off: 7 }, // Dec 14 2026 new prices
  { months: 6, off: 13 },
  { months: 9, off: 17 },
  { months: 12, off: 20 },
  { months: 1, off: 0 }, // 🔒 Jan 2 2027 (owner): 3 months first, 1 month last
];

/** Built-in totals (the live ones come from the database table store_plan_totals). */
export const STORE_TOTALS: Record<string, number> = {
  'starter:1': 1500, 'starter:3': 4200, 'starter:6': 7800, 'starter:9': 11250, 'starter:12': 14400,
  'business:1': 3000, 'business:3': 8400, 'business:6': 15600, 'business:9': 22500, 'business:12': 28800,
};

export function storePrice(plan: StorePlanId, months: number): number {
  return STORE_TOTALS[`${plan}:${months}`] ?? 0;
}

export const DOMAIN_PRICES = [
  { tld: '.com', sell: 1500, note: 'Owner Jan 1 2027: 1,000 to 1,500 Tk. Our cost about 1,250-1,750 Tk / year' },
  { tld: '.com.bd', sell: 1500, note: 'BTCL: 700 Tk new, 1,020 Tk renewal' },
  { tld: '.bd', sell: 2200, note: 'BTCL: 1,280 Tk new, 1,600 Tk renewal' },
];

export const tk = (n: number) => `${Math.round(n).toLocaleString('en-IN')} Tk`;
