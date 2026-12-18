/**
 * 🔒 Dec 18 2026 (owner OK, Admin-menu-merge-mockup) — own file.
 * Several admin pages shown one under another in ONE tab, each with a small coloured heading
 * (e.g. Money in › TO APPROVE = shop plans · ROSE premium · ROSE business; Prices › GIFTS = gift codes · lifetime gift).
 * The pages themselves are unchanged.
 */
import React from 'react';

export const AdminStack: React.FC<{ parts: Array<[string, string, React.ReactNode]> }> = ({ parts }) => (
  <div className="space-y-5">
    {parts.map(([title, color, el]) => (
      <section key={title}>
        <p className="mb-2 flex items-center gap-2 text-[11.5px] font-extrabold tracking-wider" style={{ color }}>
          <span className="h-2.5 w-2.5 rounded-[3px]" style={{ background: color }} />{title}
        </p>
        {el}
      </section>
    ))}
  </div>
);
