import { describe, expect, it } from 'vitest';
import { dhaka, LISTS, sift } from './agentRead';
const R = [{ shop: 'IYABD', taken_on: '2026-12-02T05:00:00+00:00', orders: 2, plan_end: '2099-12-31T00:00:00Z' }, { shop: 'তুলি ফেসন', taken_on: '2026-12-23T20:30:00+00:00', orders: 0, plan_end: '2027-01-07T15:22:00Z' }, { shop: 'RH Fashion', taken_on: '2026-12-25T05:00:00+00:00', orders: 0, plan_end: '2027-01-09T01:00:00Z' }];
describe('reads the lists of the site', () => {
  it('who took a shop when, Dhaka time, lifetime said as a word', () => {
    const r: any = sift(R, {}, 'taken_on'); expect(r.count).toBe(3); expect(r.rows[1].taken_on).toBe('2026-12-24 02:30'); expect(r.rows[0].plan_end).toBe('lifetime'); expect(dhaka(null)).toBe('');
  });
  it('days, conditions, counting', () => {
    expect((sift(R, { from_day: '2026-12-24' }, 'taken_on') as any).count).toBe(2);
    expect((sift(R, { where: [{ col: 'orders', is: '>', value: '0' }] }, 'taken_on') as any).rows[0].shop).toBe('IYABD');
    expect((sift(R, { group_by: 'day', sum: 'orders' }, 'taken_on') as any).groups).toEqual([{ day: '2026-12-02', count: 1, sum: 2 }, { day: '2026-12-24', count: 1, sum: 0 }, { day: '2026-12-25', count: 1, sum: 0 }]);
    expect((sift(R, { where: [{ col: 'emai', is: '=', value: 'x' }] }) as any).ok).toBe(false);
  });
  it('yes / no columns, the two weeks side by side, a word in the other script', () => {
    const t = [{ title: 'ক', done: false, at: '2026-12-31T04:00:00Z' }, { title: 'খ', done: true, at: '2026-12-20T04:00:00Z' }], now = Date.parse('2026-12-31T05:00:00Z');
    expect((sift(t, { where: [{ col: 'done', is: '=', value: '0' }] }, 'at') as any).count).toBe(1);
    const g: any = sift(t, { group_by: 'day' }, 'at', now); expect([g.today_and_6_days_before.count, g.the_7_days_before_that.count]).toEqual([1, 1]);
    expect((sift(t, { where: [{ col: 'title', is: 'has', value: 'hoodie' }] }, 'at') as any).note).toContain('other script');
  });
  it('nothing private is in a list', () => { expect(Object.values(LISTS).filter((l) => l.who !== 'me').map((l) => l.cols).join(',')).not.toMatch(/email|phone|address|birth|customer_name|token(?!s_used)|trx|sender_number|pay_proof|pixels|\bnote\b/); });
});
