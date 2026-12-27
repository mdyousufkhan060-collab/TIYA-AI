/**
 * 🔒 Dec 12 2026 (owner: "রোজকে বলো… বিল তৈরি করে আমাকে দেখাতে… প্রতিটা তথ্য আমার কাছ থেকে নিবে… কিসে দিছে… জিজ্ঞেস করার
 * পরে বিলটা তৈরি হবে… তৈরি করে বলবে পাঠাবো? … দেখাও … দেখানোর পরে সেন্ড"). ADMIN ONLY. Own file. LOCKED.
 * Runs inside shop_control (actions bill_make / bill_show / bill_send / bill_list) so it works in chat, live voice and
 * Premium voice alike. ROSE never guesses: the payment method and the amount always come from him.
 */
import { supabase } from './supabase';
import { showBill } from '../components/admin/BillViewer';
import { isSampleArgs, isSampleTalk, runSampleBill } from './billSample'; // 🔒 Dec 27 2026: "আমার নামে" / নমুনা
import { billOffer, isSendByName, sendByName } from './billSend'; // 🔒 Dec 27 2026 18:16: "… এর বিলটা পাঠাও" goes at once

type A = Record<string, any>;
let onScreen = ''; // 🔒 Dec 27 2026 18:51 (owner): the bill he is looking at. "হ্যাঁ, পাঠাও" sends THIS one, never another newer bill
const METHODS: Record<string, string> = {
  bkash: 'bkash', 'বিকাশ': 'bkash', nagad: 'nagad', 'নগদ': 'nagad', cash: 'cash', 'ক্যাশ': 'cash', 'হাতে': 'cash', 'নগদ টাকা': 'cash',
  bank: 'bank', 'ব্যাংক': 'bank', 'ব্যাংকে': 'bank', card: 'card', 'কার্ড': 'card', rocket: 'rocket', 'রকেট': 'rocket',
};
const SITE = 'https://www.myrosebd.com';
const bnNum = (n: number) => String(Math.round(n).toLocaleString('en-IN')).replace(/\d/g, (d) => '০১২৩৪৫৬৭৮৯'[Number(d)]);

function pickMethod(m: unknown): string | null {
  const s = String(m || '').trim().toLowerCase();
  if (!s) return null;
  if (METHODS[s]) return METHODS[s];
  for (const k of Object.keys(METHODS)) if (s.includes(k)) return METHODS[k];
  return null;
}

/** a name like "শাদ সদাই" / "SHAD SODAI" → the shop owner's Gmail (or a ROSE user by name) */
async function findGmail(name: string): Promise<{ email: string; name: string } | null> {
  const q = name.trim();
  if (!q) return null;
  const ascii = q.replace(/[^\x20-\x7E]/g, '').trim();
  const bnMap: Record<string, string> = { 'শাদ সদাই': 'shad', 'সাদ সদাই': 'shad', 'আইয়াবিডি': 'iyabd', 'আইয়াবিডি (iyabd)': 'iyabd' };
  const key = ascii || Object.entries(bnMap).find(([b]) => q.includes(b))?.[1] || q;
  const { data: st } = await supabase.from('stores').select('name,owner_id,slug').or(`name.ilike.%${key.replace(/[%,()]/g, '')}%,slug.ilike.%${key.replace(/[%,()\s]/g, '-')}%`).limit(1);
  const s = (st as Array<{ name: string; owner_id: string }> | null)?.[0];
  if (s) {
    const { data: p } = await supabase.from('profiles').select('email,full_name').eq('id', s.owner_id).maybeSingle();
    const pr = p as { email?: string; full_name?: string } | null;
    if (pr?.email) return { email: pr.email, name: s.name };
  }
  const { data: u } = await supabase.from('profiles').select('email,full_name').ilike('full_name', `%${key.replace(/[%,()]/g, '')}%`).limit(1);
  const pu = (u as Array<{ email: string; full_name: string }> | null)?.[0];
  return pu?.email ? { email: pu.email, name: pu.full_name } : null;
}

