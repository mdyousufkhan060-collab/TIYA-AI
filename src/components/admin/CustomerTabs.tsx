/**
 * 🔒 Dec 20 2026 16:04 (owner OK, customers_tabs_mockup_v2): Admin › 2.1 Customers split into 4 parts on top —
 * BUSINESS · PERSONAL · STUDENT · SHOPS (every Gmail that has a shop, whatever its user type), each with its count.
 * Personal and Student show "using ROSE" and "signed up · not opened yet" separately. The chosen part is remembered
 * for this visit (back from a shop admin returns to the same part). Only the list is split; every customer page,
 * plan, token, switch and contact stays as it was. Own file.
 */
import React from 'react';

export type CustTab = 'business' | 'personal' | 'student' | 'shops';
type Row = { mode: string | null; stores: unknown[]; last_seen_at: string | null };

export const tabOf = (r: Row): Exclude<CustTab, 'shops'> => (r.mode === 'business' ? 'business' : r.mode === 'student' ? 'student' : 'personal');
export const inTab = (r: Row, t: CustTab) => (t === 'shops' ? r.stores.length > 0 : tabOf(r) === t);
/** has opened ROSE at least once (the app marks last_seen_at) */
export const usedRose = (r: Row) => Boolean(r.last_seen_at);

const KEY = 'rose_admin_cust_tab';
export const savedTab = (): CustTab => { try { const v = sessionStorage.getItem(KEY); return (['business', 'personal', 'student', 'shops'] as CustTab[]).includes(v as CustTab) ? (v as CustTab) : 'business'; } catch { return 'business'; } };
export const saveTab = (t: CustTab) => { try { sessionStorage.setItem(KEY, t); } catch { /* ignore */ } };

const TABS: Array<[CustTab, string, string]> = [['business', '💼', 'Business'], ['personal', '👤', 'Personal'], ['student', '🎓', 'Student'], ['shops', '🛍️', 'Shops']];

export const CustomerTabs: React.FC<{ rows: Row[]; value: CustTab; onChange: (t: CustTab) => void }> = ({ rows, value, onChange }) => (
  <div className="grid grid-cols-4 gap-1.5" data-testid="customer-tabs">
    {TABS.map(([k, ic, t]) => {
      const on = value === k;
      const n = rows.filter((r) => inTab(r, k)).length;
      return (
        <button key={k} type="button" onClick={() => { saveTab(k); onChange(k); }} data-testid={`cust-tab-${k}`} aria-pressed={on}
          className={`border px-2 py-2 text-left ${on ? 'border-[#E11D48] bg-[#E11D48] text-white' : 'border-slate-200 bg-slate-50 text-slate-900'}`}>
          <span className="block text-[15px] leading-none">{ic}</span>
          <b className="mt-1 block text-[19px] leading-tight">{n}</b>
          <span className={`block text-[10.5px] font-bold ${on ? 'text-rose-50' : 'text-slate-500'}`}>{t}</span>
        </button>
      );
    })}
  </div>
);

/** small heading over a part of the list (USING ROSE · 41) */
export const CustSection: React.FC<{ label: string; n: number }> = ({ label, n }) => (
  <p className="flex justify-between px-1 pt-1 text-[10.5px] font-extrabold tracking-[0.1em] text-slate-500"><span>{label}</span><span>{n}</span></p>
);
