import test from 'node:test';
import assert from 'node:assert/strict';
const { pickAd, hisYes } = await import('./manageAds');
const { detectAdsAsk } = await import('./adsIntent');
const rows = [{ no: 1, name: 'Page malik - ting 36s' }, { no: 2, name: 'Dokaner Golpo - voice 63s' }];
test('the ad he means: number, name, or the only one', () => {
  assert.deepEqual(pickAd(rows, '২ নম্বর অ্যাডটা').map((r) => r.no), [2]); assert.deepEqual(pickAd(rows, 'page malik').map((r) => r.no), [1]);
  assert.deepEqual(pickAd([rows[0]], '').map((r) => r.no), [1]); assert.equal(pickAd(rows, '').length, 2); assert.equal(pickAd(rows, 'হুডির অ্যাড').length, 0);
});
test('judging and changing go to ARIN, plain numbers stay the ready report', () => {
  for (const t of ['ক্যাম্পেইন ঠিক করে চলছে কিনা দেখো', 'অ্যাডের বাজেট বাড়াব?', 'অ্যাডটা বন্ধ করো', 'একটা অ্যাড চালাও', 'অ্যাডে টাকা নষ্ট হচ্ছে?']) assert.equal(detectAdsAsk(t)?.job, true, t);
  for (const t of ['আজ অ্যাডে কত খরচ হলো', 'আমার অ্যাডের রিপোর্ট দাও']) assert.equal(detectAdsAsk(t)?.job, false, t);
  assert.equal(detectAdsAsk('কীভাবে অ্যাড চালাবো ধাপগুলো বলো'), null);
});
test('only his own yes after the question counts', () => {
  assert.equal(hisYes(1000, { at: 900, text: 'হ্যাঁ করো' }), 'silent'); // the yes of the question before
  for (const t of ['হ্যাঁ', 'জি করে দাও', 'ঠিক আছে', 'ওকে চালাও']) assert.equal(hisYes(1000, { at: 1500, text: t }), 'yes', t);
  for (const t of ['না থাক', 'এখন না', 'পরে করব']) assert.equal(hisYes(1000, { at: 1500, text: t }), 'no', t);
  assert.equal(hisYes(1000, { at: 1500, text: 'কত টাকা' }), 'silent');
});
