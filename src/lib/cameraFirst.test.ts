import test from 'node:test';
import assert from 'node:assert/strict';
import { difference, firstOrder, maySpeakFirst } from './cameraFirst';
const b = { now: 1_000_000, camAt: 0, quietSince: 0, lastAt: 0, count: 0, unanswered: 0, changed: false, dark: false, live: true };
test('speaks first only when quiet, not dark, not too often', () => {
  assert.equal(maySpeakFirst(b), true);
  assert.equal(maySpeakFirst({ ...b, camAt: b.now - 10_000 }), false);
  assert.equal(maySpeakFirst({ ...b, quietSince: b.now - 5_000 }), false);
  assert.equal(maySpeakFirst({ ...b, dark: true }), false);
  assert.equal(maySpeakFirst({ ...b, count: 1, lastAt: b.now - 200_000 }), false); // nothing new
  assert.equal(maySpeakFirst({ ...b, count: 1, lastAt: b.now - 200_000, changed: true }), true);
  assert.equal(maySpeakFirst({ ...b, count: 1, lastAt: b.now - 60_000, changed: true }), false);
  assert.equal(maySpeakFirst({ ...b, count: 2, unanswered: 2, lastAt: 0, changed: true }), false);
  assert.equal(maySpeakFirst({ ...b, count: 5, changed: true }), false);
  assert.equal(maySpeakFirst({ ...b, count: 2, changed: true, live: false }), false);
});
test('his words switch it off and on', () => {
  assert.equal(firstOrder('রোজ তুমি নিজে থেকে কথা বলো না'), 'off');
  assert.equal(firstOrder('নিজে নিজে কিছু বলবে না'), 'off');
  assert.equal(firstOrder('এখন নিজে থেকে কথা বলো'), 'on');
  assert.equal(firstOrder('আমি নিজে থেকে কাজটা করেছি'), '');
  assert.equal(firstOrder('একটা গান চালাও'), '');
});
test('a light change is not a new picture', () => {
  const a = Array.from({ length: 192 }, (_, i) => i % 100);
  assert.ok(difference(a, a.map((x) => x + 30)) < 1);
  assert.ok(difference(a, a.map((x, i) => (i < 90 ? 200 : x))) > 12);
});
