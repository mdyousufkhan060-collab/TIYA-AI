// 🔒 Dec 26 2026 11:22 (owner: "প্রত্যেকটা আপলোড দেওয়ার সময় দেখবে কোন জায়গায় ফাঁক আছে কিনা"). Runs before EVERY build, so nothing with an open door goes live:
// 1. every server function in the repo asks who is calling (or is on the short list of public doors, each looked at by hand);
// 2. no secret key is written in the code;  3. the walls that keep shops apart are still in the code.
// The other half, "can one shop see another's data", is asked from the database itself: select _walls_check() (also every night by itself).
import fs from 'fs';
import path from 'path';
const bad = [];
// public on purpose, looked at Dec 26 2026: what each one does without a login
const GONE = 'a finished helper, answers only gone';
const PUBLIC = { 'guide-voice-shop': GONE, 'guide-voice-shop-fix': GONE, 'tts-probe': GONE, avatar: 'passes only Google profile photos', 'brevo-inbound-setup': 'answers a fixed line, does nothing', 'inbox-email': "needs the shop's own secret inbox address", 'payment-sms': "needs the phone's secret key", 'store-payment-sms': "needs the shop's secret key", 'rose-chat': 'shop chat, 40 a minute', 'rose-news': 'public news', 'rose-map': 'public map search', 'shop-oneline': 'limited, 5', 'shop-signup': "opens a buyer's own account" };
const GUARD = /fromOurTimer|whoIs\(|isAdminPerson|getUser\(|cron_keys|x-cron-key|hub\.|tooMany\(|headers\.get\(['"]Authorization['"]\)|admin_secrets/i;
const F = 'supabase/functions';
let n = 0;
for (const d of fs.readdirSync(F)) {
  const f = path.join(F, d, 'index.ts'); if (d === '_shared' || !fs.existsSync(f)) continue; n++;
  if (!PUBLIC[d] && !GUARD.test(fs.readFileSync(f, 'utf8'))) bad.push(`${d}: this server function never asks who is calling`);
}
const KEY = /AIza[0-9A-Za-z_-]{35}|\bAQ\.[0-9A-Za-z_-]{30,}|gsk_[0-9A-Za-z]{40,}|sk-[A-Za-z0-9_-]{32,}|EAA[A-Za-z0-9]{60,}|sb_secret_[A-Za-z0-9_-]{20,}|sbp_[a-f0-9]{40}|xkeysib-[a-f0-9]{40,}|-----BEGIN (RSA |EC )?PRIVATE KEY-----|ghp_[A-Za-z0-9]{36}/;
const isService = (t) => (t.match(/eyJ[A-Za-z0-9_-]{10,}\.eyJ[A-Za-z0-9_-]{20,}/g) || []).some((j) => { try { return /service_role/.test(Buffer.from(j.split('.')[1], 'base64url').toString()); } catch { return false; } });
const walk = (d) => {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, e.name); if (/node_modules|\.git$|vendor/.test(p)) continue;
    if (e.isDirectory()) walk(p);
    else if (/\.(ts|tsx|js|mjs|json|html|md|txt|sql|yml|css)$/.test(e.name) && fs.statSync(p).size < 3e6) { const t = fs.readFileSync(p, 'utf8'); if (KEY.test(t) || isService(t)) bad.push(`${p}: looks like a secret key`); }
  }
};
for (const d of ['src', 'public', 'supabase', 'scripts', 'docs', 'api', '.github']) if (fs.existsSync(d)) walk(d);
const must = [['supabase/functions/product-import/index.ts', '"is_store_owner"', 'IMPORT must ask whose shop it is'], ['supabase/functions/product-import/index.ts', '"store_can"', 'IMPORT must ask the staff right'], ['supabase/functions/_shared/jobGuard.ts', 'fromOurTimer', 'the timer guard']];
for (const [f, w, why] of must) if (!fs.existsSync(f) || !fs.readFileSync(f, 'utf8').includes(w)) bad.push(`${f}: ${why}`);
// 🔒 Dec 27 2026 (owner: "বন্ধ থাকলে কেউ ব্যবহার করতে পারবে না"): our paid AI key has one door. No function may read the old secret keys or the
// vault itself, and whoever reads ai_given_keys must ask first whether this person / shop was given AI.
const ASK = /premium_consume|server_ai_ok_|whoPays\(|keysFor(Person|Store)\(/;
for (const f of fs.readdirSync(F).flatMap((d) => (d === '_shared' ? fs.readdirSync(path.join(F, d)).map((x) => path.join(F, d, x)) : [path.join(F, d, 'index.ts')])).filter((x) => fs.existsSync(x) && x.endsWith('.ts'))) {
  const t = fs.readFileSync(f, 'utf8');
  if (/env\.get\(\s*['"`](GEMINI|GROQ)_API_KEY/.test(t) || /from\(['"]ai_server_keys_vault/.test(t)) bad.push(`${f}: reads the paid AI key beside the MAIN switch (use _shared/givenKey.ts)`);
  if (/ai_given_keys['"]|readGiven\(/.test(t) && !ASK.test(t)) bad.push(`${f}: uses the given key without asking who was given AI`);
}
// 🔒 Dec 27 2026: a server function whose own first lines say it waits for the owner's YES may not be in the upload list (wa-shop went up by mistake)
for (const l of fs.readFileSync('supabase/deploy-list.txt', 'utf8').split('\n').map((x) => x.trim().split(/\s+/)[0]).filter((x) => x && !x.startsWith('#'))) {
  const f = path.join(F, l, 'index.ts'); if (fs.existsSync(f) && /Never deployed or switched on without his YES/.test(fs.readFileSync(f, 'utf8').slice(0, 1500))) bad.push(`${l}: waits for the owner's YES, take it out of deploy-list.txt`);
}
if (bad.length) { console.error('SECURITY DOORS OPEN, nothing goes live:\n - ' + bad.join('\n - ')); process.exit(1); }
console.log(`Security doors: closed (${n} server functions looked at)`);
