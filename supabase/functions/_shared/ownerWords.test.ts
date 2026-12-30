import { describe, expect, it } from 'vitest';
import { onlyHis } from './ownerWords';
const P = '9', at = '2026-12-30T10:00:00+0000', m = (message: string, id = P, t = at) => ({ message, created_time: t, from: { id } });
describe('the owner\'s own lines', () => {
  it('keeps only what ROSE did not send and the customer did not write', () => {
    const r = onlyHis([m('জি ভাই, আমি নিজে দেখে জানাচ্ছি'), m('প্রথম ১৫ দিন ফ্রি, এরপর মাসে'), m('দাম কত ভাই বলেন', '5'), m('ok')], P, ['প্রথম ১৫ দিন ফ্রি, এরপর মাসে'], '2026-12-29T00:00:00Z');
    expect(r.map((x) => x.body)).toEqual(['জি ভাই, আমি নিজে দেখে জানাচ্ছি']);
  });
  it('a sent line with a card mark or a cut end is still ROSE\'s; old ones are left out', () => {
    expect(onlyHis([m('আপনার ব্যবসার সাথে মিলিয়ে এই ডিজাইনগুলো দেখুন')], P, ['আপনার ব্যবসার সাথে মিলিয়ে এই ডিজাইনগুলো দেখুন — দোকানে ঢুকে [পণ্যের কার্ড]'], '2026-12-29T00:00:00Z')).toEqual([]);
    expect(onlyHis([m('জি ভাই, আমি নিজে দেখে জানাচ্ছি', P, '2026-12-01T00:00:00+0000')], P, [], '2026-12-29T00:00:00Z')).toEqual([]);
  });
});