/** its own short tool, so the model picks it at once (a sub-action inside shop_control was missed) */
export function buildBillTool(): Record<string, unknown> {
  return {
    name: 'make_bill',
    description: 'ADMIN ONLY — MY ROSE BD bill (it LOOKS UP the plan, months, dates and plan price itself — never ask him those) / invoice for someone who bought ROSE Premium or a website from the admin ("শাদ সদাই নামে একটা বিল তৈরি করো", "বিলটা দেখাও", "বিলটা পাঠাও", "বিলগুলো দেখাও"). Call it right away with whatever he said; it answers which fact to ask him next (who, what, amount, how paid — bKash / Nagad / Cash / Bank / Card). Never guess the amount or how he was paid. For HIMSELF ("আমার নামে") or a sample / demo ("কেমন হয় দেখাও") → action bill_sample at once with what he said (plan, months); ask nothing, it opens the bill on the screen.',
    parameters: {
      type: 'OBJECT',
      properties: {
        action: { type: 'STRING', description: 'bill_make (default), bill_sample (for himself or a demo), bill_show, bill_send, bill_list' },
        bill_name: { type: 'STRING', description: 'buyer or shop name in his words, e.g. শাদ সদাই' },
        bill_to: { type: 'STRING', description: 'buyer Gmail if he said it' },
        what: { type: 'STRING', description: 'what was bought, e.g. "Website — Business plan · 12 months"' },
        months: { type: 'NUMBER', description: 'plan months' },
        amount: { type: 'NUMBER', description: 'taka paid — only from him' },
        full_price: { type: 'NUMBER', description: 'full price before a discount' },
        method: { type: 'STRING', description: 'how paid — only from him: bkash (বিকাশ), nagad (নগদ = the Nagad mobile wallet, NOT cash), cash (ক্যাশ / হাতে), bank, card, rocket' },
        rest: { type: 'STRING', description: 'when he paid less than the plan price: "discount" (ছাড়) or "due" (বাকি, pays later) — only from him' },
        account: { type: 'STRING', description: 'for bKash / Nagad / Bank: "personal" or "business" (which of his accounts got it) — only from him' },
        trx: { type: 'STRING', description: 'transaction ID / bank reference' },
        paid_from: { type: 'STRING', description: 'number or bank it came from' },
        discount_note: { type: 'STRING', description: 'how the discount came' },
        bill_no: { type: 'STRING', description: 'for bill_show / bill_send: e.g. INV-2026-0003, empty = newest' },
        confirmed: { type: 'BOOLEAN', description: 'bill_send without a shop name: true only after he said yes. When he NAMES the shop and says send ("SHAD SODAI-এর বিলটা পাঠাও"): action bill_send + bill_name, at once, no question' },
      },
    },
  };
}

