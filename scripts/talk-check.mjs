// 🔒 Dec 27 2026 (owner: "উল্টাপাল্টা কথা … একই কথা বারবার"): runs before every build. His real sentences of that evening.
import { readFileSync } from 'fs';
import { transformWithEsbuild } from 'vite';
const load = async (f) => import('data:text/javascript;base64,' + Buffer.from((await transformWithEsbuild(readFileSync(new URL('../src/lib/' + f, import.meta.url), 'utf8').replace(/^import .*supabase.*$|^import .*premium.*$/gm, ''), f, { loader: 'ts', target: 'es2022' })).code).toString('base64'));
const P = await load('promptOnce.ts'), O = await load('ourNews.ts');
globalThis.window = globalThis.window || { dispatchEvent() {} };
const N = await load('newsLive.ts');
const bad = []; const is = (got, want, what) => { if (got !== want) bad.push(`${what} → ${JSON.stringify(got)}, wanted ${JSON.stringify(want)}`); };
const A = 'জি ইউসুফ, বলো, কী করতে হবে?';
for (const [said, last, ago, same, heard, leaving, want] of [
  ['হুম, বলো ইউসুফ, আমি আছি।', 'জি ইউসুফ, বলো… তোমার জন্য আর কী করতে পারি?', 13000, true, 'ছবি', false, true],
  [A, 'হুম, বলো ইউসুফ, আমি আছি।', 49000, true, 'হুম', false, true], ['হুম ইউসুফ, বলো…', A, 7000, true, 'এই', false, true],
  [A, 'সাবধানে ইউসুফ… রাফি আসছে আমাদের সব কাজ চেক করতে!', 5000, true, '', true, true], ['ইউসুফ, বলো, আমি এসেছি।', 'সাবধানে ইউসুফ… রাফি আসছে!', 9000, false, '', false, false],
  [A, 'হুম, বলো ইউসুফ, আমি আছি।', 9000, true, 'রোজ', false, false], ['জি, বলো।', 'হুম, বলো।', 200000, true, 'হুম', false, false],
  ['হুম, পিসির সাউন্ড কমিয়ে দিলাম।', A, 3000, true, '', false, false], ['জি ইউসুফ, আজ ৩টা অর্ডার এসেছে, বলো কোনটা দেখব?', A, 3000, true, '', false, false],
]) is(P.dropPrompt(said, last, ago, same, heard, leaving), want, `drop "${said}" after "${heard}"`);
for (const [t, want] of [['আচ্ছা কি অবস্থা বলো কি কোন নিউজ পাইছো কিনা নতুন কোন আপডেট কোন কিছু আছে কিনা?', true], ['আর আমাদের এআই এর কোন নিউজ আছে কিনা?', true], ['নতুন কোনো আপডেট আছে?', true], ['বিশ্বের খবর বলো', false], ['আজকের খবর বলো', false], ['আমাদের দেশের খবর শোনাও', false], ['বাংলাদেশের নতুন কোনো খবর আছে?', false], ['অ্যাডের কী অবস্থা', false], ['গান চালাও', false], ['রোজ, কী অবস্থা?', false], ['এই মিরা কী খবর', false]]) is(O.isOurNews(t), want, `our news "${t}"`);
for (const [t, want] of [['আচ্ছা কি অবস্থা বলো কি কোন নিউজ পাইছো কিনা নতুন কোন আপডেট কোন কিছু আছে কিনা?', null], ['আর আমাদের এআই এর কোন নিউজ আছে কিনা?', null], ['কি অবস্থা বলো কোন নিউজ', null], ['বিশ্বের খবর বলো', ''], ['আজকের খবর বলো', ''], ['ক্রিকেটের খবর বলো', 'ক্রিকেটের'], ['আমাদের দেশের খবর শোনাও', 'আমাদের দেশের']]) is(N.newsAsk(t), want, `news "${t}"`);
if (bad.length) { console.error('ROSE talk check FAILED:\n' + bad.join('\n')); process.exit(1); }
console.log('ROSE talk check OK');
