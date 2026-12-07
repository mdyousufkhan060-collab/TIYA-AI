import { supabase } from '../../lib/supabase';

/**
 * LIVE PRICES for ROSE's files: read from the database (admin 04 PLANS & PRICES > 4.1 AI CREDIT PACKAGES and 04 PLANS & PRICES > 4.2 WEBSITE PLANS & ACCESS),
 * so when the admin changes a price, ROSE's files say the new price by themselves. Refreshed every 10 minutes.
 */
export type PremiumRow = { name: string; price: number; months: number; text: number; voice: number; tokens?: number };
export type LivePrices = { premium: PremiumRow[]; store: Record<string, number> };

const DEFAULTS: LivePrices = {
  premium: [
    { name: 'Basic', price: 299, months: 1, text: 0, voice: 0, tokens: 2500 },
    { name: 'Pro', price: 699, months: 1, text: 0, voice: 0, tokens: 6000 },
    { name: 'Premium', price: 1399, months: 1, text: 0, voice: 0, tokens: 12000 },
    { name: 'Mini top-up', price: 99, months: 1, text: 0, voice: 0, tokens: 790 },
    { name: 'Top-up', price: 129, months: 1, text: 0, voice: 0, tokens: 1000 },
  ],
  store: {
    starter: 1500, pro: 1999, business: 3000, lifetime: 26000,
    'starter:1': 1500, 'starter:3': 4000, 'starter:6': 5500, 'starter:9': 8000, 'starter:12': 10500,
    'business:1': 3000, 'business:3': 5500, 'business:6': 7000, 'business:9': 9500, 'business:12': 12000,
  },
};
let cache: LivePrices = DEFAULTS;
let at = 0;
let loading: Promise<void> | null = null;

export async function refreshLivePrices(): Promise<void> {
  if (loading) return loading;
  loading = (async () => {
    try {
      const [p, s, t] = await Promise.all([
        supabase.from('premium_plans').select('name,price_bdt,months,text_credits,voice_credits,tokens,is_active,sort').eq('is_active', true).order('sort'),
        supabase.from('store_plan_prices').select('plan,monthly'),
        supabase.from('store_plan_totals').select('plan,months,price'),
      ]);
      const prem = ((p.data as Array<Record<string, unknown>>) || []).map((r) => ({
        name: String(r.name), price: Number(r.price_bdt), months: Number(r.months) || 1, text: Number(r.text_credits) || 0, voice: Number(r.voice_credits) || 0, tokens: r.tokens == null ? undefined : Number(r.tokens),
      }));
      const store: Record<string, number> = { ...DEFAULTS.store };
      for (const r of (s.data as Array<{ plan: string; monthly: number }>) || []) store[r.plan] = Number(r.monthly);
      for (const r of (t.data as Array<{ plan: string; months: number; price: number }>) || []) store[`${r.plan}:${r.months}`] = Number(r.price);
      cache = { premium: prem.length ? prem : DEFAULTS.premium, store };
      at = Date.now();
    } catch {
      /* keep the last known prices */
    } finally {
      loading = null;
    }
  })();
  return loading;
}

/** The prices ROSE uses now (starts a background refresh when older than 10 minutes). */
export function livePrices(): LivePrices {
  if (Date.now() - at > 10 * 60 * 1000) void refreshLivePrices();
  return cache;
}

export const taka = (n: number) => `${Math.round(n).toLocaleString('en-IN')} Tk`;
