import { describe, expect, it, vi } from 'vitest';
vi.mock('../../lib/supabase', () => ({ supabase: {} }));
vi.mock('./StorePanel', () => ({ loadDemos: vi.fn(), slugify: vi.fn(), uploadImage: vi.fn() }));
import { priceOf, samplesOf, type P } from './FirstProducts';
const p = (o: Partial<P>): P => ({ id: 'a', name: 'Kurti', price: 850, active: true, created_at: '2026-12-31T00:00:10Z', updated_at: '2026-12-31T00:00:10Z', ...o });
describe('first products', () => {
  it('reads Bangla prices and guesses none', () => { expect(priceOf('১,২০০')).toBe(1200); expect(priceOf('৳ 850')).toBe(850); expect(priceOf('')).toBe(0); expect(priceOf('abc')).toBe(0); });
  it('hides only the untouched samples of the design', () => {
    const demo = [['Kurti', 'x', 'x', 850]], made = '2026-12-31T00:00:00Z';
    expect(samplesOf([p({})], demo, made)).toHaveLength(1);
    for (const o of [{ name: 'Mine' }, { price: 900 }, { created_at: '2026-12-31T05:00:00Z', updated_at: '2026-12-31T05:00:00Z' }, { updated_at: '2026-12-31T09:00:00Z' }]) expect(samplesOf([p(o)], demo, made)).toHaveLength(0);
  });
});
