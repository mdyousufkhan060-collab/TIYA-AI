/**
 * 🔒 Dec 30 2026 (owner OK 21:20): how a job of the team ended → one line for Team › SCORES (table team_marks, his own rows only). Never what he said or any
 * name of a customer: only the kind of job. A failure here never disturbs the job. Own file.
 */
import { supabase } from './supabase';
export type Who = 'rose' | 'mira' | 'arin' | 'zayan' | 'naira';
export function teamMark(agent: Who, ok: boolean, what: string): void {
  try { void supabase.rpc('team_mark', { p_agent: agent, p_ok: ok, p_what: what.slice(0, 120) }).then(() => undefined, () => undefined); } catch { /* never disturbs a job */ }
}
/** the same, around a job that gives back { ok } */
export async function marked<T extends { ok?: unknown; old?: unknown }>(agent: Who, what: string, job: Promise<T>): Promise<T> {
  const r = await job;
  if (!r?.old) teamMark(agent, Boolean(r?.ok), what); // old = another way still does the job
  return r;
}
