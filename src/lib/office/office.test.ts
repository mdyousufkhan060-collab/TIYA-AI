import { expect, test, vi } from 'vitest';
vi.mock('./writer', () => ({ writeLong: async () => '' })); vi.mock('../lastReply', () => ({ lastReply: () => '' })); vi.mock('../brain', () => ({ brainContext: async () => '' })); vi.mock('./save', () => ({}));
const { makeDocx } = await import('./docx'); const { makeXlsx, safeFormula, colName } = await import('./xlsx'); const { docFaults, isSheetJob, isWordJob, sheetFaults } = await import('./officeJob');
const text = (b: Uint8Array) => new TextDecoder().decode(b);
test('a Word file holds what was written, blanks are marked, nothing breaks the XML', () => {
  const t = text(makeDocx({ title: 'x', blocks: [{ t: 'subject', text: 'বিষয়: ছুটির আবেদন' }, { t: 'p', text: 'a < b & **c** [রোল]' }, { t: 'zzz' } as never, { t: 'table', head: ['A'], rows: [['1']] }] }));
  expect(t).toContain('a &lt; b &amp; '); expect(t).toContain('[রোল]'); expect(t).toContain('FFF3C4'); expect(t.match(/বিষয়/g)?.length).toBe(1);
});
test('formulas: sums yes, links and commands never', () => {
  for (const f of ['=SUM(A1:B2)', '=IF(F5<=G5,"কিনতে হবে","ঠিক")', "='হিসাব'!B5"]) expect(safeFormula(f), f).toBe(true);
  for (const f of ['=HYPERLINK("x")', '=WEBSERVICE("x")', "=cmd|' /C calc'!A0", '=[x.xlsx]S!A1', '=EXEC("a")']) expect(safeFormula(f), f).toBe(false);
  const t = text(makeXlsx({ title: 'x', sheets: [{ name: 'a/b', cols: [{ h: 'n' }, { h: 'tk', type: 'money' }, { h: 'bal', type: 'money' }], rows: [['01712345678', '৫০০', '=C{p}+B{r}'], ['b', '20', '=C{p}+B{r}']], total: 'মোট', sum: [1] }] }));
  expect(t).toContain('<v>500</v>'); expect(t).toContain('<f>0+B5</f>'); expect(t).toContain('<f>C5+B6</f>'); expect(t).toContain('<f>SUM(B5:B6)</f>'); expect(t).toContain('01712345678</t>'); expect(colName(27)).toBe('AB');
});
test('which words are a Word or Excel job', () => {
  for (const x of ['এক্সেলে দোকানের বিক্রির হিসাব বানাও', 'Excel-এ বেতন শিট তৈরি করে দাও', 'আমি আমার 20 জন কর্মীকে দিব। আমার কোম্পানির বেতনের মাসিক শিটটা তুমি তৈরি করে দাও।']) expect(isSheetJob(x), x).toBe(true);
  for (const x of ['এক্সেল খোলো', 'এক্সেলটা বন্ধ করে দাও', 'এক্সেল ফাইলটা পড়ে বলো']) expect(isSheetJob(x), x).toBe(false);
  expect(isWordJob('মাইক্রোসফট ওয়ার্ডে একটা রচনা লিখে দাও')).toBe(true); expect(isWordJob('আচ্ছা তুমি একটু মাইক্রোসফট ওয়ার্ড খোলো।')).toBe(false); expect(isWordJob('এটা আরেকটু সুন্দর করো')).toBe(false);
});
test('faults seen on his PC at 18:33 are caught', () => {
  const d = (s: string, p: string) => ({ title: '', blocks: [{ t: 'lines', items: ['বরাবর, প্রধান শিক্ষক', '[কলেজের নাম]'] }, { t: 'subject', text: s }, { t: 'p', text: p }] }) as never;
  const ask = 'আমার ভাইয়ের বিয়ের জন্য কলেজ দুই দিন বন্ধ দিছি, ছুটির জন্য আবেদন লিখে দাও';
  const f = docFaults(ask, d('ব্রাহ্মণিক ছুটির আবেদন', 'বিয়ে অনুষ্ঠিত হবে।')); for (const x of ['subject', 'অধ্যক্ষ', 'ব্রাহ্মণিক', 'past tense']) expect(f).toContain(x);
  expect(docFaults('স্কুলে ছুটির আবেদন লেখো', { title: '', blocks: [{ t: 'lines', items: ['প্রধান শিক্ষক'] }, { t: 'subject', text: 'অসুস্থতার কারণে দুই দিনের ছুটির আবেদন' }, { t: 'p', text: 'জনাব' }] })).toBe('');
  const old = d('বড় ভাইয়ের বিবাহ উপলক্ষে ছুটির আবেদন', 'ক'.repeat(200)); expect(docFaults('এটা আরেকটু গর্জিয়াস করো', d('বড় ভাইয়ের বিবাহ উপলক্ষে ছুটির আবেদন', 'ক'.repeat(210)), old)).toContain('one third');
  expect(sheetFaults({ title: '', sheets: [{ name: 'a', cols: [{ h: 'পণ্য' }, { h: 'মোট' }], rows: [['', '']] }] })).toContain('formulas');
});
test('a brother is not made an elder brother', () => {
  const d = { title: '', blocks: [{ t: 'subject', text: 'বড় ভাইয়ের বিবাহ উপলক্ষে ছুটির আবেদন' }, { t: 'p', text: 'জনাব' }] } as never;
  expect(docFaults('ভাইয়ের বিয়ের জন্য ছুটির আবেদন', d)).toContain('বড়'); expect(docFaults('বড় ভাইয়ের বিয়ের জন্য ছুটির আবেদন', d)).toBe('');
});
