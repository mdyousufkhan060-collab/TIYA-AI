import { expect, it } from 'vitest';
import { asksBack, leftBehind, mayLeave, needsMore, toTheLast } from './replyMore';
import { hereInstead, stayAfterReplies } from './stayThere';
const real = 'TRACE<<• result sent:Ayesha Siddika\n• result sent:Rehana Akter\n• result sent:Rehana Akter\n• not a waiting comment (two replies already)\n• not a waiting comment (two replies already)\n• not a waiting comment (two replies already)\n• Facebook closed the list after scrolling: end reached\n>>TRACEসব রিপ্লাই কমপ্লিট: 3টা কমেন্টে রিপ্লাই দিয়েছি (Ayesha, Rehana, Rehana)।';
const no = async () => undefined;
it('his log: three left', () => { expect(leftBehind(real)).toBe(3); expect(needsMore({ success: true, messageBn: real })).toBe(true); });
it('goes on until nothing is left', async () => {
  const steps: string[] = [], replies = ['TRACE<<• result sent:Rehana Akter\n• result sent:Rehana Akter\n• not a waiting comment (two replies already)>>TRACEসব', 'TRACE<<• result sent:Rehana Akter\n• end of the comment list reached>>TRACEসব'];
  const r = await toTheLast({ success: true, messageBn: real }, async (a) => { steps.push(a); return { success: true, messageBn: a.startsWith('open') ? 'ok' : replies.shift()! }; }, no);
  expect(steps).toEqual(['open comments here', 'reply all comments', 'reply all comments']);
  expect(r.messageBn).toContain('সব রিপ্লাই কমপ্লিট: 6টা কমেন্টে রিপ্লাই');
});
it('never says all when some are left', async () => { const r = await toTheLast({ success: true, messageBn: real }, async (a) => ({ success: true, messageBn: a.startsWith('open') ? 'ok' : 'TRACE<<• not a waiting comment (two replies already)>>TRACEx' }), no); expect(r.messageBn).toContain('বাকি আছে'); expect(r.messageBn).not.toContain('সব রিপ্লাই'); });
it('he stopped her: nothing more', async () => { const f = { success: true, messageBn: 'TRACE<<• result sent:A\n• he came back to ROSE: stopping\n• not a waiting comment (two replies already)>>TRACEx' }; let n = 0; expect(await toTheLast(f, async () => { n++; return f; }, no)).toBe(f); expect(n).toBe(0); });
it('an ordinary full job is left alone', async () => { const f = { success: true, messageBn: 'TRACE<<• result sent:A\n• end of the comment list reached, no more>>TRACEসব' }; expect(await toTheLast(f, async () => { throw new Error('no'); }, no)).toBe(f); });
it('only his words bring her back', () => { const s = 'রিপ্লাই করবেন আরও আছে তো, দেখো। ওগুলোও শেষ করো।'; expect(asksBack(s)).toBe(false); expect(mayLeave('close_opened', true, s)).toBe(false); expect(mayLeave('close_opened', true, 'রোজ ফিরে আসো')).toBe(true); expect(mayLeave('close_opened', false, s)).toBe(true); expect(mayLeave('close_opened', true, 'সবগুলো রিপ্লাই কমেন্ট করে আসো, আরও বাকি আছে')).toBe(false); });
it('"more are left" = the comments right there', () => { stayAfterReplies(); for (const s of ['রিপ্লাই করবেন আরও আছে তো, দেখো। ওগুলোও শেষ করো।', 'সবগুলো রিপ্লাই কমেন্ট করে আসো, আরও বাকি আছে', 'আরও বাকি আছে, ওগুলোও করো']) expect([s, hereInstead({ action: 'open_app', app: 'open latest post comments' } as never, s)?.action]).toEqual([s, 'open_app']); });
