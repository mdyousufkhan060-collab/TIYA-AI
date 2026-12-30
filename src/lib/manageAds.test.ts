import test from 'node:test';
import assert from 'node:assert/strict';
const { adJob, pickAd, hisYes } = await import('./manageAds');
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
test('the plain reading of an ad job', () => {
  assert.equal(adJob('আমার অ্যাড ঠিকমতো চলছে কিনা দেখো').action, 'check'); assert.equal(adJob('অ্যাডটা বন্ধ করা উচিত?').action, 'check');
  assert.deepEqual(adJob('নতুন ভিডিওটা দিয়ে দিনে ২০০ টাকার একটা অ্যাড চালাও, ৪ দিন'), { action: 'new_ad', budget: 200, days: 4, goal: 'messages' });
  assert.deepEqual(adJob('ROSE অ্যাডের বাজেট ১৫০ করো'), { action: 'budget', budget: 150, ad: 'ROSE' });
  assert.deepEqual(adJob('২ নম্বর অ্যাডটা বন্ধ করো'), { action: 'pause', ad: '2' }); assert.equal(adJob('অ্যাডটা চালু করো').action, 'resume');
});
test('a new ad with a date in its name is told apart from the running one (test on his PC, Dec 28 15:14)', () => {
  const two = [rows[0], { no: 2, name: 'ROSE MY ROSE BD 2026-12-28 · BD 18+' }, { no: 3, name: 'ROSE MY ROSE BD 2026-12-20 · BD 18+' }];
  const j = adJob('ROSE MY ROSE BD 2026-12-28 অ্যাডটার বাজেট দিনে ১৬০ টাকা করো') as { action: string; budget: number; ad: string };
  assert.equal(j.action, 'budget'); assert.equal(j.budget, 160); assert.deepEqual(pickAd(two, j.ad).map((r) => r.no), [2]);
  assert.deepEqual(pickAd(two, 'ROSE').map((r) => r.no), [2, 3]);
});
test('the two lists (Dec 30 2026)', async () => {
  const { listsLine } = await import('./adLists');
  assert.equal(adJob('অ্যাডের তালিকা বানাও').action, 'lists'); assert.equal(detectAdsAsk('অ্যাডের তালিকা বানাও')?.job, true);
  assert.equal(adJob('যারা দেখে কেনেনি তাদের জন্য একটা অ্যাড চালাও').who, 'looked'); assert.equal(adJob('একটা অ্যাড চালাও').who, undefined);
  assert.match(listsLine([{ shop: 'A', kind: 'looked', ok: true, people: 1200, made: false }]), /১২০০/);
});
test('why questions make her think, not recite (Dec 30 2026 18:50)', async () => {
  for (const t of ['আমার অ্যাড মানুষ দেখতেছে না কেন', 'অ্যাড চলছে কিন্তু অর্ডার হচ্ছে না', 'অ্যাডটা রিসার্চ করে বলো কী বদলাব']) { assert.equal(adJob(t).action, 'why', t); assert.equal(detectAdsAsk(t)?.job, true, t); }
  assert.equal(adJob('অ্যাডটা আগের মতো করে দাও').action, 'undo'); assert.equal(adJob('অ্যাডটা বন্ধ করো').action, 'pause');
  assert.equal(detectAdsAsk('আজ অ্যাডে কত খরচ হলো')?.job, false);
  const { readThought } = await import('./adThink');
  assert.equal(readThought('x'), null); assert.equal(readThought(JSON.stringify({ answer: 'ক'.repeat(60), steps: [{ do: 'delete', text: 'x' }, { do: 'pause', ad: 'a', text: 'বন্ধ' }] }))?.steps.length, 1);
});

test('the whole explanation is shown, not only the question', async () => { const { manageAdsLine } = await import('./manageAds'); assert.equal(manageAdsLine({ full: true, result: 'কারণ … বন্ধ করব?', question: 'বন্ধ করব?' }), 'কারণ … বন্ধ করব?'); assert.equal(manageAdsLine({ question: 'q', result: 'r' }), 'q'); });

test('does Meta get the news', async () => { const { adJob } = await import('./manageAds'); const { detectAdsAsk } = await import('./adsIntent'); for (const m of ['Pixel টোকেন সব বসিয়েছি কিন্তু মেটা তথ্য পাচ্ছে না', 'Meta ঠিকমতো তথ্য পাচ্ছে?', 'পিক্সেল কাজ করছে কি না দেখো']) { assert.ok(detectAdsAsk(m)?.job, m); assert.equal(adJob(m).action, 'signals', m); } assert.equal(adJob('অর্ডার হচ্ছে না কেন').action, 'why'); assert.equal(detectAdsAsk('পিক্সেল কিভাবে বসাব'), null); assert.equal(adJob('অ্যাডের তালিকা বানাও').action, 'lists'); });

test('an ad for orders on the website', async () => { const { adJob } = await import('./manageAds'); assert.equal(adJob('ওয়েবসাইটে অর্ডার আনার একটা অ্যাড চালাও দিনে ২০০ টাকা').goal, 'orders'); assert.equal(adJob('একটা অ্যাড চালাও দিনে ২০০ টাকা').goal, 'messages'); const { ROSE } = { ROSE: (await import('../utils/roseFiles/metaSetup')).META_SETUP }; assert.ok(ROSE.includes('CancelledOrder') && ROSE.includes('settings/domains')); });

test("Meta's domain code", async () => { const { adJob } = await import('./manageAds'); const { detectAdsAsk } = await import('./adsIntent'); const m = 'iyabd.com এ এটা বসাও <meta name="facebook-domain-verification" content="6z74xuvyv6vtzyju1rkgleua9otqnk" />'; assert.ok(detectAdsAsk(m)?.job); const j = adJob(m); assert.equal(j.action, 'domain_code'); assert.equal(j.shop, 'iyabd.com'); assert.match(String(j.code), /6z74xuvyv6vtzyju1rkgleua9otqnk/); });
