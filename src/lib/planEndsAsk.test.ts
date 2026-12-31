import { expect, it, vi } from 'vitest';
vi.mock('./supabase', () => ({ supabase: {} }));
import { isPlanEndsAsk, planEndsText } from './planEndsAsk';
it('his real sentences of Dec 31', () => {
  for (const s of ['আরে ম্যাচটা না, আমাদের ওয়েবসাইটের দোকানের কার ম্যাচ শেষ হচ্ছে এটা দেখ।', 'আমাদের কাছ থেকে যারা ওয়েবসাইটগুলো নিচ্ছে এবং অথবা রোজ প্রিমিয়াম নিচ্ছে তাদের কি কেউর মেয়াদ শেষ হয়ে যাচ্ছে এরকম কোন কিছু আছে?', 'কোনটার মেয়াদ যাচ্ছে সেটা তুমি দেখো দেখে আমাকে বলো।',
    'তোমাকে বলছি যারা আমাদের কাছ থেকে দোকানগুলো নিয়েছে 15 দিনের ফ্রি ট্রায়ালে, তারপর রোজ প্রিমিয়াম নিয়েছে এক মাসের ট্রায়ালে, তাদের কি মেয়াদগুলো আছে নাকি এর মেয়াদ শেষ হবে আজকে এরকম কোন কিছু আছে?']) expect(isPlanEndsAsk(s), s).toBe(true);
});
it('not other things', () => { for (const s of ['আজকের ক্রিকেট ম্যাচ কখন শেষ হবে', 'ওষুধের মেয়াদ কবে শেষ', 'আমার দোকানের মেয়াদ কবে শেষ', 'আজ কয়টা অর্ডার বাকি', 'ওয়েবসাইট বানাতে কত লাগে', 'ম্যাচ কার জিতলো', 'ওয়েবসাইটের প্ল্যানগুলো কী কী আছে']) expect(isPlanEndsAsk(s), s).toBe(false); });
it('says who and when', () => {
  const now = Date.parse('2026-12-31T03:25:00Z');
  const t = planEndsText([{ shop: 'A shop', owner: 'Rahim', what: 'ওয়েবসাইটের ফ্রি দিন', end: Date.parse('2027-01-02T15:19:31Z') }, { shop: 'B', owner: '', what: 'x', end: Date.parse('2027-01-07T15:22:00Z') }], '', now);
  expect(t).toContain('আজ কারো মেয়াদ শেষ হচ্ছে না'); expect(t).toContain('A shop (মালিক Rahim)'); expect(t).toContain('২ জানুয়ারি রাত ৯:১৯'); expect(t).toContain('আর ২ দিন');
  expect(planEndsText([{ shop: 'A shop', owner: '', what: 'x', end: Date.parse('2099-12-31T00:00:00Z') }], 'a shop-এর মেয়াদ কবে', now)).toContain('লাইফটাইম');
});
