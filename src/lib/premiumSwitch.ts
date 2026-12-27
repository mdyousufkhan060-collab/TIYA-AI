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
  const p = (profile || {}) as UserProfile & { ai_gemini?: boolean | null; ai_groq?: boolean | null; ai_paused?: boolean | null; premium_tokens?: number | null };
  // 🔒 Dec 14 2026 (owner OK): SERVER AI switch OFF = everyone (admin too) runs on their own free key (serverAiSwitch.ts)
  if (!serverAiOn()) return { on: false, voice: false, text: false };
  // Dec 13 2026 (owner OK): a shop's MANAGER / FULL ACCESS with SHARE ROSE PREMIUM on runs on the owner's Premium
  // (the server checks it again in premium_consume, so this only picks the road; rpc my_shared_premium)
  if (sharedByShop && !isAdmin && p.ai_paused !== true && (p.ai_gemini === true || p.ai_groq === true) && !isProfilePremium(profile)) return { on: true, voice: true, text: true };
  // 🔒 Dec 27 2026 13:09 (owner; replaces "the switch alone is enough" of Dec 1): a customer runs on Premium only while the owner
  // switched AI ON for his Gmail AND his Premium runs AND tokens are left. 0 tokens → his own free key by itself (premium_consume says the same).
  if (p.ai_paused === true) return { on: false, voice: false, text: false };
  if (!isAdmin) {
    const left = p.premium_tokens ?? (p.premium_voice_left ?? 0) * 112 + (p.premium_text_left ?? 0) * 3;
    if (!isProfilePremium(profile) || left <= 0) return { on: false, voice: false, text: false };
    const g = p.ai_gemini === true, q = p.ai_groq === true;
    return { on: g || q, voice: g, text: g || q };
  }
  const gem = p.ai_gemini !== false;
  const groq = p.ai_groq !== false;
  const on = gem || groq;
  return { on, voice: on && gem, text: on };
}

/** the admin changed a Gmail's switches: if it is this phone's own Gmail, the app reloads its profile at once */
export const PREMIUM_CHANGED = 'rose-premium-switch';
