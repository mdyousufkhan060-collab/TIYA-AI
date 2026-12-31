/**
 * 🔒 Dec 27 2026 (owner MD YOUSUF KHAN OK 15:07, mockup 1-YEAR-OFFER): the 1-YEAR OFFER, one place for every page.
 * The server decides (year_offer_now, store_plan_totals_now): on / off, until when, the amounts. Nothing is worked out here.
 * When it is off or cannot be read, everything looks and costs as before. Own file. Note: docs/work-notes/2026-12-27-year-offer.md
 */
import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { DOMAIN_PRICES } from './storePlans';

/** the domain is a thing of its own (owner, Dec 27 2026 15:27): its own price, free with this offer for the first year */
export const DOMAIN_TK = DOMAIN_PRICES.find((d) => d.tld === '.com')?.sell || 1500;
export type OfferPlan = { full: number; was: number; now: number };
export type YearOffer = { on: boolean; pct: number; days: number; ends_at: string; held: boolean; plans: Record<string, OfferPlan> };
type TotalRow = { plan: string; months: number; price: number };

/** the price of every plan and length as the server takes it now (offer included); the normal table if that cannot be read */
export async function planTotals(): Promise<{ data: TotalRow[] | null }> {
  const a = await supabase.from('store_plan_totals_now').select('plan,months,price');
  if (!a.error && a.data?.length) return { data: a.data as TotalRow[] };
  const b = await supabase.from('store_plan_totals').select('plan,months,price');
  return { data: (b.data as TotalRow[]) || null };
}

export async function readOffer(): Promise<YearOffer | null> {
  const { data, error } = await supabase.rpc('year_offer_now');
  const o = data as YearOffer | null;
  return !error && o?.on && o.plans?.starter && new Date(o.ends_at).getTime() > Date.now() ? o : null;
}

/** runs cb once, a moment after the offer's last second (a page left open goes back to the normal prices by itself). Returns the clean-up. */
export function onOfferEnd(cb: () => void): () => void {
  let t = 0, on = true;
  void readOffer().then((o) => { if (on && o) t = window.setTimeout(cb, Math.min(2 ** 31 - 1, new Date(o.ends_at).getTime() - Date.now() + 1500)); });
  return () => { on = false; window.clearTimeout(t); };
}

/** the running offer, or null. It goes away by itself when the time is over, also on a page that stays open. */
export function useYearOffer(): YearOffer | null {
  const [o, setO] = useState<YearOffer | null>(null);
  useEffect(() => {
    let on = true, t = 0;
    void readOffer().then((x) => {
      if (!on) return;
      setO(x);
      if (x) t = window.setTimeout(() => setO(null), Math.min(2 ** 31 - 1, new Date(x.ends_at).getTime() - Date.now()));
    });
    return () => { on = false; window.clearTimeout(t); };
  }, []);
  return o;
}

export const bnDigits = (n: number) => Math.round(n).toLocaleString('en-US').replace(/\d/g, (d) => '০১২৩৪৫৬৭৮৯'[+d]);
const MON = ['জানুয়ারি', 'ফেব্রুয়ারি', 'মার্চ', 'এপ্রিল', 'মে', 'জুন', 'জুলাই', 'আগস্ট', 'সেপ্টেম্বর', 'অক্টোবর', 'নভেম্বর', 'ডিসেম্বর'];
/** the last day in Bangladesh, e.g. "১০ জানুয়ারি" */
export const lastDay = (iso: string) => {
  const d = new Date(new Date(iso).getTime() - 1000 + 6 * 3600e3);
  return `${bnDigits(d.getUTCDate())} ${MON[d.getUTCMonth()]}`;
};