export async function runBillTool(args: A): Promise<Record<string, unknown>> {
  const { data: adm } = await supabase.rpc('is_admin');
  if (adm !== true) return { ok: false, instruction: 'Bills are only for the ROSE admin. Say so in one short Bengali line.' };
  if (isSampleArgs(args)) return runSampleBill(args); // 🔒 Dec 27 2026
  let act = String(args?.action || 'bill_make').replace(/^(make|show|send|list)$/, 'bill_$1');
  // 🔒 Dec 27 2026 18:16 (owner): he names the shop and says send → its newest bill goes to that shop's Gmail at once (billSend.ts)
  if (act === 'bill_send' && !String(args?.bill_no || '').trim() && String(args?.bill_name || '').trim()) {
    const o = await sendByName(String(args.bill_name));
    if (o.handled && !o.needs) return { ok: o.ok, sent: o.ok, instruction: `Say exactly this in Bengali, nothing more: "${o.say}"` };
    if (!o.handled) return { ok: false, instruction: 'No shop with that name was found. Nothing was sent. Ask him in one short Bengali line for the exact shop name.' };
    args = { ...args, bill_name: o.needs!.name, bill_to: o.needs!.email }; act = 'bill_make'; // no bill yet → it is made and SHOWN to him first, sent after his yes (18:51)
  }

  if (act === 'bill_list') {
    const { data } = await supabase.from('admin_invoices').select('no,name,email,account_label,total,method,status,created_at').order('created_at', { ascending: false }).limit(8);
    return { ok: true, bills: data || [], instruction: 'Read him the newest bills in short Bengali lines: number, name, plan, taka, SENT or WAITING.' };
  }

  if (act === 'bill_show' || act === 'bill_send') {
    const no = String(args?.bill_no || onScreen).trim().toUpperCase();
    let q = supabase.from('admin_invoices').select('id,no,token,email,name,total,status').order('created_at', { ascending: false }).limit(1);
    if (no) q = supabase.from('admin_invoices').select('id,no,token,email,name,total,status').eq('no', no).limit(1);
    const { data } = await q;
    const b = (data as Array<{ id: string; no: string; token: string; email: string; name: string; total: number; status: string }> | null)?.[0];
    if (!b) return { ok: false, instruction: 'No such bill. Ask him which bill number.' };
    const link = `${SITE}/i/${b.token}`;
    if (act === 'bill_show') {
      showBill(link, b.no); onScreen = b.no; // 🔒 Dec 12: in-app sheet (window.open was blocked from voice)
      return { ok: true, opened: true, no: b.no, link, instruction: `The bill ${b.no} is now open full-screen inside the ROSE app. Say in one Bengali line that it is open on the screen, then ask: "ঠিক আছে? ${b.name || 'ওনার'} Gmail-এ পাঠিয়ে দেব?" (do not read the Gmail address aloud) Send ONLY after his yes (bill_send with confirmed true).` };
    }
    if (args?.confirmed !== true) return { ok: false, needs_yes: true, instruction: `Ask him first: "${b.no} বিলটা ${b.name || 'ওনার'} Gmail-এ পাঠিয়ে দেব?" — send only after his yes.` };
    const { data: r, error } = await supabase.functions.invoke('admin-invoice', { body: { id: b.id } });
    const res = (r as { ok?: boolean; error?: string; to?: string } | null) || {};
    if (!error && res.ok) onScreen = '';
    if (error || !res.ok) return { ok: false, instruction: `Tell him the bill could not be sent: ${error?.message || res.error || 'unknown'}` };
    return { ok: true, sent: true, to: res.to, instruction: `Say in one short Bengali line: ${b.no} বিলটা ${b.name || ''} Gmail-এ পাঠিয়ে দিয়েছি। (Do not read the Gmail address aloud.)` };
  }

  if (act === 'bill_make') {
    // 🔒 Dec 12: ROSE looks up the plan herself (admin_bill_lookup); every money fact comes from HIM, one question at a time
    let email = String(args?.bill_to || '').trim();
    let name = String(args?.bill_name || '').trim();
    if (!email.includes('@') && name) {
      const g = await findGmail(name);
      if (g) { email = g.email; name = g.name || name; }
    }
    if (!email.includes('@')) return { ok: false, instruction: 'Do NOT make the bill yet. Ask him in one short Bengali line: কার নামে / কোন Gmail-এ বিল হবে?' };
    const { data: lk } = await supabase.rpc('admin_bill_lookup', { p_email: email });
    const L = lk as { name?: string; website?: { plan: string; months: number; starts: string; ends: string; amount: number; plan_price: number | null } | null;
      last_payment?: { amount: number; method: string; trx_id: string; sender_number: string } | null } | null;
    const w = L?.website && L.website.plan !== 'trial' ? L.website : null;
    if (!name && L?.name) name = L.name;
    const months = Number(args?.months) || w?.months || 0;
    let what = String(args?.what || '').trim();
    if (w && (!what || /website|ওয়েবসাইট/i.test(what))) what = `Website — ${w.plan[0].toUpperCase()}${w.plan.slice(1)} plan${months ? ` · ${months} months` : ''}`;
    const lp = L?.last_payment;
    const amount = Number(args?.amount) || 0;
    const off = lp && (!amount || amount === Number(lp.amount)) ? await billOffer(email).catch(() => null) : null; // 🔒 Dec 27 2026: the discount of that payment is known, he is not asked
    const full = Number(args?.full_price) || off?.list || Number(w?.plan_price || w?.amount) || 0;
    const method = pickMethod(args?.method);
    const found = w ? `Found inside: ${name} — ${what}, ${w.starts} to ${w.ends}, plan price ${full} taka.` : '';
    const ask = (q: string) => ({ ok: false, found_plan: found || null, last_payment: lp || null,
      instruction: `Do NOT make the bill yet.${found ? ` First tell him briefly what you found (${found}) — in Bengali.` : ''} Then ask ONLY: ${q} (one short Bengali question). Never guess.` });
    if (!what) return ask('কী নিয়েছে — ROSE Premium, নাকি ওয়েবসাইট (কোন প্ল্যান, কত মাস)?');
    if (!(amount > 0)) return ask(lp ? `শেষ পেমেন্ট ছিল ৳${lp.amount} (${lp.method}) — এটাই কি, নাকি কত টাকা দিয়েছে?` : 'কত টাকা দিয়েছে?');
    if (!method) return ask('টাকাটা কিসে দিয়েছে — বিকাশ, নগদ (Nagad), ক্যাশ (হাতে), ব্যাংক না কার্ড?');
    const rest = String(args?.rest || '').toLowerCase();
    const gap = full > amount ? (off || /disc|ছাড়/.test(rest) ? 'discount' : /due|বাকি/.test(rest) ? 'due' : '') : 'none';
    if (!gap) return ask(`প্ল্যানের দাম ৳${full}, দিয়েছে ৳${amount} — বাকি ৳${full - amount} কি ছাড় (কিসের ছাড়), নাকি পরে দেবে (বাকি)?`);
    const acc = String(args?.account || '').toLowerCase();
    const EN: Record<string, string> = { bkash: 'bKash', nagad: 'Nagad', bank: 'Bank', card: 'Card', rocket: 'Rocket' };
    let payTo = method === 'cash' ? 'Cash received by MY ROSE BD' : /personal|পার্সোনাল|নিজ/.test(acc) ? `${EN[method]} · Personal account` : /business|বিজনেস|merchant/.test(acc) ? `${EN[method]} · MY ROSE BD business account` : '';
    if (method === 'card') payTo = payTo || 'Card';
    if (!payTo) return ask(`${EN[method]}-এ নিয়েছেন — পার্সোনাল অ্যাকাউন্টে, নাকি MY ROSE BD-র বিজনেস অ্যাকাউন্টে?`);
    const { data, error } = await supabase.rpc('admin_create_invoice2', {
      p_email: email, p_title: what, p_months: months, p_list: Math.max(full, amount), p_paid: amount, p_discount: gap === 'discount' ? full - amount : 0,
      p_method: method, p_pay_to: payTo, p_trx: args?.trx ? String(args.trx) : (lp?.trx_id || null), p_from: args?.paid_from ? String(args.paid_from) : null,
      p_discount_note: args?.discount_note ? String(args.discount_note) : off?.note || null, p_name: name || null, p_period_from: w?.starts || null, p_period_to: w?.ends || null,
    });
    const r = data as { ok?: boolean; no?: string; token?: string; total?: number; paid?: number; error?: string } | null;
    if (error || !r?.ok) return { ok: false, instruction: `Tell him the bill was not made: ${error?.message || r?.error || 'unknown'}` };
    const due = Math.max(0, Number(r.total) - Number(r.paid));
    onScreen = String(r.no); showBill(`${SITE}/i/${r.token}`, onScreen); // 🔒 18:51 (owner): made → shown to him by itself → sent only after his yes
    return { ok: true, made: true, opened: true, no: r.no, to: email, amount, due, link: `${SITE}/i/${r.token}`,
      instruction: `Say in Bengali: "${r.no} বিলটা তৈরি করেছি — ${name || email}, দিয়েছে ৳${bnNum(amount)}${due ? `, বাকি ৳${bnNum(due)}` : ''}। স্ক্রিনে খুলে দিলাম, দেখে নিন। ঠিক আছে? পাঠিয়ে দেব?" It is NOT sent yet. Send (bill_send with bill_no ${r.no}, confirmed true) ONLY after his clear yes. If he says something is wrong, do not send it.` };
  }
  return { ok: false, instruction: 'Unknown bill action.' };
}

