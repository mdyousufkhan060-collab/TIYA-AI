/**
 * LOCKED (owner MD YOUSUF KHAN, Dec 2 2026): ORDER SHIELD › CHECK A CUSTOMER. Own file.
 * Dec 8 2026 12:11 (owner OK, shield_full mockup — like Bangladesh's courier ratio checkers): one phone number →
 *   1 summary: success-rate ring, TOTAL / DELIVERED / CANCELLED / COURIERS tiles, SAFE · CAREFUL · RISK in Bangla, buttons
 *   2 courier-wise table: Steadfast (shop keys, else ROSE's central keys), ROSE shops, and the other couriers
 *     ("connect to see" until a central ratio key is added), TOTAL row; scrolls sideways on phones
 *   3 where the last order came from: IP, country, device, delivery place, numbers from the same IP (24 h)
 *   4 this buyer in your shop (full) · 5 reports by other shops (shop names hidden)
 * Edge function shield-lookup (counts + courier) and RPC shield_lookup_detail (lists). Same in every admin.
 */
import React, { useState } from 'react';
import { Loader2 } from 'lucide-react';
import { supabase } from '../../lib/supabase';

type Part = { orders: number; delivered: number; returned: number; blocked?: boolean; warned?: boolean };
type Res = { ok: boolean; message?: string; phone?: string; shop?: Part; network?: Part; couriers?: Array<{ id: string; total: number; delivered: number; cancelled: number }>; courier?: { source: string; total?: number; delivered?: number; cancelled?: number; failed?: boolean } };
type Mine = { order_no: number; created_at: string; total: number; payment_method: string; courier: string | null; tracking: string | null; status: string; place: string; products: string | null };
type Other = { created_at: string; total: number; courier: string | null; status: string; district: string | null };
type Detail = { ok: boolean; name?: string | null; mine?: Mine[]; others?: Other[]; reports?: Array<{ reason: string; created_at: string }>; where?: { ip: string; country: string | null; device: string | null; at: string; order_no: number | null; same_ip_numbers: number } | null };

const COLORS: Record<string, string> = { steadfast: '#16a34a', pathao: '#e11d48', redx: '#dc2626', paperfly: '#2563eb', ecourier: '#6d28d9', carrybee: '#f59e0b', rose: '#ec4899' };
const NAMES: Record<string, string> = { steadfast: 'Steadfast', pathao: 'Pathao', redx: 'RedX', paperfly: 'Paperfly', ecourier: 'eCourier', carrybee: 'Carrybee', rose: 'ROSE shops' };
const rate = (d: number, n: number) => (n ? Math.round((d * 100) / n) : 0);
const verdict = (d: number, n: number): [string, string, string] => (n < 1 ? ['NEW', '#64748b', 'নতুন কাস্টমার — আগে কোনো পার্সেলের রেকর্ড নেই। ফোন করে নিশ্চিত হয়ে নিন।']
  : rate(d, n) >= 80 ? ['SAFE', '#16a34a', 'এই কাস্টমার বেশিরভাগ পার্সেল নিয়েছেন — অর্ডার পাঠাতে পারেন।']
    : rate(d, n) >= 50 ? ['CAREFUL', '#d97706', 'মাঝামাঝি রেকর্ড — পাঠানোর আগে ফোন করে নিশ্চিত হোন।']
      : ['RISK', '#dc2626', 'অনেক পার্সেল ফেরত দিয়েছেন — অগ্রিম ছাড়া পাঠাবেন না।']);
