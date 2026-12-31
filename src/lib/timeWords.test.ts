import { expect, test } from 'vitest';
import { timeNote } from './timeWords';
import { asksFact, saysBye } from './mindTurn';
const now = Date.parse('2026-12-31T07:39:00Z');
test('from when he means', () => {
  const a = timeNote('বর্তমানে অ্যাড চলতাছে কালকে 12:00 টা থেকে আজকে 1:39 এই পর্যন্ত কয়জনে মেসেজ দিয়েছে?', now); expect(a).toContain('from_day=2026-12-30 from_time=12:00'); expect(a).toContain('from_day=2026-12-31 from_time=00:00');
  expect(timeNote('কাল রাত ১২টা থেকে কয়জন?', now)).toContain('from_day=2026-12-31 from_time=00:00');
  expect(timeNote('গতকাল বিকাল ৫টা থেকে কয়জন মেসেজ দিছে', now)).toContain('from_day=2026-12-30 from_time=17:00');
  expect(timeNote('আজ সকাল ৮টা থেকে', now)).toContain('from_day=2026-12-31 from_time=08:00'); expect(timeNote('আজ কয়জন?', now)).toBe('');
});
test('goodbye is not looked up, what people get from her is', () => {
  expect(saysBye('ঠিক আছে, তুমি এখন রাখতে পারো।')).toBe(true); expect(asksFact('ঠিক আছে, তুমি এখন রাখতে পারো।', 1)).toBe(false);
  expect(saysBye('এই দামটা মনে রাখো')).toBe(false); expect(saysBye('স্টকে কয়টা রাখতে পারি?')).toBe(false);
  expect(asksFact('রোজ, তোমাকে মানুষ কেন ব্যবহার করবে?')).toBe(true); expect(asksFact('এবার বলো তুমি বিজনেসের কি কি কাজ করতে পারো?')).toBe(true);
});
import { mayLook } from './freshWhileOpen';
test('an open ROSE loads the new version only when nobody uses it', () => { const s = { hidden: false, still: 95000, written: false, playing: false, editor: false }; expect(mayLook(s)).toBe(true); expect([mayLook({ ...s, still: 5000 }), mayLook({ ...s, written: true }), mayLook({ ...s, playing: true }), mayLook({ ...s, editor: true })]).toEqual([false, false, false, false]); });
