import React from 'react';

/**
 * 🔒 Dec 19 2026 20:57 (owner OK, team_a / team_b mockups): Admin › 05 Team & app pages (5.1 · 5.2 · 5.3) show all their
 * parts at once — A · B · C … one under another, no tabs, nothing to tap open. Same parts as the old tabs (AdminMerged).
 */
export const AdminStacked: React.FC<{ parts: Array<[string, React.ReactNode, string?]> }> = ({ parts }) => (
  <div className="space-y-5" data-testid="admin-stacked">
    {parts.map(([title, body, sub], i) => (
      <section key={title} data-testid={`stack-${i}`}>
        <div className="mb-2 flex items-baseline gap-2 px-0.5">
          <span className="text-[11px] font-semibold text-slate-400">{String.fromCharCode(65 + i)}</span>
          <b className="text-[13px] font-bold tracking-[0.08em] text-slate-900 dark:text-slate-100">{title.toUpperCase()}</b>
          {sub && <span className="truncate text-[12px] text-slate-500 dark:text-slate-400">{sub}</span>}
        </div>
        <div className="border border-[#E3E3E8] bg-[#F4F4F6] p-3 dark:border-[#2A2A2F] dark:bg-[#1C1C1F]">{body}</div>
      </section>
    ))}
  </div>
);
