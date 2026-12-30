// his own sentences from the PC log of Dec 30 2026, 18:08 to 18:15, and the room talk of Dec 18
import { beforeEach, expect, test, vi } from 'vitest';
vi.mock('../components/desktop/DesktopAllow', () => ({ inRoseDesktop: () => true }));
vi.mock('./pcAgent', () => ({ pcJobBusy: () => false })); vi.mock('./roseWake', () => ({ wokeWithin: () => false }));
vi.mock('./echoAll', () => ({ echoAllActive: () => false })); vi.mock('./pcBubble', () => ({ pcMediaPause: () => false, pcMediaPlaying: () => false }));
vi.mock('../utils/phoneActions', () => ({ executePhoneAction: () => undefined }));
const { roomTalk } = await import('./roomTalk'); const { touchTalk } = await import('./talkClock');
const { asksVoiceStop } = await import('./voiceHandsFree'); const { runEndTalk, isQuietOrder } = await import('./quietMode');
const LONG = 'আচ্ছা আবেদনপত্রটা আমার বেশি ভালো লাগে নাই। তুমি এটা আরেকটু গর্জিয়াস এবং আরও কিছু লেখা দাও যেন শিক্ষকগণের ভালো লাগে এবং আমাকে ছুটিটা মঞ্জুর করতে মানে তারা উৎসাহিত হয়। ওইভাবেই লেখো।';
const ago = (s: number) => Date.now() - s * 1000;
beforeEach(() => { vi.useRealTimers(); });
test('his long sentences are his, also after a 45 s job', () => {
  expect(roomTalk(LONG, ago(45))).toBe(false);
  expect(roomTalk('আচ্ছা ঠিক আছে এখান থেকে এখন বের হও এবং পুরো আমার সম্পূর্ণ পিসিটা তুমি রিফ্রেশ দাও, এই তিনটা রেখে সবগুলো সরিয়ে দাও।', ago(60))).toBe(false);
  expect(roomTalk('উইন্ডো অফ করে দাও আরকি।', ago(29))).toBe(false);
});
test('people in the room still get no answer', () => {
  expect(roomTalk('এই যে মুরগিগুলা কার?', ago(45))).toBe(true); expect(roomTalk('এই যে এই যে', ago(60))).toBe(true);
  expect(roomTalk('তুমি কালকে দোকানে যাবা', ago(400))).toBe(true);
});
test('a job just done counts as talking with her', () => { touchTalk(); expect(roomTalk('এই যে মুরগিগুলা কার?', ago(500))).toBe(false); });
test('a window is not the talk', () => {
  for (const t of ['এই উইন্ডোটা বন্ধ করো', 'অন্য উইন্ডোতে চলে যাও', 'উইন্ডো অফ করে দাও আরকি', 'ওয়ার্ডটা বন্ধ করে দাও', 'close this window']) { expect(asksVoiceStop(t), t).toBe(false); expect(runEndTalk(t).ok, t).toBe(false); }
  for (const t of ['বন্ধ করো', 'তুমি বন্ধ হও', 'সরে যাও']) expect(asksVoiceStop(t), t).toBe(true);
  expect(isQuietOrder('চুপ থাকো')).toBe(true);
});
