import { expect, test, vi } from 'vitest';
vi.mock('../components/desktop/DesktopAllow', () => ({ inRoseDesktop: () => false })); vi.mock('./pcMode', () => ({ pcHome: () => undefined }));
const { parseHome } = await import('./pcComeHome'); const { silentDone, strayTail } = await import('./oneLine'); const { emptyPrompt } = await import('./promptOnce');
test('close and come home', () => {
  expect(parseHome('YouTube কেটে দিয়ে তুমি তোমার হোম স্ক্রিনে চলে আসো।')).toEqual({ close: true, home: true });
  expect(parseHome('YouTube বন্ধ করে হোম স্ক্রিনে ফিরে আসো')).toEqual({ close: true, home: true });
  expect(parseHome('ইউটিউবটা বন্ধ করো')).toEqual({ close: true, home: false });
  for (const x of ['YouTube এর গানটি পরিবর্তন করো।', 'ইউটিউবে গান ছাড়ো', 'ক্রোম খোলো', 'গানটা বন্ধ করো', 'ফোনে ইউটিউব বন্ধ করো', 'হোম ডেলিভারি কত']) expect(parseHome(x), x).toBe(null);
});
test('said once is enough', () => {
  for (const x of ['আওয়াজ কমিয়েছি ✅', 'ভলিউম এখন 10% ✅', 'পিসিতে পরেরটা চালিয়ে দিয়েছি ✅', 'Notepad খুলেছি ✅', 'YouTube বন্ধ করেছি, ROSE-এর হোমে ফিরে এসেছি ✅'].map((t) => t.normalize('NFC'))) expect(silentDone('pc_task', { ok: true, result: x }, 'ভলিউমটা কমাও পিসির'), x).toBe(true);
  expect(silentDone('pc_task', { ok: false, result: 'আওয়াজ কমাতে পারিনি' }, 'কমাও')).toBe(false);
  expect(silentDone('pc_task', { ok: true, result: 'সিভি তৈরি করে খুলেছি, Downloads-এ আছে' }, 'সিভি বানাও')).toBe(false);
  expect(silentDone('pc_task', { ok: true, result: 'ভলিউম এখন 10% ✅' }, 'ভলিউম কত?')).toBe(false);
  expect(silentDone('shop_control', { ok: true, result: 'খুলেছি' }, '')).toBe(false);
});
test('a lone word, and her old greeting', () => {
  expect(strayTail('করো।', false)).toBe(true); expect(strayTail('করো।', true)).toBe(false); expect(strayTail('গান বন্ধ করো', false)).toBe(false); expect(strayTail('হ্যাঁ', false)).toBe(false);
  expect(emptyPrompt('জি ইউসুফ, বলো, মনটা ভালো না থাকলে এসেছো? আমি আছি তোমার পাশে।')).toBe(true);
});
