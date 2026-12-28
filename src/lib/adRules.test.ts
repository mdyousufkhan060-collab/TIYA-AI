import test from 'node:test';
import assert from 'node:assert/strict';
const { judge, usualCost, countResults, say } = await import('../../supabase/functions/_shared/adRules');
const n = (spend: number, results: number, freq = 1.2, ctr = 3) => ({ spend, results, freq, ctr });
const ad = (o: object) => ({ status: 'ACTIVE', hours: 120, budget: 365, endsIn: null, life: n(1800, 150), d3: n(1000, 95), usual: 12, changedDaysAgo: null, ...o });
test('each case gets its own advice', () => {
  assert.equal(judge(ad({ d3: n(1000, 80) })).v, 'hold');
  assert.deepEqual([judge(ad({ d3: n(900, 95) })).v, judge(ad({ d3: n(900, 95) })).budget], ['raise', 440]);
  assert.equal(judge(ad({ d3: n(900, 95), changedDaysAgo: 1 })).v, 'hold'); // changed yesterday: not again
  assert.equal(judge(ad({ d3: n(1000, 50) })).v, 'lower');
  assert.equal(judge(ad({ d3: n(1000, 30) })).v, 'stop');
  assert.equal(judge(ad({ d3: n(1000, 0) })).v, 'stop');
  assert.equal(judge(ad({ d3: n(1000, 80, 3.4) })).v, 'new_video');
  assert.equal(judge(ad({ problem: 'কার্ড থেকে টাকা যাচ্ছে না' })).v, 'fix');
});
test('a new ad is left alone, unless money goes for nothing', () => {
  assert.equal(judge(ad({ hours: 18, life: n(37.5, 2), d3: n(37.5, 2) })).v, 'wait'); // his real ad of Dec 27
  assert.equal(judge(ad({ hours: 30, life: n(400, 0), d3: n(400, 0) })).v, 'stop');
  assert.equal(judge(ad({ hours: 30, life: n(400, 0), d3: n(400, 0), usual: null })).v, 'wait');
});
test('without earlier ads she never says raise or lower', () => { for (const r of [1, 20, 200]) assert.equal(judge(ad({ usual: null, d3: n(1000, r) })).v, 'hold'); });
test('usual price is the middle one of his own ads; results by goal', () => {
  assert.equal(usualCost([n(920, 91), n(664, 43), n(50, 1)]), (920 / 91 + 664 / 43) / 2); assert.equal(usualCost([]), null);
  assert.equal(countResults('CONVERSATIONS', { actions: [{ action_type: 'link_click', value: '5' }, { action_type: 'onsite_conversion.messaging_conversation_started_7d', value: '2' }] }), 2);
  assert.ok(say('Page malik', 'মেসেজ', 'BDT', ad({}), judge(ad({ d3: n(1000, 0) }))).includes('বন্ধ'));
});
