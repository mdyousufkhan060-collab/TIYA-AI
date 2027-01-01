import { expect, it, vi } from 'vitest';
vi.mock('./supabase', () => ({ supabase: { auth: { onAuthStateChange: () => ({}) } } }));
import { isOther } from './oneGmail';
it('starts again only for another Gmail', () => {
  expect(isOther('', 'a')).toBe(false); // first sign-in
  expect(isOther('a', 'a')).toBe(false); // the pass was renewed
  expect(isOther('a', null)).toBe(false); // log out
  expect(isOther('a', 'b')).toBe(true);
});
