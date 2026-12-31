import { describe, expect, it } from 'vitest';
import { allBangla, LOOKS, runMind, secondLook, toolsFor, type MindDeps } from './agentMind';
const call = (...c: Array<[string, object]>) => ({ candidates: [{ content: { parts: c.map(([name, args]) => ({ functionCall: { name, args } })) } }] });
const text = (t: string) => ({ candidates: [{ content: { parts: [{ text: t }] } }] });
function rig(answers: Array<object | Error>) {
  const seen: any[] = [], steps: string[] = [];
  const looks = Object.fromEntries(Object.entries(LOOKS).map(([k, l]) => [k, { ...l, run: async () => ({ ok: true, instruction: 'SAY IT', got: k, tel: '01712345678' }) }]));
  const d: MindDeps = { now: () => Date.now(), facts: async () => '{"orders":3}', looks, gen: (async (_k: string, m: string, b: any) => { seen.push({ m, b }); const a = answers.shift(); if (a instanceof Error) throw a; return a; }) as any,
    card: (who) => { steps.push(who); return { step: (n, x) => { steps.push(n); return (ok) => { steps.push(`${ok}:${x}`); }; }, end: (ok) => { steps.push(`end ${ok}`); } }; } };
  return { d, seen, steps };
}
describe('the mind looks by itself', () => {
  it('looks, looks again elsewhere, then answers; numbers hidden, steps shown', async () => {
    const r = rig([call(['shop', { action: 'summary' }], ['ads', {}]), call(['customers', { action: 'waiting' }]), text('আজ বিক্রি কমেছে কারণ তিনজন উত্তর পায়নি।')]);
    const o = await runMind('k', 'কেন বিক্রি কম?', ['a-lite', 'b-lite'], 'MIRA', r.d);
    expect(o?.text).toContain('তিনজন'); expect(r.seen.length).toBe(3);
    const last = r.seen[2].b.contents[0].parts[0].text;
    expect(last).toContain('"got":"shop"'); expect(last).toContain('"got":"customers"'); expect(last).not.toContain('01712345678'); expect(last).not.toContain('SAY IT');
    expect(r.steps[0]).toBe('MIRA'); expect(r.steps).toContain('কাস্টমারের মেসেজ দেখছি…'); expect(r.steps.at(-1)).toBe('end true');
  });
  it('a busy model → the next one goes on; the same look is not done twice', async () => {
    const r = rig([Object.assign(new Error('busy'), { status: 503 }), call(['tasks', {}]), call(['tasks', {}]), text('আজ আপনার দুইটা কাজ বাকি আছে।')]);
    const o = await runMind('k', 'q', ['x1', 'x2'], 'ROSE', r.d);
    expect(o?.model).toBe('x2'); expect(r.steps.filter((s) => s === 'কাজের লিস্ট দেখছি…').length).toBe(1);
  });
  it('does not give up after one look, and checks numbers that stand nowhere', async () => {
    const r = rig([text('দুঃখিত, তারিখটা দেখতে পাচ্ছি না।'), call(['old_talks', { query: 'তারিখ' }]), text('দোকানটা নেওয়া হয়েছে ৪৭ তারিখে।'), text('দোকানটা নেওয়া হয়েছে ৩ তারিখে।')]);
    const o = await runMind('k', 'কবে?', ['z'], 'ROSE', r.d); expect(o?.text).toContain('৩ তারিখে'); expect(r.seen.length).toBe(4);
    expect(secondLook('মোট ১,২০০ টাকা', 1, 'total 1200')).toBe(''); expect(secondLook('২+৩ = ৫', 0, '')).toBe(''); expect(secondLook('৯৫% কটন', 1, 'price 1950')).toContain('95'); expect(secondLook('মন খারাপ করবেন না বস, ব্যবসা ভালোই যাচ্ছে।', 1, '')).toContain('without promising'); expect(secondLook('ভিজিটর বেড়েছে, তবে দশটা দোকান এখনও ফ্রি।', 1, '')).toBe('');
  });
  it('somebody asks for his code: answered at once, no look first', async () => {
    const r = rig([text('না, দেবেন না। ফোনটা কেটে দিন।')]); await runMind('k', 'HIS QUESTION:\nবিকাশ থেকে ফোন দিয়া ওটিপি চাইতেছে, দিবো?', ['otp1'], 'ROSE', r.d);
    expect(r.seen.length).toBe(1); expect(r.seen[0].b.tools).toBeUndefined();
  });
  it('the strong one gives the last word once; when it is used up the first answer stays', async () => {
    const r = rig([call(['tasks', {}]), text('আজ দুইটা কাজ বাকি আছে।'), text('আজ আপনার দুইটা কাজ বাকি, আগে ওষুধটা কিনুন।')]);
    const o = await runMind('k', 'HIS QUESTION:\nকি বাকি?', ['big1', 'm1-lite'], 'ROSE', r.d);
    expect(r.seen.map((s: any) => s.m)).toEqual(['m1-lite', 'm1-lite', 'big1']); expect(o?.text).toContain('ওষুধ'); expect(r.seen[2].b.tools).toBeUndefined();
    const u = rig([text('আজ কোনো কাজ বাকি নেই।'), Object.assign(new Error('quota per day'), { status: 429 })]);
    expect((await runMind('k', 'HIS QUESTION:\nকি বাকি?', ['big2', 'm2-lite'], 'ROSE', u.d))?.text).toContain('নেই');
  });
  it('one alphabet; one cloth is not said of all', () => {
    expect(allBangla('সামগ্रিক কাজ।')).toBe('সামগ্রিক কাজ।'); expect(allBangla('सব বाংলা')).toMatch(/^[\u0980-\u09FF ]+$/);
    expect(secondLook('দিয়েছি।\n<<<\n৯৫% কটনের হুডিগুলো ৬৫০ - ৭৩০ টাকা\n>>>', 1, '95 650 730')).toContain('ONE product');
  });
  it('a student or personal user has no business tool', () => {
    const n = (r: any) => toolsFor(r)[0].functionDeclarations; expect((n('me') as any[]).map((t) => t.name)).toEqual(['site', 'guide', 'old_talks', 'web']);
    expect(JSON.stringify(n('me')[0])).not.toMatch(/orders|accounts|bills/); expect(JSON.stringify(n('business')[0].parameters.properties.list.enum)).not.toMatch(/accounts|plans|bills|payments|problems/);
  });
  it('never ends in a loop, and only reads', async () => {
    const r = rig(Array.from({ length: 20 }, (_, i) => call(['old_talks', { query: String(i) }])));
    expect(await runMind('k', 'q', ['y'], 'ROSE', r.d)).toBeNull(); expect(r.seen.length).toBeLessThanOrEqual(9); expect(r.steps.at(-1)).toBe('end false');
    expect(await LOOKS.shop.run({ action: 'publish', confirmed: true })).toMatchObject({ ok: false });
  });
});
