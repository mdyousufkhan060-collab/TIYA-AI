import test from 'node:test';
import assert from 'node:assert/strict';
const mem = new Map<string, string>();
(globalThis as any).localStorage = { getItem: (k: string) => mem.get(k) ?? null, setItem: (k: string, v: string) => void mem.set(k, v) };
const G = await import('./talkGate'); const W = await import('./liveWindow');
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

test('a finished question or order is answered at once', () => {
  for (const t of ['রোজ আজকে কয়টা অর্ডার আসছে?', 'আমাকে একটা গান চালাও', 'এখন আমাদের দোকানের হিসাবগুলো দেখো আমাদের কি অবস্থা কি', 'রোজ একটা পানিচক্র তুমি এঁকে দেখাও', 'ঠিক আছে', 'হ্যাঁ', 'তোমার নাম কী', 'আমার মন ভালো নাই।', 'আজকে অনেক গরম।', 'ফেসবুক খোলো।'])
    assert.equal(G.pauseWait(t, false), 0, t);
  for (const t of ['এখন তুমি বলো, ফোন না ধরলে আমরা কী করি?', 'আমাকে বিষয়টা বুঝিয়ে দাও', 'এইবার বলো']) assert.equal(G.pauseWait(t, true), 0, t);
});
test('his breath in the middle is not the end', () => {
  for (const t of ['আমাদের দোকানে যখন কেউ অর্ডার দেয়, তখন', 'তারপর ফোন দেই, আর যদি ফোন না ধরে', 'আমি চাইতাছি যে', 'ওইটা যদি ওরা আপলোড দিতো তাহলে', 'আমাদের কাস্টমারের জন্য'])
    assert.ok(G.pauseWait(t, false) >= 1200, t);
  assert.ok(G.pauseWait('আমরা প্রথমে নম্বরটা চেক করি।', true) >= 1400);
  assert.ok(G.startsTelling('শোনো রোজ, আমি তোমাকে একটা জিনিস বুঝাই।'));
  assert.ok(!G.startsTelling('আমাকে এই জিনিসটা একটু বুঝিয়ে দাও'));
});
test('"say it again" is known in all its forms, and nothing else', () => {
  for (const t of ['দুঃখিত ইউসুফ, ঠিক বুঝিনি, আর একবার বলবে কী করতে হবে?', 'দুঃখিত ইউসুফ, তোমার কথাটি ঠিক বুঝতে পারছি না। আরেকবার বলবে?', 'আমি পুরোপুরি বুঝতে পারিনি, আবার একটু বোঝাবেন?', 'দুঃখিত ইউসুফ, আমি ঠিক বুঝতে পারছি না আপনি কাদের কথা বলছেন। একটু বিস্তারিত বলবে প্লিজ?']) assert.ok(G.askRepeat(t), t);
  for (const t of ['জি ইউসুফ, বুঝেছি, ফোন না ধরলে এক দিন রেখে দেব।', 'আজ ৩টা অর্ডার এসেছে।', 'আচ্ছা, তারপর?', 'গানটা আবার চালাচ্ছি।']) assert.ok(!G.askRepeat(t), t);
  assert.ok(G.clearWords('আমাদের দোকানে অর্ডার আসলে আগে ফোন দেই তারপর কুরিয়ার')); assert.ok(!G.clearWords('আকুদমার রসকদাই')); assert.ok(!G.clearWords('ও এ A')); assert.ok(!G.clearWords('dos que de dos un poco mas'));
});
test('he goes on → nothing of her answer is heard; he does not → all of it, in order', async () => {
  let out: string[] = []; let rep = 0; const g: any = new G.TalkGate((p) => { if (!g.take(p)) out.push(String(p.type)); }, () => { rep++; });
  g.begin(150, false); assert.ok(g.take({ type: 'output_transcript', text: 'তুমি বলছিলে,' })); assert.ok(g.take({ type: 'audio' })); g.drop(); await wait(200); assert.deepEqual(out, []);
  g.begin(150, false); g.take({ type: 'output_transcript', text: 'হ্যাঁ, তারপর?' }); g.take({ type: 'audio' }); g.take({ type: 'turn_complete' }); assert.ok(g.ended); assert.deepEqual(out, []); await wait(200);
  assert.deepEqual(out, ['output_transcript', 'audio', 'turn_complete']); assert.ok(!g.take({ type: 'audio' }));
  // his voice keeps her back longer
  out = []; g.begin(100, false); g.take({ type: 'audio' }); await wait(60); g.voice(); await wait(200); assert.deepEqual(out, []); g.release(); assert.equal(out.length, 1);
  // never holds anything else
  g.begin(100, false); assert.ok(!g.take({ type: 'phone_action' })); assert.ok(!g.take({ type: 'interrupted' })); g.drop();
  assert.equal(rep, 0);
});
test('"ঠিক বুঝিনি" is not played, a real answer is not held up', async () => {
  let out: string[] = []; let rep = 0; const g: any = new G.TalkGate((p) => { if (!g.take(p)) out.push(String(p.text || p.type)); }, () => { rep++; });
  g.begin(0, true); g.take({ type: 'output_transcript', text: 'দুঃখিত ইউসুফ,' }); g.take({ type: 'audio' }); assert.deepEqual(out, []); g.take({ type: 'output_transcript', text: ' ঠিক বুঝিনি, আর' }); assert.equal(rep, 1); assert.ok(!g.holding); assert.deepEqual(out, []);
  g.begin(0, true); g.take({ type: 'output_transcript', text: 'ফোন না ধরলে ' }); assert.deepEqual(out, ['ফোন না ধরলে ']); assert.ok(!g.holding);
  out = []; g.begin(0, true); g.take({ type: 'output_transcript', text: 'দুঃখিত ইউসুফ, আজ কোনো অর্ডার আসেনি, কাল দুইটা এসেছিল।' }); assert.equal(out.length, 1); assert.equal(rep, 1);
});
test('the room is always bigger than her own rules', () => {
  const sys = 'x'.repeat(75000) + 'ব'.repeat(7400), tools = [{ d: 'y'.repeat(30000) }];
  const own = W.liveWindow(sys, tools, false); const real = 75000 / 4.2 + 7400 / 2.2 + 30000 / 4;
  assert.ok(own.slidingWindow.targetTokens > real + 20000, 'talk room'); assert.ok(own.triggerTokens > own.slidingWindow.targetTokens && own.triggerTokens <= 112000);
  W.noteBase(30000, false); const again = W.liveWindow(sys, tools, false); assert.ok(again.triggerTokens >= 70000 && again.triggerTokens < 71000, String(again.triggerTokens));
  const paid = W.liveWindow(sys, tools, true); assert.ok(paid.triggerTokens >= 39000 && paid.triggerTokens < 40000);
  const huge = W.liveWindow('x'.repeat(400000), tools, false); assert.ok(huge.triggerTokens <= 112000 && huge.slidingWindow.targetTokens < huge.triggerTokens);
});
