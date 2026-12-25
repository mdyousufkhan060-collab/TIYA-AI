/**
 * 🔒 Dec 25 2026 (owner OK 23:25): what the coloured home shows — only his own real rows (RLS), nothing made up.
 * News titles, today's own tasks, the team's work today, and for a shop owner today's sales / waiting orders / customer
 * messages / visitors. What cannot be read is null and its card is not shown. Read only.
 */
import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { AGENTS, type AgentTask } from '../../lib/agents';
import { IRIS_INFO } from '../../lib/agentBrains/iris';
import { fetchNews } from '../../lib/newsLive';
import { useStageAgent } from '../home/LiveAvatar';
import { lookColor, useRoseLook } from '../../lib/roseLook';

const BN = '০১২৩৪৫৬৭৮৯';
export const bn = (s: string | number) => String(s).replace(/\d/g, (d) => BN[+d]);
export const clock = (iso: string | number) => { const d = new Date(iso); return bn(`${d.getHours() % 12 || 12}:${String(d.getMinutes()).padStart(2, '0')}`); };
const dayStart = () => { const a = new Date(); a.setHours(0, 0, 0, 0); return a; };

const lum = (h: string) => { const v = [1, 3, 5].map((i) => { const c = parseInt(h.slice(i, i + 2), 16) / 255; return c <= 0.04 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; }); return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2]; };
/** the colour as LETTERS: on white a light colour (yellow, silver …) is darkened until it reads well */
export function lookText(h: string, light: boolean): string {
  const goal = light ? 0.18 : 0; let k = 1, out = h;
  const at = (q: number) => '#' + [1, 3, 5].map((i) => { const c = parseInt(h.slice(i, i + 2), 16); return Math.round(light ? c * q : c + (255 - c) * (1 - q)).toString(16).padStart(2, '0'); }).join('');
  while (light ? lum(out) > goal && k > 0.2 : lum(out) < 0.2 && k > 0.3) { k -= 0.05; out = at(k); }
  return out;
}
/** letters ON the colour: black on a light one, white on a strong one */
export const lookOn = (h: string): string => (lum(h) > 0.36 ? '#141414' : '#fff');

/** the one on stage, in the chosen colour */
export function useLookAgent() {
  useRoseLook();
  const s = useStageAgent();
  return { id: s.id, name: s.name, photo: s.id === 'rose' ? AGENTS[0].photo : s.photo, color: lookColor(s.id) };
}

export function useLookNews(): string[] {
  const [list, setList] = useState<string[]>(() => { try { const c = JSON.parse(sessionStorage.getItem('rose_home_news') || 'null') as { at: number; t: string[] } | null; return c && Date.now() - c.at < 30 * 60000 ? c.t : []; } catch { return []; } });
  useEffect(() => {
    if (list.length) return;
    let stop = false;
    void fetchNews('').then((r) => {
      if (stop || !r.ok) return;
      const t = r.stories.slice(0, 2).map((s) => s.title).filter(Boolean); setList(t);
      try { sessionStorage.setItem('rose_home_news', JSON.stringify({ at: Date.now(), t })); } catch { /* */ }
    }).catch(() => undefined);
    return () => { stop = true; };
  }, [list.length]);
  return list;
}

export type MyTask = { title: string; done: boolean; due_at: string };
export function useLookTasks(userId?: string | null): MyTask[] {
  const [rows, setRows] = useState<MyTask[]>([]);
  useEffect(() => {
    if (!userId) return;
    let stop = false;
    const look = async () => {
      const a = dayStart(), b = new Date(a.getTime() + 864e5);
      const { data } = await supabase.from('user_tasks').select('title,done,due_at').eq('user_id', userId).gte('due_at', a.toISOString()).lt('due_at', b.toISOString()).order('due_at').limit(20);
      if (!stop) setRows((data as MyTask[]) || []);
    };
    void look();
    const iv = window.setInterval(() => { if (!document.hidden) void look(); }, 60000);
    return () => { stop = true; window.clearInterval(iv); };
  }, [userId]);
  return rows;
}

