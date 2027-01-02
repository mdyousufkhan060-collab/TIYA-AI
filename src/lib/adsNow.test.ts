import { expect, test } from 'vitest';
import { adsFact, asksAds, sayCounts } from './adsNow';
import { bareLetter } from './letterAsk';
const row = (o: object) => ({ no: 1, id: '1', name: 'x', account: 'a', currency: 'BDT', status: 'ACTIVE', budget: 300, start: '2026-12-30T00:00:00Z', end: null, rejected: '', issues: '', campaign: '', life: null, today: null, ...o });
const now = Date.parse('2027-01-02T09:52:00Z');
test('his talk of 15:51: every line about the ads, and nothing else', () => {
  expect(asksAds('এড কি চলতাছে এখন?', now)).toBe(true);
  expect(asksAds('ঠিক আছে, তুমি এখন দেখো।', now + 30000)).toBe(true);
  expect(asksAds('আমার দোকান এখন দেখো', now + 40000)).toBe(false);
  expect(asksAds('ঠিক আছে, তুমি এখন দেখো।', now + 400000)).toBe(false);
  expect(asksAds('আমার অ্যাড্রেস কোথায়?', now + 900000)).toBe(false);
  expect(asksAds('পণ্যটা অ্যাড করো', now + 900000)).toBe(false);
  expect(asksAds('আজকে আমাদের অ্যাডের কি অবস্থা', now + 900000)).toBe(true);
});
test('Thamen runs, Page malik does not', () => {
  const t = adsFact([row({ name: 'Thamen - voice 47s', end: '2027-01-05T20:30:00+0600', today: { spend: 168.14, reach: 900, clicks: 77, messages: 12 } }), row({ name: 'Page malik - ting 36s', status: 'ADSET_PAUSED', end: '2027-01-01T20:00:00+0600' })] as never, now);
  expect(t).toContain('RUNNING NOW: 1 = "Thamen - voice 47s" (today spent 168 BDT, 900 people saw it, 77 clicks, 12 new messages; ends 2027-01-05 20:30)');
  expect(t).toContain('NOT RUNNING: "Page malik - ting 36s" (switched off)');
  expect(adsFact([row({ end: '2027-01-02T09:00:00Z' })] as never, now)).toContain('RUNNING NOW: 0');
});
test('a letter without a subject', () => {
  for (const q of ['তুমি আমার জন্য একটা পিসিতে একটা লেটার তৈরি করো।', 'পিসিতে একটি লেটার তৈরি করো', 'একটা আবেদনপত্র লিখে দাও', 'Create a letter on my PC']) expect(bareLetter(q), q).toBe(true);
  for (const q of ['ছুটির জন্য একটা আবেদন লিখে দাও', 'ম্যানেজারের কাছে একটা চিঠি লেখো', 'একটা সিভি বানাও', 'ওটা দিয়ে একটা লেটার তৈরি করো', 'চিঠির একটা খালি ফরম্যাট দাও']) expect(bareLetter(q), q).toBe(false);
});
test('77 is not 7', () => { expect(sayCounts('খরচ ১৬৮.১৪ BDT · ৭৭ ক্লিক · ১২টা মেসেজ')).toBe('খরচ ১৬৮.১৪ BDT · ৭৭ (সাতাত্তর) ক্লিক · ১২ (বারো)টা মেসেজ'); });
