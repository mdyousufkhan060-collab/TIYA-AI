/**
 * PERSONALITY LOOK (owner, Dec 1 2026 5:00 PM: "যে মোডের লোগো … এক কালার হয়ে গেছে, আগে তো এই লোগো") — own file. LOCKED.
 * Each mode on Settings → PERSONALITY has its own picture and colour (the bar look is still the one ROSE bar).
 */
import { Briefcase, Code2, Drama, GraduationCap, HandHeart, Heart, HeartHandshake, Laugh, MessageCircle, PenLine, Smile, UtensilsCrossed } from 'lucide-react';
import type React from 'react';

export const PERSONALITY_LOOK: Record<string, { Icon: React.ElementType; color: string }> = {
  Normal: { Icon: MessageCircle, color: '#64748b' },
  Friendly: { Icon: Smile, color: '#16a34a' },
  Professional: { Icon: Briefcase, color: '#1d4ed8' },
  Funny: { Icon: Laugh, color: '#ca8a04' },
  Companion: { Icon: HeartHandshake, color: '#ea580c' },
  'GF Mode': { Icon: Heart, color: '#db2777' },
  Teacher: { Icon: GraduationCap, color: '#0284c7' },
  Developer: { Icon: Code2, color: '#7c3aed' },
  Hungry: { Icon: UtensilsCrossed, color: '#c2410c' },
  Nautanki: { Icon: Drama, color: '#9333ea' },
  Caring: { Icon: HandHeart, color: '#0d9488' },
  Custom: { Icon: PenLine, color: '#475569' },
};
