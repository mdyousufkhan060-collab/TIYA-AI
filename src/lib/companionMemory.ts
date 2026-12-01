// LOCKED (owner, Dec 1 2026 10:30 AM): change only when MD YOUSUF KHAN asks.
/**
 * COMPANION MEMORY (owner's "AI Companion Memory" picture) — client side, own file.
 * The server (rose-companion) keeps this user's profile, relationship, emotional memory, events, talk summaries
 * and last mood. companionNow() is that block for ROSE's prompt (cached, refreshed every 2 minutes);
 * companionLearn() sends the last talk so the server keeps what matters. Never slows a reply.
 */
import { supabase } from './supabase';
import { loadSettings } from '../utils/storage';

let cache = { at: 0, text: '' };
let loading = false;

async function call(body: Record<string, unknown>): Promise<any> {
  const { data: s } = await supabase.auth.getSession();
  if (!s?.session) return null;
  let gkey = '';
  try { gkey = (loadSettings().apiKey || '').split(',')[0].trim(); } catch { /* ignore */ }
  const { data, error } = await supabase.functions.invoke('rose-companion', { body: { ...body, gkey } });
  return error ? null : data;
}

export async function companionGet(force = false): Promise<string> {
  if (loading || (!force && Date.now() - cache.at < 120000)) return cache.text;
  loading = true;
  try {
    const r = await call({ action: 'get' }).catch(() => null);
    cache = { at: Date.now(), text: r?.ok ? String(r.text || '') : cache.text };
  } finally {
    loading = false;
  }
  return cache.text;
}

/** the block for the prompt right now ('' when nothing is known yet); refreshes itself in the background */
export function companionNow(): string {
  if (Date.now() - cache.at > 120000) void companionGet();
  return cache.text
    ? `COMPANION MEMORY (what you know about this person from earlier talks — use it naturally inside the talk, like someone who truly remembers: ask about a coming event, remember what hurt or delighted them; never read it out as a list; if something may have changed, ask):\n${cache.text}`
    : '';
}

export async function companionLearn(talk: Array<{ role: 'user' | 'assistant'; text: string }>): Promise<void> {
  const r = await call({ action: 'learn', talk: talk.slice(-24) }).catch(() => null);
  if (r?.ok && r.added) void companionGet(true);
}