const pc = (p: number) => (p >= 80 ? '#16a34a' : p >= 50 ? '#d97706' : '#dc2626');
const dt = (s: string) => new Date(s).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
const tk = (n: number) => `${Math.round(Number(n) || 0).toLocaleString('en-IN')} Tk`;
const stTone = (s: string) => (s === 'delivered' ? '#16a34a' : s === 'returned' || s === 'cancelled' ? '#dc2626' : '#64748b');
const Logo: React.FC<{ id: string }> = ({ id }) => (
  <span className="inline-flex h-6 min-w-[66px] items-center justify-center rounded-md px-1.5 text-[10.5px] font-extrabold text-[#fff]" style={{ background: COLORS[id] || '#64748b' }}>{NAMES[id] || id}</span>
);
const deviceText = (d: string | null) => { if (!d) return '—'; const s = d.toLowerCase(); const os = /iphone|ipad|ios/.test(s) ? 'iPhone' : /android/.test(s) ? 'Android phone' : /windows/.test(s) ? 'Windows PC' : /mac/.test(s) ? 'Mac' : 'Device'; const br = /edg/.test(s) ? 'Edge' : /chrome|crios/.test(s) ? 'Chrome' : /firefox/.test(s) ? 'Firefox' : /safari/.test(s) ? 'Safari' : ''; return br ? `${os} · ${br}` : os; };

