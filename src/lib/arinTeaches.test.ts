import { expect, it } from 'vitest';
import { lessonsFor } from './mindLessons';
import { ARIN_TEACHES } from './agentBrains/arinTeaches';
it('order lessons only for who has a shop', () => {
  for (const r of ['admin', 'business']) expect(lessonsFor(r)).toContain('PARCELS COME BACK');
  for (const r of ['student', 'personal']) expect(lessonsFor(r)).not.toContain('PARCELS COME BACK');
});
it('no phone number or address inside', () => expect(ARIN_TEACHES).not.toMatch(/[0০][1১][3-9৩-৯][0-9০-৯]{8}|@/));
it('video lessons only for who has a shop', () => { expect(lessonsFor('business')).toContain('WHICH VIDEO'); expect(lessonsFor('student')).not.toContain('WHICH VIDEO'); });
it('the check lesson is for everybody', () => { for (const r of ['admin', 'business', 'student', 'personal']) expect(lessonsFor(r)).toContain('IS IT RIGHT'); });
