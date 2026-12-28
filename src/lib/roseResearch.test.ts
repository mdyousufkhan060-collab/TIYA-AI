import test from 'node:test';
import assert from 'node:assert/strict';
const { sourceLinks, sourcesText } = await import('./roseResearch');
const { readWeb, clean } = await import('../../supabase/functions/_shared/researchSources');
const h = (n: number, url = `https://a.com/${n}`) => ({ source: 'Web', title: `t${n}`, text: 'x'.repeat(50), url });
test('links: three at most, never twice, only https', () => {
  assert.equal(sourceLinks([h(1), h(1), h(2), h(3), h(4)]).trim().split('\n').length, 3);
  assert.equal(sourceLinks([h(1, 'javascript:alert(1)'), h(2, '')]), '');
});
test('what a source sends is cut and cleaned', () => {
  assert.equal(clean('<p>ক &amp; খ</p>  <b>x</b>', 20), 'ক & খ x');
  assert.equal(readWeb('not json').length, 0);
  assert.equal(readWeb(JSON.stringify({ results: [{ url: 'https://a', title: 'T', excerpts: ['a', 'b'], publish_date: '2026-12-01' }] }))[0].text, 'a b');
  assert.ok(sourcesText(Array.from({ length: 40 }, (_, i) => ({ ...h(i), text: 'y'.repeat(900) }))).length <= 11000);
});
test('a question about the world is not taken for a question about his shop (test on his PC, Dec 28 15:27)', async () => {
  const { detectShopAsk } = await import('./shopIntent'); const { RESEARCH_WORD } = await import('./roseResearch');
  const q = 'রিসার্চ করে বলো, বাংলাদেশে অনলাইনে পণ্য বিক্রির ভ্যাটের নতুন নিয়ম কী?';
  assert.equal(detectShopAsk(q), null); assert.ok(RESEARCH_WORD.test(q)); assert.ok(detectShopAsk('আজ কত বিক্রি হলো')); assert.ok(!RESEARCH_WORD.test('আজ কত বিক্রি হলো'));
});
