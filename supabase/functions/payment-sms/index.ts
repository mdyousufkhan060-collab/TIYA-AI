// Receives bKash / Nagad / Rocket "money received" SMS from an SMS-forwarder app on the admin's phone
// and turns store plans on automatically when the TrxID and amount match.
// URL: https://<project>.supabase.co/functions/v1/payment-sms?key=<key from Admin > 23 WEBSITE ACCESS > AUTO PAYMENT>
import { createClient } from 'npm:@supabase/supabase-js@2';
import { smsSender, officialSender } from '../_shared/smsSender.ts';

const cors = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'content-type', 'Content-Type': 'application/json' };
const out = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: cors });

function pickText(body: unknown): string {
  if (typeof body === 'string') return body;
  if (body && typeof body === 'object') {
    const o = body as Record<string, unknown>;
    for (const k of ['text', 'message', 'msg', 'body', 'content', 'sms', 'Body']) if (typeof o[k] === 'string') return o[k] as string;
    for (const v of Object.values(o)) if (v && typeof v === 'object') { const t = pickText(v); if (t) return t; }
  }
  return '';
}

function parseSms(raw: string): { method: string; amount: number; trx: string; sender: string } | null {
  const t = raw.replace(/\s+/g, ' ').trim();
  if (!/received/i.test(t) || /cash ?out|sent|payment to|send money to/i.test(t.replace(/received/gi, ''))) return null;
  const trx = (t.match(/(?:TrxID|TxnID|TxnId|Trx ID|Txn ID)\s*[:#]?\s*([A-Z0-9]{6,20})/i) || [])[1];
  const amt = (t.match(/(?:Amount\s*:?\s*)?Tk\.?\s*([\d,]+(?:\.\d+)?)/i) || [])[1];
  if (!trx || !amt) return null;
  const sender = (t.match(/(?:from|Sender\s*:|A\/C\s*:)\s*(?:A\/C\s*:)?\s*(01\d{9,10})/i) || [])[1] || '';
  const method = /nagad/i.test(t) || /Money Received/i.test(t) ? 'Nagad' : /A\/C\s*:|rocket|DBBL/i.test(t) ? 'Rocket' : 'bKash';
  return { method, amount: Number(amt.replace(/,/g, '')), trx: trx.toUpperCase(), sender };
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response(null, { headers: cors });
  const key = new URL(req.url).searchParams.get('key') || req.headers.get('x-key') || '';
  const sb = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
  const env = Deno.env.get('PAYMENT_SMS_SECRET') || '';
  let ok = env.length >= 16 && key === env;
  if (!ok && key.length >= 32) {
    const { data } = await sb.rpc('check_sms_key', { p_key: key });
    ok = data === true;
  }
  if (!ok) return out({ ok: false, error: 'not allowed' }, 401);
  let body: unknown = '';
  const raw = await req.text();
  try { body = JSON.parse(raw); } catch {
    const f = new URLSearchParams(raw); body = f.get('text') || f.get('message') || f.get('msg') || raw;
  }
  const text = pickText(body);
  const p = parseSms(text);
  if (!p) return out({ ok: true, ignored: true });
  // 🔒 Dec 21 2026 security audit: only an SMS from bKash / Nagad / Rocket themselves counts (fake-SMS scam)
  const from = smsSender(raw, text);
  if (!officialSender(from)) {
    try { await sb.rpc('notify_admins', { p_title: '⚠️ পেমেন্ট SMS — হাতে চেক করুন', p_body: `টাকা পাওয়ার একটা SMS এসেছে (Tk ${p.amount}, TrxID ${p.trx}), কিন্তু এটা ${from ? from + ' নম্বর' : 'অজানা নম্বর'} থেকে — বিকাশ/নগদ/রকেট থেকে না। ভুয়া হতে পারে, তাই নিজে থেকে PAID করা হয়নি। নিজের বিকাশ অ্যাপে মিলিয়ে হাতে ঠিক করুন।` }); } catch (_) { /* the check still stops it */ }
    return out({ ok: true, ignored: true, reason: from ? 'not_official_sender' : 'no_sender', help: 'Turn on "include sender" in the SMS forwarder app.' });
  }
  const { data, error } = await sb.rpc('record_payment_sms', { p_method: p.method, p_trx: p.trx, p_amount: p.amount, p_sender: p.sender, p_raw: text });
  if (error) return out({ ok: false, error: error.message }, 500);
  return out({ ok: true, parsed: { method: p.method, amount: p.amount, trx: p.trx }, result: data });
});

