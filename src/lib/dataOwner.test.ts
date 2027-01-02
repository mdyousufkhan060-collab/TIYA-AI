import { expect, test } from 'vitest';
import { claimData } from './dataOwner';
const box = () => { const m = new Map<string, string>(); return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v), removeItem: (k: string) => void m.delete(k) } as unknown as Storage; };
test('another Gmail never gets the chat or the key of the one before, and the first gets its own back', () => {
  const s = box();
  s.setItem('tiya_chats_v1', 'A chat'); s.setItem('tiya_settings_v1', 'A key');
  expect(claimData('a', s, '')).toBe(false);
  expect(s.getItem('tiya_chats_v1')).toBe('A chat');
  expect(claimData('b', s, '')).toBe(true);
  expect(s.getItem('tiya_chats_v1')).toBe(null); expect(s.getItem('tiya_settings_v1')).toBe(null);
  s.setItem('tiya_chats_v1', 'B chat');
  expect(claimData('b', s, '')).toBe(false);
  expect(claimData('a', s, '')).toBe(true);
  expect(s.getItem('tiya_chats_v1')).toBe('A chat'); expect(s.getItem('tiya_settings_v1')).toBe('A key');
  expect(claimData('b', s, '')).toBe(true);
  expect(s.getItem('tiya_chats_v1')).toBe('B chat');
});
