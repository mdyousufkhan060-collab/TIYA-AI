import { describe, expect, it, vi } from 'vitest';
vi.mock('./supabase', () => ({ supabase: { auth: {} } }));
vi.mock('./shopLogin', () => ({ OWN_LOGIN: '', shopHere: () => '' }));
vi.mock('./twoDoors', () => ({ SHOP_DOOR: false }));
import { handOver, noteShop, stepOut } from './logoutHere';

const A = '11111111-1111-4111-8111-111111111111', B = '22222222-2222-4222-8222-222222222222', N = '33333333-3333-4333-8333-333333333333';
const box = (o: Record<string, string> = {}) => ({ o, getItem: (k: string) => o[k] ?? null, setItem: (k: string, v: string) => { o[k] = v; }, removeItem: (k: string) => { delete o[k]; } });

describe('log out only here', () => {
  it('ROSE goes, two shop apps stay in on one moved login', () => {
    const b = box({ common: 'T' }); noteShop(b, A, ''); noteShop(b, B, ''); noteShop(b, A, '');
    expect(handOver(b, 'common')).toBe(true);
    const m = JSON.parse(b.o.rose_shop_logins);
    expect(b.o.common).toBeUndefined(); expect(m[A]).toBe(m[B]); expect(b.o[m[A]]).toBe('T');
  });
  it('no shop app here: nothing is moved', () => { const b = box({ common: 'T' }); expect(handOver(b, 'common')).toBe(false); expect(b.o.common).toBe('T'); });
  it('a shop with its own Gmail keeps it', () => {
    const b = box({ common: 'T', own: 'X', rose_shop_logins: JSON.stringify({ [A]: 'own' }), rose_shop_common: JSON.stringify([A]) });
    expect(handOver(b, 'common')).toBe(false); expect(b.o.own).toBe('X');
  });
  it('a shop on the common login goes: ROSE stays', () => {
    const b = box({ common: 'T' }); noteShop(b, A, '');
    expect(stepOut(b, A, '', N)).toBe(true); expect(b.o.common).toBe('T');
    expect(JSON.parse(b.o.rose_shop_logins)[A]).toBe(`rose-shop-login-${N}`); expect(b.o[`rose-shop-login-${N}`]).toBeUndefined();
    expect(handOver(b, 'common')).toBe(false); // and it is not signed in again by ROSE's log out
  });
  it('a shop alone on its own login closes it properly; with a neighbour it only steps out', () => {
    const k = `rose-shop-login-${A}`;
    expect(stepOut(box({ rose_shop_logins: JSON.stringify({ [A]: k }) }), A, k, N)).toBe(false);
    const b = box({ [k]: 'T', rose_shop_logins: JSON.stringify({ [A]: k, [B]: k }) });
    expect(stepOut(b, A, k, N)).toBe(true); expect(b.o[k]).toBe('T'); expect(JSON.parse(b.o.rose_shop_logins)[B]).toBe(k);
  });
});
