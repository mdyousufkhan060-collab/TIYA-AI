import test from 'node:test';
import assert from 'node:assert/strict';
import { boardNow, readItem, runBoard, toNumber, wantsBoard } from './roseBoard';
test('one string becomes one piece', () => {
  assert.deepEqual(readItem('পানি | 💧'), { name: 'পানি', icon: '💧' });
  assert.deepEqual(readItem('ভিডিও আপলোড | সকাল ১০টা | 🎬'), { name: 'ভিডিও আপলোড', small: 'সকাল ১০টা', icon: '🎬' });
  assert.deepEqual(readItem('☀️ সূর্যের আলো'), { name: 'সূর্যের আলো', icon: '☀️' });
  assert.deepEqual(readItem('শুক্র | ৳৬,৫০০', true), { name: 'শুক্র', value: 6500 });
  assert.equal(readItem('শুক্র', true), null);
  assert.equal(readItem('<b>ক</b>|x')?.name, 'b ক /b');
  assert.equal(toNumber('১২.৫%'), 12.5);
});
test('a cycle given like a picture goes round', async () => {
  assert.deepEqual(readItem('সূর্য ☀️'), { name: 'সূর্য', icon: '☀️' });
  await runBoard({ kind: 'circle', title: 'পানি চক্র', items: ['সূর্য ☀️', 'সমুদ্র 🌊'], centre: 'মেঘ ☁️', outs: ['বৃষ্টি 🌧️'] });
  assert.deepEqual(boardNow()?.items.map((x) => x.name), ['সূর্য', 'সমুদ্র', 'মেঘ', 'বৃষ্টি']);
});
test('no made-up numbers', async () => {
  const items = ['ক | 5', 'খ | 7'];
  assert.equal((await runBoard({ kind: 'chart', title: 'x', items })).ok, false);
  assert.equal((await runBoard({ kind: 'chart', title: 'আমার বিক্রি', items, numbers_from: 'general' })).ok, false);
  assert.equal((await runBoard({ kind: 'chart', title: 'বিভাগের মানুষ', items, numbers_from: 'general' })).ok, true);
  assert.match(String(boardNow()?.note), /মিলিয়ে নেবেন/);
});
test('list: draw, add, clear', async () => {
  await runBoard({ action: 'draw', kind: 'list', title: 'বাজার', items: ['চাল', 'ডাল'] });
  await runBoard({ action: 'add', items: ['তেল'] });
  assert.equal(boardNow()?.items.length, 3); assert.equal(boardNow()?.from, 2);
  await runBoard({ action: 'clear' }); assert.equal(boardNow(), null);
  assert.equal((await runBoard({ kind: 'picture', title: 'x' })).ok, false);
});
test('his words', () => {
  assert.ok(wantsBoard('সালোকসংশ্লেষণ এঁকে বোঝাও')); assert.ok(wantsBoard('একটা চার্টে দেখাও'));
  assert.ok(!wantsBoard('একটা গান চালাও'));
});
