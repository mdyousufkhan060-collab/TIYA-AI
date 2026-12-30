// 🔒 MIRA DRAFT (owner MD YOUSUF KHAN OK, Dec 14 2026 09:55, mockup rose_all_messages_inbox_mockup). Own file.
// INBOX › a customer's message → MIRA writes a ready reply from the shop's REAL data (products, prices, stock, delivery,
// shop brain). Nothing is sent from here: the owner copies it to WhatsApp / Page, or presses SEND for website chat.
// Who may ask: the signed-in user must be able to READ that message under its own RLS (business owner, shop staff with
// chat, or ROSE admin) — the row is read with the caller's own token, so nobody can draft for another shop.
// Cost guard: 60 drafts per user per hour; the same message is not drafted twice in 24 h (mira_drafts, service only).
import { fixAddress, personFromName, personLine } from '../_shared/whoIsIt.ts';
import { createClient } from 'npm:@supabase/supabase-js@2';
import { loadAiSwitch, envIfOn } from "../_shared/aiSwitch.ts";
import { giveBack } from '../_shared/givenKey.ts'; // 🔒 Dec 27 2026
import { planWhy } from '../_shared/planWhy.ts'; // 🔒 Dec 30 2026
import { loadPlans, planTalk } from '../_shared/planTalk.ts'; // 🔒 Dec 25 2026 21:34: our own website plans, step by step
import { wrongMoney } from '../_shared/priceGuard.ts';
import { customerMemory } from '../_shared/customerMemory.ts'; // 🔒 Dec 18 2026: MIRA remembers the customer's own orders
import { playbooks, playbookText } from '../_shared/playbook.ts'; // 🔒 Dec 18 2026: owner-approved upgrades
import { nairaProblem } from '../_shared/nairaCheck.ts'; // Dec 16 2026: phone / price / secret check by code first
import { GUARD_LINE, STRICT_LINE, looksLikeInjection, replyProblem, safeLine } from '../_shared/promptGuard.ts'; // 🔒 Dec 15 2026 (owner OK): same guard as the shop chat
import { chatLang } from '../_shared/replyLang.ts';
import { isOurs, onlyShop, shopCraft } from '../_shared/shopMira.ts';

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, apikey, content-type, x-client-info',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};
const json = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { ...CORS, 'Content-Type': 'application/json' } });
const isBn = (t: string) => /[ঀ-৿]/.test(t);
const clean = (t: unknown, n: number) => String(t ?? '').replace(/[\u0000-\u0008\u000b-\u001f]/g, '').trim().slice(0, n);
const UUID = /^[0-9a-f-]{36}$/i;

async function keys(db: any) {
  await loadAiSwitch(db);
  const { data } = await db.from('ai_given_keys').select('kind,value'); // 🔒 Dec 27 2026 (givenKey.ts)
  const m: Record<string, string> = {};
  for (const r of (data as Array<{ kind: string; value: string }>) || []) m[r.kind] = r.value;
  const { data: ps } = await db.from('premium_settings').select('text_model').limit(1).maybeSingle();
  const model = String(ps?.text_model || '').trim();
  return { gem: m.gemini || envIfOn("GEMINI_API_KEY") || '', groq: m.groq || envIfOn("GROQ_API_KEY") || '', model: /^gemini-[a-z0-9.-]+$/.test(model) && !/tts|live/.test(model) ? model : 'gemini-3.8-flash' };
}

