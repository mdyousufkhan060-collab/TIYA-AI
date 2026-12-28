import test from 'node:test';
import assert from 'node:assert/strict';
(globalThis as any).window = { addEventListener() {}, dispatchEvent() {}, location: { search: '' } };
const { heaps, newTime, pick, dayOf } = await import('./myTasks');
const now = Date.parse('2026-12-28T06:00:00Z'); // 12:00 in Dhaka
const T = (id: string, title: string, due: string | null, done = false) => ({ id, title, due_at: due, remind_at: due, reminded_at: null, done });
const rows = [T('1', 'মায়ের ওষুধ কেনা', '2026-12-28T04:00:00Z'), T('2', 'ব্যাংকে যাওয়া', '2026-12-28T09:00:00Z'), T('3', 'ভিডিও আপলোড', '2026-12-28T03:00:00Z', true), T('4', 'পুরোনো কাজ', '2026-12-26T17:30:00Z'), T('5', 'হিসাব', null), T('6', 'কালকের মিটিং', '2026-12-28T20:00:00Z'), T('7', 'গতকালের শেষ', '2026-12-27T04:00:00Z', true)];
test('three heaps', () => {
  const h = heaps(rows, now), ids = (l: Array<{ id: string }>) => l.map((x) => x.id).join('');
  assert.equal(ids(h.late), '14'); assert.equal(ids(h.today), '2'); assert.equal(ids(h.done), '3'); assert.equal(ids(h.open), '5'); assert.equal(ids(h.tomorrow), '6');
  assert.equal(new Date(dayOf(now)).toISOString(), '2026-12-27T18:00:00.000Z');
});
test('moving keeps the clock time', () => {
  assert.equal(newTime(rows[0], 1, now).toISOString(), '2026-12-29T04:00:00.000Z');
  assert.equal(newTime(rows[3], 1, now).toISOString(), '2026-12-29T17:30:00.000Z');
  assert.equal(newTime(rows[4], 1, now).toISOString(), '2026-12-29T04:00:00.000Z');
  assert.equal(newTime(rows[0], 0, now).toISOString(), '2026-12-28T07:00:00.000Z');
});
test('which one he means', () => {
  assert.deepEqual(pick(rows, 'ওষুধ কেনার কাজটা').map((x) => x.id), ['1']); assert.deepEqual(pick(rows, 'ব্যাংক').map((x) => x.id), ['2']); assert.deepEqual(pick(rows, 'গাড়ি ধোয়া'), []);
});
