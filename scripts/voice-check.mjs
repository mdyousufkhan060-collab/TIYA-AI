// 🔒 Dec 9 2026 21:45 (owner: permanent fix): runs before every build. Tests ROSE's word rules (src/lib/voiceRules.ts)
// on his real logged sentences (scripts/voice-phrases.json). Any failure stops the Vercel deploy.
import { readFileSync } from 'fs';
// voiceRules.ts has no imports and only ": string" / ": boolean" types, so they are taken off and it runs as plain JS
const js = readFileSync(new URL('../src/lib/voiceRules.ts', import.meta.url), 'utf8').replace(/\)\s*:\s*boolean\s*\{/g, ') {').replace(/(\w)\s*:\s*string/g, '$1');
const r = await import('data:text/javascript;base64,' + Buffer.from(js).toString('base64'));
const p = JSON.parse(readFileSync(new URL('./voice-phrases.json', import.meta.url), 'utf8'));
const bad = [];
for (const s of p.clean) if (r.garbledText(s)) bad.push(`called noise: ${s}`);
for (const s of p.noise) if (!r.garbledText(s)) bad.push(`not caught as noise: ${s}`);
for (const s of p.notPage) if (!r.notPagePost(s)) bad.push(`taken as Page post: ${s}`);
for (const s of p.page) if (r.notPagePost(s)) bad.push(`Page ask missed: ${s}`);
for (const s of p.promise) if (!r.promisesJob(s)) bad.push(`promise not seen: ${s}`);
if (bad.length) { console.error('ROSE voice check FAILED:\n' + bad.join('\n')); process.exit(1); }
console.log(`ROSE voice check OK (${p.clean.length + p.noise.length + p.notPage.length + p.page.length + p.promise.length} phrases)`);
