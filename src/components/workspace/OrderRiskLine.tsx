/**
 * LOCKED (owner MD YOUSUF KHAN, Dec 7 2026 22:24 — approved orders_mockup_v2): on every order in the ORDERS list,
 *  - 📦 COURIER RECORD of the buyer's phone: Steadfast (shop's keys, else ROSE's) + all ROSE shops → % delivered and a
 *    label (good buyer / careful / high risk). Same server check as ORDER SHIELD › CHECK A CUSTOMER (shield-lookup).
 *    Checked only for orders not yet sent (new / confirmed / packed), 3 at a time, remembered 12 hours per phone.
 *  - 🌐 IP of the order and how many different numbers ordered from that IP in 24 hours, with ⛔ BLOCK (7 days).
 * Own file; OrdersBoard.tsx only places it. Same in every admin (demo, shop's own, inside ROSE).
 */
import React, { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';

export type RiskInfo = Record<number, { ip: string; ip_ids: number; ip_blocked: boolean; risk: number; reasons: string[] | null }>;
type Rec = { d: number; n: number; at: number } | { none: true; at: number };

/** IP + shield result of the orders on screen (one call for the list) */
export function useOrderRisk(storeId: string, orders: Array<{ order_no: number }>): { info: RiskInfo; reload: () => void } {
  const [info, setInfo] = useState<RiskInfo>({});
  const [tick, setTick] = useState(0);
  const key = orders.slice(0, 300).map((o) => o.order_no).join(',');
  useEffect(() => {
    const nos = key ? key.split(',').map(Number).filter(Boolean) : [];
    if (!nos.length) return;
    void supabase.rpc('shield_order_info', { p_store: storeId, p_nos: nos }).then(({ data }) => {
      const m: RiskInfo = {};
      for (const r of (data as Array<Record<string, any>>) || []) m[Number(r.order_no)] = { ip: r.ip || '', ip_ids: Number(r.ip_ids || 0), ip_blocked: !!r.ip_blocked, risk: Number(r.risk || 0), reasons: r.reasons };
      setInfo(m);
    });
  }, [storeId, key, tick]);
  return { info, reload: () => setTick((t) => t + 1) };
}

// courier record per phone: memory + localStorage (12 h), 3 lookups at a time
const mem: Record<string, Rec> = {};
const waiting: Array<() => Promise<void>> = [];
let running = 0;
const pump = () => {
  while (running < 3 && waiting.length) {
    const job = waiting.shift()!;
    running++;
    void job().finally(() => { running--; pump(); });
  }
};
const LS = 'rose_courier_rec_v1';
const loadLs = (): Record<string, Rec> => { try { return JSON.parse(localStorage.getItem(LS) || '{}'); } catch { return {}; } };
const saveLs = (p: string, r: Rec) => { try { const all = loadLs(); all[p] = r; const ks = Object.keys(all); if (ks.length > 400) ks.slice(0, ks.length - 400).forEach((k) => delete all[k]); localStorage.setItem(LS, JSON.stringify(all)); } catch { /* ignore */ } };

function useRecord(storeId: string, phone: string, active: boolean): Rec | null {
  const [rec, setRec] = useState<Rec | null>(() => {
    const r = mem[phone] || loadLs()[phone];
    return r && Date.now() - r.at < 12 * 3600e3 ? r : null;
  });
  useEffect(() => {
    if (!active || rec || !/^01[3-9]\d{8}$/.test(phone)) return;
    let live = true;
    waiting.push(async () => {
      if (mem[phone]) { if (live) setRec(mem[phone]); return; }
      const { data } = await supabase.functions.invoke('shield-lookup', { body: { store_id: storeId, phone } });
      const r = (data || {}) as { ok?: boolean; network?: { delivered: number; returned: number }; courier?: { total?: number; delivered?: number; cancelled?: number; failed?: boolean } };
      if (!r.ok) return;
      const cd = Number(r.courier?.delivered || 0); const cn = Number(r.courier?.total || 0) || cd + Number(r.courier?.cancelled || 0);
      const nd = Number(r.network?.delivered || 0); const nn = nd + Number(r.network?.returned || 0);
      const out: Rec = cn + nn > 0 ? { d: cd + nd, n: cn + nn, at: Date.now() } : { none: true, at: Date.now() };
      mem[phone] = out; saveLs(phone, out);
      if (live) setRec(out);
    });
    pump();
    return () => { live = false; };
  }, [storeId, phone, active, rec]);
  return rec;
}

export const OrderRiskLine: React.FC<{ storeId: string; order: { order_no: number; phone: string; status: string }; info: { info: RiskInfo; reload: () => void } }> = ({ storeId, order, info }) => {
  const open = ['new', 'confirmed', 'packed'].includes(order.status);
  const rec = useRecord(storeId, order.phone, open);
  const ipi = info.info[order.order_no];
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState('');
  const blockIp = async () => {
    if (!ipi?.ip || !window.confirm(`Block IP ${ipi.ip} for 7 days? New orders from it will be stopped.`)) return;
    setBusy(true);
    const { error } = await supabase.rpc('shield_block_ip', { p_store: storeId, p_ip: ipi.ip, p_days: 7 });
    setBusy(false);
    setDone(error ? 'Could not block' : 'Blocked 7 days');
    info.reload();
  };
  if (!open && !ipi?.ip) return null;
  const pct = rec && 'd' in rec ? Math.round((rec.d * 100) / Math.max(1, rec.n)) : 0;
  const tone = rec && 'd' in rec ? (rec.n < 2 ? 'border-white/15 text-slate-300' : pct >= 80 ? 'border-emerald-600 bg-emerald-950/60 text-emerald-200' : pct >= 60 ? 'border-amber-500 bg-amber-950/50 text-amber-200' : 'border-rose-500 bg-rose-950/60 text-rose-200') : 'border-white/15 text-slate-400';
  const label = rec && 'd' in rec ? (rec.n < 2 ? 'new buyer' : pct >= 80 ? '✓ good buyer' : pct >= 60 ? '⚠ careful' : '⚠ HIGH RISK') : '';
  const manyIp = ipi && ipi.ip_ids >= 3;
  return (
    <div className="mt-1.5 flex flex-wrap gap-1.5 text-[11px]" data-testid="order-risk">
      {open && (
        <span className={`border px-1.5 py-0.5 ${tone}`}>
          📦 {!rec ? 'Courier record…' : 'none' in rec ? 'Courier record: no parcels yet' : `Courier record: ${rec.d}/${rec.n} delivered · ${pct}% · ${label}`}
        </span>
      )}
      {ipi?.ip && (
        <span className={`flex items-center gap-1.5 border px-1.5 py-0.5 ${manyIp ? 'border-rose-500 bg-rose-950/60 text-rose-200' : 'border-white/15 text-slate-400'}`}>
          🌐 IP {ipi.ip}{ipi.ip_ids > 1 ? ` · ${manyIp ? '⚠ ' : ''}${ipi.ip_ids} numbers in 24h` : ''}
          {ipi.ip_blocked || done === 'Blocked 7 days' ? <b className="text-rose-300">· BLOCKED</b> : manyIp && (
            <button type="button" disabled={busy} onClick={() => void blockIp()} className="bg-rose-600 px-1.5 py-px text-[10px] font-extrabold text-white" data-testid="order-block-ip">⛔ BLOCK</button>
          )}
        </span>
      )}
    </div>
  );
};
