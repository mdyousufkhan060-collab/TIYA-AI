import { describe, expect, it, vi } from 'vitest';
vi.mock('./onlyRose', () => ({ onlyRose: () => false }));
vi.mock('./supabase', () => ({ supabase: { rpc: () => Promise.resolve({}), from: () => ({}), auth: { onAuthStateChange: () => ({}) }, functions: {} } }));
import { asksHow, findPages, pagesFor } from './mindBook';
describe('the right page first', () => {
  it('his questions of 12:39-12:43 open the order journey', () => {
    for (const q of ['কাস্টমার একটা পার্সেল অর্ডার দিছে ওয়েবসাইটে, তখন ওই পার্সেলটা কুরিয়ারে তুমি কিভাবে সেন্ড করবে?', 'কাস্টমারের যদি এড্রেস ভুল দেয় অথবা এড্রেস কম দেয় এটা তো তুমি কুরিয়ার পর্যন্ত সেন্ড করো তুমি তাই না?', 'ভয়েসের মাধ্যমে মানুষ অর্ডার দিলে যদি অ্যাড্রেস ভুল বলে অথবা সংক্ষেপে বলে, তখন কি তুমি পুরো অ্যাড্রেসটা চেয়ে নেও?']) {
      expect(asksHow(q), q).toBe(true); expect(findPages(q, false).join('\n'), q).toMatch(/Order journey/);
    }
  });
  it('what does one get: the one page that says it', () => { for (const q of ['আমাদের ওয়েবসাইট এবং দোকান যারা নিবে তারা আমাদের কাছ থেকে কি কি সুযোগ সুবিধা পাবে একটু বলো।', 'দোকান নিলে কী কী সুবিধা পাবো?']) expect(findPages(q, false, 3).join('\n'), q).toMatch(/EVERY SHOP: 1/); });
  it('other subjects open their own page', () => {
    expect(findPages('নিজের ডোমেইন কিভাবে বসাবো?', false).join('\n')).toMatch(/domain/i);
    expect(findPages('স্টাফ যোগ করবো কিভাবে, ম্যানেজার কী পারে?', false).join('\n')).toMatch(/staff/i);
    expect(findPages('পণ্য ফেরত দিলে নিয়ম কী?', false).join('\n')).toMatch(/return/i);
  });
  it('admin pages stay with the admin; a plain number question opens nothing', () => { expect(findPages('ডিলিট পরিষ্কার clean-up', false).join('\n')).not.toMatch(/\(admin\)/); expect(pagesFor('আজকে কতজন মেসেজ দিছে', true)).toBe(''); });
});
