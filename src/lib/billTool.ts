/**
 * 🔒 Dec 12 2026 (owner: "রোজকে বলো… বিল তৈরি করে আমাকে দেখাতে… প্রতিটা তথ্য আমার কাছ থেকে নিবে… কিসে দিছে… জিজ্ঞেস করার
 * পরে বিলটা তৈরি হবে… তৈরি করে বলবে পাঠাবো? … দেখাও … দেখানোর পরে সেন্ড"). ADMIN ONLY. Own file. LOCKED.
 * Runs inside shop_control (actions bill_make / bill_show / bill_send / bill_list) so it works in chat, live voice and
 * Premium voice alike. ROSE never guesses: the payment method and the amount always come from him.
 */
import { supabase } from './supabase';

type A = Record<string, any>;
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
    description: 'ADMIN ONLY — MY ROSE BD bill / invoice for someone who bought ROSE Premium or a website from the admin ("শাদ সদাই নামে একটা বিল তৈরি করো", "বিলটা দেখাও", "বিলটা পাঠাও", "বিলগুলো দেখাও"). Call it right away with whatever he said; it answers which fact to ask him next (who, what, amount, how paid — bKash / Nagad / Cash / Bank / Card). Never guess the amount or how he was paid.',
    parameters: {
      type: 'OBJECT',
      properties: {
        action: { type: 'STRING', description: 'bill_make (default), bill_show, bill_send, bill_list' },
        bill_name: { type: 'STRING', description: 'buyer or shop name in his words, e.g. শাদ সদাই' },
        bill_to: { type: 'STRING', description: 'buyer Gmail if he said it' },
        what: { type: 'STRING', description: 'what was bought, e.g. "Website — Business plan · 12 months"' },
        months: { type: 'NUMBER', description: 'plan months' },
        amount: { type: 'NUMBER', description: 'taka paid — only from him' },
        full_price: { type: 'NUMBER', description: 'full price before a discount' },
        method: { type: 'STRING', description: 'how paid: bkash, nagad, cash, bank, card — only from him' },
        trx: { type: 'STRING', description: 'transaction ID / bank reference' },
        paid_from: { type: 'STRING', description: 'number or bank it came from' },
        discount_note: { type: 'STRING', description: 'how the discount came' },
        bill_no: { type: 'STRING', description: 'for bill_show / bill_send: e.g. INV-2026-0003, empty = newest' },
        confirmed: { type: 'BOOLEAN', description: 'bill_send: true only after he said yes' },
      },
    },
  };
}

export async function runBillTool(args: A): Promise<Record<string, unknown>> {
  const { data: adm } = await supabase.rpc('is_admin');
  if (adm !== true) return { ok: false, instruction: 'Bills are only for the ROSE admin. Say so in one short Bengali line.' };
  const act = String(args?.action || 'bill_make').replace(/^(make|show|send|list)$/, 'bill_$1');

  if (act === 'bill_list') {
    const { data } = await supabase.from('admin_invoices').select('no,name,email,account_label,total,method,status,created_at').order('created_at', { ascending: false }).limit(8);
    return { ok: true, bills: data || [], instruction: 'Read him the newest bills in short Bengali lines: number, name, plan, taka, SENT or WAITING.' };
  }

  if (act === 'bill_show' || act === 'bill_send') {
    const no = String(args?.bill_no || '').trim().toUpperCase();
    let q = supabase.from('admin_invoices').select('id,no,token,email,name,total,status').order('created_at', { ascending: false }).limit(1);
    if (no) q = supabase.from('admin_invoices').select('id,no,token,email,name,total,status').eq('no', no).limit(1);
    const { data } = await q;
    const b = (data as Array<{ id: string; no: string; token: string; email: string; name: string; total: number; status: string }> | null)?.[0];
    if (!b) return { ok: false, instruction: 'No such bill. Ask him which bill number.' };
    const link = `${SITE}/i/${b.token}`;
    if (act === 'bill_show') {
      try { window.open(link, '_blank', 'noopener'); } catch { /* the link is still told */ }
      return { ok: true, opened: true, no: b.no, link, instruction: `Say in one Bengali line that bill ${b.no} is open on the screen, then ask: "ঠিক আছে? ${b.email}-এ পাঠিয়ে দেব?" Send ONLY after his yes (bill_send with confirmed true).` };
    }
    if (args?.confirmed !== true) return { ok: false, needs_yes: true, instruction: `Ask him first: "${b.no} বিলটা ${b.email}-এ পাঠিয়ে দেব?" — send only after his yes.` };
    const { data: r, error } = await supabase.functions.invoke('admin-invoice', { body: { id: b.id } });
    const res = (r as { ok?: boolean; error?: string; to?: string } | null) || {};
    if (error || !res.ok) return { ok: false, instruction: `Tell him the bill could not be sent: ${error?.message || res.error || 'unknown'}` };
    return { ok: true, sent: true, to: res.to, instruction: `Say in one Bengali line: ${b.no} বিলটা ${res.to}-এ পাঠানো হয়েছে।` };
  }

  if (act === 'bill_make') {
    // every fact from HIM — ask one at a time, never guess
    let email = String(args?.bill_to || '').trim();
    let name = String(args?.bill_name || '').trim();
    if (!email.includes('@') && name) {
      const g = await findGmail(name);
      if (g) { email = g.email; if (!name) name = g.name; }
    }
    const method = pickMethod(args?.method);
    const amount = Number(args?.amount) || 0;
    const what = String(args?.what || '').trim();
    const missing: string[] = [];
    if (!email.includes('@')) missing.push('কার নামে / কোন Gmail-এ বিল হবে');
    if (!what) missing.push('কী নিয়েছে (ROSE Premium, ওয়েবসাইট — কোন প্ল্যান, কত মাস)');
    if (!(amount > 0)) missing.push('কত টাকা দিয়েছে');
    if (!method) missing.push('টাকা কিসে দিয়েছে — বিকাশ, নগদ, ক্যাশ, ব্যাংক না কার্ড');
    if (missing.length) {
      return { ok: false, ask: missing, found_gmail: email || null,
        instruction: `Do NOT make the bill yet. Ask him ONLY the first missing thing, one short Bengali question: ${missing[0]}.${email ? ` (Gmail found: ${email} — say it so he can check.)` : ''} After all are known also ask once: TrxID / কোন নম্বর থেকে, আর কোনো ছাড় ছিল কিনা (আসল দাম কত, কিসের ছাড়).` };
    }
    const { data, error } = await supabase.rpc('admin_create_invoice', {
      p_email: email, p_title: what, p_months: Number(args?.months) || 0, p_amount: amount, p_list: Number(args?.full_price) || null,
      p_method: method, p_trx: args?.trx ? String(args.trx) : null, p_from: args?.paid_from ? String(args.paid_from) : null,
      p_discount_note: args?.discount_note ? String(args.discount_note) : null, p_name: name || null,
    });
    const r = data as { ok?: boolean; no?: string; token?: string; error?: string } | null;
    if (error || !r?.ok) return { ok: false, instruction: `Tell him the bill was not made: ${error?.message || r?.error || 'unknown'}` };
    return { ok: true, made: true, no: r.no, to: email, link: `${SITE}/i/${r.token}`,
      instruction: `Say in Bengali: "${r.no} বিলটা তৈরি করেছি — ${name || email}, ৳${bnNum(amount)}। ${email}-এ পাঠিয়ে দেব, নাকি আগে দেখাব?" If he says দেখাও → bill_show. Send (bill_send, confirmed true) only after his yes.` };
  }
  return { ok: false, instruction: 'Unknown bill action.' };
}
