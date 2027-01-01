/**
 * 🔒 Dec 30 2026 09:58 (owner OK, Admin-dashboard-first-mockup): the FIRST page of the main admin, phone and PC.
 * On top: DASHBOARD · WEBSITE · STUDENT · PERSONAL · BUSINESS · ALL GMAIL. DASHBOARD = income, websites, Gmails, visitors, where visitors
 * and payments come from (round logos), the payments, who uses what. The other five = that list of Gmails (AdminCustomers.tsx with `part`).
 * Since Jan 1 2027 DASHBOARD itself is drawn by MainDash.tsx (same numbers, new look); this file keeps the bars and loads admin_board.
 * Numbers: admin_board (main admins only). The admins' own Gmails' payments are never counted as income. The old visits page = VISITORS IN DETAIL.
 */
import React, { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { useBackHandler } from '../../lib/backStack';
import { BrandLogo } from '../brand/BrandLogo';
import { MainDash } from './MainDash'; // 🔒 Jan 1 2027
import '../../styles/admin-board.css';

export type BoardPart = 'shops' | 'student' | 'personal' | 'business' | 'all';
type Tab = 'dash' | BoardPart;
type Day = { d: string; i: number; s: number; g: number; v: number };
type Pay = { uid: string | null; email: string; name: string; av: string | null; kind: string; amount: number; method: string | null; months: number | null; src: string; at: string };
export type Board = {
  days: number; income: number; income_now: number; own: number; shops: number; shops_now: number; gmails: number; gmails_now: number; visitors: number; today: number; online: number;
  student: number; business: number; personal: number; website: number; from: Record<string, number>; paid_from: Record<string, number>; daily: Day[]; pays: Pay[]; pending: number;
  uses: { website: number; phone: number; web: number; mira: number };
};

export const PLACES: Array<[string, string, string]> = [['facebook', 'Facebook', '#1877f2'], ['google', 'Google', '#34a853'], ['tiktok', 'TikTok', '#8b5cf6'], ['youtube', 'YouTube', '#ff0033'], ['whatsapp', 'WhatsApp', '#25d366'], ['direct', 'Direct', '#94a3b8']];
export const PlaceLogo: React.FC<{ k: string; size: number }> = ({ k, size }) => (k && k !== 'direct' ? <BrandLogo k={k} size={size} /> : <span className="ab-dt" style={{ width: size, height: size, fontSize: size * 0.46 }}>{k ? '🔗' : '?'}</span>);

// 🔒 Jan 1 2027 (owner: Back went to the very first page): the open bar and the last numbers stay while the app is open, so Back is the same page at once
const kept: { tab: Tab; days: number; b: Board | null } = { tab: 'dash', days: 30, b: null };

export const AdminBoard: React.FC<{ onOpen: (view: string) => void; people: (part: BoardPart) => React.ReactNode; rest?: React.ReactNode }> = ({ onOpen, people, rest }) => {
  const [tab, setTab] = useState<Tab>(kept.tab);
  const [days, setDays] = useState(kept.days);
  const [b, setB] = useState<Board | null>(kept.b);
  const [err, setErr] = useState('');
  useEffect(() => { kept.tab = tab; kept.days = days; if (b) kept.b = b; }, [tab, days, b]);
  // Back (on-screen and phone): an open Gmail → its list → DASHBOARD → out
  useBackHandler(tab !== 'dash', () => setTab('dash'), 6);
  useEffect(() => {
    let on = true;
    const load = async () => {
      const { data, error } = await supabase.rpc('admin_board', { p_days: days });
      if (!on) return;
      if (error) setErr(error.message); else { setErr(''); setB(data as Board); }
    };
    void load();
    const again = () => void load();
    window.addEventListener('rose-admin-refresh', again);
    const t = window.setInterval(() => { if (!document.hidden && tab === 'dash') void load(); }, 60000);
    return () => { on = false; window.clearInterval(t); window.removeEventListener('rose-admin-refresh', again); };
  }, [days, tab]);

  const tabs: Array<[Tab, string, number | undefined]> = [['dash', 'DASHBOARD', undefined], ['shops', 'WEBSITE', b?.website], ['student', 'STUDENT', b?.student], ['personal', 'PERSONAL', b?.personal], ['business', 'BUSINESS', b?.business], ['all', 'ALL GMAIL', b?.gmails]];
  return (
    <div className="ab" data-testid="admin-board">
      <div className="ab-tabs" role="tablist">
        {tabs.map(([k, t, n]) => <button key={k} type="button" role="tab" aria-selected={tab === k} className={tab === k ? 'on' : ''} onClick={() => setTab(k)} data-testid={`board-${k}`}>{t}{n != null && <i>{n}</i>}</button>)}
      </div>
      {tab !== 'dash' ? <div key={tab}>{people(tab)}</div> : (
        <>
          {err && <p className="ab-err">{err}</p>}
          <MainDash b={b} span={days} setSpan={setDays} onOpen={onOpen} onTab={setTab} />{/* 🔒 Jan 1 2027 (owner OK 18:38): the DASHBOARD in the new drawing */}
          <button type="button" className="ab-more" onClick={() => onOpen('visit_board')} data-testid="board-visits">VISITORS IN DETAIL <span>›</span></button>
          {rest}
        </>
      )}
    </div>
  );
};
