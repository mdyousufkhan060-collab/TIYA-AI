import { describe, expect, it } from 'vitest';
import { readFault } from './mindDoubt';
describe('the careful colleague', () => {
  it('only a real fault counts', () => {
    expect(readFault('{"fault":""}')).toBe(''); expect(readFault('ok')).toBe(''); expect(readFault('{"fault":"none"}')).toBe(''); expect(readFault('{bad')).toBe('');
    expect(readFault('```json\n{"fault":"19 of the 23 products are samples, not his own."}\n```')).toContain('19 of the 23');
  });
});
