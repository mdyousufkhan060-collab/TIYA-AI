// 🔒 Dec 31 2026 20:56 (owner: every phone on /start shows 2-3 banners that change). Runs in "npm run build": takes the first 3 main banners of every demo shop
// from public/demos/humanlook.js (the same ones the shop itself shows) → src/components/site/startBanners.json. Change the banners there, never in the json.
import { readFileSync, writeFileSync } from 'node:fs';
import vm from 'node:vm';
const P = new URL('../public/demos/', import.meta.url), OUT = new URL('../src/components/site/startBanners.json', import.meta.url);
const el = () => ({ style: {}, dataset: {}, appendChild() {}, setAttribute() {}, addEventListener() {}, classList: { add() {}, remove() {}, toggle() {} } }), none = () => {};
const c = { console, document: { createElement: el, addEventListener: none, querySelector: () => null, querySelectorAll: () => [], getElementById: () => null, head: el(), body: el(), documentElement: el() }, location: { search: '', hash: '', hostname: 'www.myrosebd.com' }, navigator: { userAgent: '' }, setInterval: none, setTimeout: none, addEventListener: none, localStorage: { getItem: () => null, setItem: none }, MutationObserver: class { observe() {} } };
c.window = c; vm.createContext(c);
for (const f of ['stores.js', 'stores-new.js', 'humanlook.js']) vm.runInContext(readFileSync(new URL(f, P), 'utf8'), c);
const out = {};
for (const k of Object.keys(c.ROSE_STORES)) { const x = c.__human.look(k); if (x?.slides) out[k] = x.slides.slice(0, 3).map((s) => [s[0], s[2], s[1]]); }
if (Object.keys(out).length < 10) throw new Error('start banners: only ' + Object.keys(out).length + ' shops found');
const t = JSON.stringify(out, null, 1) + '\n';
let old = ''; try { old = readFileSync(OUT, 'utf8'); } catch { /* new */ }
if (old !== t) writeFileSync(OUT, t);
console.log(`start banners: ${Object.keys(out).length} shops`);
