import { expect, it } from 'vitest';
import { firstOf, noRealAnswer, withoutEmpty } from './twoMinds';
const w = (ms: number, v?: string) => new Promise<string>((ok, no) => setTimeout(() => (v ? ok(v) : no(new Error('x'))), ms));
it('fast first: the second is never asked', async () => { const asked: string[] = []; let m = ''; expect(await firstOf(['a', 'b'], 'a', (x) => { asked.push(x); return w(5, x); }, (x) => { m = x; }, () => {}, 30)).toBe('a'); expect(asked).toEqual(['a']); expect(m).toBe('a'); });
it('slow first: the second wins', async () => { let m = ''; expect(await firstOf(['a', 'b'], 'a', (x) => w(x === 'a' ? 200 : 10, x), (x) => { m = x; }, () => {}, 20)).toBe('b'); expect(m).toBe('b'); });
it('first fails early: error at once, the loop goes on', async () => { await expect(firstOf(['a', 'b'], 'a', () => w(5), () => {}, () => {}, 30)).rejects.toThrow(); });
it('second fails, first still answers', async () => { const lost: string[] = []; expect(await firstOf(['a', 'b'], 'a', (x) => (x === 'a' ? w(80, 'a') : w(5)), () => {}, (x) => lost.push(x), 10)).toBe('a'); expect(lost).toEqual(['b']); });
it('empty answers', () => { expect(noRealAnswer('সেল না হলে কী হবে?', 'ঠিক আছে।')).toBe(true); expect(noRealAnswer('গান বন্ধ করো', 'ঠিক আছে।')).toBe(false); expect(noRealAnswer('সেল না হলে কী হবে?', 'ঠিক আছে, শোনো।')).toBe(false); });
it('her empty answers are not shown to her again', () => { const h = [{ role: 'user', text: 'সেল না হলে কী হবে?' }, { role: 'assistant', text: 'ঠিক আছে।' }, { role: 'user', text: 'গান বন্ধ করো' }, { role: 'assistant', text: 'ঠিক আছে।' }]; expect(withoutEmpty(h).map((x) => x.text)).toEqual(['গান বন্ধ করো', 'ঠিক আছে।']); });