/* ───────────── 🔒 Dec 12 2026: the bill talk, step by step (chat and typed), so no model can skip it ─────────────
 * Dec 12 (owner: "রোজ ভিতর থেকে দেখতে পারে কি প্লান নিছে… এক মাস, তিন মাস… পেমেন্ট বিকাশ নগদে দিলে তথ্য কাছে আসবে… না থাকলে
 * জিজ্ঞেস করবে… পার্সোনাল নাকি… বিজনেস একাউন্ট… টোটাল বিলটা তৈরি করে"): ROSE first LOOKS UP the plan (admin_bill_lookup:
 * website plan + months + dates + plan price, Premium, the last approved payment) and asks only what is still unknown.
 * Paid less than the plan price → asks: ছাড় নাকি বাকি (due). bKash/Nagad/Bank → asks personal or business account. */
type Draft = { name?: string; email?: string; what?: string; months?: number; amount?: number; full?: number; method?: string; trx?: string; from?: string; note?: string;
  pFrom?: string; pTo?: string; looked?: boolean; found?: string; gap?: 'discount' | 'due'; disc?: number; payTo?: string; extrasAsked?: boolean; made?: { no: string } };
let draft: Draft | null = null;
const bnToEn = (s: string) => s.replace(/[০-৯]/g, (d) => String('০১২৩৪৫৬৭৮৯'.indexOf(d)));
const PLAN_BN: Record<string, string> = { starter: 'Starter', business: 'Business', pro: 'Pro', lifetime: 'Lifetime' };
const bnDate = (d?: string) => { if (!d) return ''; const x = new Date(d + 'T00:00:00'); return `${bnNum(x.getDate())} ${['জানুয়ারি','ফেব্রুয়ারি','মার্চ','এপ্রিল','মে','জুন','জুলাই','আগস্ট','সেপ্টেম্বর','অক্টোবর','নভেম্বর','ডিসেম্বর'][x.getMonth()]} ${bnNum(x.getFullYear()).replace(/,/g, '')}`; };
const WORD_N: Record<string, number> = { এক: 1, দুই: 2, দু: 2, তিন: 3, চার: 4, পাঁচ: 5, সাত: 7, আট: 8, দশ: 10 };
WORD_N['ছয়'] = 6; WORD_N['ছয়'] = 6; WORD_N['নয়'] = 9; WORD_N['নয়'] = 9;
const METHOD_BN: Record<string, string> = { bkash: 'বিকাশ', nagad: 'নগদ', cash: 'ক্যাশ', bank: 'ব্যাংক', card: 'কার্ড', rocket: 'রকেট' };
const METHOD_EN: Record<string, string> = { bkash: 'bKash', nagad: 'Nagad', bank: 'Bank', card: 'Card', rocket: 'Rocket', cash: 'Cash' };

