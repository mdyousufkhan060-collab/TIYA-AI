import { describe, expect, it } from 'vitest';
import { nameOnly, saidCall } from './callComes';
import { isFragment } from './voiceFragment';
describe('the one who is called comes', () => {
  it('his real talk of Dec 31 11:29', () => {
    expect(saidCall('ইশ, মিরার সাথে কথা বলতে চাইছ বুঝি? দাঁড়াও, এখনই ওকে ডেকে দিচ্ছি।', 'rose')).toBe('mira');
    expect(saidCall('এই নাও, মিরা চলে এসেছে, তোমার সাথে কথা বলছে।', 'rose')).toBe('mira');
    expect(saidCall('ঠিক আছে, জায়ানকে ডেকে দিচ্ছি।', 'mira')).toBe('zayan');
    expect(nameOnly('মিরা')).toBe('mira'); expect(nameOnly('এই মিরা')).toBe('mira'); expect(isFragment('মিরা', { text: '', at: 0 })).toBe(false); expect(isFragment('আরিন', { text: '', at: 0 })).toBe(false);
  });
  it('talking about somebody is no call', () => {
    expect(saidCall('মিরা কাস্টমারের উত্তর পাঠাচ্ছে।', 'rose')).toBeNull(); expect(saidCall('মিরা চলে এসেছে।', 'mira')).toBeNull(); expect(saidCall('কাস্টমারকে ডেকে দিচ্ছি।', 'rose')).toBeNull();
    expect(nameOnly('মিরা রিপোর্ট দাও')).toBeNull(); expect(isFragment('ও', { text: '', at: 0 })).toBe(true);
  });
  it('a name left over from an hour ago does not block her', async () => {
    const box: Record<string, string> = { rose_talk_agent: JSON.stringify({ id: 'mira', at: Date.now() - 90 * 60000 }) }; const ev: any[] = [];
    (globalThis as any).localStorage = { getItem: (k: string) => box[k] ?? null, setItem: (k: string, v: string) => { box[k] = v; }, removeItem: (k: string) => { delete box[k]; } };
    (globalThis as any).window = { dispatchEvent: (e: any) => { ev.push(e.detail?.id); return true; }, addEventListener: () => undefined, setTimeout }; (globalThis as any).CustomEvent = class { detail: any; constructor(_t: string, o: any) { this.detail = o?.detail; } };
    const T = await import('./agentTalk');
    expect(T.talkAgent()).toBeNull(); T.runSwitchSpeaker({ who: 'mira' }); expect(ev).toEqual(['mira']); expect(T.talkAgent()).toBe('mira');
    T.setTalkAgent('mira'); expect(ev.length).toBe(1); // already here: stays, no second entry
    box.rose_talk_agent = JSON.stringify({ id: 'mira', at: Date.now() - 90 * 60000 }); T.dropStaleAgent(); expect(ev.at(-1)).toBeNull(); expect(box.rose_talk_agent).toBeUndefined();
  });
});
