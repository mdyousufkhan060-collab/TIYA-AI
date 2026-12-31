import { expect, it, vi } from 'vitest';
vi.mock('./supabase', () => ({ supabase: {} }));
import { emptyLook, hideNumbers } from './businessKnow';
it('her six empty lines of Dec 31', () => {
  for (const s of ['আচ্ছা ইউসুফ, আমি সবগুলোর মেয়াদ ভালো করে চেক করে দেখতেছি। সেটা এখনই তোমাকে জানাইতাছি।', 'একটু দেখে বলছি ইউসুফ, রেকর্ডগুলো চেক করছি', 'ঠিক আছে ইউসুফ, দোকানের পার্সেল বা অর্ডারের কী অবস্থা, আমি এখনই চেক করে বলছি।', 'ইউসুফ, আমি পুরো ব্যাপারটাই ভালো করে দেখে তোমাকে সব জানিয়ে দিতাছি, একটু শান্ত হও গো।']) expect(emptyLook('কোনটার মেয়াদ যাচ্ছে সেটা দেখো', s), s).toBe(true);
});
it('real answers and other jobs are left alone', () => {
  expect(emptyLook('আজ কয়টা অর্ডার', 'আজ ১২টা অর্ডার এসেছে, বাকিটা দেখছি')).toBe(false);
  expect(emptyLook('ভিডিওটার কমেন্টে রিপ্লাই দাও', 'ঠিক আছে, দেখছি')).toBe(false);
  expect(emptyLook('আজ কয়টা অর্ডার', 'আজ কোনো অর্ডার আসেনি।')).toBe(false);
});
it('no phone number goes to the AI', () => { expect(hideNumbers('নাহিদ: 01763942916 Whatsapp, ০১৭১৯-৫০০৫০৪')).not.toMatch(/017|০১৭/); expect(hideNumbers('২০২৬-১২-৩১ বিক্রি 12500')).toContain('12500'); });
