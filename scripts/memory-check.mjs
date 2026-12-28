// 🔒 Dec 28 2026 13:34 (owner: "কনভার্সেশনের মধ্যে ও ভুলে যাচ্ছে বারবার"): runs before every build. ROSE's room for the talk must stay bigger than her own
// rules however long they grow, his breath is not the end of his sentence, and "আবার বলো" is never played to clear words. Never take a line out to make a build pass.
import { readFileSync } from 'fs';
import { transformWithEsbuild } from 'vite';
const src = (f) => readFileSync(new URL('../src/lib/' + f, import.meta.url), 'utf8');
const load = async (f) => import('data:text/javascript;base64,' + Buffer.from((await transformWithEsbuild(src(f), f, { loader: 'ts' })).code).toString('base64'));
const mem = new Map(); globalThis.localStorage = { getItem: (k) => mem.get(k) ?? null, setItem: (k, v) => mem.set(k, v) };
const W = await load('liveWindow.ts'), G = await load('talkGate.ts'); const bad = []; const ok = (v, what) => { if (!v) bad.push(what); };
for (const len of [20000, 80000, 160000]) for (const paid of [false, true]) {
  const sys = 'word '.repeat(len / 5) + 'ব'.repeat(len / 10), real = len / 4.2 + len / 22, w = W.liveWindow(sys, [], paid);
  ok(w.slidingWindow.targetTokens > real + (paid ? 4000 : 20000) && w.triggerTokens > w.slidingWindow.targetTokens, `no room for the talk with rules of ${len} letters (${paid ? 'paid' : 'own'} key)`);
}
const c = src('clientApi.ts');
ok((c.match(/contextWindowCompression: liveWindow\(/g) || []).length === 2 && !/triggerTokens:\s*\d/.test(c), 'clientApi.ts has a fixed window again');
ok((c.match(/sessionResumption: this\.resume/g) || []).length === 2, 'the same talk does not go on after Google closes the line');
ok(G.pauseWait('আমাদের দোকানে যখন কেউ অর্ডার দেয়, তখন', false) >= 1200, 'she cuts in at his breath');
ok(G.pauseWait('রোজ আজকে কয়টা অর্ডার আসছে?', true) === 0 && G.pauseWait('একটা গান চালাও', true) === 0, 'a finished question is answered late');
ok(G.askRepeat('দুঃখিত ইউসুফ, ঠিক বুঝিনি, আর একবার বলবে?') && !G.askRepeat('আজ ৩টা অর্ডার এসেছে।'), '"say it again" is not seen');
ok(/never "ঠিক বুঝিনি", never "আবার বলো"/.test(src('hearingRule.ts')), 'the hearing rule asks him to repeat again');
if (bad.length) { console.error('ROSE memory check FAILED:\n' + bad.join('\n')); process.exit(1); }
console.log('ROSE memory check OK');
