import { describe, expect, it, vi } from 'vitest';
vi.mock('./supabase', () => ({ supabase: {} }));
import { adCards, cardKind } from './needsYou';
describe('needs you', () => {
  const p = { kind: 'other', num: null, note: '', ord: false };
  it('people who wait for a call never get YES (that would write to them)', () => {
    expect(cardKind({ ...p, num: '01700000000' })).toBe('call');
    expect(cardKind({ ...p, note: 'দোকান সাজাতে সহযোগিতা চান' })).toBe('call');
    expect(cardKind({ ...p, note: 'wants help setting up the shop; needs a call.' })).toBe('call');
  });
  it('discount, refund and orders are questions', () => {
    expect(cardKind({ ...p, kind: 'discount', num: '01700000000' })).toBe('yesno');
    expect(cardKind({ ...p, ord: true })).toBe('yesno');
    expect(cardKind({ ...p, note: 'কালকের মধ্যে ডেলিভারি চান' })).toBe('yesno');
  });
  it('only advice that one yes can do', () => {
    const a = (advice: string, new_budget?: number) => ({ ad_id: '1', name: 'x', say: 's', advice, new_budget });
    expect(adCards([a('hold'), a('wait'), a('fix'), a('new_video'), a('raise')])).toEqual([]);
    expect(adCards([a('stop'), a('lower', 200)]).map((x) => [x.do, x.budget])).toEqual([['pause', undefined], ['budget', 200]]);
  });
});
