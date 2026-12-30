import test from 'node:test'; import assert from 'node:assert/strict'; import { groupSources, pageKey, sourceName } from './importSources';
test('one line for each link, the same page is the same product', () => {
  assert.equal(sourceName('https://www.Keroya.com/products?x=1'), 'keroya.com'); assert.equal(sourceName('keroya.com'), 'keroya.com'); assert.equal(sourceName('', 'my-list.xlsx'), 'my-list.xlsx');
  assert.equal(pageKey('https://www.a.com/product/x/?utm=1'), pageKey('http://a.com/product/x')); assert.notEqual(pageKey('https://a.com/p?id=1'), pageKey('https://a.com/p?id=2')); assert.equal(pageKey(''), '');
  const g = groupSources([{ product_id: '1', source: 'a.com', link: 'https://a.com/products?id=3', page: 'https://a.com/product/x', made_at: '2026-12-30' }, { product_id: '2', source: 'a.com', link: 'https://a.com', page: null, made_at: '2026-12-31' }, { product_id: '3', source: 'l.xlsx', link: null, page: null, made_at: '2026-12-29' }]);
  assert.deepEqual(g.list.map((s) => [s.source, s.count, s.link]), [['a.com', 2, 'https://a.com'], ['l.xlsx', 1, '']]); assert.ok(g.pages.has(pageKey('https://a.com/product/x')));
});
