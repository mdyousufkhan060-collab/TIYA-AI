import { beforeEach, describe, expect, it } from 'vitest';
import { bare, keepWay, lessonsFor, waysFor, wasWrong } from './mindLessons';
const box: Record<string, string> = {};
beforeEach(() => { for (const k in box) delete box[k]; (globalThis as any).localStorage = { getItem: (k: string) => box[k] ?? null, setItem: (k: string, v: string) => { box[k] = v; }, removeItem: (k: string) => { delete box[k]; } }; });
describe('lesson book', () => {
  it('what he will copy goes on the screen, not into her mouth', async () => { const { splitWritten } = await import('./deepThink'); expect(splitWritten('লিখে দিয়েছি।\n<<<\n```python\nx = list(dict.fromkeys(x))\n```\n>>>\nক্রম ঠিক থাকবে।')).toEqual({ say: 'লিখে দিয়েছি।\n \nক্রম ঠিক থাকবে।'.replace('\n \n', '\n\n'), written: 'x = list(dict.fromkeys(x))' }); expect(splitWritten('শুধু কথা').written).toBe(''); });
  it('each kind of user gets his own lessons', () => { expect(lessonsFor('student')).toContain('A SUM'); expect(lessonsFor('student')).not.toMatch(/courier|left_orders|shop_visits/); expect(lessonsFor('business')).toContain('courier'); expect(lessonsFor('business')).not.toContain('ONE PERSON or SHOP'); });
  it('remembers where it looked, not names or dates; forgets a way that was wrong', () => {
    const b = bare('site', { list: 'shops', where: [{ col: 'shop', is: 'has', value: 'IYABD' }], from_day: '2026-12-01', group_by: 'day' });
    expect(b).toBe('site shops where shop has with days per day');
    keepWay('কুরিয়ারে কত টাকা আটকে আছে', [b], 'business');
    expect(waysFor('কুরিয়ারে টাকা আটকে কত', 'business')).toContain('per day'); expect(waysFor('কুরিয়ারে টাকা আটকে কত', 'me')).toBe(''); expect(waysFor('আবহাওয়া কেমন থাকবে', 'business')).toBe('');
    wasWrong('না ভুল বলছো তুমি'); expect(waysFor('কুরিয়ারে টাকা আটকে কত', 'business')).toBe('');
  });
});
