import { expect, test } from 'vitest';
import { peoplePer, writers } from './agentRead';
import { secondLook, shopLines } from './agentMind';
import { asksPrice, pagesFor } from './mindBook';
const m = (customer_name: string, direction: string, created_at: string) => ({ customer_name, direction, created_at, body: 'ক', channel: 'whatsapp' });
const l = [m('A', 'in', '2026-12-30T05:00:00Z'), m('A', 'out', '2026-12-30T05:01:00Z'), m('A', 'in', '2026-12-30T06:00:00Z'), m('B', 'in', '2026-12-31T05:00:00Z'), m('B', 'out', '2026-12-31T05:02:00Z')];
test('per day: people, not rows with our answers', () => { expect(peoplePer(l, 'day').groups).toEqual([{ day: '2026-12-30', people: 1, messages_from_customers: 2 }, { day: '2026-12-31', people: 1, messages_from_customers: 1 }]); });
test('who waits: the one whose words are the last', () => { expect((writers(l, new Set(), false).nobody_answered_after_their_last_words as Array<{ name: string }>).map((x) => x.name)).toEqual(['A']); });
test('no shop is cut in the middle', () => { const t = shopLines(Array.from({ length: 300 }, (_, i) => ({ shop: `দোকান ${i}`, open: true, long: 'x'.repeat(100) }))); expect(t).toContain('more shops are not shown'); expect(t.split('\n').slice(1, -1).every((x) => /open: true; long: x{100}$/.test(x))).toBe(true); });
test('our prices are laid out, a product price is not ours', () => {
  expect(pagesFor('আমাদের ওয়েবসাইটের দাম কত, আর এক বছর পরে আবার কত দিতে হবে?', true)).toContain('14,400');
  expect(asksPrice('এই হুডির দাম কত?')).toBe(false);
});
test('never sent away to look himself', () => { expect(secondLook('আপনি ROSE-এর প্ল্যান তালিকাটি দেখে নিতে পারেন।', 0, 'HIS QUESTION: দাম কত')).toContain('sends him away'); expect(secondLook('Settings বারে চাপুন, সেখানে প্ল্যান অপশনে গেলে দাম পাবেন', 0, 'HIS QUESTION: প্ল্যান কোথায় দেখব')).toBe(''); });
import { plainNames } from './agentMind';
test('lifetime and yearly are never mixed', () => { const t = pagesFor('লাইফটাইম নিলে প্রতি বছর কি আর টাকা দিতে হবে?', true); expect(t).toContain('YES, 8,000 from year two'); expect(t).toContain('NO 8,000 here'); expect(asksPrice('কার কার প্ল্যান শেষ, কত দিন বাকি?')).toBe(false); });
test('names of lists stay inside, water is পানি', () => { expect(plainNames('আমাদের "my_money" তালিকায় লিখুন, প্রচুর জল পান করুন, জলবায়ু')).toBe('আমাদের খরচের খাতা তালিকায় লিখুন, প্রচুর পানি পান করুন, জলবায়ু'); });
test('how in the shop: the real steps lie on the table', () => {
  for (const [q, w] of [['আমার দোকানে কুপন কিভাবে বানাব?', 'ADD COUPON'], ['কাস্টমার ফোন ধরে না, পার্সেল ফেরত আসে, আমি কি করব?', 'ORDER SHIELD'], ['বিকাশ নম্বর কোথায় বসাব?', 'personal or merchant'], ['ডেলিভারি চার্জ কিভাবে বদলাব?', 'DELIVERY CHARGE BY WEIGHT'], ['স্টাফ কিভাবে যোগ করব?', 'GIVE ACCESS']]) expect(pagesFor(q, false), q).toContain(w);
  expect(secondLook('আপনার দোকানে কুপন তৈরি করার কোনো অপশন নেই, তবে পরিকল্পনায় আছে।', 0, 'x')).toContain('missing in our app');
});
test('shops are counted by code', () => { const t = shopLines([{ shop: 'A', owner: 'o', taken_on: '2026-12-30 01:00', open: true, sells_online: 'the owner switched it off', own_products: 4, orders: 0 }, { shop: 'B', owner: 'p', taken_on: '2026-12-01 01:00', open: false, sells_online: 'yes', own_products: 0, orders: 2 }], Date.parse('2026-12-31T07:00:00Z')); expect(t).toContain('): 1 = A.'); expect(t).toContain('closed to customers: B.'); expect(t).toContain('of his own: A 4.'); });
