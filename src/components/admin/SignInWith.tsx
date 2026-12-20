/**
 * 🔒 Dec 20 2026 (owner OK, facebook_login_mockup): how a Gmail signs in — GOOGLE / FACEBOOK / EMAIL — with the
 * official logos, shown on the customer row and on the customer's page (2.1 Customers). Data from admin_customers()
 * (auth providers, admin-only). Own file.
 */
import React from 'react';

const NAMES: Record<string, string> = { google: 'GOOGLE', facebook: 'FACEBOOK', email: 'EMAIL' };
const LOGO: Record<string, string> = { google: '/brand/google.svg', facebook: '/brand/social/facebook.png' };

export const signInList = (p?: string[] | null) => [...new Set((p || []).filter(Boolean))];

export const SignInChips: React.FC<{ providers?: string[] | null }> = ({ providers }) => (
  <>
    {signInList(providers).map((k) => (
      <span key={k} data-testid={`signin-${k}`}
        className={`inline-flex items-center gap-1 px-2 py-0.5 text-[9.5px] font-extrabold ${k === 'facebook' ? 'bg-[#E7F0FE] text-[#1877F2]' : 'bg-slate-100 text-slate-700'}`}>
        {LOGO[k] ? <img src={LOGO[k]} alt="" className="h-3 w-3" /> : <span>✉</span>}{NAMES[k] || k.toUpperCase()}
      </span>
    ))}
  </>
);

/** one line for the customer page: "Google · last sign-in 20 Dec 2026, 3:05 PM" */
export const signInText = (providers?: string[] | null, last?: string | null) => {
  const who = signInList(providers).map((k) => (k === 'email' ? 'Email' : k[0].toUpperCase() + k.slice(1))).join(' + ') || '—';
  const when = last ? new Date(last).toLocaleString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit' }) : '';
  return when ? `${who} · last sign-in ${when}` : who;
};
