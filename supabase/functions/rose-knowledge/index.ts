// ROSE knowledge files that update by themselves (called every 6 hours by pg_cron, or by the admin):
//   world_news : today's main international news (for every ROSE user)
//   ai_tools   : new AI tools, free or paid, and whether they help ROSE / myrosebd.com (admin only)
// Gemini with Google Search writes a short, dated summary with sources; it is saved in rose_knowledge.
// The Gemini key is the one the admin saved in 02 AI KEY & BILLING (ai_server_keys).
// New Google projects cannot use the 2.5 models, so newer models are tried next.
// Only our timer or an admin (Dec 27 2026); a topic is refreshed at most once every 3 hours (the admin can force it).
import { createClient } from 'npm:@supabase/supabase-js@2';
import { fromOurTimer, isAdminPerson, refuse } from '../_shared/jobGuard.ts';

const CORS = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, apikey, content-type, x-client-info', 'Access-Control-Allow-Methods': 'POST, OPTIONS' };
const json = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { ...CORS, 'Content-Type': 'application/json' } });

const PROMPTS: Record<string, string> = {
  world_news:
    'Search the web for the most important INTERNATIONAL news of the last 24 hours (world politics, conflicts, economy, disasters, science, sport headlines) and the top Bangladesh news that the world is talking about. ' +
    'Write 10 to 14 short items, newest and most important first. Each item: one line headline + one or two plain sentences of what happened, and the country. ' +
    'Only facts from reliable news sources, neutral, no opinions, no rumours. Write in English. Start with the line: NEWS DATE: <today date, UTC>.',
  ai_tools:
    'Search the web for NEW or recently updated AI tools and AI model releases from the last 14 days (for example from Google, OpenAI, Anthropic, Meta, Microsoft, xAI, Mistral, DeepSeek, Alibaba, ElevenLabs, Runway, Midjourney, Suno, Canva, CapCut and notable startups). ' +
    'Write 8 to 14 items. For each: name and company; what it does in one sentence; FREE, FREE TIER + PAID, or PAID ONLY with the starting price if known; and USEFUL FOR ROSE: yes/no with one short reason, thinking of ROSE = a Bangla voice and chat AI assistant app plus an online store builder (myrosebd.com) for Bangladeshi shops (voice, Bangla, chat replies, product photos, videos for social media, cheaper AI cost). ' +
    'End with 2-3 lines BEST PICKS FOR ROSE. Only real, verifiable tools; no guesses. Write in English. Start with the line: AI TOOLS DATE: <today date, UTC>.',
};
const MODELS = ['gemini-2.5-flash', 'gemini-3.5-flash-lite', 'gemini-3.8-flash', 'gemini-flash-latest'];

async function write(key: string, topic: string): Promise<{ text: string; sources: Array<{ title: string; url: string }> }> {
  let last = '';
  for (const m of MODELS) {
    const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${m}:generateContent`, {
      method: 'POST',
      headers: { 'x-goog-api-key': key, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ role: 'user', parts: [{ text: PROMPTS[topic] }] }],
        tools: [{ google_search: {} }],
        generationConfig: { temperature: 0.2, maxOutputTokens: 3000 },
      }),
    });
    const j = await r.json().catch(() => ({}));
    const c = j?.candidates?.[0];
    const text = String(c?.content?.parts?.map((p: { text?: string }) => p.text || '').join('') || '').trim();
    if (text) {
      const chunks = (c?.groundingMetadata?.groundingChunks || []) as Array<{ web?: { title?: string; uri?: string } }>;
      const sources = chunks.map((x) => ({ title: String(x.web?.title || ''), url: String(x.web?.uri || '') })).filter((x) => x.url).slice(0, 20);
      return { text: text.slice(0, 9000), sources };
    }
    last = `${m}: ${r.status} ${j?.error?.message || c?.finishReason || 'empty answer'}`;
    console.log('rose-knowledge', topic, last);
    if (r.status === 401) break;
  }
  throw new Error(last);
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });
  const db = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
  let body: Record<string, unknown> = {};
  try { body = await req.json(); } catch { /* cron sends {} */ }
  if (!(await fromOurTimer(req, db)) && !(await isAdminPerson(req, db))) return refuse(); // 🔒 Dec 27 2026: it was open to everybody
  let admin = false;
  const auth = req.headers.get('authorization') || '';
  if (auth.startsWith('Bearer ')) {
    const u = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_ANON_KEY')!, { global: { headers: { Authorization: auth } } });
    const { data } = await u.rpc('is_admin').then((x) => x, () => ({ data: false }));
    admin = Boolean(data);
  }
  const { data: k } = await db.from('ai_server_keys').select('value').eq('kind', 'gemini').maybeSingle();
  const keys = [String((k as { value?: string } | null)?.value || '')].filter(Boolean); // 🔒 Dec 27 2026 (owner): only while the owner's own Gmail is ON (view ai_server_keys); the old secret key is never used
  if (!keys.length) return json({ ok: true, off: true });
  const want = String(body.topic || '');
  const topics = want && PROMPTS[want] ? [want] : Object.keys(PROMPTS);
  const out: Record<string, string> = {};
  for (const t of topics) {
    const { data: row } = await db.from('rose_knowledge').select('updated_at').eq('topic', t).maybeSingle();
    const age = row ? Date.now() - new Date(row.updated_at).getTime() : Infinity;
    if (!(admin && body.force) && age < 3 * 60 * 60 * 1000) { out[t] = 'fresh'; continue; }
    for (const key of keys) {
      try {
        const w = await write(key, t);
        const { error } = await db.from('rose_knowledge').upsert({ topic: t, content: w.text, sources: w.sources, updated_at: new Date().toISOString() });
        out[t] = error ? 'save error: ' + error.message : 'updated';
        break;
      } catch (e) {
        out[t] = 'error: ' + (e instanceof Error ? e.message : String(e));
      }
    }
  }
  console.log('rose-knowledge result', JSON.stringify(out));
  return json({ ok: true, result: out });
});
