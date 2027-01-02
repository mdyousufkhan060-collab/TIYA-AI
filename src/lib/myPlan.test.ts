import { describe, expect, it, vi } from 'vitest';
vi.mock('./supabase', () => ({ supabase: {} }));
import { isMyPlanAsk, planFact, wantsOnPc } from './myPlan';
describe('his own plan', () => {
  it('his words of Jan 2 13:52', () => {
    for (const q of ['কি তোমার এই রোজের প্রিমিয়ামটার মেয়াদ যাবে?', 'আমার প্রিমিয়ামের মেয়াদ কবে শেষ', 'রোজের মেয়াদ কত দিন আছে', 'when does my premium expire']) expect(isMyPlanAsk(q), q).toBe(true);
    for (const q of ['কে কার বিজনেস ম্যাচ শেষ হবে দেখো তো', 'কোন দোকানের মেয়াদ শেষ', 'আমার ওষুধের মেয়াদ', 'রোজ, কেমন আছো', 'আমার দোকানের মেয়াদ কবে শেষ']) expect(isMyPlanAsk(q), q).toBe(false);
    expect(wantsOnPc('দেখে আমাকে বলো পিসিতে।')).toBe(true); expect(wantsOnPc('আজ কয়টা অর্ডার')).toBe(false);
  });
  it('the date is said, lifetime too, an admin never closes', () => {
    const now = Date.parse('2027-01-02T08:00:00Z'), a = planFact({ plan: 'premium', paid_until: '2027-06-03T16:39:35Z', premium_voice_left: 9772, premium_text_left: 364833 }, { business: true, locked: false, status: 'trial', days_left: 26 }, true, now);
    expect(a).toContain('2027-06-03 22:39'); expect(a).toContain('153 days'); expect(a).toContain('admin');
    expect(planFact({ plan: 'x', paid_until: '2099-12-31T00:00:00Z' }, null, false, now)).toContain('lifetime');
    expect(planFact({ plan: 'free' }, { business: true, locked: false, status: 'trial', days_left: 12 }, false, now)).toContain('12 days left');
  });
});
