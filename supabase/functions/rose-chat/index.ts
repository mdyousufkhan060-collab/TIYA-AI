// ROSE live chat for stores (myrosebd.com) and for ROSE Business websites (widget.js).
// Customers are not signed in. Dec 14 2026: ROSE Business / auto-pilot shops → MIRA answers (chat only); a website-only
// shop has no AI: its own AUTO REPLIES answer (store_auto_replies), otherwise the owner replies by hand.
// BUSINESS PREMIUM Auto-pilot (LOCKED Nov 28 2026): discount asks follow the shop's DISCOUNT RULES (disc.ts).
// Dec 8 2026 16:30 (owner): ROSE talks like a caring human salesperson (../_shared/salesTalk.ts) — asks gently why a
// customer wants to buy later (size, colour, price…) and answers only with what is true in the shop data. LOCKED.
import { tooMany } from '../_shared/jobGuard.ts';
import { freeAnswer, demoShop, type FreeShop } from '../_shared/freeAnswers.ts'; // 🔒 Dec 17 2026: free first answers (no AI)
import { createClient } from 'npm:@supabase/supabase-js@2';
import { loadAiSwitch, envIfOn } from '../_shared/aiSwitch.ts'; // 🔒 Dec 14 2026: SERVER AI switch OFF = our keys not used
import { handleDiscount, type Prod } from './disc.ts';
import { salesTalk } from '../_shared/salesTalk.ts';
import { isOurs, onlyShop, shopCraft, shopTalk } from '../_shared/shopMira.ts'; // 🔒 Dec 26 2026: a shop's buyer gets shop talk only, by kind of goods
import { managerLine, placesLine } from '../_shared/shopManager.ts'; // Dec 8 2026 (owner): owner-name question -> manager's name
import { HUMAN_LINE } from '../_shared/freshReply.ts'; // 🔒 Dec 25 2026 15:37 (owner): understand first, answer like a person
import { NO_REPEAT, noRepeat } from '../_shared/noRepeat.ts'; // Dec 8 2026 (owner): no line twice in one chat
import { giveBack } from '../_shared/givenKey.ts'; // 🔒 Dec 27 2026
import { laterReminderLine } from '../_shared/laterBuyer.ts'; // 🔒 Dec 9 2026 (owner OK): ORDERS › LATER (noting is done by later-note)
import { wrongMoney } from '../_shared/priceGuard.ts'; // 🔒 Dec 13 2026: price check before sending
import { GUARD_LINE, STRICT_LINE, looksLikeInjection, replyProblem, safeLine } from '../_shared/promptGuard.ts'; // 🔒 Dec 15 2026: prompt-injection / secret-leak guards
import { moodLine, chatAlerts } from '../_shared/moodAlert.ts'; // 🔒 Dec 18 2026: upset customer + waiting customer → owner
import { shopKeys } from '../_shared/ownerKeys.ts';
import { ownerStyleLine } from '../_shared/ownerStyle.ts'; // 🔒 Dec 14 2026: MIRA learns the owner's own way of replying
import { chatLang } from '../_shared/replyLang.ts';

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, apikey, content-type, x-client-info',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};
const json = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { ...CORS, 'Content-Type': 'application/json' } });
const isBn = (t: string) => /[ঀ-৿]/.test(t);
const clean = (t: unknown, n: number) => String(t ?? '').replace(/[\u0000-\u0008\u000b-\u001f]/g, '').trim().slice(0, n);

const DEMO_IDS = new Set('foodbazaar fashionhub sotadari shopshotoi homenest medicare printpack thalabati electrohaat glowbeauty gadgetzone noorislamic boighor cakehouse tour dapperclub bytebuild powertech food fashion grocery market furniture pharmacy packaging beauty electronics islamic books cake'.split(' '));
type Src = { free?: FreeShop; kind: 'store' | 'business' | 'demo'; id: string | null; name: string; ai: boolean; owner: string | null; info: string; welcome: string; contact: string; autopilot?: boolean; prods?: Prod[]; own?: { gem: string; groq: string } | null; more?: { gem: string; groq: string }[]; given?: boolean; spare?: { gem: string; groq: string } };
// 🔒 Dec 14 2026 21:10 (owner): why the shop owner's OWN key gave no answer this time: 'quota' (today's free limit used up) or 'bad'
let ownFail: '' | 'quota' | 'bad' = '';

