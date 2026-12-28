import test from 'node:test';
import assert from 'node:assert/strict';
import { runBoard, boardNow, sourceFor } from './roseBoard';
import { asksCloseThing, closeByWords, onScreen, screenLine, screenNews } from './onScreen';
test('which words close the thing on the screen', () => {
  for (const t of ['ঠিক আছে এটা কেটে দাও।', 'চার্টটা বন্ধ করো', 'এটা সরাও', 'বন্ধ করে দাও', 'ওই চার্টটা কাটো', 'বোর্ডটা সরিয়ে দাও']) assert.ok(asksCloseThing(t), t);
  for (const t of ['গান বন্ধ করো', 'লাইন কেটে দাও', 'কথা বন্ধ করো', 'মাইক বন্ধ করো', 'এটা বন্ধ কোরো না', 'আজকের হিসাব দেখাও', 'অর্ডারটা কেটে দাও', 'চুপ থাকো']) assert.ok(!asksCloseThing(t), t);
});
test('open → "কেটে দাও" closes it and not the talk; nothing open → the talk', async () => {
  assert.equal(closeByWords('ঠিক আছে এটা কেটে দাও।'), false);
  await runBoard({ kind: 'list', title: 'বাজার', items: ['চাল | ৫ কেজি', 'ডাল', 'তেল'] });
  assert.match(screenLine(), /3\. তেল/); assert.match(screenNews(true), /বাজার/); assert.equal(screenNews(), '');
  assert.equal(closeByWords('ঠিক আছে এটা কেটে দাও।'), true); assert.equal(boardNow(), null); assert.equal(onScreen(), null);
  assert.equal(closeByWords('ঠিক আছে এটা কেটে দাও।'), true); // the same words a moment later (end_talk) do not end the talk
  assert.match(screenNews(), /nothing of yours/);
});
test('today and yesterday', () => { assert.equal(sourceFor('আজকে কোন ওয়েবসাইট নিয়েছে কিনা আবার গতকালকে নিয়েছে কিনা একে বুঝাও')?.days, 2); });
