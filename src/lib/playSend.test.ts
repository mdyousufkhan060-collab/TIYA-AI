import { describe, expect, it } from 'vitest';
import { heSends, heSendsResult } from './playSend';
const a = { action: 'whatsapp_message', contact: 'রহিম', text: 'আসছি' };
describe('playSend', () => {
  it('only in the Play app, only messages', () => { expect(heSends(a, true)).toBe(true); expect(heSends(a, false)).toBe(false); expect(heSends({ action: 'whatsapp_call', contact: 'x' }, true)).toBe(false); });
  it('opened: he presses Send, no question', () => { const r = heSendsResult(a, true, 'WhatsApp খোলা হলো, লেখা বসানো আছে।'); expect(r.note).toContain('Send চাপুন'); expect(r.note).not.toContain('?'); expect(r.say).toContain('NOT SENT'); });
  it('name not in contacts → the number once', () => { expect(heSendsResult(a, false, 'রহিম নামে কাউকে Contacts-এ পাওয়া যায়নি। নম্বরটা বলুন।').note).toContain('নম্বর'); });
  it('permission', () => { expect(heSendsResult(a, false, 'Contacts দেখার অনুমতি দিন (Allow), তারপর আবার বলুন।').note).toContain('Allow'); });
});