export function isBillTalk(text: string): boolean {
  return Boolean(draft) || (/বিল|ইনভয়েস|ইনভয়েজ|invoice/i.test(text) && /তৈরি|বানা|কর|দেখা|পাঠা|make|send|show/i.test(text));
}

function wordAmount(raw: string): number | null {
  const m = raw.match(/(এক|দুই|দু|তিন|চার|পাঁচ|ছয়|ছয়|সাত|আট|নয়|নয়|দশ)\s*(শ|শো|শত|হাজার)/);
  if (!m) return null;
  return WORD_N[m[1]] * (m[2] === 'হাজার' ? 1000 : 100);
}

function fill(d: Draft, raw: string) {
  const t = bnToEn(raw);
  const mail = t.match(/[\w.+-]+@[\w-]+\.[\w.]+/); if (mail) d.email = mail[0].toLowerCase();
  const nm = raw.match(/(.+?)\s*(?:নামে|এর নামে|-এর|এর জন্য)\s/); if (nm && !d.name) d.name = nm[1].replace(/^(রোজ|rose)[,\s]*/i, '').trim();
  const mo = t.match(/(\d{1,2})\s*(মাস|month)/i); if (mo) d.months = Number(mo[1]);
  if (/বছর|year|yearly/i.test(t) && !d.months) d.months = 12;
  if (/প্রিমিয়াম|premium/i.test(t)) d.what = `ROSE Premium${d.months ? ` · ${d.months} months` : ''}`;
  if (/ওয়েবসাইট|website|সাইট/i.test(t) && !/নামে একটা বিল/.test(t) && !d.looked) d.what = `Website${/business|বিজনেস/i.test(t) ? ' — Business plan' : /starter|স্টার্টার/i.test(t) ? ' — Starter plan' : ''}${d.months ? ` · ${d.months} months` : ''}`;
  const full = t.match(/(?:আসল দাম|পুরো দাম|full price)\D{0,6}(\d[\d,]*)/i); if (full) d.full = Number(full[1].replace(/,/g, ''));
  const amt = t.replace(/(?:আসল দাম|পুরো দাম|full price)\D{0,6}\d[\d,]*/gi, '').replace(/\b01[3-9]\d{8}\b/g, '').match(/(\d[\d,]{1,})\s*(টাকা|tk|taka|৳)?/i);
  const wn = wordAmount(raw);
  if (d.gap === undefined && d.amount === undefined) {
    if (amt && !(mo && amt[1] === mo[1]) && Number(amt[1].replace(/,/g, '')) >= 50) d.amount = Number(amt[1].replace(/,/g, ''));
    else if (wn) d.amount = wn;
  }
  const m = pickMethod(t); if (m && !d.method) d.method = m;
  const trx = raw.match(/\b(?=[A-Z0-9]*\d)(?=[A-Z0-9]*[A-Z])[A-Z0-9]{8,12}\b/i); if (trx && !mail) d.trx = trx[0].toUpperCase();
  const from = t.match(/\b01[3-9]\d{8}\b/); if (from) d.from = from[0];
}

