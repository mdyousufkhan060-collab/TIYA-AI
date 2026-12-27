// 🔒 Dec 15 2026 (owner MD YOUSUF KHAN OK: "বিজনেস সুবিধা শুধু বিজনেস… প্রিমিয়াম যারা নিবে আমার কাছ থেকে… না নিলে নিজেরা
// পেমেন্ট দিয়ে / নিজের key দিয়ে চলবে"): WHICH KEY THE TEAM AGENTS (ZAYAN captions, ARIN ad text) MAY USE.
//  1. Only a Business user (Business mode, inside the free month or the paid year — can_use_business) or the admin.
//     Personal / Student users have only ROSE, not the four agents.
//  2. SERVER AI switch ON + ROSE Premium (tokens): MY ROSE BD's server key, and the job is taken from HIS tokens
//     (premium_consume). The admin only while his own Gmail is ON (Dec 27 2026).
//  3. Otherwise his OWN key (Settings › CONNECTIONS, sent by the ROSE app to Vault) — free or paid, his own Google bill.
//  4. No key anywhere → a clear Bangla line what to do. Never our key for free.
// Own file; fb-page (reel_caption) and fb-ad-create (ad text) call it.
// deno-lint-ignore-file no-explicit-any
import { loadAiSwitch, envIfOn } from './aiSwitch.ts';

export type AgentKeys = { keys: string[]; via: 'server' | 'own' | 'none'; why?: 'business' | 'key' };

export async function agentKeys(db: any, uid: string, email: string): Promise<AgentKeys> {
  const { data: adm } = await db.from('admins').select('email').eq('email', String(email || '').toLowerCase()).maybeSingle();
  const admin = Boolean(adm);
  if (!admin) {
    const { data: biz } = await db.rpc('can_use_business', { p_user: uid });
    if (!biz) return { keys: [], via: 'none', why: 'business' };
  }
  if (await loadAiSwitch(db)) {
    // 🔒 Dec 27 2026 (owner): the admin too only while his own Gmail is ON in CUSTOMERS (premium_consume asks it)
    const { data: c } = await db.rpc('premium_consume', { p_user: uid, p_kind: 'text' });
    if (c?.ok) {
      const { data } = await db.from('ai_given_keys').select('kind,value').in('kind', ['gemini', 'gemini_more']);
      const keys = [...(data || []).flatMap((r: any) => String(r.value || '').split(/[,\s]+/)), ...String(envIfOn('GEMINI_API_KEY') || '').split(/[,\s]+/)].map((k) => k.trim()).filter(Boolean);
      if (keys.length) return { keys, via: 'server' };
    }
  }
  const { data: o } = await db.rpc('_user_agent_keys', { p_user: uid });
  const row = Array.isArray(o) ? o[0] : o;
  if (row?.gem) return { keys: [String(row.gem)], via: 'own' };
  return { keys: [], via: 'none', why: 'key' };
}

export function noKeyLine(why?: string): string {
  return why === 'business'
    ? 'ZAYAN আর ARIN শুধু ROSE Business-এ কাজ করে। Business চালু থাকলে আবার চেষ্টা করুন।'
    : 'লেখার জন্য key নেই। ROSE › Settings › CONNECTIONS-এ নিজের Gemini key দিন, অথবা MY ROSE BD থেকে ROSE Premium নিন।';
}
