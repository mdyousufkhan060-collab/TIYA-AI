/**
 * 🔒 Dec 30 2026 10:32 (owner): Admin › 2.1 Customers. On top one row of bars with their numbers: ALL · BUSINESS · PERSONAL · STUDENT · SHOPS · then
 * website plans, logins, delete requests. A bar = only its Gmails, one under another, full width. A Gmail = its own page; Back = the same list.
 */
import React, { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { AdminBars, type Bar } from './AdminBars';
import type { BoardPart } from './AdminBoard';

type N = { gmails: number; business: number; personal: number; student: number; website: number };
export const AdminCustomersHome: React.FC<{ people: (part: BoardPart) => React.ReactNode; more: Bar[] }> = ({ people, more }) => {
  const [n, setN] = useState<N | null>(null);
  useEffect(() => {
    const load = () => void supabase.rpc('admin_board', { p_days: 1 }).then(({ data }) => { if (data) setN(data as N); });
    load();
    window.addEventListener('rose-admin-refresh', load);
    return () => window.removeEventListener('rose-admin-refresh', load);
  }, []);
  return (
    <AdminBars id="customers" bars={[
      { t: 'All', n: n?.gmails, el: people('all') }, { t: 'Business', n: n?.business, el: people('business') }, { t: 'Personal', n: n?.personal, el: people('personal') },
      { t: 'Student', n: n?.student, el: people('student') }, { t: 'Shops', n: n?.website, el: people('shops') }, ...more,
    ]} />
  );
};
