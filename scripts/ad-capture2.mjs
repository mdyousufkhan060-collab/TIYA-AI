// Dec 5 2026 (owner): second pass — admin pages (Orders, Products, Settings) and a store product → order flow.
import { chromium } from 'playwright';
import fs from 'node:fs';
const BASE = 'https://www.myrosebd.com';
const out = 'out/shots2';
fs.mkdirSync(out, { recursive: true });
const log = [];
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 430, height: 932 }, deviceScaleFactor: 2.5, isMobile: true, hasTouch: true, colorScheme: 'dark' });
let n = 0;
const snap = async (page, name) => { n++; await page.screenshot({ path: `${out}/${String(n).padStart(2, '0')}-${name}.jpg`, quality: 92, type: 'jpeg' }); log.push(`${n} ${name} ${page.url()}`); };
const tap = async (page, x, y) => { await page.mouse.click(x, y); await page.waitForTimeout(2200); };
const wheel = async (page, dy, x = 215, y = 500) => { await page.mouse.move(x, y); await page.mouse.wheel(0, dy); await page.waitForTimeout(1200); };
const text = async (page, t) => { try { await page.getByText(t, { exact: false }).first().click({ force: true, timeout: 3000 }); await page.waitForTimeout(2000); return true; } catch { log.push(`no "${t}"`); return false; } };
try {
  const a = await ctx.newPage();
  await a.goto(BASE + '/demo-admin?s=foodbazaar', { waitUntil: 'networkidle', timeout: 45000 }).catch(() => undefined);
  await a.waitForTimeout(5000);
  await snap(a, 'admin-dash');
  for (let i = 0; i < 4; i++) { await wheel(a, 650); await snap(a, `admin-dash-s${i}`); }
  await tap(a, 265, 905); await snap(a, 'admin-orders');
  for (let i = 0; i < 3; i++) { await wheel(a, 600); await snap(a, `admin-orders-s${i}`); }
  await wheel(a, -3000); await tap(a, 215, 360); await snap(a, 'admin-order-open');
  await a.goto(BASE + '/demo-admin?s=foodbazaar', { waitUntil: 'networkidle' }).catch(() => undefined); await a.waitForTimeout(4000);
  await tap(a, 161, 905); await snap(a, 'admin-products');
  await tap(a, 370, 905); await snap(a, 'admin-settings');
  for (let i = 0; i < 4; i++) { await wheel(a, 650); await snap(a, `admin-settings-s${i}`); }
  fs.writeFileSync(`${out}/admin-text.txt`, (await a.evaluate(() => document.body.innerText)).slice(0, 20000));
  await a.close();
} catch (e) { log.push('admin FAIL ' + String(e).slice(0, 200)); }
try {
  const s = await ctx.newPage();
  await s.goto(BASE + '/demos/store.html?s=fashionhub', { waitUntil: 'networkidle', timeout: 45000 }).catch(() => undefined);
  await s.waitForTimeout(3000);
  for (let i = 0; i < 3; i++) { await wheel(s, 700); await snap(s, `store-s${i}`); }
  await wheel(s, -5000);
  await tap(s, 100, 690); await snap(s, 'product');
  await wheel(s, 500); await snap(s, 'product-s');
  for (const t of ['Order Now', 'অর্ডার করুন', 'Buy Now', 'Add to cart', 'কার্টে']) { if (await text(s, t)) { await snap(s, 'after-' + t.replace(/\W+/g, '')); break; } }
  for (const t of ['Checkout', 'চেকআউট', 'Place Order', 'Cart']) { if (await text(s, t)) { await snap(s, 'after2-' + t.replace(/\W+/g, '')); break; } }
  await s.close();
} catch (e) { log.push('store FAIL ' + String(e).slice(0, 200)); }
try {
  const st = await ctx.newPage();
  await st.goto(BASE + '/start?d=fashionhub', { waitUntil: 'networkidle' }).catch(() => undefined); await st.waitForTimeout(4000);
  for (let i = 0; i < 2; i++) { await wheel(st, 600); await snap(st, `start-s${i}`); }
  await st.close();
} catch (e) { log.push('start FAIL ' + String(e).slice(0, 200)); }
await browser.close();
fs.writeFileSync('out/log2.txt', log.join('\n'));
console.log(log.join('\n'));
