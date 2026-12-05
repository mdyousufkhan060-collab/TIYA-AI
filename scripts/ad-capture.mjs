// Dec 5 2026 (owner): real screenshots of myrosebd.com for the Facebook ad video. Runs only in the ad-assets workflow.
import { chromium } from 'playwright';
import fs from 'node:fs';
const BASE = 'https://www.myrosebd.com';
const out = 'out/shots';
fs.mkdirSync(out, { recursive: true });
const stores = ['foodbazaar','fashionhub','sotadari','shopshotoi','homenest','medicare','printpack','glowbeauty','gadgetzone','noorislamic','boighor','cakehouse','tour'];
const log = [];
const browser = await chromium.launch();
async function shoot(ctx, name, url, opts = {}) {
  const page = await ctx.newPage();
  try {
    await page.goto(BASE + url, { waitUntil: 'networkidle', timeout: 45000 }).catch(() => undefined);
    await page.waitForTimeout(opts.wait || 2500);
    if (opts.before) await opts.before(page);
    await page.screenshot({ path: `${out}/${name}.jpg`, quality: 92, type: 'jpeg' });
    await page.screenshot({ path: `${out}/${name}-full.jpg`, quality: 88, type: 'jpeg', fullPage: true });
    if (opts.clicks) {
      let i = 0;
      for (const t of opts.clicks) {
        i++;
        try {
          const el = page.getByText(t, { exact: false }).first();
          await el.click({ timeout: 4000 });
          await page.waitForTimeout(1800);
          await page.screenshot({ path: `${out}/${name}-c${i}.jpg`, quality: 92, type: 'jpeg' });
          await page.screenshot({ path: `${out}/${name}-c${i}-full.jpg`, quality: 88, type: 'jpeg', fullPage: true });
          log.push(`${name} click "${t}" ok`);
        } catch (e) { log.push(`${name} click "${t}" fail ${String(e).slice(0, 80)}`); }
      }
    }
    log.push(`${name} ok ${page.url()}`);
  } catch (e) { log.push(`${name} FAIL ${String(e).slice(0, 120)}`); }
  await page.close();
}
const phone = await browser.newContext({ viewport: { width: 430, height: 932 }, deviceScaleFactor: 2.5, isMobile: true, hasTouch: true, colorScheme: 'dark', locale: 'bn-BD' });
await shoot(phone, 'home', '/');
await shoot(phone, 'demos', '/demos/');
for (const s of stores) await shoot(phone, `store-${s}`, `/demos/store.html?s=${s}`);
await shoot(phone, 'start', '/start?d=fashionhub', { wait: 4000 });
await shoot(phone, 'admin-food', '/demo-admin?s=foodbazaar', { wait: 5000, clicks: ['Orders', 'অর্ডার', 'Courier', 'Order Shield', 'Incomplete', 'Products'] });
await shoot(phone, 'admin2', '/demos/admin.html?s=fashionhub', { wait: 4000, clicks: ['Orders', 'Courier', 'Shield'] });
const desk = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1.5, colorScheme: 'dark' });
await shoot(desk, 'd-home', '/');
await shoot(desk, 'd-store-fashionhub', '/demos/store.html?s=fashionhub');
await shoot(desk, 'd-store-tour', '/demos/store.html?s=tour');
await shoot(desk, 'd-admin', '/demo-admin?s=foodbazaar', { wait: 5000 });
await browser.close();
fs.writeFileSync('out/log.txt', log.join('\n'));
console.log(log.join('\n'));
