import test from 'node:test'; import assert from 'node:assert/strict'; import { adSums, missedGap } from './adSums';
test('the running ad is compared with his best one', () => {
  const ad = (name: string, state: string, spend: number, n: number, st: number, where: unknown, reel = 0) => ({ name, state, currency: 'BDT', shown_to: { where_on_facebook: where }, last_30_days: { spend, shown: 5642, people: 3000, wrote_message: n, one_message_costs: Math.round(100 * spend / n) / 100, stopped_percent: st }, by_place_on_facebook: [{ who: 'facebook feed', spend: spend - reel, messages: n - (reel ? 40 : 0) }, ...(reel ? [{ who: 'facebook facebook_reels', spend: reel, messages: 40 }] : [])] });
  const s = adSums({ ads: [ad('Page malik', 'ACTIVE', 740.48, 27, 17.3, ['feed']), ad('Dokaner', 'PAUSED', 920.61, 95, 34, 'everywhere', 300)] }).join('\n');
  assert.match(s, /pays 2\.8 times/); assert.match(s, /NOT shown in Reels/); assert.match(s, /17 stop to watch/); assert.match(s, /facebook_reels 7\.5/);
  assert.match(adSums({ ads: [] })[0], /No ad is running/);
});
test('an answer without the gap is sent back', () => { const s = ['His best ad "Dokaner" got a message for 9.69: "x" pays 2.8 times as much for each.']; assert.ok(missedGap(s, 'সব ঠিক আছে, চলতে দিন')); assert.equal(missedGap(s, 'আগে একটা মেসেজে ৯.৬৯ টাকা লাগত, এখন ২৭ টাকা'), ''); assert.equal(missedGap([], 'x'), ''); });
