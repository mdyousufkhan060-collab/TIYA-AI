import { describe, expect, it } from 'vitest';
import { mendFbSheet, rowsOf } from './fbSheet';
const SHEET = ['1. Dismiss [top-center]', '2. MY ROSE BD [middle-left]', '3. Md Yousuf Khan, 29 notifications [middle-left]', '4. Golper Gram - গল্পের গ্রাম, 14 notifications [middle-left]', '5. 𝐈𝐒𝐋𝐀𝐌 𝐁𝐎𝐋𝐂𝐇𝐄, 18 notifications [middle-left]', '6. Meta logo [bottom-left]', '7. Open Accounts Centre overflow menu [bottom-right]'].join('\n');
const TRACE = 'MY ROSE BD, see your profile | Md Yousuf Khan, switch into your profile | Open profile switcher, 9+ notifications';
const phone = (msg = SHEET) => { const did: string[] = []; return { did, ask: async (a: string) => { did.push(a); return { ok: true, msg: a === 'screen items' ? msg : 'ok' }; } }; };
describe('fbSheet', () => {
  it('reads the new list', () => expect(rowsOf(SHEET).map((r) => r.name)).toEqual(['MY ROSE BD', 'Md Yousuf Khan', 'Golper Gram - গল্পের গ্রাম', '𝐈𝐒𝐋𝐀𝐌 𝐁𝐎𝐋𝐂𝐇𝐄']));
  it('list: his own ID without P:', async () => { const p = phone(); expect(await mendFbSheet('list my profiles', TRACE, p.ask)).toBe('PROFILES: P:MY ROSE BD|Md Yousuf Khan|P:Golper Gram - গল্পের গ্রাম|P:𝐈𝐒𝐋𝐀𝐌 𝐁𝐎𝐋𝐂𝐇𝐄'); });
  it('presses the right line', async () => { const p = phone(); expect(await mendFbSheet('switch profile Md Yousuf Khan', TRACE, p.ask)).toBe('SWITCHED: Md Yousuf Khan'); expect(p.did).toEqual(['screen items', 'tap item 3']); });
  it('bold letters', async () => { const p = phone(); await mendFbSheet('switch profile ISLAM BOLCHE', TRACE, p.ask); expect(p.did[1]).toBe('tap item 5'); });
  it('already there: presses nothing', async () => { const p = phone(); expect(await mendFbSheet('switch profile MY ROSE BD', TRACE, p.ask)).toBe('SWITCHED: MY ROSE BD'); expect(p.did.length).toBe(1); });
  it('not in the list / not the list / other jobs: nothing pressed', async () => {
    let p = phone(); expect(await mendFbSheet('switch profile Abc', TRACE, p.ask)).toBe(null); expect(p.did.length).toBe(1);
    p = phone('1. Menu, tab 6 of 6 [bottom-right]\n2. MY ROSE BD, see your profile [top-left]\n3. Create Page [middle]'); expect(await mendFbSheet('switch profile MY ROSE BD', TRACE, p.ask)).toBe(null); expect(p.did.length).toBe(1);
    p = phone(); expect(await mendFbSheet('open facebook', TRACE, p.ask)).toBe(null); expect(p.did.length).toBe(0);
  });
});