export type Mate = { id: string; name: string; tag: string; photo: string; role: string; mine: AgentTask[]; now?: AgentTask };
export function useLookTeam(userId: string, isAdmin: boolean): Mate[] {
  const [rows, setRows] = useState<AgentTask[]>([]);
  useEffect(() => {
    let stop = false;
    const load = async () => {
      const { data } = await supabase.from('agent_tasks').select('id,agent,title,status,created_at,updated_at').eq('user_id', userId).gte('created_at', dayStart().toISOString()).order('created_at', { ascending: false }).limit(120);
      if (!stop) setRows((data as AgentTask[]) || []);
    };
    void load();
    const iv = window.setInterval(() => { if (!document.hidden) void load(); }, 20000);
    return () => { stop = true; window.clearInterval(iv); };
  }, [userId]);
  const list = AGENTS.map((a) => ({ id: a.id as string, name: a.name, tag: a.id === 'rose' ? 'নেতা' : '', photo: a.photo, role: a.role }));
  if (isAdmin) list.push({ id: 'iris', name: IRIS_INFO.name, tag: 'শুধু আপনার', photo: IRIS_INFO.photo, role: IRIS_INFO.role });
  return list.map((a) => { const mine = rows.filter((t) => t.agent === a.id); return { ...a, mine, now: mine.find((t) => ['working', 'queued', 'checking'].includes(t.status)) }; });
}

export type ShopDay = { shop: boolean; sales: number; orders: number; waiting: number; visitors: number | null; week: number[]; messages: number | null };
/** the owner's own first shop + his own business messages; null = no shop */
export function useShopDay(userId: string, on: boolean): ShopDay | null {
  const [d, setD] = useState<ShopDay | null>(null);
  useEffect(() => {
    if (!on || !userId) { setD(null); return; }
    let stop = false;
    const load = async () => {
      const { data: s } = await supabase.from('stores').select('id').eq('owner_id', userId).order('created_at').limit(1).maybeSingle();
      const id = (s as { id: string } | null)?.id;
      const { data: b } = await supabase.from('businesses').select('id').eq('owner_id', userId).limit(1).maybeSingle();
      const biz = (b as { id: string } | null)?.id;
      if (!id && !biz) { if (!stop) setD(null); return; }
      const a = dayStart(), from = new Date(a.getTime() - 6 * 864e5);
      const none = Promise.resolve({ data: null, count: null, error: null } as { data: unknown; count: number | null; error: unknown });
      const [o, w, v, m] = await Promise.all([
        id ? supabase.from('store_orders').select('total,status,created_at').eq('store_id', id).gte('created_at', from.toISOString()).limit(5000) : none,
        id ? supabase.from('store_orders').select('id', { count: 'exact', head: true }).eq('store_id', id).eq('status', 'new') : none,
        id ? supabase.rpc('store_visitor_stats', { p_store: id, p_days: 1 }) : none,
        biz ? supabase.from('business_messages').select('id', { count: 'exact', head: true }).eq('business_id', biz).eq('direction', 'in').gte('created_at', a.toISOString()) : none,
      ]);
      if (stop) return;
      const rows = ((o.data as Array<{ total: number; status: string; created_at: string }>) || []).filter((x) => x.status !== 'cancelled');
      const week = Array.from({ length: 7 }, (_, i) => { const f = from.getTime() + i * 864e5; return rows.filter((x) => { const t = +new Date(x.created_at); return t >= f && t < f + 864e5; }).reduce((q, x) => q + Number(x.total || 0), 0); });
      const today = rows.filter((x) => +new Date(x.created_at) >= +a);
      const vis = !v.error && v.data ? Number((v.data as { visitors?: number }).visitors ?? NaN) : NaN;
      setD({ shop: Boolean(id), sales: week[6], orders: today.length, waiting: Number(w.count || 0), visitors: Number.isFinite(vis) ? vis : null, week, messages: biz && !m.error ? Number(m.count || 0) : null });
    };
    void load().catch(() => undefined);
    const iv = window.setInterval(() => { if (!document.hidden) void load().catch(() => undefined); }, 60000);
    return () => { stop = true; window.clearInterval(iv); };
  }, [userId, on]);
  return d;
}
