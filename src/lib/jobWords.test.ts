import test from 'node:test';
import assert from 'node:assert/strict';
import { noNewLine, orderOf, strayInJob } from './jobWords';
const ORDER = 'আমার এমডি ইউসুফ খান নামে একটি প্রোফাইল আছে, ওইখানে এক নম্বর ভিডিওটাতে যেয়ে রিপ্লাই কমেন্টগুলো করে দিয়ে আসো।';
test('his order lives on after a stray word', () => {
  assert.equal(orderOf(ORDER, 1000), ORDER);
  assert.equal(orderOf('স্ক্রিনশট', 30000), ORDER);
  assert.equal(orderOf('রোজ', 30000), ORDER);
});
test('a stop, a no, a new sentence or a long time ends it', () => {
  orderOf(ORDER, 1000);
  for (const s of ['থামো', 'রোজ থামো', 'না', 'না থাক', 'আচ্ছা আমার মেইলটা একটু দেখো']) assert.equal(orderOf(s, 30000), s);
  assert.equal(orderOf('স্ক্রিনশট', 1000 + 6 * 60000), 'স্ক্রিনশট');
});
test('lone words in a job are left alone, real answers are not', () => {
  for (const s of ['স্ক্রিনশট', 'রোজ', 'সামনে', 'কমেন্ট']) assert.equal(strayInJob(s, true), true, s);
  for (const s of ['থামো', 'রোজ থামো', 'হ্যাঁ', 'না', 'ওকে', '২', 'আমার একটা স্ক্রিনশট নাও', '']) assert.equal(strayInJob(s, true), false, s);
  assert.equal(strayInJob('স্ক্রিনশট', false), false);
});
test('nothing was waiting', () => {
  assert.match(noNewLine('সব রিপ্লাই কমপ্লিট: নতুন কোনো কমেন্ট বাকি ছিল না, সবগুলোর রিপ্লাই আগেই দেওয়া।'), /আগেই দেওয়া আছে/);
  assert.equal(noNewLine('সব রিপ্লাই কমপ্লিট: 3টা'), '');
});
