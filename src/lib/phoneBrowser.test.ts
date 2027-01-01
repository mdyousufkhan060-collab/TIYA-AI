import { describe, expect, it } from 'vitest';
import { chromeOrBack, isMakersBrowser } from './phoneBrowser';
const A = 'Mozilla/5.0 (Linux; U; Android 12; en-bd; CPH2131) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/115.0.5970.168 Mobile Safari/537.36';
describe('phoneBrowser', () => {
  it('makers\' browsers yes, Chrome / app / iPhone / PC no', () => {
    for (const x of ['HeyTapBrowser/45.15.2.1', 'VivoBrowser/12', 'XiaoMi/MiuiBrowser/14', 'SamsungBrowser/25', 'OPR/80']) expect(isMakersBrowser(`${A} ${x}`)).toBe(true);
    for (const x of [A, 'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 Chrome/159.0.0.0 Mobile Safari/537.36', A.replace('en-bd', 'wv'), 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0) Safari/604.1', 'Mozilla/5.0 (Windows NT 10.0) Chrome/159 OPR/110']) expect(isMakersBrowser(x)).toBe(false);
  });
  it('keeps the design and never turns in a circle', () => {
    const l = chromeOrBack('https://www.myrosebd.com/start?d=homenest');
    expect(l).toContain('intent://www.myrosebd.com/start?d=homenest#Intent');
    expect(decodeURIComponent(l)).toContain('S.browser_fallback_url=https://www.myrosebd.com/start?d=homenest&nc=1;');
  });
});
