// 🔒 Dec 13 2026 (owner): blue verified badge right after MY ROSE BD's own name on myrosebd.com (header, footer), like
// Facebook's — MY ROSE BD is a registered business (trade licence). Same badge as the shops' (public/demos/vtick.js).
import React from 'react';
export const VerifiedTick: React.FC<{ size?: number }> = ({ size = 17 }) => (
  <span role="img" aria-label="Verified" title="Verified · registered business" className="ml-0.5 inline-block shrink-0 align-[-0.18em] leading-none" style={{ width: size, height: size }}>
    <svg viewBox="0 0 24 24" width="100%" height="100%" aria-hidden="true">
      <path fill="#e11d48" d="M12 1.5l2.4 1.8 3-.2 1 2.8 2.6 1.6-.7 2.9 1.3 2.7-2.2 2 .1 3-2.9.8-1.5 2.6-2.9-.8L12 22.5l-2.2-1.8-2.9.8-1.5-2.6-2.9-.8.1-3-2.2-2 1.3-2.7-.7-2.9 2.6-1.6 1-2.8 3 .2z" />
      <path fill="none" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" d="M7.5 12.3l3 3 6-6.3" />
    </svg>
  </span>
);