export const ShieldLookup: React.FC<{ storeId: string; onBlock?: (phone: string) => void; initialPhone?: string }> = ({ storeId, onBlock, initialPhone }) => {
  // Dec 7 2026 23:14 (owner OK, shield_mockup): a number sent from ORDERS (🛡 SHIELD ›) is checked by itself
  const [phone, setPhone] = useState(() => { if (initialPhone) return initialPhone; try { const v = sessionStorage.getItem('rose_shield_phone') || ''; sessionStorage.removeItem('rose_shield_phone'); return v; } catch { return ''; } });
  const [busy, setBusy] = useState(false);
  const [r, setR] = useState<Res | null>(null);
  const [d, setD] = useState<Detail | null>(null);
  const check = async () => {
    setBusy(true); setR(null); setD(null);
    const [a, b] = await Promise.all([
      supabase.functions.invoke('shield-lookup', { body: { store_id: storeId, phone } }),
      supabase.rpc('shield_lookup_detail', { p_store: storeId, p_phone: phone }),
    ]);
    setBusy(false);
    setR(a.error ? { ok: false, message: a.error.message } : (a.data as Res));
    setD(b.error ? null : (b.data as Detail));
  };
  React.useEffect(() => { if (phone.length >= 11) void check(); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const ph = phone.replace(/^88/, '');
  const ok = /^01[3-9]\d{8}$/.test(ph);
  const c = r?.courier;
  const n = r?.network;
  // courier rows: real numbers where we have them, the rest "connect to see"
  const rows: Array<{ id: string; total: number; del: number; can: number; live: boolean }> = [];
  if (c && c.source !== 'none' && !c.failed) rows.push({ id: 'steadfast', total: c.total || 0, del: c.delivered || 0, can: c.cancelled || 0, live: true });
  else rows.push({ id: 'steadfast', total: 0, del: 0, can: 0, live: false });
  // other couriers: numbers when the check brings them (a central ratio key later), else "connect to see"
  const extra = r?.couriers || [];
  ['pathao', 'redx', 'carrybee', 'paperfly', 'ecourier'].forEach((id) => { const e = extra.find((x) => x.id === id); rows.push(e ? { id, total: e.total, del: e.delivered, can: e.cancelled, live: true } : { id, total: 0, del: 0, can: 0, live: false }); });
  if (n) rows.push({ id: 'rose', total: n.orders, del: n.delivered, can: n.returned, live: true });
  const live = rows.filter((x) => x.live);
  const T = live.reduce((a, x) => ({ t: a.t + x.total, d: a.d + x.del, c: a.c + x.can }), { t: 0, d: 0, c: 0 });
  // this shop's own record counts too
  const S = r?.shop;
  const allT = T.t + (S?.orders || 0); const allD = T.d + (S?.delivered || 0); const allC = T.c + (S?.returned || 0);
  const pct = rate(allD, allD + allC);
  const [vTag, vColor, vText] = verdict(allD, allD + allC);
  const used = live.filter((x) => x.total > 0).length + ((S?.orders || 0) > 0 ? 1 : 0);
  const box = 'rounded-xl border border-white/[0.08] bg-[#11151E] p-3';
  const head = 'mb-2 text-[11px] font-bold tracking-wider text-teal-300';
  return (
    <div className="space-y-2" data-testid="shield-lookup">
      <div className={box}>
        <p className={head}>🛡 CHECK A CUSTOMER · COURIER RECORD</p>
        <div className="flex gap-2">
          <input className="w-full rounded-lg border border-white/10 bg-black/30 px-3 py-2 text-[15px] text-white" placeholder="01XXXXXXXXX" inputMode="numeric"
            value={phone} onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 13))} onKeyDown={(e) => { if (e.key === 'Enter') void check(); }} />
          <button type="button" disabled={busy || phone.length < 11} onClick={() => void check()}
            className="flex h-10 shrink-0 items-center gap-1.5 rounded-lg bg-teal-600 px-5 text-[12px] font-extrabold text-[#fff] disabled:opacity-60">
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : null} CHECK
          </button>
        </div>
        {r && !r.ok && <p className="mt-2 text-[12px] text-rose-300">{r.message}</p>}
        {r?.ok && (
          <div className="mt-3 grid gap-3 lg:grid-cols-[190px_1fr]">
            <div className="flex flex-col items-center justify-center">
              <div className="is-round grid h-[160px] w-[160px] place-items-center" style={{ borderRadius: '50%', background: allD + allC ? `conic-gradient(#16a34a 0 ${pct}%, #f87171 ${pct}% 100%)` : '#334155' }}>
                <div className="is-round grid h-[118px] w-[118px] place-items-center bg-[#11151E] text-center" style={{ borderRadius: '50%' }}>
                  <div><b className="block text-[32px] leading-none" style={{ color: allD + allC ? pc(pct) : '#94a3b8' }}>{allD + allC ? `${pct}%` : '—'}</b><small className="text-[10px] font-extrabold text-slate-400">SUCCESS RATE</small></div>
                </div>
              </div>
              <span className="mt-2 rounded-full px-3 py-1 text-[11px] font-extrabold text-[#fff]" style={{ background: vColor }}>{vTag === 'SAFE' ? '✓ ' : vTag === 'NEW' ? '' : '⚠ '}{vTag}</span>
            </div>
            <div className="min-w-0">
              {(d?.name || ph) && <p className="text-[15px] font-extrabold text-white">{d?.name || 'Customer'} <span className="text-[12.5px] font-normal text-slate-400">· {ph}</span></p>}
              <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
                {([['TOTAL ORDERS', allT, '#2563eb'], ['DELIVERED', allD, '#16a34a'], ['CANCELLED / RETURNED', allC, '#dc2626'], ['COURIERS USED', used, '#7c3aed']] as Array<[string, number, string]>).map(([l, v, col]) => (
                  <div key={l} className="rounded-lg p-2.5 text-[#fff]" style={{ background: col }}><small className="block text-[9.5px] font-extrabold tracking-wider opacity-90">{l}</small><b className="text-[24px] leading-tight">{v}</b></div>
                ))}
              </div>
              <p className="mt-2 rounded-lg border px-3 py-2 text-[13px] font-bold" style={{ borderColor: `${vColor}66`, background: `${vColor}14`, color: vColor }}>{vText} <span className="text-[10.5px] font-semibold opacity-80">(৮০%+ = SAFE · ৫০–৮০% = সাবধান · ৫০%-এর নিচে = RISK)</span></p>
              {ok && (
                <div className="mt-2 flex flex-wrap gap-1.5" data-testid="shield-lookup-actions">
                  <a href={`https://wa.me/88${ph}`} target="_blank" rel="noreferrer" className="rounded-md bg-green-600 px-3 py-1.5 text-[11px] font-extrabold text-[#fff]">💬 WhatsApp</a>
                  <a href={`tel:${ph}`} className="rounded-md bg-blue-600 px-3 py-1.5 text-[11px] font-extrabold text-[#fff]">📞 Call</a>
                  {onBlock && !S?.blocked && <button type="button" onClick={() => onBlock(ph)} className="rounded-md bg-rose-600 px-3 py-1.5 text-[11px] font-extrabold text-[#fff]">⛔ Block number</button>}
                  {S?.blocked && <span className="rounded-md bg-rose-600/20 px-3 py-1.5 text-[11px] font-extrabold text-rose-400">BLOCKED IN THIS SHOP</span>}
                  <button type="button" onClick={() => window.dispatchEvent(new CustomEvent('rose-store-tab', { detail: `orders:${ph}` }))} className="rounded-md border border-white/20 px-3 py-1.5 text-[11px] font-extrabold text-slate-300">🧾 See orders ›</button>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {r?.ok && (
        <div className={box}>
          <p className={head}>🚚 COURIER-WISE RECORD</p>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-[12.5px] text-slate-300">
              <thead><tr className="text-left text-[9.5px] font-extrabold tracking-wider text-slate-400"><th className="py-1.5 pr-2">COURIER</th><th className="pr-2">TOTAL</th><th className="pr-2">DELIVERED</th><th className="pr-2">CANCELLED</th><th className="pr-2">SUCCESS RATIO</th><th>CANCEL RATIO</th></tr></thead>
              <tbody>
                {rows.map((x) => {
                  const p = rate(x.del, x.del + x.can);
                  return (
                    <tr key={x.id} className="border-t border-white/[0.06]">
                      <td className="py-2 pr-2"><span className="flex items-center gap-2"><Logo id={x.id} /><span className="text-[12.5px] text-white">{NAMES[x.id] || x.id}</span></span></td>
                      {x.live ? (<>
                        <td className="pr-2 font-bold text-white">{x.total}</td>
                        <td className="pr-2 font-bold text-emerald-500">{x.del}</td>
                        <td className="pr-2 font-bold text-rose-500">{x.can}</td>
                        <td className="pr-2">{x.del + x.can ? <span className="flex items-center gap-2"><span className="is-round h-2.5 w-40 overflow-hidden bg-rose-500/20"><i className="is-round block h-full" style={{ width: `${p}%`, background: pc(p) }} /></span><b style={{ color: pc(p) }}>{p}%</b></span> : <span className="text-slate-500">no parcels</span>}</td>
                        <td>{x.del + x.can ? `${100 - p}%` : '—'}</td>
                      </>) : (
                        <td colSpan={5} className="text-[11.5px] text-slate-500">{x.id === 'steadfast' && c?.failed ? 'no answer now — try again' : 'connect to see (courier ratio key)'}</td>
                      )}
                    </tr>
                  );
                })}
                {S && S.orders > 0 && (
                  <tr className="border-t border-white/[0.06]"><td className="py-2 pr-2"><span className="inline-flex h-6 items-center rounded-md bg-teal-600 px-1.5 text-[10.5px] font-extrabold text-[#fff]">Your shop</span></td><td className="pr-2 font-bold text-white">{S.orders}</td><td className="pr-2 font-bold text-emerald-500">{S.delivered}</td><td className="pr-2 font-bold text-rose-500">{S.returned}</td><td className="pr-2">{S.delivered + S.returned ? <b style={{ color: pc(rate(S.delivered, S.delivered + S.returned)) }}>{rate(S.delivered, S.delivered + S.returned)}%</b> : <span className="text-slate-500">open orders</span>}</td><td>{S.delivered + S.returned ? `${100 - rate(S.delivered, S.delivered + S.returned)}%` : '—'}</td></tr>
                )}
                <tr className="border-t-2 border-white/[0.12] font-extrabold text-white"><td className="py-2 pr-2">TOTAL</td><td className="pr-2">{allT}</td><td className="pr-2 text-emerald-500">{allD}</td><td className="pr-2 text-rose-500">{allC}</td><td className="pr-2">{allD + allC ? <b style={{ color: pc(pct) }}>{pct}%</b> : '—'}</td><td>{allD + allC ? `${100 - pct}%` : '—'}</td></tr>
              </tbody>
            </table>
          </div>
        </div>
      )}

      {r?.ok && d?.ok && d.where && (
        <div className={box} data-testid="shield-where">
          <p className={head}>📍 WHERE IS THE LAST ORDER COMING FROM{d.where.order_no ? ` · order #${d.where.order_no}` : ''}</p>
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {([
              ['📶 INTERNET (IP)', `${d.where.country === 'BD' ? 'Bangladesh' : d.where.country || 'Unknown country'}`, d.where.ip],
              ['📦 DELIVERY ADDRESS', d.mine?.[0]?.place || '—', 'from the order form'],
              ['📱 DEVICE', deviceText(d.where.device), new Date(d.where.at).toLocaleString('en-GB', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })],
              ['🔁 SAME IP (24 h)', `${d.where.same_ip_numbers} number${d.where.same_ip_numbers === 1 ? '' : 's'}`, d.where.same_ip_numbers >= 3 ? 'many numbers from one internet — careful' : 'normal'],
            ] as Array<[string, string, string]>).map(([l, v, s]) => (
              <div key={l} className="rounded-lg border border-white/[0.08] p-2.5"><small className="block text-[9.5px] font-extrabold tracking-wider text-slate-400">{l}</small><b className="block text-[13.5px] text-white">{v}</b><span className="text-[11px] text-slate-400">{s}</span></div>
            ))}
          </div>
          {d.where.country && d.where.country !== 'BD' && <p className="mt-2 rounded-lg border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-[12.5px] font-bold text-rose-400">⚠ Ordered from outside Bangladesh ({d.where.country}) or through a VPN — call before sending.</p>}
        </div>
      )}

      {r?.ok && d?.ok && (
        <div className="grid gap-2">
          <div className={box}>
            <p className={head}>🧾 THIS BUYER IN YOUR SHOP · {d.mine?.length || 0}</p>
            {!d.mine?.length ? <p className="text-[12px] text-slate-400">No orders in your shop yet.</p> : (
              <div className="overflow-x-auto"><table className="w-full min-w-[520px] text-[12px] text-slate-300">
                <thead><tr className="text-left text-[9.5px] font-extrabold tracking-wider text-slate-400"><th className="py-1 pr-2">ORDER</th><th className="pr-2">DATE</th><th className="pr-2">PRODUCTS</th><th className="pr-2">AMOUNT</th><th className="pr-2">COURIER</th><th>STATUS</th></tr></thead>
                <tbody>{d.mine.map((o) => (
                  <tr key={o.order_no} className="border-t border-white/[0.06]"><td className="py-1.5 pr-2 font-bold text-white">#{o.order_no}</td><td className="pr-2">{dt(o.created_at)}</td><td className="max-w-[220px] truncate pr-2">{o.products || '—'}</td><td className="pr-2">{tk(o.total)}</td><td className="pr-2">{o.courier ? <Logo id={String(o.courier).toLowerCase()} /> : '—'}</td><td className="font-extrabold" style={{ color: stTone(o.status) }}>{o.status.toUpperCase()}</td></tr>
                ))}</tbody>
              </table></div>
            )}
          </div>
          <div className={box}>
            <p className={head}>🚩 OTHER ROSE SHOPS · {d.others?.length || 0} orders · {d.reports?.length || 0} reports</p>
            {(d.reports || []).map((x, i) => <div key={i} className="mb-1.5 rounded-lg border border-rose-500/40 bg-rose-500/10 px-2.5 py-1.5 text-[12px] text-rose-300"><b>🚩 {x.reason || 'Blocked by a shop'}</b><span className="block text-[10.5px] text-slate-400">a ROSE shop · {dt(x.created_at)}</span></div>)}
            {!(d.others || []).length && !(d.reports || []).length && <p className="text-[12px] text-slate-400">No orders or reports in other ROSE shops.</p>}
            {(d.others || []).map((o, i) => (
              <div key={i} className="flex items-center gap-2 border-t border-white/[0.06] py-1.5 text-[12px] text-slate-300"><span className="w-24 shrink-0">{dt(o.created_at)}</span><span className="w-20 shrink-0">{tk(o.total)}</span>{o.courier ? <Logo id={String(o.courier).toLowerCase()} /> : <span className="w-[66px]" />}<span className="ml-auto font-extrabold" style={{ color: stTone(o.status) }}>{o.status.toUpperCase()}</span></div>
            ))}
            <p className="mt-1 text-[10.5px] text-slate-500">Other shops' names, products and tracking stay hidden.</p>
          </div>
        </div>
      )}
    </div>
  );
};
