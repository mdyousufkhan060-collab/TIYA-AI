// MY ROSE FASHION: all the shop's own files become ONE small file (all.js) and one css, so a phone asks for two files, not twelve.
// Runs by itself in "npm run build"; the ?v= in index.html is worked out from what is inside, so nobody has to raise it by hand.
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { transformSync } from 'esbuild';
const D = new URL('../public/fashion/', import.meta.url);
const L = ['places', 'names', 'lang', 'colours', 'data', '../demos/minorder', 'extras', 'pixels', 'auth', 'caticons', 'offertab', 'tick', 'topbar', 'shop', 'cart', 'account', 'sizes', 'product', 'review', 'pay', 'terms', 'coform', 'order', 'chatdoor', 'boot', '../demos/sizebtn', '../demos/cartbtn'];
const read = (f) => readFileSync(new URL(f, D), 'utf8');
const js = transformSync(L.map((f) => read(f + '.js')).join('\n;\n'), { minify: true, charset: 'utf8', target: 'es2018' }).code;
const css = transformSync(read('shop.css'), { loader: 'css', minify: true, charset: 'utf8' }).code;
const put = (f, t) => { try { if (read(f) === t) return; } catch { /* new */ } writeFileSync(new URL(f, D), t); };
put('all.js', js); put('all.css', css);
const h = (t) => createHash('sha256').update(t).digest('hex').slice(0, 10);
put('index.html', read('index.html').replace(/all\.js\?v=\w+/g, 'all.js?v=' + h(js)).replace(/all\.css\?v=\w+/g, 'all.css?v=' + h(css)));
console.log('fashion: all.js ' + Math.round(js.length / 1024) + ' KB, all.css ' + Math.round(css.length / 1024) + ' KB');
