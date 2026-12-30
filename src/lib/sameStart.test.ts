import { describe, expect, it, vi } from 'vitest';
import { sameBegin, SameStart } from './sameStart';
const tone = (s: number, v: number) => new Float32Array(Math.round(s * 24000)).fill(v);
describe('one sentence is not begun twice', () => {
  it('words', () => {
    expect(sameBegin('ঠিক আছে,', 'ঠিক আছে, তোমার')).toBe(true); expect(sameBegin('সিল্কজোর ১০৪৪', 'সিল্কজোর ১০৪৪ নম্বর')).toBe(true); expect(sameBegin('অবশ্যই বস! তোমার', 'অবশ্যই বস! তোমার এমডি')).toBe(true);
    expect(sameBegin('চোখটা একটু', 'রাফি খুঁজে পেয়েছে')).toBe(false); expect(sameBegin('ঠিক আছে', 'ঠিক')).toBeNull();
  });
  it('goes on from there', () => {
    vi.useFakeTimers(); const out: Float32Array[] = []; let t = 1000; const s = new SameStart((f) => out.push(f), () => t);
    s.words('ঠিক আছে,'); s.sound(tone(1.5, 0.3)); t = 1900; s.cut(); expect(out.length).toBe(1);
    t = 2300; s.words('ঠিক আছে, তোমার এমডি'); s.sound(tone(0.6, 0.3)); expect(out.length).toBe(1); s.sound(tone(1, 0.3)); expect(out.length).toBe(2);
    expect(out[1].length / 24000).toBeGreaterThan(0.6); expect(out[1].length / 24000).toBeLessThan(1.2); expect(s.joined).toBe(true); s.sound(tone(0.5, 0.3)); expect(out.length).toBe(3);
  });
  it('another answer is heard whole', () => {
    const out: Float32Array[] = []; let t = 1000; const s = new SameStart((f) => out.push(f), () => t); s.words('চোখটা একটু'); s.sound(tone(1, 0.3)); t = 1700; s.cut(); t = 2200; s.words('রাফি খুঁজে পেয়েছে'); s.sound(tone(0.4, 0.3)); expect(out[1].length).toBe(9600); expect(s.joined).toBe(false); vi.useRealTimers();
  });
});
