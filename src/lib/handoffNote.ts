/**
 * 🔒 Dec 10 2026 17:39 (owner OK on the research list, item ক-১ + ক-২): HAND-OFF NOTE + TEAM LOG.
 * When one of the five comes on, she gets (1) the last part of the talk before she came — what he asked, what was said —
 * and (2) what the team did today (agent_tasks), so she continues like a person who was in the room, not from zero.
 * Short on purpose (cost). Works the same with a free key and ROSE Premium. Own file.
 */
import { supabase } from './supabase';
import { AGENTS } from './agents';

export type TalkLine = { who: string; text: string };

export async function teamLogToday(): Promise<string> {
  try {
    const { data: u } = await supabase.auth.getUser();
    const uid = u?.user?.id;
    if (!uid) return '';
    const since = new Date(); since.setHours(0, 0, 0, 0);
    const { data } = await supabase.from('agent_tasks').select('agent,title,status,result,check_score')
      .eq('user_id', uid).gte('created_at', since.toISOString()).order('created_at', { ascending: false }).limit(12);
    const rows = (data as Array<{ agent: string; title: string; status: string; result: string | null; check_score: number | null }>) || [];
    if (!rows.length) return 'TEAM LOG TODAY: no team jobs yet today.';
    return 'TEAM LOG TODAY (real, newest first):\n' + rows.map((r) => {
      const n = AGENTS.find((a) => a.id === r.agent)?.name || r.agent;
      const res = r.result ? ` → ${String(r.result).replace(/\s+/g, ' ').slice(0, 90)}` : '';
      return `- ${n}: ${String(r.title).slice(0, 70)} [${r.status}${r.check_score ? `, NAIRA ${r.check_score}/10` : ''}]${res}`;
    }).join('\n');
  } catch { return ''; }
}

export function talkNote(lines: TalkLine[], fromName: string): string {
  const last = lines.slice(-8);
  if (!last.length) return '';
  return `HAND-OFF NOTE (the talk just before you came, ${fromName} was talking with him):\n` +
    last.map((l) => `${l.who}: ${l.text.replace(/\s+/g, ' ').slice(0, 160)}`).join('\n') +
    '\nContinue from this naturally: if he asked something that is your job, do it now; do not ask him to repeat it.';
}
