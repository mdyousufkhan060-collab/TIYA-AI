import { TEAM_LINE, teamDays as d } from "./teamDays.ts";
let bad = 0; const ok = (k: string, b: boolean, r: string) => { if (!b) { bad++; console.log("FAIL", k, r); } };
const v = "ঠিক নির্দিষ্ট কোনো দিন বলা যায় না ভাই, সবার কাজ একেক রকম। আপনি কী বিক্রি করেন?";
for (const q of ["টিম বানালে কয়দিন লাগবে সেটা তো বললেন না", "কতদিন লাগবে", "দিন কয়টা লাগবো ঠিক করে কন", "website banate koto din lagbe", "ওয়েবসাইট বানাতে কত সময় লাগে"]) { const r = d(v, q, true); ok(q, r.startsWith(TEAM_LINE) && !/বলা যায় না/.test(r) && /বিক্রি করেন/.test(r), r); }
for (const q of ["কতদিন ধরে ব্যবসা করেন", "ডেলিভারি কত দিনে হবে", "ফ্রি কয়দিন", "দাম কত টাকা লাগবে", "কবে কল দিবেন", "কত টাকা লাগবে"]) ok(q, d(v, q, true) === v, d(v, q, true));
ok("already", d("২ দিন লাগবে।", "কয়দিন লাগবে", true) === "২ দিন লাগবে।", "");
console.log(bad ? `${bad} wrong` : "all right"); if (bad) process.exit(1);
