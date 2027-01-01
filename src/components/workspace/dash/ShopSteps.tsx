/**
 * 🔒 Jan 1 2027 (owner 18:52: "ওটা তুমি এড কর … স্পষ্ট বোঝা যাবে … প্রত্যেকটা দোকানে"): What They Did, on every shop's DASHBOARD.
 * How far the visitors got: came → looked at a product → put it in the cart → ordered, and one plain line about the step where most leave.
 * The numbers are the shop's own (store_visitor_stats, the same call as Visitors From; the server decides who may see them). No new call or right. Own file.
 */
import React from 'react';
import { bn, num } from './parts';
import { useBox } from './ShopCharts';

export type Steps = { visited: number; product: number; cart: number; ordered: number };
const ROWS: Array<[keyof Steps, string]> = [['visited', 'Came to the shop'], ['product', 'Looked at a product'], ['cart', 'Put in the cart'], ['ordered', 'Ordered']];

/** One line for the shop owner. Under 20 visitors nothing can be said yet. */
export function stepTip(f: Steps): string {
  if (f.visited < 20) return 'আরও কয়েকজন এলে এখানে বোঝা যাবে কোথায় ক্রেতা চলে যাচ্ছেন।';
  const of100 = (a: number, b: number) => (b ? Math.min(100, Math.round((a / b) * 100)) : 0);
  const a = of100(f.product, f.visited), b = of100(f.cart, f.product), c = of100(f.ordered, f.cart);
  if (a < 40) return `১০০ জনে ${bn(a)} জন পণ্য খুলে দেখেন। প্রথম পাতার ছবি আর অফার আরও স্পষ্ট করুন।`;
  if (b < 10) return `যারা পণ্য দেখেন, ১০০ জনে ${bn(b)} জন কার্টে নেন। ছবি, দাম আর বিবরণ একবার দেখে নিন।`;
  if (c < 40 && f.cart >= 5) return `কার্টে নিয়ে ১০০ জনে ${bn(c)} জন অর্ডার করেন। ডেলিভারি চার্জটা একবার দেখে নিন।`;
  return 'ভালো চলছে, ক্রেতারা শেষ পর্যন্ত যাচ্ছেন।';
}

export const ShopSteps: React.FC<{ f: Steps }> = ({ f }) => {
  const [box, , on] = useBox(); const hi = Math.max(f.visited, 1);
  return (
    <>
      <div className="sc-pc sc-st" ref={box}>{ROWS.map(([k, l], i) => <div key={k}><p><span>{l}</span><b className="n">{num(f[k])}</b><em className="n">{Math.min(100, Math.round((f[k] / hi) * 100))}%</em></p><u><i style={{ width: on ? `${Math.min(100, Math.max(f[k] ? 3 : 0, (f[k] / hi) * 100))}%` : 0, opacity: 1 - i * 0.13, transitionDelay: `${i * 70}ms` }} /></u></div>)}</div>
      <p className="sc-say">{stepTip(f)}</p>
    </>
  );
};
