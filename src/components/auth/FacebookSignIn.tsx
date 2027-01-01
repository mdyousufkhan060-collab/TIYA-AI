/**
 * 🔒 Dec 20 2026 16:21 (owner OK, facebook_login_mockup — "ডিজাইন লেয়ার যেন চেঞ্জ না হয়"): Facebook sign-in next to
 * Google on Welcome back / Create account. The button has the SAME look as the Google button (only the logo and name differ).
 * It shows by itself only when the Facebook provider is ON in Supabase (Auth › Providers › Facebook, set by the owner);
 * until then the page looks exactly as before. Facebook's own page opens, the person picks their own account. Own file.
 */
import React, { useEffect, useState } from 'react';
import { supabase, SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY } from '../../lib/supabase';

/** 🔒 Jan 1 2027 (owner): 17 people pressed it since Dec 20, nobody came in. The button stays away until it is seen working; then true (and FBWORKS in store-app.js) */
const FACEBOOK_WORKS = false;
/** is Facebook sign-in switched on in Supabase? (public settings, no secret) */
export function useFacebookOn(): boolean {
  const [on, setOn] = useState(false);
  useEffect(() => {
    if (!FACEBOOK_WORKS) return undefined;
    let live = true;
    fetch(`${SUPABASE_URL}/auth/v1/settings`, { headers: { apikey: SUPABASE_PUBLISHABLE_KEY } })
      .then((r) => r.json()).then((j) => { if (live) setOn(Boolean(j?.external?.facebook)); }).catch(() => undefined);
    return () => { live = false; };
  }, []);
  return on;
}

export const FacebookLogo: React.FC = () => <img src="/brand/social/facebook.png" alt="" className="h-5 w-5 shrink-0" />;

/** start Facebook sign-in; returns an error text or '' */
export async function facebookSignIn(redirectTo: string): Promise<string> {
  const { error } = await supabase.auth.signInWithOAuth({ provider: 'facebook', options: { redirectTo, scopes: 'email,public_profile' } });
  return error ? error.message : '';
}

/** a sign-in came back with an error (e.g. a Facebook ID opened with a phone number gives no email) → a clear Bangla line */
export function returnedSignInError(): string {
  try {
    const all = new URLSearchParams(window.location.search + '&' + window.location.hash.replace(/^#/, ''));
    const d = (all.get('error_description') || '').toLowerCase();
    if (!d) return '';
    if (d.includes('email')) return 'আপনার Facebook আইডিতে কোনো ইমেইল নেই (ফোন নম্বর দিয়ে খোলা), তাই Facebook দিয়ে ঢোকা গেল না। Google বা ইমেইল দিয়ে ঢুকুন।';
    return 'লগইন শেষ হয়নি। আবার চেষ্টা করুন, অথবা Google বা ইমেইল দিয়ে ঢুকুন।';
  } catch { return ''; }
}
