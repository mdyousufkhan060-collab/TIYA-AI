// 🔒 Dec 13 2026 (owner): blue verified tick after MY ROSE BD's own name on myrosebd.com (header, footer) — MY ROSE BD is a
// registered business (trade licence). Same blue as the shops' tick (public/demos/vtick.js). Tapping does nothing.
import React from 'react';
export const VerifiedTick: React.FC<{ size?: number }> = ({ size = 16 }) => (
  <span aria-label="Verified" title="Verified · registered business"
    className="ml-0.5 inline-grid shrink-0 place-items-center rounded-full bg-[#1d9bf0] align-[-0.12em] font-black leading-none text-white"
    style={{ width: size, height: size, fontSize: Math.round(size * 0.64) }}>✓</span>
);
