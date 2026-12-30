import { expect, test, vi } from 'vitest';
vi.mock('../longThink', () => ({ thinkLong: async () => '' })); vi.mock('../lastReply', () => ({ lastReply: () => '' })); vi.mock('../brain', () => ({ brainContext: async () => '' })); vi.mock('./save', () => ({}));
const { makeDocx } = await import('./docx'); const { makeXlsx, safeFormula, colName } = await import('./xlsx'); const { isSheetJob, isWordJob } = await import('./officeJob');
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
  for (const x of ['এক্সেলে দোকানের বিক্রির হিসাব বানাও', 'Excel-এ বেতন শিট তৈরি করে দাও']) expect(isSheetJob(x), x).toBe(true);
  for (const x of ['এক্সেল খোলো', 'এক্সেলটা বন্ধ করে দাও', 'এক্সেল ফাইলটা পড়ে বলো']) expect(isSheetJob(x), x).toBe(false);
  expect(isWordJob('মাইক্রোসফট ওয়ার্ডে একটা রচনা লিখে দাও')).toBe(true); expect(isWordJob('আচ্ছা তুমি একটু মাইক্রোসফট ওয়ার্ড খোলো।')).toBe(false); expect(isWordJob('এটা আরেকটু সুন্দর করো')).toBe(false);
});
