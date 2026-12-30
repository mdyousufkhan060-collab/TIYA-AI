import React from 'react';
import { AdminBars } from './AdminBars';

/**
 * Admin › 05 Team & app pages (5.2 · 5.3). Dec 19 2026: all parts one under another. 🔒 Dec 30 2026 10:32 (owner: "সবকিছু নিচে যেতে হয় আমার"):
 * now the parts are bars in one row on top and only the chosen one is shown (AdminBars.tsx). Same parts, same actions.
 */
export const AdminStacked: React.FC<{ parts: Array<[string, React.ReactNode, string?]> }> = ({ parts }) => (
  <AdminBars id={parts[0]?.[0] || ''} bars={parts.map(([t, body, s]) => ({ t, s, el: <div className="border border-[#E3E3E8] bg-[#F4F4F6] p-3 dark:border-[#2A2A2F] dark:bg-[#1C1C1F]">{body}</div> }))} />
);
