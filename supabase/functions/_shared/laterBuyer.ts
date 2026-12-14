import { loadAiSwitch, envIfOn } from "./aiSwitch.ts";
// 🔒 LOCKED (owner MD YOUSUF KHAN, Dec 9 2026 11:52 — mockup OK, task 4 "LATER"): when a shop's customer says they will
// buy later ("পরে নেব", "বেতন পেলে নেব", "ভেবে দেখি", "later"…) in the website chat or on Messenger, ROSE keeps them in
// ORDERS › LATER: the product + size they liked, why they stopped, their words, the date they asked to be reminded, and a
// short message ROSE wrote for later. Nothing is ever sent by itself: the shop presses SEND. An order from the same mobile
// takes them off the list (DB trigger). Cost: the AI is asked ONLY when the words match (code first, AI for judgment).
// Used by later-note (a DB trigger calls it for website chat + Messenger) and rose-chat (the reminder line). Own file.

// deno-lint-ignore-file no-explicit-any
export const LATER_RE =
  /পরে\s*(নেব|নিব|নিবো|নেবো|নিচ্ছি|অর্ডার|দেখি|জানাব|জানাবো|কিনব|কিনবো)|বেতন\s*পেলে|টাকা\s*(হলে|পেলে|আসলে)|ভেবে\s*(দেখি|দেখব|দেখবো|জানাব|জানাবো)|আজ\s*না|এখন\s*না|পরের\s*মাসে|সামনের\s*মাসে|কিছুদিন\s*পর|\b(pore|porer)\s*(nibo|nebo|nimu|order|dekhi|mashe)\b|\bbeton\s*pele\b|\bvebe\s*dekhi\b|\b(later|next month|not now|maybe later|will think)\b/i;

export const isLaterTalk = (t: string) => LATER_RE.test(String(t || ''));

const phoneIn = (t: string) => (String(t || '').replace(/[০-৯]/g, (d) => String('০১২৩৪৫৬৭৮৯'.indexOf(d))).match(/(?:\+?88)?0?1[3-9]\d{8}/) || [''])[0].replace(/^\+?88/, '').replace(/^(?=1)/, '0');

async function ai(db: any, prompt: string): Promise<any | null> {
  const split = (v?: string) => String(v || '').split(/[,\s]+/).map((k) => k.trim()).filter(Boolean);
  await loadAiSwitch(db);
  const { data } = await db.from('ai_server_keys').select('kind,value');
  const ks = [...new Set([...(data || []).filter((r: any) => r.kind === 'gemini' || r.kind === 'gemini_more').flatMap((r: any) => split(r.value)), ...split(envIfOn("GEMINI_API_KEY"))])];
  const { data: ps } = await db.from('premium_settings').select('text_model').limit(1).maybeSingle();
  const models = [...new Set([String(ps?.text_model || '').trim(), 'gemini-3.5-flash-lite'].filter((m) => /^gemini-[a-z0-9.-]+$/.test(m) && !/tts|live/.test(m)))];
  for (const model of models) {
    for (const key of ks.slice(0, 3)) {
      try {
        const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
          body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }], generationConfig: { temperature: 0.3, responseMimeType: 'application/json', maxOutputTokens: 2048 } }),
          signal: AbortSignal.timeout(25000),
        });
        const d = await r.json().catch(() => null);
        const t = d?.candidates?.[0]?.content?.parts?.map((p: any) => p.text || '').join('') || '';
        if (r.ok && t) return JSON.parse(t);
        console.error('later-buyer ai', model, r.status, String(d?.error?.message || d?.candidates?.[0]?.finishReason || '').slice(0, 120));
        if (r.status === 404) break;
      } catch (e) { console.error('later-buyer ai', String(e).slice(0, 120)); }
    }
  }
  return null;
}

type Note = {
  storeId: string; shopName: string; source: 'web' | 'messenger';
  visitor?: string; psid?: string; pageId?: string; customerName?: string;
  text: string; thread: string[]; prods: Array<{ name: string; price?: number; options?: string[] | null }>;
};

