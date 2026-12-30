import { describe, expect, it } from 'vitest';
import { BargeIn } from './bargeIn';
const her = (i: number) => (i % 9 < 6 ? 0.12 + 0.05 * Math.sin(i * 1.7) : 0.005); // her words and small pauses
const run = (pc: boolean, echo: number, him: number) => { const b = new BargeIn(pc); for (let i = 0; i < 60; i++) { const o = Math.max(...[0, 1, 2, 3, 4, 5, 6].map((k) => (i >= k ? her(i - k) : 0))); const e = her(Math.max(0, i - 1)) * echo * (0.8 + 0.4 * ((i * 7) % 5) / 5) + 0.003, v = i >= 25 && i % 6 !== 0 ? him : 0; if (b.hear(Math.max(e, v), true, o)) return i; } return -1; };
describe('he speaks over her', () => {
  it('phone', () => { for (const e of [0, 0.02, 0.1]) { expect(run(false, e, 0)).toBe(-1); const at = run(false, e, 0.05); expect(at).toBeGreaterThanOrEqual(25); expect(at).toBeLessThan(33); } });
  it('pc', () => { for (const e of [0, 0.02, 0.1, 0.4]) expect(run(true, e, 0)).toBe(-1); const at = run(true, 0.05, 0.06); expect(at).toBeGreaterThanOrEqual(25); expect(at).toBeLessThan(36); });
});
