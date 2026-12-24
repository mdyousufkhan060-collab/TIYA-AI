/**
 * 🔒 Dec 24 2026 (owner: "ডেমোর পেমেন্ট বাটনের ভিতরে ঢুকে দেখো ঠিক আছে কিনা") — own file. Sample payments of the demo admin.
 * Before, the demo said "bKash" on an order but the PAYMENTS page showed ৳0 for bKash and Nagad, because no sample order was
 * ever paid. Now some orders are paid by bKash / Nagad with a TrxID, and two new ones wait in CHECK THESE.
 */
const AB = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const trx = (i: number) => Array.from({ length: 10 }, (_, k) => AB[(i * 31 + k * k * 17 + k * 7 + 5) % AB.length]).join('');

export function demoPay(i: number, total: number, at: Date) {
  const method = i % 4 === 0 ? (i % 12 === 8 ? 'nagad' : 'bkash') : i % 10 === 3 ? 'nagad' : 'cod';
  if (method === 'cod') return { payment_method: 'cod', payment_status: 'none', paid_amount: 0, paid_at: null, trx_id: '' };
  if (i < 6) return { payment_method: method, payment_status: 'checking', paid_amount: 0, paid_at: null, trx_id: trx(i) }; // sent a TrxID, not matched yet
  return { payment_method: method, payment_status: 'paid', paid_amount: total, paid_at: new Date(Math.min(Date.now(), at.getTime() + 9 * 6e4)).toISOString(), trx_id: trx(i) };
}
