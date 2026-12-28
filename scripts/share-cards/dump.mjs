// writes demos.json (name, colours, real prices) from the demo shops: node scripts/share-cards/dump.mjs
import fs from 'node:fs';
globalThis.window = {}; globalThis.location = { search: '', hostname: 'x', pathname: '/' }; globalThis.document = {};
for (const f of ['stores.js', 'stores-new.js']) { try { (0, eval)(fs.readFileSync(new URL('../../public/demos/' + f, import.meta.url), 'utf8')); } catch { /* the page parts need a browser */ } }
const out = {};
for (const [k, s] of Object.entries(window.ROSE_STORES)) out[k] = { name: s.name, color: s.color, accent: s.accent, products: s.products.map((p) => [p[0], p[3]]) };
fs.writeFileSync(new URL('./demos.json', import.meta.url), JSON.stringify(out));