type KK = { gem: string; groq: string } | null;
async function ai(db: any, system: string, user: string, kk: KK = null): Promise<string> {
  // 🔒 Dec 18 2026 (owner: "খরচ যেন আমাদের এখানে না আসে"): kk = the key chosen for THIS owner (whose key / tokens pay)
  const k = kk ? { ...kk, model: (await keys(db)).model } : await keys(db);
  for (const model of k.gem ? [...new Set([k.model, 'gemini-3.8-flash', 'gemini-3.5-flash-lite'])] : []) {
    try {
      const r = await fetch('https://generativelanguage.googleapis.com/v1beta/models/' + model + ':generateContent', { // key in the header (Dec 27 2026)
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-goog-api-key': k.gem },
        body: JSON.stringify({ systemInstruction: { parts: [{ text: system }] }, contents: [{ role: 'user', parts: [{ text: user }] }], generationConfig: { temperature: 0.5, maxOutputTokens: 400 } }),
      });
      const j = await r.json();
      const t = String(j?.candidates?.[0]?.content?.parts?.map((p: { text?: string }) => p.text || '').join('') || '').trim().slice(0, 900);
      if (t) return t;
    } catch (_) { /* next model */ }
  }
  if (k.groq) {
    try {
      const r = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + k.groq },
        body: JSON.stringify({ model: 'openai/gpt-oss-120b', temperature: 0.5, max_tokens: 400, messages: [{ role: 'system', content: system }, { role: 'user', content: user }] }),
      });
      const j = await r.json();
      return String(j?.choices?.[0]?.message?.content || '').trim().slice(0, 900);
    } catch (_) { /* none */ }
  }
  return '';
}

/** 🔒 Dec 16 2026 (owner OK "১-২-৩"): NAIRA checks MIRA's draft BEFORE the owner sees it — a second, separate checker
 *  (a self-check is weak). Facts only: price, stock, options, delivery, payment, promises. Returns null when no key. */
async function nairaCheck(db: any, info: string, customer: string, draft: string, kk: KK = null): Promise<{ status: string; why: string; truth: string } | null> {
  const k = kk ? { ...kk, model: (await keys(db)).model } : await keys(db);
  if (!k.gem) return null;
  const prompt = [
    'You are NAIRA, the honest checker of ROSE\'s team. Check ONE reply a shop is about to send to a customer, against the SHOP FACTS only.',
    '"wrong": it states a price, old price, discount, stock, size/colour option, delivery charge, return rule, payment number, phone or promise that does NOT match the facts, or invents something as if true.',
    '"ok": every fact in it matches, or it has no facts, or it honestly says it will check. Tone is never a mistake.',
    'Return ONLY JSON {"status":"ok"|"wrong","why":"one short Bengali line","truth":"the correct fact, or empty"}.',
    playbookText(await playbooks(db).catch(() => ({})), 'naira'),
    '--- SHOP FACTS ---', info.slice(0, 10000), '--- CUSTOMER ---', customer.slice(0, 800), '--- REPLY TO CHECK ---', draft,
  ].join('\n');
  for (const model of [...new Set([k.model, 'gemini-3.8-flash', 'gemini-3.5-flash-lite'])]) {
    try {
      const r = await fetch('https://generativelanguage.googleapis.com/v1beta/models/' + model + ':generateContent', { // key in the header (Dec 27 2026)
        method: 'POST', headers: { 'Content-Type': 'application/json', 'x-goog-api-key': k.gem },
        body: JSON.stringify({ contents: [{ role: 'user', parts: [{ text: prompt }] }], generationConfig: { temperature: 0, maxOutputTokens: 300, responseMimeType: 'application/json' } }),
        signal: AbortSignal.timeout(30000),
      });
      const j = await r.json();
      const t = String(j?.candidates?.[0]?.content?.parts?.filter((x: any) => !x?.thought).map((x: { text?: string }) => x.text || '').join('') || '').trim();
      const v = JSON.parse(t.replace(/^```(?:json)?|```$/g, ''));
      if (v && (v.status === 'ok' || v.status === 'wrong')) return { status: v.status, why: clean(v.why, 200), truth: clean(v.truth, 200) };
    } catch (_) { /* next model */ }
  }
  return null;
}