async function lookUp(d: Draft) {
  d.looked = true;
  const { data } = await supabase.rpc('admin_bill_lookup', { p_email: d.email });
  const r = data as { name?: string; website?: { plan: string; months: number; starts: string; ends: string; amount: number; plan_price: number | null };
    premium?: { plan: string; paid_until: string | null }; last_payment?: { kind: string; plan: string; months: number | null; amount: number; method: string; sender_number: string; trx_id: string } | null } | null;
  if (!r) return;
  if (r.name && !d.name) d.name = r.name;
  const bits: string[] = [];
  const w = r.website;
  if (w && w.plan !== 'trial' && (!d.what || d.what.startsWith('Website'))) {
    const mo = w.months || (w.starts && w.ends ? Math.round((new Date(w.ends).getTime() - new Date(w.starts).getTime()) / (30.4 * 864e5)) : 0);
    d.months = d.months || mo || undefined;
    d.what = `Website — ${PLAN_BN[w.plan] || w.plan} plan${d.months ? ` · ${d.months} months` : ''}`;
    d.pFrom = w.starts; d.pTo = w.ends;
    if (!d.full) d.full = Number(w.plan_price || w.amount) || undefined;
    bits.push(`ওয়েবসাইট ${PLAN_BN[w.plan] || w.plan} প্ল্যান${d.months ? `, ${bnNum(d.months)} মাসের` : ''} (${bnDate(w.starts)} – ${bnDate(w.ends)})${d.full ? `, প্ল্যানের দাম ৳${bnNum(d.full)}` : ''}`);
  } else if (r.premium && !d.what) {
    d.what = `ROSE Premium`; bits.push(`ROSE Premium${r.premium.paid_until ? ` (${bnDate(String(r.premium.paid_until).slice(0, 10))} পর্যন্ত)` : ''}`);
  }
  const p = r.last_payment;
  if (p && p.amount > 0) {
    if (!d.amount) d.amount = Number(p.amount);
    if (!d.method) d.method = pickMethod(p.method) || undefined;
    if (!d.trx && p.trx_id) d.trx = p.trx_id;
    if (!d.from && p.sender_number) d.from = p.sender_number;
    const off = d.email && d.amount === Number(p.amount) ? await billOffer(d.email).catch(() => null) : null; // 🔒 Dec 27 2026
    if (off && d.amount && off.list > d.amount) { d.full = off.list; d.gap = 'discount'; d.disc = off.list - d.amount; d.note = off.note; }
    bits.push(`শেষ পেমেন্ট ৳${bnNum(p.amount)} ${METHOD_BN[pickMethod(p.method) || ''] || p.method}-এ${p.trx_id ? ` (TrxID ${p.trx_id})` : ''}`);
  }
  if (bits.length) d.found = `ভেতরে দেখলাম — ${d.name || d.email}: ${bits.join('; ')}।`;
}

