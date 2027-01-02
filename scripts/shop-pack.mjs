// 🔒 Dec 29 2026 (owner 18:12: make the slow shops fast): the shops' 22 small files become TWO (shop-a.js, shop-b.js), so a phone asks for two, not twenty-two, and keeps them.
// Runs by itself in "npm run build". Change the small files as before; never edit shop-a.js / shop-b.js. The ?v= in store.html is worked out from what is inside.
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { transformSync } from 'esbuild';
const P = new URL('../public/', import.meta.url), H = 'demos/store.html';
const A = ['demos/errcatch', 'demos/stores', 'demos/polish', 'demos/print', 'demos/studio', 'demos/catsplit', 'demos/catpic', 'demos/shopfoot', 'demos/shopacct', 'demos/ownerdoor', 'demos/rewards', 'demos/tapfix', 'demos/pfaq', 'demos/restock', 'demos/recent', 'demos/foryou', 'demos/gone', 'demos/cartplus', 'demos/aboutpage'];
const B = ['demos/vtick', 'demos/imgfit', 'demos/litefill', 'fashion/sizes', 'demos/pdp2', 'demos/returns', 'demos/topsearch', 'demos/minorder', 'demos/store-app', 'demos/sizebtn', 'demos/cartbtn'];
const read = (f) => readFileSync(new URL(f, P), 'utf8');
const put = (f, t) => { try { if (read(f) === t) return; } catch { /* new */ } writeFileSync(new URL(f, P), t); };
let html = read(H);
for (const [n, L] of [['shop-a', A], ['shop-b', B]]) {
  const js = L.map((f) => transformSync(read(f + '.js'), { minify: true, charset: 'utf8', target: 'es2018' }).code).join(';\n');
  put(`demos/${n}.js`, js);
  html = html.replace(new RegExp(`${n}\\.js\\?v=\\w+`, 'g'), `${n}.js?v=${createHash('sha256').update(js).digest('hex').slice(0, 10)}`);
  console.log(`shops: ${n}.js ${Math.round(js.length / 1024)} KB`);
}
// 🔒 Dec 31 2026 21:10: these two load on their own; their ?v= also comes from what is inside, so a phone never keeps an old banner
for (const n of ['humanlook', 'demoreal']) html = html.replace(new RegExp(`demos/${n}\\.js\\?v=\\w+`, 'g'), `demos/${n}.js?v=${createHash('sha256').update(read(`demos/${n}.js`)).digest('hex').slice(0, 10)}`);
put(H, html);
