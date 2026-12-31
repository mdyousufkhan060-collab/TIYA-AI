import { describe, expect, it } from 'vitest';
import { deadMic, FalseStop } from './falseStop';
const run = (levels: number[], floor = 0.002) => { const f = new FalseStop(); f.begin(1000); let t = 1000; for (const l of levels) { t += 85; const r = f.hear(l, 0.085, floor, t); if (r) return `${r} ${t - 1000}`; } return 'open'; };
describe('she is not stopped by her own voice', () => {
  it('a burst of echo, then nobody: she goes on after about a second', () => { expect(run([0.16, 0.1, 0.03, ...Array(12).fill(0.001)])).toBe('on 1020'); });
  it('he goes on talking: she stops for good, quickly', () => { expect(run([0.1, 0.1, 0.08, 0.05, 0.06, 0.07, 0.05, 0.06])).toMatch(/^he (5|6)\d\d$/); });
  it('one click is not a voice', () => { expect(run([0, 0, 0, 0, 0.2, 0, 0, 0, 0, 0, 0, 0])).toMatch(/^on/); });
  it('dead silence of the mic is no measure', () => { expect(deadMic(0)).toBe(true); expect(deadMic(0.0009)).toBe(false); });
});
