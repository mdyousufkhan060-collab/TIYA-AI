import { supabase } from '../../lib/supabase';
import { planTotals, readOffer, type YearOffer } from '../yearOffer'; // 🔒 Dec 27 2026: 1-YEAR OFFER

/**
 * LIVE PRICES for ROSE's files: read from the database (admin 3.2 AI CREDIT PACKAGES and 2.3 SIGN-UPS, PLANS & ACCESS),
 * so when the admin changes a price, ROSE's files say the new price by themselves. Refreshed every 10 minutes.
 */
export type PremiumRow = { name: string; price: number; months: number; text: number; voice: number; tokens?: number };
export type LivePrices = { premium: PremiumRow[]; store: Record<string, number>; offer?: YearOffer | null };

const DEFAULTS: LivePrices = {
  premium: [
    { name: 'Basic', price: 359, months: 1, text: 0, voice: 0, tokens: 2500 },
    { name: 'Pro', price: 839, months: 1, text: 0, voice: 0, tokens: 6000 },
    { name: 'Premium', price: 1679, months: 1, text: 0, voice: 0, tokens: 12000 },
    { name: 'Mini top-up', price: 119, months: 1, text: 0, voice: 0, tokens: 790 },
    { name: 'Top-up', price: 159, months: 1, text: 0, voice: 0, tokens: 1000 },
  ],
  store: {
    starter: 1500, pro: 1999, business: 3000, lifetime: 26000,
    'starter:1': 1500, 'starter:3': 4200, 'starter:6': 7800, 'starter:9': 11250, 'starter:12': 14400,
    'business:1': 3000, 'business:3': 8400, 'business:6': 15600, 'business:9': 22500, 'business:12': 28800,
  },
};
let cache: LivePrices = DEFAULTS;
let at = 0;
let loading: Promise<void> | null = null;

export async function refreshLivePrices(): Promise<void> {
  if (loading) return loading;
  const run = (async () => {
    try {
      const [p, s, t, offer] = await Promise.all([
        supabase.from('premium_plans').select('name,price_bdt,months,text_credits,voice_credits,tokens,is_active,sort').eq('is_active', true).order('sort'),
        supabase.from('store_plan_prices').select('plan,monthly'),
        planTotals(),
        readOffer().catch(() => null),
      ]);
      const prem = ((p.data as Array<Record<string, unknown>>) || []).map((r) => ({
        name: String(r.name), price: Number(r.price_bdt), months: Number(r.months) || 1, text: Number(r.text_credits) || 0, voice: Number(r.voice_credits) || 0, tokens: r.tokens == null ? undefined : Number(r.tokens),
      }));
      const store: Record<string, number> = { ...DEFAULTS.store };
      for (const r of (s.data as Array<{ plan: string; monthly: number }>) || []) store[r.plan] = Number(r.monthly);
      for (const r of (t.data as Array<{ plan: string; months: number; price: number }>) || []) store[`${r.plan}:${r.months}`] = Number(r.price);
      cache = { premium: prem.length ? prem : DEFAULTS.premium, store, offer };
      at = Date.now();
    } catch {
      /* keep the last known prices */
    }
  })();
  loading = run; // 🔒 Dec 31 2026 13:50: set free AFTER it is kept; a first try that failed at once left "loading" on for ever and the running offer was never read (exam 17)
  void run.then(() => { if (loading === run) loading = null; });
  return run;
}

/** The prices ROSE uses now (starts a background refresh when older than 10 minutes). */
export function livePrices(): LivePrices {
  const o = cache.offer; // the offer's last second has passed → the normal 12-month price at once, then a fresh read
  if (o && new Date(o.ends_at).getTime() <= Date.now()) {
    cache = { ...cache, offer: null, store: { ...cache.store, ...Object.fromEntries(Object.entries(o.plans).map(([k, p]) => [`${k}:12`, p.was])) } };
    at = 0;
  }
  if (Date.now() - at > 10 * 60 * 1000) void refreshLivePrices();
  return cache;
}

export const taka = (n: number) => `${Math.round(n).toLocaleString('en-IN')} Tk`;
