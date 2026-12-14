/**
 * LOCKED (owner, Nov 29 2026 12:05 PM): which AI a Gmail uses — its own file so nothing else changes it.
 *
 * - ROSE PREMIUM (server keys) is ON for a Gmail with active Premium, or an admin Gmail, as long as its switches in
 *   Admin → 03 USERS → that Gmail allow it (GEMINI / GROQ on, PAUSE off). The admins' own Gmails follow the same switches.
 * - While Premium is ON, the free keys on that phone (Settings → Connections) are NOT used: Premium goes first, always.
 * - Switched OFF (both off, or PAUSE on, or Premium ended): the phone's own free keys work again, by themselves.
 * - Voice needs the GEMINI switch (Groq cannot speak). GEMINI off + GROQ on = typed chat on Premium, voice on own key.
 */
import type { UserProfile } from '../types/tiya';
import { isProfilePremium } from '../components/settings/PremiumPage';
import { serverAiOn } from './serverAiSwitch';

export type PremiumUse = { on: boolean; voice: boolean; text: boolean };

export function premiumUse(profile: UserProfile | null, isAdmin: boolean, sharedByShop = false): PremiumUse {
  const p = (profile || {}) as UserProfile & { ai_gemini?: boolean | null; ai_groq?: boolean | null; ai_paused?: boolean | null };
  // 🔒 Dec 14 2026 (owner OK): SERVER AI switch OFF = everyone (admin too) runs on their own free key (serverAiSwitch.ts)
  if (!serverAiOn()) return { on: false, voice: false, text: false };
  // Dec 13 2026 (owner OK): a shop's MANAGER / FULL ACCESS with SHARE ROSE PREMIUM on runs on the owner's Premium
  // (the server checks it again in premium_consume, so this only picks the road; rpc my_shared_premium)
  if (sharedByShop && !isAdmin && p.ai_paused !== true && !isProfilePremium(profile)) return { on: true, voice: true, text: true };
  // LOCKED (owner, Dec 1 9:05 PM): the admin's GEMINI / GROQ switch ON for a Gmail = that Gmail uses the ROSE server,
  // even without a bought Premium (premium_consume allows it too). Every Gmail starts OFF.
  const switchedOn = !isAdmin && (p.ai_gemini === true || p.ai_groq === true);
  const base = isAdmin || isProfilePremium(profile) || switchedOn;
  if (!base || p.ai_paused === true) return { on: false, voice: false, text: false };
  // 🔒 Dec 14 2026 (owner OK): Premium tokens used up → the own free key takes over by itself (no stop)
  if (!isAdmin && !switchedOn && isProfilePremium(profile) && (p.premium_voice_left ?? 1) <= 0 && (p.premium_text_left ?? 1) <= 0) return { on: false, voice: false, text: false };
  if (switchedOn && !isProfilePremium(profile)) {
    const gemOn = p.ai_gemini === true;
    return { on: true, voice: gemOn, text: true };
  }
  const gem = p.ai_gemini !== false;
  const groq = p.ai_groq !== false;
  const on = gem || groq;
  return { on, voice: on && gem, text: on };
}

/** the admin changed a Gmail's switches: if it is this phone's own Gmail, the app reloads its profile at once */
export const PREMIUM_CHANGED = 'rose-premium-switch';