/** Called after a customer message. Does nothing unless the words say "later". Never throws. */
export async function noteLaterBuyer(db: any, n: Note): Promise<void> {
  try {
    if (!isLaterTalk(n.text)) return;
    const today = new Date(Date.now() + 6 * 3600000).toISOString().slice(0, 10); // Bangladesh date
    const talk = [...n.thread.slice(-10), `CUSTOMER: ${n.text}`].join('\n').slice(-3000);
    const list = n.prods.slice(0, 120).map((p) => `${p.name}${p.price ? ' · ' + p.price + ' Tk' : ''}${p.options?.length ? ' · ' + p.options.join('/') : ''}`).join('\n');
    const j = await ai(db, `A customer of the Bangladeshi online shop "${n.shopName}" is chatting. Today is ${today}.
Decide if the customer is saying they want to buy LATER (not now) — not a refusal of the shop, not a complaint.
Return JSON: {"later": boolean, "product": "exact product name from the list or empty", "opt": "size/colour they chose or empty", "reason": "size|price|colour|budget|delivery|trust|other", "quote": "their own short words (max 80 letters)", "remind_at": "YYYY-MM-DD if they asked to be reminded or named a time (e.g. বেতন পেলে = the 1st of next month), else null", "draft": "a short warm message the shop can send them later in their language (Bangla if they wrote Bangla/Banglish), max 220 letters: greet, remind the product (and size), say how to order easily; no pressure, no invented offer or price"}
PRODUCTS:\n${list}\nCHAT:\n${talk}`);
    if (!j?.later) { console.log('later-buyer: not later', j ? 'ai said no' : 'no ai answer'); return; }
    const reason = ['size', 'price', 'colour', 'budget', 'delivery', 'trust', 'other'].includes(j.reason) ? j.reason : 'other';
    const prod = n.prods.find((p) => p.name.toLowerCase() === String(j.product || '').toLowerCase());
    const remind = /^\d{4}-\d{2}-\d{2}$/.test(String(j.remind_at || '')) && String(j.remind_at) >= today ? String(j.remind_at) : null;
    const row: Record<string, unknown> = {
      store_id: n.storeId, source: n.source, visitor: n.visitor || null, psid: n.psid || null, page_id: n.pageId || null,
      customer_name: n.customerName || null, phone: phoneIn([...n.thread, n.text].join(' ')) || null,
      product_name: prod?.name || String(j.product || '').slice(0, 120) || null, opt: String(j.opt || '').slice(0, 40) || null, price: prod?.price ?? null,
      reason, quote: String(j.quote || n.text).slice(0, 120), remind_at: remind, draft: String(j.draft || '').slice(0, 400) || null,
      last_customer_at: new Date().toISOString(), updated_at: new Date().toISOString(),
    };
    let q = db.from('store_later_buyers').select('id').eq('store_id', n.storeId).in('status', ['open', 'sent']);
    q = n.visitor ? q.eq('visitor', n.visitor) : q.eq('psid', n.psid || '-');
    const { data: old } = await q.maybeSingle();
    if (old) await db.from('store_later_buyers').update({ ...row, status: 'open' }).eq('id', old.id);
    else await db.from('store_later_buyers').insert(row);
  } catch (e) {
    console.error('later-buyer', String((e as Error)?.message || e).slice(0, 160));
  }
}

/** A website visitor on the list is back in the chat: one line for ROSE to remind them, once. */
export async function laterReminderLine(db: any, storeId: string, visitor: string): Promise<string> {
  try {
    const { data: r } = await db.from('store_later_buyers').select('id,product_name,opt,reason,reminded_at,last_customer_at').eq('store_id', storeId).eq('visitor', visitor).in('status', ['open', 'sent']).maybeSingle();
    if (!r || r.reminded_at || !r.product_name) return '';
    if (Date.now() - new Date(r.last_customer_at).getTime() < 6 * 3600000) return ''; // the same talk: no reminder yet
    await db.from('store_later_buyers').update({ reminded_at: new Date().toISOString() }).eq('id', r.id);
    return `RETURNING CUSTOMER: earlier this customer liked "${r.product_name}"${r.opt ? ' (' + r.opt + ')' : ''} and said they would buy later (reason: ${r.reason}). In this reply, warmly and briefly remind them of it once and say they can order it now — only if it fits what they wrote; no pressure.`;
  } catch {
    return '';
  }
}