// AI for the shop chat: the paid keys saved in Admin › 02 AI KEY & BILLING first, then the server secret; Groq if Gemini fails.
async function keys(db: any, given = false) { // 🔒 Dec 27 2026: given = this shop's owner was given AI (givenKey.ts); else only our own demo shops
  await loadAiSwitch(db);
  const { data } = await db.from(given ? 'ai_given_keys' : 'ai_server_keys').select('kind,value');
  const m: Record<string, string> = {};
  for (const r of (data as Array<{ kind: string; value: string }>) || []) m[r.kind] = r.value;
  const { data: ps } = await db.from('premium_settings').select('text_model').limit(1).maybeSingle();
  const model = String(ps?.text_model || '').trim();
  return { gem: m.gemini || envIfOn('GEMINI_API_KEY') || '', groq: m.groq || envIfOn('GROQ_API_KEY') || '', model: /^gemini-[a-z0-9.-]+$/.test(model) && !/tts|live/.test(model) ? model : 'gemini-3.8-flash' };
}
async function gemini(db: any, system: string, history: Array<{ role: string; text: string }>, own?: { gem: string; groq: string } | null, given = false) {
  // 🔒 Dec 14 2026 21:10 (owner): a shop that runs on its owner's OWN free key uses only that key (never ours)
  const k = own ? { gem: own.gem, groq: own.groq, model: (await keys(db)).model } : await keys(db, given);
  if (own) ownFail = '';
  // the text model chosen in Admin › 05 PLANS & PRICES (AI models), then a current fallback
  for (const model of k.gem ? [...new Set([k.model, 'gemini-3.8-flash', 'gemini-3.5-flash-lite'])] : []) {
    try {
      const r = await fetch('https://generativelanguage.googleapis.com/v1beta/models/' + model + ':generateContent', { // 🔒 Dec 27 2026: Google's new AQ. keys go in the header
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-goog-api-key': k.gem },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: system }] },
          contents: history.map((h) => ({ role: h.role, parts: [{ text: h.text }] })),
          generationConfig: { temperature: 0.6, maxOutputTokens: 600 },
        }),
      });
      const j = await r.json();
      const t = String(j?.candidates?.[0]?.content?.parts?.map((p: { text?: string }) => p.text || '').join('') || '').trim().slice(0, 1200);
      if (t) return t;
      if (own) { const msg = String(j?.error?.message || '') + ' ' + String(j?.error?.status || ''); ownFail = r.status === 429 || /RESOURCE_EXHAUSTED|quota/i.test(msg) ? 'quota' : (r.status === 400 || r.status === 403) && /API key|API_KEY|permission|PERMISSION_DENIED/i.test(msg) ? 'bad' : ownFail; }
      console.error('rose-chat gemini', model, r.status, String(j?.error?.message || '').slice(0, 160));
    } catch (e) {
      console.error('rose-chat gemini failed', String((e as Error)?.message || e).slice(0, 160));
    }
  }
  if (k.groq) {
    try {
      const r = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + k.groq },
        body: JSON.stringify({ model: 'openai/gpt-oss-120b', temperature: 0.6, max_tokens: 400, messages: [{ role: 'system', content: system }, ...history.map((h) => ({ role: h.role === 'model' ? 'assistant' : 'user', content: h.text }))] }),
      });
      const j = await r.json();
      const t = String(j?.choices?.[0]?.message?.content || '').trim().slice(0, 1200);
      if (t) return t;
      console.error('rose-chat groq', r.status, String(j?.error?.message || '').slice(0, 160));
    } catch (e) {
      console.error('rose-chat groq failed', String((e as Error)?.message || e).slice(0, 160));
    }
  }
  return '';
}

