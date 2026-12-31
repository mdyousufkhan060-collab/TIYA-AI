// 🔒 Jan 1 2027 02:01 (owner MD YOUSUF KHAN: "এই কালার টাকে এমনভাবে লক কর যেন কালার কখনো পরিবর্তন না হয়"): the Verified sign is ROSE red #e11d48, everywhere, always.
// Runs before every build. Another colour anywhere = no build, so it can never reach the website. Never take a line out to make a build pass.
import { readFileSync } from 'node:fs';
import { execSync } from 'node:child_process';
const ROSE = '#e11d48', SHAPE = 'M12 1.5l2.4 1.8 3-.2 1 2.8'; // the outline of our sign
const MUST = ['src/components/site/VerifiedTick.tsx', 'public/demos/vtick.js', 'public/fashion/tick.js'];
const bad = [];
for (const f of MUST) if (!readFileSync(f, 'utf8').includes(SHAPE)) bad.push(`${f}: our sign is gone`);
// 🔒 Jan 1 2027 02:08 (owner): the sign comes in both places for every verified shop: its website and its own admin. Only stores.verified decides.
const BOTH = [['src/components/workspace/StoreOwnerTop.tsx', /store\.verified && [^\n]{0,120}VerifiedTick/]];
for (const [f, has] of BOTH) if (!has.test(readFileSync(f, 'utf8'))) bad.push(`${f}: the sign after the shop's name in the admin is gone`);
const files = execSync('git ls-files src public supabase/functions api', { encoding: 'utf8', maxBuffer: 1e8 }).split('\n').filter((f) => /\.(tsx?|jsx?|mjs|html|css|svg)$/.test(f) && !/public\/edit\//.test(f));
for (const f of files) {
  let t; try { t = readFileSync(f, 'utf8'); } catch { continue; }
  for (let i = t.indexOf(SHAPE); i >= 0; i = t.indexOf(SHAPE, i + 1)) {
    const near = t.slice(Math.max(0, i - 160), i), c = near.slice(near.lastIndexOf('fill'));
    if (!c.startsWith('fill="' + ROSE + '"')) bad.push(`${f}: the sign has another colour: ${c.slice(0, 60)}`);
  }
}
const words = [['public/demos/store-app.js', /Verified (shop|owner)/, /#(16a34a|22c55e|1877f2)/], ['supabase/functions/og-plates/index.ts', /s\.verified\) \{[\s\S]{0,260}/, /#(16a34a|22c55e|1877f2)/]];
for (const [f, has, no] of words) { const t = readFileSync(f, 'utf8'); if (f.endsWith('.ts') ? no.test((t.match(has) || [''])[0]) : t.split('\n').some((l) => has.test(l) && no.test(l))) bad.push(`${f}: the words "Verified" are not rose red`); }
if (bad.length) { console.error('VERIFIED SIGN COLOUR IS LOCKED (#e11d48):\n' + bad.join('\n')); process.exit(1); }
console.log('verified sign: rose red everywhere');