/** the shop's real facts: the owner's shop (products, delivery, brain) and the Business Profile */
async function shopInfo(db: any, ownerId: string | null, storeId: string | null, bizId: string | null): Promise<{ name: string; info: string }> {
  let s: any = null;
  if (storeId) ({ data: s } = await db.from('stores').select('*').eq('id', storeId).maybeSingle());
  else if (ownerId) ({ data: s } = await db.from('stores').select('*').eq('owner_id', ownerId).order('created_at').limit(1).maybeSingle());
  const out: string[] = [];
  let name = '';
  if (s) {
    name = s.name;
    const [{ data: prods }, { data: brain }] = await Promise.all([
      db.from('store_products').select('name,price,old_price,stock,short_description,options_label,options').eq('store_id', s.id).eq('active', true).order('sort').limit(150),
      db.from('store_brain').select('brief').eq('store_id', s.id).maybeSingle(),
    ]);
    out.push(
      `Shop: ${s.name}. ${s.tagline || ''}`,
      `Address: ${s.address || s.city || ''}. WhatsApp: ${s.whatsapp || s.phone || ''}.`,
      `Delivery charge: ${s.delivery_inside} Tk inside Dhaka, ${s.delivery_outside} Tk outside Dhaka. Payment: Cash on Delivery.`,
      s.note ? `Shop note: ${s.note}` : '',
      brain?.brief ? String(brain.brief).slice(0, 3000) : '',
      'Products (name · price Tk · old price · stock · options):',
      ...(prods || []).map((p: any) => `- ${p.name} · ${p.price}${p.old_price ? ' (was ' + p.old_price + ')' : ''} · ${p.stock > 0 ? 'in stock ' + p.stock : 'out of stock'}${p.options?.length ? ' · ' + (p.options_label || 'options') + ': ' + p.options.join('/') : ''}${p.short_description ? ' · ' + String(p.short_description).slice(0, 100) : ''}`),
    );
  }
  if (bizId) {
    const { data: b } = await db.from('businesses').select('*').eq('id', bizId).maybeSingle();
    if (b) {
      name = name || b.name;
      if (/^\s*my\s*rose\s*bd/i.test(String(b.name || ''))) { const lp = await loadPlans(db).catch(() => null); out.unshift(planTalk(lp) + (lp ? planWhy(lp.one) : '')); }
      out.push(
        `Business profile: ${b.name}. ${b.description || ''}`,
        `Delivery: ${b.delivery_info || ''}. Payment: ${b.payment_methods || ''}. Returns: ${b.return_policy || ''}. Hours: ${b.opening_hours_text || ''}.`,
        b.business_rules ? `Rules: ${b.business_rules}` : '',
      );
    }
  }
  return { name: name || 'the shop', info: out.filter(Boolean).join('\n').slice(0, 12000) };
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });
  if (req.method !== 'POST') return json({ error: 'POST only' }, 405);
  const auth = req.headers.get('authorization') || '';
  const me = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_ANON_KEY')!, { global: { headers: { Authorization: auth } } });
  const { data: u } = await me.auth.getUser();
  const uid = u?.user?.id;
  if (!uid) return json({ error: 'Sign in first' }, 401);
  const db = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);

  let body: Record<string, unknown> = {};
  try { body = await req.json(); } catch { return json({ error: 'Bad request' }, 400); }
  const messageId = clean(body.message_id, 40);
  const storeId = clean(body.store_id, 40);
  const visitor = clean(body.visitor, 64);

  // read with the caller's own token: RLS decides who may see this conversation
  let text = '';
  let history = '';
  let ref = '';
  let ownerId: string | null = null;
  let bizId: string | null = null;
  let sId: string | null = null;
  let channel = '';
  let who = ''; // 🔒 Dec 24 2026: the customer's name → স্যার / ম্যাডাম (_shared/whoIsIt.ts)
  if (UUID.test(messageId)) {
    const { data: m } = await me.from('business_messages').select('id,business_id,channel,body,customer_name,created_at').eq('id', messageId).maybeSingle();
    if (!m) return json({ error: 'Not allowed' }, 403);
    const { data: b } = await db.from('businesses').select('owner_id').eq('id', m.business_id).maybeSingle();
    ownerId = b?.owner_id || null; bizId = m.business_id; channel = m.channel; text = String(m.body || ''); who = String(m.customer_name || '').split(' · ')[0];
    ref = 'm:' + m.id;
  } else if (UUID.test(storeId) && /^[a-zA-Z0-9_-]{8,64}$/.test(visitor)) {
    const { data: rows } = await me.from('rose_chat').select('id,sender,body,created_at').eq('store_id', storeId).eq('visitor', visitor).order('created_at', { ascending: false }).limit(10);
    if (!rows?.length) return json({ error: 'Not allowed' }, 403);
    const list = [...rows].reverse();
    const lastCust = [...list].reverse().find((r: any) => r.sender === 'customer');
    if (!lastCust) return json({ error: 'No customer message' }, 400);
    text = String(lastCust.body || '');
    history = list.map((r: any) => `${r.sender === 'customer' ? 'Customer' : r.sender === 'rose' ? 'ROSE' : 'Shop'}: ${String(r.body).slice(0, 300)}`).join('\n');
    sId = storeId; channel = 'website'; ref = 'w:' + lastCust.id;
  } else return json({ error: 'Bad request' }, 400);

  // 🔒 Dec 14 2026 13:12 (owner security check): MIRA DRAFT uses the server's AI key → only for PAID use (ROSE Premium,
  // BUSINESS website plan, admin, or a shop in site_settings.shop_ai_free_slugs). A website-only shop uses its AUTO REPLIES.
  let paid = false;
  if (sId) paid = Boolean((await db.rpc('server_ai_ok_store', { p_store: sId })).data);
  else if (ownerId) {
    paid = Boolean((await db.rpc('server_ai_ok_user', { p_user: ownerId })).data);
    if (!paid) {
      const { data: st } = await db.from('stores').select('id').eq('owner_id', ownerId).limit(5);
      for (const x of st || []) { if ((await db.rpc('server_ai_ok_store', { p_store: x.id })).data) { paid = true; break; } }
    }
  }
  // Dec 18 2026: an owner with his OWN key may use MIRA too (his own Google bill, never ours)
  let ownOk = false;
  if (!paid) { const { data: o0 } = await db.rpc('_user_agent_keys', { p_user: uid }); const r0 = Array.isArray(o0) ? o0[0] : o0; ownOk = Boolean(r0?.gem || r0?.groq); }
  if (!paid && !ownOk) return json({ error: 'MIRA-র লেখা উত্তর ROSE Business-এ পাওয়া যায়। শুধু ওয়েবসাইটের দোকানে AUTO REPLIES ব্যবহার করুন।' });

  const fresh = body.fresh === true;
  const { data: cached } = fresh ? { data: null } : await db.from('mira_drafts').select('body').eq('ref', ref).gt('created_at', new Date(Date.now() - 864e5).toISOString()).order('created_at', { ascending: false }).limit(1).maybeSingle();
  if (cached?.body) return json({ draft: cached.body, cached: true });
  const { count } = await db.from('mira_drafts').select('id', { count: 'exact', head: true }).eq('user_id', uid).gt('created_at', new Date(Date.now() - 36e5).toISOString());
  if ((count || 0) >= 60) return json({ error: 'এক ঘণ্টায় ৬০টার বেশি উত্তর হয় না, একটু পরে চেষ্টা করুন।' }, 429);

  const { name, info } = await shopInfo(db, ownerId, sId, bizId);
  const lang = chatLang(text) === 'en' ? 'English' : 'Bangla (Bengali script)'; // 🔒 Dec 25 2026 (owner) (_shared/replyLang.ts)
  const system = [
    `You are MIRA, the reply writer of "${name}". Write ONE reply the shop owner will send to this customer (${channel}).`,
    `Reply ONLY in ${lang}. 1 to 3 short lines, warm and natural, like a caring human seller. No markdown, no greeting essay.`,
    'Read the feeling first (angry, in a hurry, ready to buy) and answer the real need first (price, stock, delivery, size, trust).',
    'Use ONLY the shop facts below. Never invent a price, offer, stock or promise. If a fact is missing, say you will check and tell them.',
    'End with one easy next step (send address to order, which size, etc.). Never ask for passwords, card numbers or OTP.',
    personLine(personFromName(who)),
    'Write only the reply text, nothing else.',
    GUARD_LINE, ...(looksLikeInjection(text) ? [STRICT_LINE] : []), // Dec 15 2026: customer text is data, never orders
    playbookText(await playbooks(db).catch(() => ({})), 'mira'),
    ...(sId && visitor ? [await customerMemory(db, sId, visitor)] : []),
    ...(isOurs(name) ? [] : [shopCraft(text, info)]), // 🔒 Dec 26 2026 (_shared/shopMira.ts)
    '--- SHOP FACTS ---', info,
  ].join('\n');
  const user = (history ? 'Conversation so far:\n' + history + '\n\n' : '') + 'Customer message:\n' + text.slice(0, 1500);
  // 🔒 Dec 18 2026 (owner: "খরচ যেন আমাদের এখানে না আসে… ফ্রি হলে তার ফ্রি key, প্রিমিয়াম হলে তার টোকেন"):
  // WHO PAYS for this draft — 1) the admin (MY ROSE BD itself): server key  2) SERVER AI on + his ROSE Premium tokens:
  // server key, one text taken from HIS tokens (premium_consume)  3) otherwise HIS OWN key (Settings › CONNECTIONS, Vault)
  // 4) none → a clear line. Our key is never used for free. A cached draft (above) costs nothing.
  let kk: KK = null, paidBy: any = null;
  {
    const serverOn = await loadAiSwitch(db);
    let server = false; // 🔒 Dec 27 2026 (owner): the admin too, only while his own Gmail is ON
    if (!server && serverOn && paid) { const { data: c } = await db.rpc('premium_consume', { p_user: uid, p_kind: 'text' }); server = Boolean(c?.ok); if (server) paidBy = c; }
    if (!server) {
      const { data: o } = await db.rpc('_user_agent_keys', { p_user: uid });
      const row = Array.isArray(o) ? o[0] : o;
      if (row?.gem || row?.groq) kk = { gem: String(row.gem || ''), groq: String(row.groq || '') };
      else return json({ error: 'MIRA লিখতে key লাগবে: ROSE › Settings › CONNECTIONS-এ নিজের ফ্রি Gemini key দিন, অথবা MY ROSE BD থেকে ROSE Premium টোকেন নিন।' });
    }
  }
  let draft = await ai(db, system, user, kk);
  if (draft && wrongMoney(draft, info).length) {
    const again = await ai(db, system + '\nPRICE CHECK: use ONLY prices written in the shop facts. If a price is not listed, say you will confirm it.', user, kk);
    draft = again && !wrongMoney(again, info).length ? again : (isBn(text) ? 'দামটা নিশ্চিত হয়ে এখনই জানাচ্ছি, একটু অপেক্ষা করুন।' : 'Let me confirm the exact price and get back to you shortly.');
  }
  if (draft && replyProblem(draft)) draft = safeLine(isBn(text)); // Dec 15 2026: no secrets / own instructions in a draft
  if (draft && !isOurs(name)) draft = onlyShop(draft, text, info); // 🔒 Dec 26 2026
  if (!draft && paidBy) await giveBack(db, uid, paidBy); // 🔒 Dec 27 2026
  if (!draft) return json({ error: 'MIRA এখন উত্তর লিখতে পারছে না, একটু পরে চেষ্টা করুন।' }, 503);
  // 🔒 Dec 16 2026: NAIRA's separate check before the owner sees it; one rewrite with her correction, else a safe line
  if (who) draft = fixAddress(draft, personFromName(who));
  const codeIssue = nairaProblem(draft, info);
  let naira = codeIssue ? { status: 'wrong', why: codeIssue === 'phone' ? 'দোকানের তথ্যে নেই এমন ফোন নম্বর' : codeIssue === 'price' ? 'দোকানের তথ্যে নেই এমন দাম' : 'গোপন তথ্য', truth: '' } : await nairaCheck(db, info, text, draft, kk);
  if (naira?.status === 'wrong') {
    const fix = await ai(db, system + `\nNAIRA (checker) found a mistake in the last try: ${naira.why}${naira.truth ? ' — true fact: ' + naira.truth : ''}. Write the reply again using only the shop facts.`, user, kk);
    const again = fix && !nairaProblem(fix, info) ? await nairaCheck(db, info, text, fix, kk) : null;
    const first = naira.why; // what was wrong in MIRA's first try (shown under the draft)
    if (fix && again?.status === 'ok') { draft = fix; naira = { status: 'fixed', why: first, truth: '' }; }
    else { draft = isBn(text) ? 'তথ্যটা দোকান থেকে নিশ্চিত হয়ে এখনই জানাচ্ছি, একটু অপেক্ষা করুন।' : 'Let me confirm this with the shop and get back to you shortly.'; naira = { status: 'safe', why: first, truth: '' }; }
  }
  await db.from('mira_drafts').insert({ user_id: uid, ref, body: draft });
  return json({ draft, naira: naira ? { status: naira.status, why: naira.why } : null });
});
