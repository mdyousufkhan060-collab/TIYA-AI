// LOCKED (owner, Dec 1 2026 1:28 AM): change only when MD YOUSUF KHAN asks.
// Dec 1 2026: source kept in the repo (restored live copy) so it is never lost again.
// ROSE Brain: long-term memory + Smart Recall for every signed-in user.
// Each user only ever reaches their own rows (the user id comes from their login token).
import { createClient } from 'npm:@supabase/supabase-js@2';
import { keysForPerson, readGiven } from "../_shared/givenKey.ts"; // 🔒 Dec 27 2026
import { isAdminPerson } from "../_shared/jobGuard.ts";

const URL_ = Deno.env.get('SUPABASE_URL')!;
const SERVICE = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
const ANON = Deno.env.get('SUPABASE_ANON_KEY')!;
// 🔒 Dec 27 2026 (owner): our key only for a person who was given AI; everybody else's memory runs on his own key (givenKey.ts)
const EMB_MODELS = ['gemini-embedding-001', 'text-embedding-004'];
const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};
const json = (b: unknown, status = 200) => new Response(JSON.stringify(b), { status, headers: { ...CORS, 'Content-Type': 'application/json' } });
const db = createClient(URL_, SERVICE, { auth: { persistSession: false } });

let workingModel = '';
// uk = the user's own Gemini key sent by their app: used only for this one request, never saved
async function embed(texts: string[], task: 'RETRIEVAL_DOCUMENT' | 'RETRIEVAL_QUERY', uk = ''): Promise<number[][]> {
  const keys = uk ? [uk] : [];
  if (!keys.length) throw new Error('No Gemini key for the brain');
  const models = workingModel ? [workingModel] : EMB_MODELS;
  let last = '';
  for (const key of keys) for (const m of models) {
    const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${m}:batchEmbedContents`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
      body: JSON.stringify({
        requests: texts.map((t) => ({ model: `models/${m}`, content: { parts: [{ text: t.slice(0, 2000) }] }, taskType: task, outputDimensionality: 768 })),
      }),
    });
    const d = await r.json().catch(() => ({}));
    if (r.ok && Array.isArray(d.embeddings)) {
      workingModel = m;
      return d.embeddings.map((e: { values: number[] }) => {
        const v = e.values.slice(0, 768);
        const n = Math.sqrt(v.reduce((a, x) => a + x * x, 0)) || 1;
        return v.map((x) => x / n);
      });
    }
    last = (d?.error?.message || `HTTP ${r.status}`).replace(/(AIza|AQ\.)[0-9A-Za-z\-_.]+/g, '[KEY]');
  }
  throw new Error('Embedding failed: ' + last);
}
const vec = (v: number[]) => `[${v.join(',')}]`;

const BN = '০১২৩৪৫৬৭৮৯';
const bnNum = (n: number | string) => String(n).replace(/\d/g, (d) => BN[+d]);
const MONTHS = ['জানুয়ারি', 'ফেব্রুয়ারি', 'মার্চ', 'এপ্রিল', 'মে', 'জুন', 'জুলাই', 'আগস্ট', 'সেপ্টেম্বর', 'অক্টোবর', 'নভেম্বর', 'ডিসেম্বর'];
function bnDate(ms: number) {
  const d = new Date(ms + 6 * 3600 * 1000); // Dhaka
  const days = Math.floor((Date.now() - ms) / 86400000);
  const ago = days <= 0 ? 'আজ' : days === 1 ? 'গতকাল' : `${bnNum(days)} দিন আগে`;
  return `${bnNum(d.getUTCDate())} ${MONTHS[d.getUTCMonth()]} (${ago})`;
}

async function settingsOf(uid: string) {
  const { data } = await db.from('rose_brain_settings').select('*').eq('user_id', uid).maybeSingle();
  return { long_term: true, auto_memory: true, smart_recall: true, history: true, ...(data || {}) };
}

// give the newest un-indexed messages of this user an embedding (small batches, so it stays fast)
async function indexLog(uid: string, uk: string, max = 60) {
  const { data } = await db.from('rose_brain_log').select('msg_id,role,text').eq('user_id', uid).is('embedding', null).order('ts', { ascending: false }).limit(max);
  const rows = (data || []).filter((r) => r.text && r.text.trim().length > 1);
  for (let i = 0; i < rows.length; i += 30) {
    const part = rows.slice(i, i + 30);
    const em = await embed(part.map((r) => `${r.role === 'user' ? 'User' : 'ROSE'}: ${r.text}`), 'RETRIEVAL_DOCUMENT', uk);
    await Promise.all(part.map((r, j) => db.from('rose_brain_log').update({ embedding: vec(em[j]) }).eq('user_id', uid).eq('msg_id', r.msg_id)));
  }
  // notes edited by the user lose their index; give them a new one
  const { data: mm } = await db.from('rose_memories').select('id,category,content').eq('user_id', uid).is('embedding', null).limit(30);
  if (mm && mm.length) {
    const em = await embed(mm.map((m) => `${m.category}: ${m.content}`), 'RETRIEVAL_DOCUMENT', uk);
    await Promise.all(mm.map((m, j) => db.from('rose_memories').update({ embedding: vec(em[j]) }).eq('id', m.id).eq('user_id', uid)));
  }
  return rows.length;
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });
  let body: Record<string, any> = {};
  try {
    body = await req.json();
  } catch {
    /* empty */
  }
  const action = String(body.action || '');
  let userKey = /^(AIza[0-9A-Za-z_-]{30,}|AQ\.[0-9A-Za-z._-]{20,250})$/.test(String(body.gkey || '')) ? String(body.gkey) : '';

  // health check without any user data
  if (action === 'ping') {
    // the admin's TEST of a saved key: only signed-in admins, only while the MAIN switch is ON
    let g = { gemini: [] as string[], groq: [] as string[] };
    if (!userKey) {
      if (!(await isAdminPerson(req, db))) return json({ ok: false, error: 'Sign in first' }, 401);
      g = await readGiven(db);
      if (!(body.kind === 'groq' ? g.groq : g.gemini).length) return json({ ok: false, error: 'SAVED. The MAIN switch (SERVER AI) is OFF, so no key is used.' });
      if (body.kind !== 'groq') userKey = g.gemini[g.gemini.length - 1];
    }
    if (body.kind === 'groq') {
      const gk = [g.groq[g.groq.length - 1]].filter(Boolean);
      if (!gk.length) return json({ ok: false, error: 'No Groq key yet' });
      const r = await fetch('https://api.groq.com/openai/v1/models', { headers: { Authorization: `Bearer ${gk[0]}` } });
      const d = await r.json().catch(() => ({}));
      return json(r.ok ? { ok: true, model: 'groq' } : { ok: false, error: String(d?.error?.message || `HTTP ${r.status}`).replace(/gsk_[0-9A-Za-z]+/g, '[KEY]') });
    }
    try {
      const e = await embed(['ROSE brain test'], 'RETRIEVAL_QUERY', userKey);
      return json({ ok: true, model: workingModel, dims: e[0].length });
    } catch (err) {
      return json({ ok: false, error: String((err as Error).message || err) });
    }
  }

  const token = (req.headers.get('Authorization') || '').replace(/^Bearer\s+/i, '');
  const { data: u } = await createClient(URL_, ANON).auth.getUser(token);
  const uid = u?.user?.id;
  if (!uid) return json({ ok: false, error: 'Sign in first' }, 401);
  userKey = (await keysForPerson(db, uid, 'tts', userKey)).gemini[0] || '';
  const st = await settingsOf(uid);

  try {
    if (action === 'remember') {
      if (!st.long_term || !st.auto_memory) return json({ ok: false, off: true, error: 'Memory saving is off in settings' });
      const content = String(body.content || '').replace(/\s+/g, ' ').trim().slice(0, 1000);
      if (content.length < 3) return json({ ok: false, error: 'Nothing to remember' });
      const category = String(body.category || 'fact').toLowerCase().replace(/[^a-z_]/g, '').slice(0, 30) || 'fact';
      const importance = Math.max(1, Math.min(5, Number(body.importance) || 3));
      let e: number[] | null = null;
      try {
        [e] = await embed([`${category}: ${content}`], 'RETRIEVAL_DOCUMENT', userKey);
      } catch {
        e = null; // saved without search index; still used in every talk
      }
      let same: any = null;
      if (e) {
        const { data: near } = await db.rpc('rose_brain_search', { p_user: uid, p_emb: vec(e), p_k: 1 });
        same = (near || []).find((r: any) => r.kind === 'memory' && r.score >= 0.9);
      } else {
        const { data: exact } = await db.from('rose_memories').select('id').eq('user_id', uid).eq('content', content).limit(1);
        if (exact && exact[0]) same = exact[0];
      }
      if (same) {
        const { data: old } = await db.from('rose_memories').select('content,history').eq('id', same.id).single();
        const history = [...((old?.history as any[]) || []), { content: old?.content, at: new Date().toISOString() }].slice(-10);
        await db.from('rose_memories').update({ content, category, importance, history, embedding: e ? vec(e) : null, updated_at: new Date().toISOString() }).eq('id', same.id).eq('user_id', uid);
        return json({ ok: true, updated: true, id: same.id });
      }
      const { data: ins, error } = await db.from('rose_memories').insert({ user_id: uid, content, category, importance, pinned: !!body.pinned, source: String(body.source || 'chat').slice(0, 20), embedding: e ? vec(e) : null }).select('id').single();
      if (error) throw error;
      return json({ ok: true, created: true, id: ins.id });
    }

    if (action === 'recall') {
      if (!st.smart_recall) return json({ ok: false, off: true, error: 'Smart Recall is off in settings' });
      const query = String(body.query || '').trim().slice(0, 500);
      if (!query) return json({ ok: false, error: 'What should I look for?' });
      if (st.history) await indexLog(uid, userKey).catch(() => 0);
      const now = Date.now();
      const fromDays = Number(body.from_days_ago);
      const toDays = Number(body.to_days_ago);
      const pFrom = Number.isFinite(fromDays) && fromDays > 0 ? now - (fromDays + 1) * 86400000 : null;
      const pTo = Number.isFinite(toDays) && toDays > 0 ? now - Math.max(0, toDays - 1) * 86400000 : null;
      let hits: any[] = [];
      let byMeaning = true;
      try {
        const [q] = await embed([query], 'RETRIEVAL_QUERY', userKey);
        const { data, error } = await db.rpc('rose_brain_search', { p_user: uid, p_emb: vec(q), p_from: pFrom, p_to: pTo, p_k: 10 });
        if (error) throw error;
        hits = (data || []).filter((r: any) => r.score >= 0.55).sort((a: any, b: any) => b.score - a.score).slice(0, 10);
      } catch {
        byMeaning = false;
      }
      if (!hits.length) {
        // search by words (works even without the meaning index)
        const STOP = new Set(['আমি', 'তুমি', 'তোমাকে', 'আমার', 'কী', 'কি', 'যে', 'সেটা', 'এটা', 'আগে', 'বলেছিলাম', 'বলো', 'মনে', 'আছে', 'ছিল', 'দিন', 'কথা', 'নিয়ে']);
        const words = Array.from(new Set(query.split(/[\s,.?!।"'()]+/).filter((w) => w.length >= 3 && !STOP.has(w)))).slice(0, 5);
        for (const w of words) {
          let q1 = db.from('rose_brain_log').select('msg_id,role,text,ts').eq('user_id', uid).ilike('text', `%${w.replace(/[%_]/g, '')}%`).order('ts', { ascending: false }).limit(4);
          if (pFrom) q1 = q1.gte('ts', pFrom);
          if (pTo) q1 = q1.lte('ts', pTo);
          const { data: m1 } = await q1;
          for (const r of m1 || []) hits.push({ kind: 'message', id: r.msg_id, text: `${r.role}: ${r.text}`, ts: r.ts, score: 0.6 });
          const { data: m2 } = await db.from('rose_memories').select('id,category,content,updated_at').eq('user_id', uid).ilike('content', `%${w.replace(/[%_]/g, '')}%`).limit(3);
          for (const r of m2 || []) hits.push({ kind: 'memory', id: r.id, text: `${r.category}: ${r.content}`, ts: Date.parse(r.updated_at), score: 0.6 });
        }
      }
      // keep the conversation around the best message hits, so ROSE sees both sides
      const around: any[] = [];
      for (const h of hits.filter((x: any) => x.kind === 'message').slice(0, 3)) {
        const { data: ctx } = await db.from('rose_brain_log').select('role,text,ts').eq('user_id', uid).gte('ts', Number(h.ts) - 10 * 60000).lte('ts', Number(h.ts) + 10 * 60000).order('ts').limit(6);
        around.push(...(ctx || []));
      }
      const seen = new Set<string>();
      const lines: string[] = [];
      for (const r of [...hits.filter((x: any) => x.kind === 'memory'), ...around.map((c) => ({ kind: 'message', text: `${c.role}: ${c.text}`, ts: c.ts }))]) {
        const key = r.text.slice(0, 120);
        if (seen.has(key)) continue;
        seen.add(key);
        lines.push(`${r.kind === 'memory' ? 'SAVED NOTE' : bnDate(Number(r.ts))} — ${String(r.text).replace(/^user:/, 'User:').replace(/^assistant:/, 'ROSE:').slice(0, 400)}`);
      }
      return json({
        ok: true,
        found: lines.length > 0,
        results: lines.slice(0, 14),
        by: byMeaning ? 'meaning' : 'words',
        instruction: lines.length
          ? 'These are real past notes and messages of this user. Answer from them in your own short words, mention when it was (e.g. "৪ দিন আগে"), and if they do not answer the question, say honestly you could not find it.'
          : 'Nothing matching was found in past talks. Say honestly you cannot find it and ask him to remind you; never invent.',
      });
    }

    if (action === 'context') {
      if (!st.long_term) return json({ ok: true, text: '' });
      const { data } = await db.from('rose_memories').select('category,content,updated_at,pinned,importance').eq('user_id', uid).order('pinned', { ascending: false }).order('importance', { ascending: false }).order('updated_at', { ascending: false }).limit(25);
      const text = (data || []).map((m) => `- [${m.category}] ${m.content}`).join('\n');
      return json({ ok: true, count: (data || []).length, text });
    }

    if (action === 'list') {
      const { data } = await db.from('rose_memories').select('id,category,content,importance,pinned,source,created_at,updated_at').eq('user_id', uid).order('updated_at', { ascending: false }).limit(Math.min(200, Number(body.limit) || 100));
      return json({ ok: true, memories: data || [], settings: st });
    }

    if (action === 'forget') {
      if (body.all === true) {
        await db.from('rose_memories').delete().eq('user_id', uid);
        if (body.history === true) await db.from('rose_brain_log').delete().eq('user_id', uid);
        return json({ ok: true });
      }
      await db.from('rose_memories').delete().eq('user_id', uid).eq('id', String(body.id || ''));
      return json({ ok: true });
    }

    return json({ ok: false, error: 'Unknown action' }, 400);
  } catch (err) {
    return json({ ok: false, error: String((err as Error).message || err) }, 500);
  }
});
