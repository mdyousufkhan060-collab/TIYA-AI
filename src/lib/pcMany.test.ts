import test from 'node:test';
import assert from 'node:assert/strict';
(globalThis as any).window = { addEventListener() {}, dispatchEvent() {}, location: { search: '' } };
const C = await import('./pcCloseAll'); const M = await import('./pcMany');
/** a fake PC: windows from front to back; "unsaved" ones ask, "stuck" never close */
function fakePc(list: Array<{ t: string; unsaved?: boolean; own?: boolean }>) {
  let w = [...list], box = ''; const log: string[] = [];
  const step = async (type: string, p: any, yes?: boolean) => {
    log.push(`${type}:${p.name || p.keys || p.action || ''}`);
    const ok = { status: 'done', result: {} as any, text: '' }, no = { status: 'failed', result: {}, text: '' };
    if (type === 'focus_app') { const i = w.findIndex((x) => x.t.toLowerCase().includes(p.name) && !(/rose/i.test(x.t) && !/chrome/i.test(x.t)) && !/bank/i.test(x.t)); if (i < 0) return no; const [x] = w.splice(i, 1); w.unshift(x); return ok; }
    if (type === 'read_screen') return { ...ok, result: box ? { title: w[0].own ? 'Microsoft Word' : w[0].t, elements: [{ name: "Don't save", type: 'Button' }] } : { title: w[0]?.t || 'Program Manager', elements: [] } };
    if (type === 'key' && p.keys === '%{F4}') { assert.equal(yes, true); assert.ok(w.length && !/^(ROSE|Program Manager)/.test(w[0].t), 'Alt+F4 on ROSE or the desktop'); if (w[0].unsaved) box = '1'; else w.shift(); return ok; }
    if (type === 'key') { box = ''; return ok; }
    if (type === 'window') { const x = w.shift(); if (x) w.push(x); return ok; }
    return no;
  };
  return { step, left: () => w.map((x) => x.t), log };
}
test('closes everything, keeps ROSE, the bank and unsaved work', async () => {
  const pc = fakePc([{ t: 'ROSE' }, { t: 'New Tab - Google Chrome' }, { t: 'New Tab - Google Chrome' }, { t: '*চা খাব - Notepad', unsaved: true }, { t: 'Letter - Word', unsaved: true, own: true }, { t: 'My Bank - login' }, { t: 'Downloads - File Explorer' }, { t: 'Calculator' }]);
  const said = await C.runCloseAll({ only: null, except: [], exceptBn: [] }, pc.step as any);
  assert.deepEqual(pc.left().sort(), ['*চা খাব - Notepad', 'Letter - Word', 'My Bank - login', 'ROSE'].sort());
  assert.match(said, /Google Chrome, File Explorer, Calculator বন্ধ করেছি/); assert.match(said, /Notepad, Word খোলা রেখেছি/);
});
test('"ক্রোম ছাড়া" keeps Chrome; nothing open is said honestly', async () => {
  const pc = fakePc([{ t: 'New Tab - Google Chrome' }, { t: 'Downloads - File Explorer' }]);
  const a = C.parseCloseAll('পিসিতে ক্রোম ছাড়া সব অ্যাপ বন্ধ করো')!;
  await C.runCloseAll(a, pc.step as any); assert.deepEqual(pc.left(), ['New Tab - Google Chrome']);
  assert.match(await C.runCloseAll(a, fakePc([{ t: 'ROSE' }]).step as any), /খোলা কিছু পাইনি/);
});
test('which words mean close all', () => {
  for (const t of ['পিসির সব অ্যাপ বন্ধ করো', 'ল্যাপটপের সব অ্যাপ আর সব ব্রাউজার বন্ধ করে দাও', 'কম্পিউটারের সবগুলো উইন্ডো ক্লোজ করো']) assert.ok(C.parseCloseAll(t, false), t);
  for (const t of ['সব অ্যাপ বন্ধ করো', 'পিসি বন্ধ করো', 'পিসিতে গান বন্ধ করো', 'পিসির সব অ্যাপ বন্ধ কোরো না', 'পিসিতে ক্রোম বন্ধ করো', 'সব ট্যাব বন্ধ করো']) assert.equal(C.parseCloseAll(t, false), null, t);
  assert.ok(C.parseCloseAll('সব অ্যাপ বন্ধ করো', true));
});
test('cutting a sentence', () => {
  assert.deepEqual(M.cutByWords('পিসিতে ক্রোম আর নোটপ্যাড খোলো'), ['ক্রোম খোলো', 'নোটপ্যাড খোলো']);
  assert.deepEqual(M.cutByWords('রোজ ল্যাপটপে ক্যালকুলেটর খোলো, তারপর আওয়াজ কমাও'.replace(', তারপর', ' তারপর')), ['ক্যালকুলেটর খোলো', 'আওয়াজ কমাও']);
  assert.equal(M.cutByWords('নোটপ্যাড খুলে লেখো: চাল আর ডাল আনো'), null);
  for (const t of ['পিসির সব অ্যাপ বন্ধ করো আর পিসি বন্ধ করো', 'পিসিতে ক্রোম আর নোটপ্যাড খোলো', 'পিসিতে এই জানালাটা ছোট করো আর ক্যাপকাট খোলো এবং ফটোশপ খোলো']) assert.ok(M.maybeMany(t, false), t);
  for (const t of ['পিসির সব অ্যাপ আর সব ব্রাউজার বন্ধ করো', 'পিসিতে নোটপ্যাড খুলে লেখো: চাল আর ডাল আনো', 'পিসিতে ক্রোম খোলো', 'ক্রোম আর নোটপ্যাড খোলো', 'পিসিতে আতিফ আর শ্রেয়ার গান চালাও', 'আমি আর তুমি যাও']) assert.ok(!M.maybeMany(t, false), t);
});
test('a row runs in order, waits for a yes in the middle and goes on', async () => {
  let ask = false; const ran: string[] = [];
  const one = async (j: string) => { ran.push(j); if (j === 'হ্যাঁ') { ask = false; return 'Chrome বন্ধ করেছি ✅'; } if (/বন্ধ/.test(j)) { ask = true; return 'Chrome বন্ধ করব?'; } return /নোটপ্যাড/.test(j) ? 'হয়নি, পাইনি' : 'করেছি ✅'; };
  const a = await M.pcMany('পিসিতে ক্যালকুলেটর খোলো তারপর ক্রোম বন্ধ করো তারপর নোটপ্যাড খোলো', one, () => ask);
  assert.match(a!, /২ নম্বর কাজ: Chrome বন্ধ করব\?/); assert.ok(M.manyWaits());
  const b = await M.pcMany('হ্যাঁ', one, () => ask);
  assert.deepEqual(ran, ['ক্যালকুলেটর খোলো', 'ক্রোম বন্ধ করো', 'হ্যাঁ', 'নোটপ্যাড খোলো']); assert.match(b!, /৩টা কাজের ২টা করেছি/); assert.match(b!, /৩\. নোটপ্যাড খোলো: হয়নি/);
});
test('the sentence given to the owner on Dec 28: two apps and his tasks of today', async () => {
  const { asksTasks } = await import('./tasksAsk');
  const j = M.cutByWords('ফেসবুক খোলো, তারপর ক্যাপকাট খোলো, আর বলো আজ আমার কয়টা কাজ বাকি');
  assert.deepEqual(j, ['ফেসবুক খোলো', 'ক্যাপকাট খোলো', 'বলো আজ আমার কয়টা কাজ বাকি']);
  for (const t of ['আজ আমার কয়টা কাজ বাকি', 'আজকের কাজ কয়টা শেষ হয়েছে', 'বলো আজ কি কি কাজ বাকি আছে', 'আজ কতগুলো কাজ বাকি আর কয়টা শেষ']) assert.ok(asksTasks(t), t);
  for (const t of ['আজ কয়টা অর্ডার বাকি', 'পিসিতে কাজ কয়টা বাকি', 'একটা নতুন কাজ যোগ করো', 'টিমের কয়টা কাজ বাকি', 'ক্যাপকাট খোলো', 'কাজ শেষ হলে বলো']) assert.ok(!asksTasks(t), t);
});
