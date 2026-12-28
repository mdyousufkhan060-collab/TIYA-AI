import test from 'node:test';
import assert from 'node:assert/strict';
const { firstMind } = await import('./deepThink');
const P = await import('../../supabase/functions/_shared/companionPlus');
test('only a clear "written = meant" pair and a real lesson are kept', () => {
  const l = P.learned({ words: ['রিং = লিংক', 'কোনো মানে নেই', 'ক = খ = গ', ''], lesson: ['চার্ট কাটতে বললে কথা শেষ না করে চার্টটা বন্ধ করতে হবে', 'ছোট', null] });
  assert.deepEqual(l, [P.WORD + 'রিং = লিংক', P.LESSON + 'চার্ট কাটতে বললে কথা শেষ না করে চার্টটা বন্ধ করতে হবে']);
  assert.deepEqual(P.learned({}), []); assert.deepEqual(P.learned(null), []);
});
test('talk rules, his words and her lessons go in three heaps', () => {
  const s = P.styleParts([{ text: 'ছোট করে বলতে হবে' }, { text: P.WORD + 'রিং = লিংক' }, { text: P.LESSON + 'আগে শুনতে হবে, পরে কাজ' }]);
  assert.deepEqual([s.talk.map((x: any) => x.text), s.words.map((x: any) => x.text), s.lessons.map((x: any) => x.text)], [['ছোট করে বলতে হবে'], ['রিং = লিংক'], ['আগে শুনতে হবে, পরে কাজ']]);
});
test('the live voice keeps the shop names, not the long lists', async () => {
  const { OUR_SHOPS } = await import('./agentBrains/ourShops'); const { shortForLive, DEMO_SHOPS_FILE } = await import('./liveShort');
  const t = shortForLive(`A\n${OUR_SHOPS}\nB`);
  assert.ok(t.startsWith('A\n') && t.endsWith('\nB') && t.includes('Poshakmela') && t.includes('demo_shops') && !t.includes('রসমালাই')); assert.ok(OUR_SHOPS.length - t.length > 3500); assert.equal(DEMO_SHOPS_FILE, OUR_SHOPS);
});

const later = (ms: number, v: string) => new Promise<string>((r) => setTimeout(() => r(v), ms));
const minds = (plan: Record<string, [number, string]>) => firstMind(['a', 'b', 'c'], ['x-lite'], (m) => later(...(plan[m] || [10, ''] as [number, string])), 40, 140, 400);
test('a busy strong mind does not hold her up: the next one answers', async () => {
  assert.equal((await minds({ a: [70, ''], 'x-lite': [30, 'X'], b: [50, 'B'] }))?.model, 'b');
});
test('all strong ones busy or slow → the light answer; nobody → null', async () => {
  assert.equal((await minds({ a: [900, 'A'], b: [900, 'B'], c: [900, 'C'], 'x-lite': [60, 'X'] }))?.model, 'x-lite');
  assert.equal(await minds({}), null);
});
