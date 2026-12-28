import test from 'node:test';
import assert from 'node:assert/strict';
const { shownLines, boxesOf, saidIt, askFor, showOnceTask } = await import('./showOnce');
test('the steps he showed become plain lines, a box only with its name', () => {
  const l = shownLines([{ t: 'open', n: 'Chrome' }, { t: 'open', n: 'Pathao' }, { t: 'tap', n: 'নতুন পার্সেল' }, { t: 'type', n: 'ঠিকানা' }, { t: 'type', n: 'টাকা' }, { t: 'tap', n: '' }, { t: 'tap', n: 'পার্সেল পাঠান' }]);
  assert.deepEqual(l, ['Pathao খোলা', '“নতুন পার্সেল” চাপা', '“ঠিকানা” ঘরে লেখা', '“টাকা” ঘরে লেখা', 'নাম ছাড়া একটা বাটন চাপা', '“পার্সেল পাঠান” চাপা']);
  assert.deepEqual(boxesOf(l), ['ঠিকানা', 'টাকা']);
});
test('his own words find the taught job, other jobs do not', () => {
  const n = 'কুরিয়ারে পার্সেল তোলা';
  for (const t of ['রোজ, কুরিয়ারে পার্সেলটা তুলে দাও', 'কুরিয়ারে একটা পার্সেল তোলো, নাম রহিম, ঠিকানা মিরপুর, ৮৫০ টাকা', 'কুরিয়ারে পার্সেল তোলা']) assert.ok(saidIt(n, t) >= 0.66, t);
  for (const t of ['আজকের আবহাওয়া কেমন', 'YouTube-এ গান চালাও', 'কুরিয়ারের টাকা কত', 'রহিমকে মেসেজ দাও']) assert.ok(saidIt(n, t) < 0.66, t);
});
test('missing words are asked for, never a yes', () => {
  const r = askFor('```json\n{"missing":[1,3,9]}\n```', ['নাম', 'মোবাইল', 'টাকা'])!;
  assert.deepEqual(r.needs_words, ['নাম', 'টাকা']);
  assert.equal(askFor('{"missing":[]}', ['নাম']), null); assert.equal(askFor('না', ['নাম']), null);
  assert.equal(showOnceTask('Settings-এ গিয়ে Wi-Fi চালু করো'), null);
});