/** returns ROSE's reply line, or null when it is not bill talk */
export async function billConversation(text: string): Promise<string | null> {
  if (!isBillTalk(text)) return null;
  const { data: adm } = await supabase.rpc('is_admin');
  if (adm !== true) return null;
  const t = text.trim();
  if (isSampleTalk(t)) { draft = null; return String((await runSampleBill({}, t)).say || ''); } // 🔒 Dec 27 2026
  if (draft?.made) {
    if (/দেখা|show|খোল/i.test(t)) { const r = await runBillTool({ action: 'bill_show', bill_no: draft.made.no }); return r.ok ? `${draft.made.no} বিলটা খুলে দিলাম। ঠিক আছে? পাঠিয়ে দেব?` : 'বিলটা খুলতে পারলাম না।'; }
    if (/পাঠা|send|হ্যাঁ|হ্যা|জি|ok|ওকে/i.test(t)) { const no = draft.made.no; draft = null; const r = await runBillTool({ action: 'bill_send', bill_no: no, confirmed: true }); return r.ok ? `${no} বিলটা পাঠিয়ে দিলাম ✅ (${(r as { to?: string }).to})` : `পাঠানো গেল না — ${String((r as { instruction?: string }).instruction || '')}`; }
    if (/না|থাক|বাদ|পরে/i.test(t)) { const no = draft.made.no; draft = null; return `ঠিক আছে, ${no} পাঠালাম না। ADMIN › Money › Bills-এ রইল।`; }
    draft = null;
  }
  // 🔒 Dec 12: "INV-2026-0001 বিলটা দেখাও" / "বিলটা দেখাও" → open it in the app (no new draft)
  const invNo = bnToEn(t).match(/INV[-\s]?\d{4}[-\s]?\d{1,5}/i)?.[0].toUpperCase().replace(/\s/g, '-');
  if (/দেখা|show|খোল/i.test(t) && !/নামে|তৈরি|বানা/.test(t) && (invNo || /বিলটা|শেষ বিল|নতুন বিল/.test(t)) && !/বিলগুলো|সব বিল/.test(t)) {
    draft = null;
    const r = await runBillTool({ action: 'bill_show', bill_no: invNo || '' });
    if (r.ok) { draft = { made: { no: String(r.no) } }; return `${String(r.no)} বিলটা স্ক্রিনে খুলে দিলাম। ঠিক আছে? পাঠিয়ে দেব?`; }
    return 'এই নম্বরের কোনো বিল পেলাম না — নম্বরটা আবার বলুন।';
  }
  if (!draft) {
    if (/বিল(গুলো)?\s*(দেখাও|লিস্ট)|সব বিল/i.test(t) && !/নামে/.test(t)) { const r = await runBillTool({ action: 'bill_list' }); const b = (r.bills as Array<{ no: string; name: string; total: number; status: string }>) || []; return b.length ? b.slice(0, 5).map((x) => `${x.no} · ${x.name} · ৳${x.total} · ${x.status === 'sent' ? 'পাঠানো' : 'বাকি'}`).join('\n') : 'এখনো কোনো বিল নেই।'; }
    draft = {};
  }
  if (/বাতিল|বাদ দাও|cancel/i.test(t)) { draft = null; return 'ঠিক আছে, বিলটা বানালাম না।'; }
  // 🔒 Dec 27 2026 18:16 (owner): "SHAD SODAI-এর বিলটা পাঠাও" → sent at once; no bill of that shop yet → made with him first, shown to him, sent after his yes (18:51)
  if (isSendByName(t) && !draft.name && !draft.email) {
    const o = await sendByName(t);
    if (o.handled && !o.needs) { draft = null; return String(o.say); }
    if (o.needs) { draft.name = o.needs.name; draft.email = o.needs.email; }
  }
  const d = draft;
  const before = { method: d.method };
  fill(d, t);

  // answers to ROSE's own last questions
  if (d.amount && d.full && d.amount < d.full && !d.gap) {
    if (/ছাড়|ডিসকাউন্ট|discount|অফার|কুপন/i.test(t) && !/বাকি|due|পরে দেব/i.test(t)) { d.gap = 'discount'; d.disc = d.full - d.amount; const why = t.replace(/(এটা|ছাড়|ডিসকাউন্ট|discount|দিয়েছি|দিছি)[,।\s]*/gi, ' ').replace(/\s+/g, ' ').trim(); d.note = why && why.length > 2 ? why.slice(0, 60) : undefined; }
    else if (/বাকি|due|পরে দেব|পরে দিবে|বাকী/i.test(t)) { d.gap = 'due'; d.disc = 0; }
  }
  if (d.method && d.method !== 'cash' && !d.payTo && before.method) {
    if (/পার্সোনাল|personal|নিজের|ব্যক্তিগত/i.test(t)) d.payTo = `${METHOD_EN[d.method]} · Personal account`;
    else if (/বিজনেস|business|মার্চেন্ট|merchant|কোম্পানি|my rose/i.test(t)) d.payTo = `${METHOD_EN[d.method]} · MY ROSE BD business account`;
  }
  if (d.method === 'cash') d.payTo = 'Cash received by MY ROSE BD';

  if (!d.email && d.name) { const g = await findGmail(d.name); if (g) { d.email = g.email; d.name = g.name; } }
  if (!d.email) return `কার নামে বিল হবে? নাম বা Gmail বলুন।`;
  let lead = '';
  if (!d.looked) { await lookUp(d); if (d.found) lead = d.found + '\n'; }
  if (!d.what) return `${lead}${d.name || d.email}-এর বিল — কী নিয়েছে? (ROSE Premium, নাকি ওয়েবসাইট — কোন প্ল্যান, কত মাস)`;
  if (!d.amount) return `${lead}কত টাকা দিয়েছে?`;
  if (!d.method) return `${lead}৳${bnNum(d.amount)} — টাকাটা কিসে দিয়েছে? বিকাশ, নগদ, ক্যাশ, ব্যাংক না কার্ড?`;
  if (d.full && d.amount < d.full && !d.gap) return `${lead}প্ল্যানের দাম ৳${bnNum(d.full)}, দিয়েছে ৳${bnNum(d.amount)} — বাকি ৳${bnNum(d.full - d.amount)}। এটা কি ছাড় (কিসের ছাড় বলুন), নাকি পরে দেবে (বাকি থাকবে)?`;
  if (!d.payTo) return `${lead}${METHOD_BN[d.method]}-এ নিয়েছেন — আপনার পার্সোনাল অ্যাকাউন্টে, নাকি MY ROSE BD-র বিজনেস অ্যাকাউন্টে?`;
  if (!d.extrasAsked) { d.extrasAsked = true; if (!d.trx && d.method !== 'cash') return `${lead}Transaction ID আর কোন নম্বর থেকে দিয়েছে? না জানলে "নাই" বলুন।`; }
  const list = d.full && d.full > d.amount ? d.full : d.amount;
  const { data, error } = await supabase.rpc('admin_create_invoice2', {
    p_email: d.email, p_title: d.what, p_months: d.months || 0, p_list: list, p_paid: d.amount, p_discount: d.gap === 'discount' ? (d.disc || 0) : 0,
    p_method: d.method, p_pay_to: d.payTo || null, p_trx: d.trx || null, p_from: d.from || null, p_discount_note: d.note || null, p_name: d.name || null,
    p_period_from: d.pFrom || null, p_period_to: d.pTo || null,
  });
  const r = data as { ok?: boolean; no?: string; token?: string; total?: number; paid?: number; error?: string } | null;
  if (error || !r?.ok) { draft = null; return `বিলটা বানাতে পারলাম না — ${error?.message || r?.error || 'unknown'}`; }
  draft = { made: { no: String(r.no) } };
  onScreen = String(r.no); showBill(`${SITE}/i/${r.token}`, onScreen); // 🔒 18:51 (owner): he sees it first, then it is sent
  const due = Math.max(0, Number(r.total) - Number(r.paid));
  return `${r.no} বিলটা তৈরি করেছি — ${d.name || d.email}, ${d.what}, মোট ৳${bnNum(Number(r.total))}, দিয়েছে ৳${bnNum(Number(r.paid))} (${METHOD_BN[d.method]})${due ? `, বাকি ৳${bnNum(due)}` : ''}${d.gap === 'discount' ? `, ছাড় ৳${bnNum(d.disc || 0)}` : ''}। স্ক্রিনে খুলে দিলাম, দেখে নিন। ঠিক আছে? ${d.email}-এ পাঠিয়ে দেব?`;
}
