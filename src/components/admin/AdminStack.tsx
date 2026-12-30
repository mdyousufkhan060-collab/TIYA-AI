/**
 * 🔒 Dec 18 2026 (owner OK, Admin-menu-merge-mockup) — own file. Several admin pages in ONE tab (Money in › TO APPROVE = shop plans · ROSE premium · ROSE business).
 * 🔒 Dec 30 2026 10:59 (owner: "প্রত্যেকটা বাটন এভাবে কমপ্লিট করো"): they stand as thin bars now, only the chosen one is seen. All stay loaded, so the
 * waiting numbers on the bars are always right. The first one that has something waiting opens by itself. The pages themselves are unchanged.
 */
import React, { useState } from 'react';
import { AdminBars } from './AdminBars';

export const AdminStack: React.FC<{ parts: Array<[string, string, React.ReactNode, number?]> }> = ({ parts }) => {
  const [picked, setPicked] = useState('');
  const on = picked || parts.find((p) => p[3])?.[0] || parts[0]?.[0] || '';
  return (
    <div>
      <AdminBars small id="stack" value={on} onPick={setPicked} bars={parts.map(([t, , , n]) => ({ t, n: n || null, hot: true }))} />
      {parts.map(([t, , el]) => <section key={t} hidden={t !== on} className="mt-3">{el}</section>)}
    </div>
  );
};
