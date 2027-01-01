import { expect, it } from 'vitest';
import { QuotaPause, goOnNote } from './quotaPause';
const G = 'You exceeded your current quota, please check your plan and billing details.';
it('opens again twice, then no more; later again', () => {
  const q = new QuotaPause();
  expect([q.wait(G, false, 1e6), q.wait(G, false, 1.05e6), q.wait(G, false, 1.1e6), q.wait(G, false, 1.4e6)]).toEqual([3500, 12000, 0, 3500]);
});
it('never on Premium, never for a refused key', () => {
  const q = new QuotaPause();
  expect(q.wait(G, true)).toBe(0);
  expect(q.wait('Your prepayment credits are depleted', false)).toBe(0);
  expect(q.wait('API key not valid', false)).toBe(0);
  expect(q.wait('going away', false)).toBe(0);
});
it('goes on from where it was cut', () => {
  expect(goOnNote('আগে কারণ জানুন', 'পার্সেল ফেরত এলে কী করব', true)).toContain('Go on from exactly there');
  expect(goOnNote('', 'পার্সেল ফেরত এলে কী করব', false)).toContain('Answer that now');
  expect(goOnNote('', '', false)).toBe('');
});
