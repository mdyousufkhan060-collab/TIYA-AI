import { expect, test, vi } from 'vitest';
vi.mock('../supabase', () => ({ supabase: {} }));
const { cvFaults, ownPaper } = await import('./owner');
const him = { name: 'MD Test Khan', email: 'a@b.co' };
const cv = (name = 'টেস্ট খান') => ({ title: 'CV', blocks: [{ t: 'head', name, contact: ['[মোবাইল নম্বর]', '[ইমেইল ঠিকানা]', 'https://github.com/Test'] }, { t: 'h', text: 'Career Objective' }, { t: 'p', text: 'Dedicated developer with experience in shops and apps.' }, { t: 'kv', rows: [['Name', name], ['Preferred Color', 'নীল'], ['Nationality', 'Bangladeshi']] }] }) as never;
test('the CV of Jan 1: full name, no colour, no made-up link, his own email', () => {
  const s = JSON.stringify(ownPaper(cv(), true, him, 'আমার নামে সিভি তৈরি করো', ''));
  expect(s).not.toContain('টেস্ট'); expect(s.match(/MD Test Khan/g)?.length).toBe(2); expect(s).not.toContain('github'); expect(s).not.toContain('Color'); expect(s).toContain('a@b.co'); expect(s).toContain('Bangladeshi');
  expect(cvFaults('সিভি', cv()).length).toBe(2);
});
test("another person's CV and a link he gave stay", () => {
  const s = JSON.stringify(ownPaper(cv('Rahim Uddin'), false, him, 'রহিমের সিভি, github.com/Test', 'রহিমের সিভি, github.com/Test'));
  expect(s).toContain('Rahim Uddin'); expect(s).toContain('github.com/Test'); expect(s).not.toContain('a@b.co');
  const d = { title: 'ছুটির আবেদন', blocks: [{ t: 'p', text: 'x' }] } as never; expect(ownPaper(d, true, him, 'ছুটির আবেদন', '')).toBe(d);
});