// 🔒 Dec 14 2026 21:10 (owner: "শুধুমাত্র দোকানদারের কাছেই মেসেজ… প্রিমিয়াম নিতে পারেন"): the owner's own key gave no
// answer → ONLY the shop owner is told (bell notification, at most once in 12 hours). The customer never sees this; they
// get the normal "your message reached the shop" line and the owner answers from INBOX.
async function ownKeyFailed(db: any, storeId: string, shop: string, kind: 'quota' | 'bad') {
  try {
    const { data: s } = await db.from('stores').select('owner_id').eq('id', storeId).maybeSingle();
    if (!s?.owner_id) return;
    const { data: k } = await db.from('owner_ai_keys').select('fail_notified_at').eq('user_id', s.owner_id).maybeSingle();
    if (k?.fail_notified_at && Date.now() - new Date(k.fail_notified_at).getTime() < 12 * 3600000) return;
    await db.from('owner_ai_keys').update({ fail_kind: kind, fail_notified_at: new Date().toISOString() }).eq('user_id', s.owner_id);
    const body = kind === 'bad'
      ? `আপনার Gemini key কাজ করছে না, তাই MIRA এখন ${shop}-এর কাস্টমারদের উত্তর দিতে পারছে না। ROSE › Settings › CONNECTIONS-এ ঠিক key দিন। কাস্টমারের মেসেজ INBOX-এ আছে, নিজে উত্তর দিন। সবসময় নিজে নিজে উত্তর চালু রাখতে চাইলে আমাদের কাছ থেকে ROSE Premium নিতে পারেন (ROSE › MY PLAN)।`
      : `আপনার ফ্রি Gemini key-এর আজকের সীমা শেষ, তাই MIRA এখন ${shop}-এর কাস্টমারদের উত্তর দিতে পারছে না। কাস্টমারের মেসেজ INBOX-এ আছে, নিজে উত্তর দিন। কাল আবার নিজে থেকে চালু হবে। সবসময় চালু রাখতে চাইলে আমাদের কাছ থেকে ROSE Premium নিতে পারেন (ROSE › MY PLAN)।`;
    await db.from('notifications').insert({ user_id: s.owner_id, title: kind === "bad" ? `MIRA · ${shop}: key কাজ করছে না` : `MIRA · ${shop}: আজকের key শেষ`, body });
  } catch (e) { console.error('own key notice', String((e as Error)?.message || e).slice(0, 120)); }
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });
  if (req.method !== 'POST') return json({ error: 'POST only' }, 405);
  const db = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
  let body: Record<string, unknown> = {};
  try { body = await req.json(); } catch { return json({ error: 'Bad request' }, 400); }
  const action = String(body.action || '');
  const visitor = clean(body.visitor, 64);
  if (!/^[a-zA-Z0-9_-]{8,64}$/.test(visitor)) return json({ error: 'Bad visitor' }, 400);

  let src: Src | null = null;
  const slug = clean(body.slug, 60).toLowerCase();
  const key = clean(body.key, 64);
  const demo = clean(body.demo, 30).toLowerCase();
  if (slug) {
    const { data: s } = await db.from('stores').select('*').eq('slug', slug).eq('published', true).eq('suspended', false).maybeSingle();
    if (!s) return json({ error: 'Store not found' }, 404);
    // 🔒 Dec 14 2026 13:10 (owner security check): MIRA's AI (server key) only for a PAID shop — ROSE Premium owner, BUSINESS
    // website plan, admin, or a shop in site_settings.shop_ai_free_slugs (server_ai_ok_store). Choosing Business mode alone is not enough.
    const { data: biz } = await db.rpc('server_ai_ok_store', { p_store: s.id });
    const { data: auto } = await db.rpc('store_autopilot_plan_ok', { p_store: s.id });
    const { data: prods } = await db.from('store_products').select('id,name,price,old_price,stock,short_description,options_label,options').eq('store_id', s.id).eq('active', true).order('sort').limit(150);
    const pay = Object.entries((s.pay_numbers || {}) as Record<string, string>).filter(([, v]) => v).map(([k, v]) => `${k} ${v}`).join(', ');
    // 🔒 Dec 9 2026 (owner OK "আমার দোকান শেখো"): what ROSE learned about this shop (shop-brain) — its way of talking,
    // what customers ask and the true answers, return/exchange rules — so ROSE answers like THIS shop
    const { data: brain } = await db.from('store_brain').select('brief').eq('store_id', s.id).maybeSingle();
    const info = [
      `Shop: ${s.name}${s.name_bn ? ' (' + s.name_bn + ')' : ''}. ${s.tagline || ''}`,
      `Address: ${s.address || s.city || ''}. WhatsApp: ${s.whatsapp || s.phone || ''}. Email: ${s.email || ''}.`,
      placesLine(s),
      `Delivery charge: ${s.delivery_inside} Tk inside Dhaka, ${s.delivery_outside} Tk outside Dhaka. Payment: Cash on Delivery${pay ? ', ' + pay : ''}.`,
      s.note ? `Shop note: ${s.note}` : '',
      brain?.brief ? `${String(brain.brief).slice(0, 3500)}\n(Use the SHOP BRAIN for the shop's tone and answers; the product list below is the live truth for prices and stock.)` : '',
      'Products (name · price Tk · old price · stock · options):',
      'DISCOUNTS (Dec 20 2026): say only the exact "% off" written next to a product; never round up, guess or invent a bigger discount. For "how much discount", name the real highest one per kind of product from this list.',
      ...(prods || []).map((p: any) => `- ${p.name} · ${p.price}${p.old_price ? ' (was ' + p.old_price + (Number(p.old_price) > Number(p.price) ? ', ' + Math.floor((1 - Number(p.price) / Number(p.old_price)) * 100) + '% off' : '') + ')' : ''} · ${p.stock > 0 ? 'in stock' : 'out of stock'}${p.options?.length ? ' · ' + (p.options_label || 'options') + ': ' + p.options.join('/') : ''}${p.short_description ? ' · ' + p.short_description : ''}`),
    ].filter(Boolean).join('\n');
    const autopilot = Boolean(auto);
    // 🔒 Dec 14 2026 (owner: "একজন চ্যাট ওইখানে পার্মানেন্ট ভাবে বসে দাও… শুধু কাস্টমারের সাথে কথা"): EVERY published shop's
    // chat is answered by MIRA (chat only: no orders, nothing else), not only ROSE Business shops; the owner can still turn it off
    // 🔒 Dec 14 2026 12:49 (owner: "আমার ফ্রি কী যেন শেষ না হয়"): a website-only shop (no ROSE Business / auto-pilot) gets
    // MIRA's AI replies up to N a day (site_settings shop_chat_ai_daily, default 30); after that the shop owner replies
    // 🔒 Dec 14 2026 21:10 (owner: "যারা কি দিবে… অটোমেটিক… ওইটা দিয়েই কাজগুলো করে"): the owner's own free key (sent by
    // the ROSE app by itself, kept in Vault) answers this shop's chat. Our server key only when SERVER AI is ON and the shop is paid.
    const serverOn = await loadAiSwitch(db);
    const all = await shopKeys(db, s.id), more = Array.from({ length: Math.max(all.gem.length, all.groq.length) }, (_, i) => ({ gem: all.gem[i]?.key || '', groq: all.groq[i]?.key || '' })); // 🔒 Dec 30 2026 17:14: all three owners, one after the other
    const ownRow = more[0];
    const useServer = serverOn && Boolean(biz); // 🔒 Dec 27 2026 (owner): only a shop whose owner was GIVEN AI; the plan alone is not enough
    const own = !useServer && (ownRow?.gem || ownRow?.groq) ? { gem: String(ownRow.gem || ''), groq: String(ownRow.groq || '') } : null;
    let ai = s.chat_ai !== false;
    if (ai && !useServer && !own) ai = false; // no key anywhere → the shop's own AUTO REPLIES, the owner answers by hand
    if (ai && !own && !biz && !autopilot) {
      const { data: lim } = await db.from('site_settings').select('value').eq('key', 'shop_chat_ai_daily').maybeSingle();
      const raw = Number(lim?.value);
      const cap = Number.isFinite(raw) ? Math.max(0, Math.min(1000, Math.round(raw))) : 0; // now 0 = no AI for website-only shops
      if (cap <= 0) ai = false;
      else {
        const day = new Date(Date.now() + 6 * 3600000); day.setUTCHours(0, 0, 0, 0);
        const since = new Date(day.getTime() - 6 * 3600000).toISOString(); // Bangladesh midnight
        const { count: used } = await db.from('rose_chat').select('id', { count: 'exact', head: true }).eq('store_id', s.id).eq('sender', 'rose').gt('created_at', since);
        if ((used || 0) >= cap) ai = false;
      }
    }
    // 🔒 Dec 14 2026 12:56 (owner): no AI for a website-only shop → its own AUTO REPLIES (store_auto_replies) answer instead
    let welcome = '';
    if (!ai) { const { data: w } = await db.rpc('store_auto_welcome', { p_store: s.id }); welcome = String(w || ''); }
    const po = (s.policies || {}) as Record<string, unknown>;
    const rd = po.return_days;
    const retTxt = String(po.return || '').trim() || (rd != null && rd !== '' ? (Number(rd) > 0 ? `পণ্য হাতে পাওয়ার ${Number(rd)} দিনের মধ্যে ফেরত বা বদল করা যায়।` : 'এই দোকানে ফেরত নেওয়া হয় না — নেওয়ার আগে রাইডারের সামনে দেখে নিন।') : '');
    const pn = (s.pay_numbers || {}) as Record<string, string>;
    const free: FreeShop = { name: s.name, address: s.address || s.city || '', contact: s.whatsapp || s.phone || '', inside: s.delivery_inside, outside: s.delivery_outside,
      cod: Array.isArray(s.pay_methods) ? s.pay_methods.includes('cod') : true,
      pay: (['bkash', 'nagad', 'rocket'] as const).filter((k) => pn[k] && (!Array.isArray(s.pay_methods) || s.pay_methods.includes(k))).map((k) => `${k === 'bkash' ? 'bKash' : k === 'nagad' ? 'Nagad' : 'Rocket'} ${pn[k]}`),
      returnText: retTxt, prods: (prods || []).map((p: any) => ({ name: p.name, price: Number(p.price) || 0, stock: p.stock })) };
    src = { free, kind: 'store', id: s.id, name: s.name, ai, owner: s.owner_id, info, welcome, contact: s.whatsapp || s.phone || '', autopilot, own, more: more.slice(1), given: useServer, spare: { gem: String(ownRow?.gem || ''), groq: String(ownRow?.groq || '') }, prods: (prods || []).map((p: any) => ({ id: p.id, name: p.name, price: Number(p.price) || 0 })) };
  } else if (key) {
    const { data: b } = await db.from('businesses').select('*').eq('chat_key', key).maybeSingle();
    if (!b) return json({ error: 'Chat not found' }, 404);
    const { data: biz } = await db.rpc('server_ai_ok_user', { p_user: b.owner_id }); // 🔒 Dec 14 2026: paid only
    if (!biz) return json({ error: 'This chat needs ROSE Business.' }, 403);
    const [{ data: prods }, { data: faqs }, { data: ai }] = await Promise.all([
      db.from('business_products').select('name,price,stock,description,category').eq('business_id', b.id).eq('is_active', true).limit(150),
      db.from('business_faqs').select('question,answer').eq('business_id', b.id).order('sort').limit(60),
      db.from('business_ai_settings').select('*').eq('business_id', b.id).maybeSingle(),
    ]);
    const info = [
      `Business: ${b.name}. ${b.description || ''} Category: ${b.category || ''}.`,
      `Address: ${b.address || ''} ${b.city || ''}. Phone: ${b.phone || ''}. WhatsApp: ${b.whatsapp || ''}. Website: ${b.website || ''}.`,
      `Opening hours: ${b.opening_hours_text || ''}. Delivery: ${b.delivery_info || ''}. Payment: ${b.payment_methods || ''}. Returns: ${b.return_policy || ''}. Support: ${b.support_info || ''}.`,
      b.business_rules ? `Rules: ${b.business_rules}` : '',
      ai?.restricted_topics ? `Do not discuss: ${ai.restricted_topics}` : '',
      'Products:', ...(prods || []).map((p: any) => `- ${p.name} · ${p.price ?? ''} Tk · ${Number(p.stock) > 0 ? 'in stock' : 'ask'}${p.description ? ' · ' + String(p.description).slice(0, 120) : ''}`),
      'FAQ:', ...(faqs || []).map((f: any) => `Q: ${f.question} A: ${f.answer}`),
    ].filter(Boolean).join('\n');
    src = { free: { name: b.name, address: [b.address, b.city].filter(Boolean).join(', '), contact: b.whatsapp || b.phone || '', deliveryText: b.delivery_info || '', payText: b.payment_methods || '', returnText: b.return_policy || '', prods: (prods || []).map((p: any) => ({ name: p.name, price: Number(p.price) || 0, stock: p.stock })) }, kind: 'business', id: b.id, name: b.name, given: true, ai: ai?.auto_reply !== false, owner: b.owner_id, info, welcome: ai?.welcome_message || '', contact: b.whatsapp || b.phone || '' };
  } else if (demo) {
    // 🔒 Dec 14 2026: only our own demo designs (public/demos/stores.js), so nobody uses the demo as a free AI
    if (!DEMO_IDS.has(demo)) return json({ error: 'No chat' }, 400);
    const name = clean(body.name, 60) || 'Demo shop';
    src = { kind: 'demo', id: null, name, ai: true, owner: null, info: clean(body.info, 4000), welcome: '', contact: '' };
    src.free = demoShop(name, src.info);
  }
  if (!src) return json({ error: 'No chat' }, 400);

  const where = (q: any) => (src!.kind === 'store' ? q.eq('store_id', src!.id) : src!.kind === 'business' ? q.eq('business_id', src!.id) : q.eq('demo', demo));

  if (action === 'info') return json({ name: src.name, ai: src.ai, welcome: src.welcome });

  if (action === 'poll') {
    const after = clean(body.after, 40) || '1970-01-01T00:00:00Z';
    const { data } = await where(db.from('rose_chat').select('id,sender,body,created_at').eq('visitor', visitor).gt('created_at', after)).order('created_at').limit(50);
    return json({ messages: data || [], ai: src.ai });
  }

  if (action !== 'send') return json({ error: 'Unknown action' }, 400);
  const text = clean(body.text, 1000);
  if (!text) return json({ error: 'Empty' }, 400);

  const since = new Date(Date.now() - 10 * 60 * 1000).toISOString();
  const { count } = await db.from('rose_chat').select('id', { count: 'exact', head: true }).eq('visitor', visitor).eq('sender', 'customer').gt('created_at', since);
  if ((count || 0) >= 20) return json({ error: isBn(text) ? 'একটু পরে আবার লিখুন।' : 'Please wait a little and try again.' }, 429);
  // 🔒 Dec 24 2026: the visitor id is chosen by the browser, so one person with a program could pretend to be many: a limit per internet
  // address and a limit per shop an hour, far above any real shop's chat
  if (tooMany(req, 40)) return json({ error: isBn(text) ? 'একটু পরে আবার লিখুন।' : 'Please wait a little and try again.' }, 429);
  if (src.kind !== 'demo') {
    const { count: sc } = await where(db.from('rose_chat').select('id', { count: 'exact', head: true }).eq('sender', 'customer')).gt('created_at', new Date(Date.now() - 60 * 60 * 1000).toISOString());
    if ((sc || 0) >= 600) return json({ error: isBn(text) ? 'এখন অনেক মেসেজ আসছে, একটু পরে লিখুন।' : 'Many messages right now, please try a little later.' }, 429);
  }
  if (src.kind === 'demo') {
    const hr = new Date(Date.now() - 60 * 60 * 1000).toISOString();
    const { count: dc } = await db.from('rose_chat').select('id', { count: 'exact', head: true }).not('demo', 'is', null).gt('created_at', hr);
    if ((dc || 0) >= 200) return json({ error: isBn(text) ? 'ডেমো চ্যাট এখন ব্যস্ত, একটু পরে চেষ্টা করুন।' : 'The demo chat is busy, please try later.' }, 429);
  }

  const row: Record<string, unknown> = { visitor, sender: 'customer', body: text };
  if (src.kind === 'store') row.store_id = src.id; else if (src.kind === 'business') row.business_id = src.id; else row.demo = demo;
  const { data: last } = await where(db.from('rose_chat').select('created_at').eq('visitor', visitor)).order('created_at', { ascending: false }).limit(1);
  // 🔒 Dec 20 2026 (owner): the same message sent twice in a row (double tap / slow net) gets ONE answer, not two
  const { data: twin } = await where(db.from('rose_chat').select('id').eq('visitor', visitor).eq('sender', 'customer').eq('body', text)).gt('created_at', new Date(Date.now() - 60 * 1000).toISOString()).limit(1);
  if (twin?.length) return json({ ok: true, ai: src.ai, dup: true });
  await db.from('rose_chat').insert(row);
  const fresh = !last?.length || Date.now() - new Date(last[0].created_at).getTime() > 30 * 60 * 1000; // 🔒 Dec 17 2026: free answers
  // the same free answer never twice in one chat (owner's no-repeat rule) → the second time MIRA / the shop answers
  const said = async (t: string | null) => {
    if (!t) return null;
    const { data: prev } = await where(db.from('rose_chat').select('body').eq('visitor', visitor).eq('auto', true)).eq('body', t).limit(1);
    return prev?.length ? null : t;
  };

  if (src.owner && (!last?.length || Date.now() - new Date(last[0].created_at).getTime() > 30 * 60 * 1000)) {
    await db.from('notifications').insert({ user_id: src.owner, title: `New chat · ${src.name}`, body: text.slice(0, 140) });
  }

  if (!src.ai) {
    // 🔒 Dec 14 2026: the shop's own AUTO REPLY (plain word match, no AI); nothing matched → the shop answers by hand
    if (src.kind === 'store' && src.id) {
      const { data: a } = await db.rpc('store_auto_answer', { p_store: src.id, p_text: text });
      if (a) {
        const { data: saved } = await db.from('rose_chat').insert({ visitor, sender: 'owner', auto: true, body: String(a).slice(0, 1000), store_id: src.id }).select('id,sender,body,created_at').single();
        return json({ ok: true, ai: false, auto: true, reply: saved });
      }
    }
    const fa0 = await said(src.free ? freeAnswer(text, src.free, fresh) : null); // 🔒 Dec 17 2026: common questions answered free from the shop's data
    if (fa0 && src.kind !== 'demo') {
      const { data: saved } = await db.from('rose_chat').insert({ visitor, sender: 'owner', auto: true, body: fa0, ...(src.kind === 'store' ? { store_id: src.id } : { business_id: src.id }) }).select('id,sender,body,created_at').single();
      return json({ ok: true, ai: false, auto: true, reply: saved });
    }
    return json({ ok: true, ai: false });
  }

  // 🔒 Dec 17 2026 (owner: "টোকেন খরচ না হয়"): the shop's own auto replies, then FREE FIRST ANSWERS — no AI call for these
  if (src.kind === 'store' && src.id) {
    const { data: a } = await db.rpc('store_auto_answer', { p_store: src.id, p_text: text });
    if (a) {
      const { data: saved } = await db.from('rose_chat').insert({ visitor, sender: 'owner', auto: true, body: String(a).slice(0, 1000), store_id: src.id }).select('id,sender,body,created_at').single();
      return json({ ok: true, ai: true, auto: true, reply: saved });
    }
  }
  const fa = await said(src.free ? freeAnswer(text, src.free, fresh) : null);
  if (fa) {
    const row2: Record<string, unknown> = { visitor, sender: 'owner', auto: true, body: fa };
    if (src.kind === 'store') row2.store_id = src.id; else if (src.kind === 'business') row2.business_id = src.id; else row2.demo = demo;
    const { data: saved } = await db.from('rose_chat').insert(row2).select('id,sender,body,created_at').single();
    return json({ ok: true, ai: true, auto: true, reply: saved });
  }

  const { data: hist } = await where(db.from('rose_chat').select('sender,body').eq('visitor', visitor)).order('created_at', { ascending: false }).limit(12);
  const history = (hist || []).reverse().map((m: any) => ({ role: m.sender === 'customer' ? 'user' : 'model', text: m.body }));
  const lang = chatLang(text, (hist || []).filter((m: any) => m.sender === 'customer').map((m: any) => String(m.body)).reverse()) === 'en' ? 'English' : 'Bangla (Bengali script)'; // 🔒 Dec 25 2026 (owner): one English word is not an English customer (_shared/replyLang.ts)
  const ours = isOurs(src.name);
  const TALK = ours ? await salesTalk(db) : `${shopTalk(await salesTalk(db))}\n${shopCraft(text, src.info)}`;
  const MANAGER = src.kind === 'store' ? await managerLine(db, src.id) : '';
  const LATER = src.kind === 'store' && src.id ? await laterReminderLine(db, src.id, visitor) : '';
  const STYLE = src.kind === 'demo' ? '' : await ownerStyleLine(db, src.kind === 'store' ? 'store_id' : 'business_id', src.id);
  const system = [
    `You are MIRA, the AI shop assistant of "${src.name}" (made by ROSE · MY ROSE BD). You chat with a customer on the shop's website, by text or by voice.`,
    'You ONLY chat with the customer about the shop: products, prices, stock, sizes, delivery, how to order. You cannot see orders, payments or any customer data; if they ask about an order they already placed, ask them to message the shop on WhatsApp (number below).',
    `Reply ONLY in ${lang}. Short and friendly: 1 to 4 sentences. Use the customer's words. No markdown, no lists unless they ask for many items.`,
    'Answer only from the shop information below. Never invent products, prices, stock, discounts or promises. If something is not in the information, say you will pass it to the shop and give the WhatsApp number if there is one.',
    src.autopilot ? 'DISCOUNT ASKS: when the customer asks for a lower price, a discount or "কম রাখা যায়?" for a product, reply with ONLY this JSON and nothing else: {"discount":{"product":"<exact product name from the list>","price":<the price in Tk they asked for, or null>}}. If they ask a percent, work out the price in Tk. Never promise or refuse a discount yourself.' : '',
    'To order: tell them to tap the product, then Add to Cart or Order Now and fill name, mobile and address (Cash on Delivery is available). Prices are in Taka (Tk).',
    'Never say you are a human. Never ask for passwords, card numbers or OTP codes. Be polite to everyone.',
    GUARD_LINE, looksLikeInjection(text) ? STRICT_LINE : '', // 🔒 Dec 15 2026 (promptGuard.ts)
    TALK,
    NO_REPEAT, HUMAN_LINE,
    MANAGER,
    LATER,
    STYLE,
    moodLine(text),
    src.kind === 'demo' ? 'This is a DEMO shop on myrosebd.com showing how ROSE works; answer like a real shop would.' : '',
    '--- SHOP INFORMATION ---',
    src.info.slice(0, 12000),
  ].filter(Boolean).join('\n');
  // 🔒 Dec 27 2026 (owner): on our key every answer is taken from HIS tokens; none left → his own free key
  let took: any = null;
  if (src.given && src.owner) {
    const { data: c } = await db.rpc('premium_consume', { p_user: src.owner, p_kind: 'text' });
    if (!c?.ok) { src.given = false; src.own = src.spare?.gem || src.spare?.groq ? src.spare : { gem: '', groq: '' }; } else took = c;
  }
  let reply = await gemini(db, system, history, src.own, src.given);
  if (!reply && took) { // our key gave nothing: his tokens go back, his own free key answers
    await giveBack(db, src.owner, took);
    if (src.spare?.gem || src.spare?.groq) { src.given = false; src.own = src.spare; reply = await gemini(db, system, history, src.own); }
  }
  if (!src.given && src.own) for (const k of src.more || []) { if (reply) break; reply = await gemini(db, system, history, k); if (reply) src.own = k; } // the next owner's key
  if (!reply && src.own && (src.own.gem || src.own.groq) && src.id) await ownKeyFailed(db, src.id, src.name, ownFail || 'quota');
  let discountDone = false;
  if (src.autopilot && src.id && /"discount"/.test(reply)) {
    const d = await handleDiscount(db, src.id, src.owner, src.name, visitor, reply, src.prods || [], isBn(text) || lang.startsWith('Bangla'));
    reply = d || (isBn(text) ? 'ছাড়ের ব্যাপারে দোকানকে জানিয়ে দিচ্ছি।' : 'I will pass your discount request to the shop.');
    discountDone = true;
  }
  // 🔒 Dec 13 2026 (owner OK): PRICE CHECK before the reply goes out (../_shared/priceGuard.ts) — every ৳ / টাকা amount
  // must be in the shop's own information; otherwise ROSE writes it again once, and if still wrong a safe line goes out
  if (reply && !discountDone) {
    const bad = wrongMoney(reply, src.info);
    if (bad.length) {
      const again = await gemini(db, system + `\nPRICE CHECK: your last draft said ${bad.join(', ')} Tk, which is NOT in the shop information. Write the reply again using ONLY the prices and charges written above. If a price is not listed, say you will confirm it with the shop.`, history, src.own, src.given);
      if (again && !/"discount"/.test(again) && !wrongMoney(again, src.info).length) reply = again;
      else {
        reply = isBn(text) || lang.startsWith('Bangla') ? 'দামটা দোকান থেকে নিশ্চিত হয়ে জানাচ্ছি, একটু অপেক্ষা করুন।' : 'Let me confirm the exact price with the shop, please wait a moment.';
        if (src.owner) await db.from('notifications').insert({ user_id: src.owner, title: `NAIRA · ${src.name}: দাম আটকানো হয়েছে`, body: `কাস্টমার লিখেছেন: "${text.slice(0, 80)}" — ROSE ভুল দাম (${bad.join(', ')} টাকা) বলতে যাচ্ছিল, পাঠানো হয়নি। চ্যাটে ঠিক দামটা জানিয়ে দিন।` });
      }
    }
  }
  if (reply && !ours && !discountDone) reply = onlyShop(reply, text, src.info); // 🔒 Dec 26 2026
  if (reply && replyProblem(reply)) reply = safeLine(isBn(text) || lang.startsWith('Bangla')); // 🔒 Dec 15 2026: no key / instructions ever go out
  if (reply) reply = noRepeat(reply, history.filter((h) => h.role === 'model').map((h) => h.text), /whats|নম্বর|নাম্বার|ফোন|phone|number|contact|যোগাযোগ/i.test(text) ? [] : [src.contact || '']); // asked for the number again -> give it
  if (!reply) reply = isBn(text) ? `ধন্যবাদ! আপনার মেসেজ দোকানে পৌঁছেছে, খুব শিগগির উত্তর দেওয়া হবে।${src.contact ? ' জরুরি হলে WhatsApp করুন: ' + src.contact : ''}` : `Thank you! The shop got your message and will reply soon.${src.contact ? ' For urgent help WhatsApp ' + src.contact : ''}`;
  const out: Record<string, unknown> = { visitor, sender: 'rose', body: reply };
  if (src.kind === 'store') out.store_id = src.id; else if (src.kind === 'business') out.business_id = src.id; else out.demo = demo;
  const { data: saved } = await db.from('rose_chat').insert(out).select('id,sender,body,created_at').single();
  if (src.kind === 'store') await chatAlerts(db, src.owner, src.name, visitor, text, reply);
  return json({ ok: true, ai: true, reply: saved });
});
