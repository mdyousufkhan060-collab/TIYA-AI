import { describe, expect, it } from 'vitest';
import { MicBack } from './micBack';
describe('micBack', () => {
  it('silent phone, three openings: never asks', () => { const m = new MicBack(); let t = 1000; m.block(0.001, false, false, t); for (let k = 0; k < 3; k++) { for (let i = 0; i < 40; i++) m.block(0, true, false, t += 85); expect(m.mayAsk()).toBe(false); m.block(0.002, false, false, t += 85); } });
  it('cut while he speaks: asks once, not again', () => { const m = new MicBack(); let t = 1000; m.block(0.08, false, false, t); for (let i = 0; i < 40; i++) m.block(0, true, false, t += 85); expect(m.mayAsk()).toBe(true); m.block(0.08, false, false, t += 85); for (let i = 0; i < 40; i++) m.block(0, true, false, t += 85); expect(m.mayAsk()).toBe(false); });
  it('her own voice in the mic is not his', () => { const m = new MicBack(); m.block(0.2, false, true, 1000); for (let i = 0; i < 40; i++) m.block(0, true, false, 1085 + i * 85); expect(m.mayAsk()).toBe(false); });
});
