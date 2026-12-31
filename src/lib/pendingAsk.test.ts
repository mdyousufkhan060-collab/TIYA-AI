import { beforeEach, expect, test } from 'vitest';
import { askDone, lostAsk, openAsk } from './pendingAsk';
const box = new Map<string, string>();
(globalThis as Record<string, unknown>).sessionStorage = { getItem: (k: string) => box.get(k) ?? null, setItem: (k: string, v: string) => void box.set(k, v), removeItem: (k: string) => void box.delete(k) };
beforeEach(() => box.clear());
const u = { role: 'user', text: 'কতজন?', timestamp: Date.now() };
test('asked again once', () => { openAsk('কতজন?'); expect(lostAsk(u)).toBe('কতজন?'); expect(lostAsk(u)).toBe(''); });
test('the page went before the question was written down', () => { openAsk('কতজন?'); expect(lostAsk({ role: 'assistant', text: 'x', timestamp: Date.now() - 60000 })).toBe('কতজন?'); });
test('answered, done, old or an emptied chat: nothing', () => {
  openAsk('ক'); expect(lostAsk({ role: 'assistant', text: 'x', timestamp: Date.now() + 5 })).toBe('');
  openAsk('ক'); askDone(); expect(lostAsk(u)).toBe('');
  openAsk('ক'); expect(lostAsk(u, Date.now() + 100000)).toBe('');
  openAsk('ক'); expect(lostAsk(undefined)).toBe('');
});
