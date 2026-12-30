/**
 * 🔒 Dec 30 2026 (owner OK, Admin-dashboard-first-mockup): one Gmail = one long row, and the top of its page: what he paid, what he uses,
 * where he came from. Used by AdminCustomers.tsx when it is opened from the admin's first page (AdminBoard.tsx). All switches stay under it.
 */
import React, { useEffect, useState } from 'react';
import { ChevronRight } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { PLACES, PlaceLogo } from './AdminBoard';
import { GmailPic, shopHost } from './CustomerPageTop';
import '../../styles/admin-board.css';

type P = {
  id: string; email: string; name: string | null; avatar: string | null; mode: string | null; last_seen_at: string | null; blocked?: boolean; paid_until: string | null; tokens?: number;
  stores: Array<{ name: string; slug: string; domain: string | null; published?: boolean; suspended?: boolean }>;
  website: { plan: string; ends_at: string } | null; yearly: { status: string | null; ends_at: string | null } | null;
};
const left = (d?: string | null) => (d ? Math.ceil((new Date(d).getTime() - Date.now()) / 864e5) : 0);
const far = (d?: string | null) => left(d) > 3650;
const until = (d?: string | null) => (d ? new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Asia/Dhaka' }) : '');
const seen = (d: string | null) => {
  if (!d) return 'Never';
  const m = Math.round((Date.now() - new Date(d).getTime()) / 60000);
  return m < 60 ? `${Math.max(1, m)} min ago` : m < 1440 ? `${Math.round(m / 60)} h ago` : m < 43200 ? `${Math.round(m / 1440)} days ago` : until(d);
};
const site = (c: P): [string, string] => {
  const w = c.website;
  if (!w) return c.stores.length ? ['WEBSITE · no plan', 'wa'] : ['NO WEBSITE', 'mu'];
  if (left(w.ends_at) <= 0) return ['PLAN ENDED', 'no'];
  if (far(w.ends_at)) return ['WEBSITE · LIFETIME', 'ok'];
  return /trial/i.test(w.plan) ? [`FREE TRIAL · ${left(w.ends_at)} days left`, 'wa'] : [`WEBSITE · ${left(w.ends_at)} days left`, left(w.ends_at) <= 7 ? 'wa' : 'ok'];
};

export const PeopleRow: React.FC<{ c: P; on: boolean; onClick: () => void; admin?: boolean }> = ({ c, on, onClick, admin }) => {
  const s = c.stores[0], [st, cl] = site(c);
  return (
    <button type="button" id={`cust-row-${c.id}`} className={`abp-row ${on ? 'on' : ''}`} onClick={onClick} data-testid={`people-${c.email}`}>
      <GmailPic src={c.avatar || ''} letter={(c.email[0] || '?').toUpperCase()} size={42} />
      <span>
        <b>{c.email}</b>
        <small>{[c.name, s && `${s.name} · ${shopHost(s as never)}${c.stores.length > 1 ? ` +${c.stores.length - 1}` : ''}`].filter(Boolean).join(' · ') || '—'}</small>
        <em className={cl}>{admin ? 'ADMIN · ' : ''}{(c.mode || 'personal').toUpperCase()} · {st}{c.blocked ? ' · BLOCKED' : ''}</em>
      </span>
      <ChevronRight size={20} />
    </button>
  );
};

let cameMap: Record<string, string> | null = null;
export const PeopleTop: React.FC<{ c: P; paid: number | null; aiWord: string; aiOn: boolean; premium: boolean; channels: string[] | null }> = ({ c, paid, aiWord, aiOn, premium, channels }) => {
  const [src, setSrc] = useState<string | undefined>(cameMap?.[c.id]);
  const [msg, setMsg] = useState('');
  useEffect(() => {
    let on = true;
    void supabase.rpc('admin_came_from').then(({ data }) => { cameMap = (data as Record<string, string>) || {}; if (on) setSrc(cameMap[c.id]); });
    return () => { on = false; };
  }, [c.id]);
  const set = async (k: string) => {
    const { error } = await supabase.rpc('admin_set_came_from', { p_user: c.id, p_source: k });
    if (error) return setMsg(error.message);
    if (cameMap) cameMap[c.id] = k;
    setSrc(k); setMsg('✓ SAVED');
  };
  const [st, cl] = site(c), y = c.yearly && left(c.yearly.ends_at) > 0 && c.yearly.status !== 'off' ? c.yearly : null;
  const rows: Array<[string, string, string, string]> = [
    ['WEBSITE', c.stores.map((s) => `${s.name} · ${shopHost(s as never)}${s.suspended ? ' (OFF)' : ''}`).join(', ') || 'has not taken one', st.replace('WEBSITE · ', ''), cl],
    ['ROSE PREMIUM', premium ? [c.paid_until && left(c.paid_until) > 0 ? `till ${until(c.paid_until)}` : '', `${(c.tokens ?? 0).toLocaleString('en-IN')} tokens left`].filter(Boolean).join(' · ') : 'has not taken it', premium ? 'ON' : 'NONE', premium ? 'ok' : 'mu'],
    ['ROSE BUSINESS', y ? `till ${until(y.ends_at)}` : 'not running', y ? (y.status === 'trial' ? 'FREE TRIAL' : 'ON') : 'NONE', y ? (y.status === 'trial' ? 'wa' : 'ok') : 'mu'],
    ['AI KEY', aiOn ? 'runs on our premium key' : 'runs on his own free Gemini key', aiWord, aiOn ? 'ok' : 'mu'],
    ...(channels ? [['PAGE · WHATSAPP · EMAIL', channels.join(' · ') || 'nothing connected yet', String(channels.length), channels.length ? 'ok' : 'mu'] as [string, string, string, string]] : []),
    ['ROSE APP', 'last opened', seen(c.last_seen_at), c.last_seen_at ? 'ok' : 'mu'],
  ];
  return (
    <div className="abp" data-testid="people-top">
      <div className="abp-2"><div className="ab-c"><small>Total paid</small><b>{paid == null ? '…' : `৳${Math.round(paid).toLocaleString('en-IN')}`}</b></div><div className="ab-c"><small>Last seen</small><b>{seen(c.last_seen_at)}</b></div></div>
      <div className="ab-c" style={{ marginBottom: 10 }}>
        <h3>What he uses</h3>
        {rows.map(([k, n, v, cls]) => <div key={k} className="abp-u"><span><b>{k}</b><small>{n}</small></span><strong className={cls}>{v}</strong></div>)}
      </div>
      <div className="ab-c">
        <h3>Came from<span>{msg || (src ? '' : 'not known · tap to choose')}</span></h3>
        <div className="abp-from">{PLACES.map(([k, n]) => <button key={k} type="button" aria-pressed={src === k} className={src === k ? 'on' : ''} onClick={() => void set(k)}><PlaceLogo k={k} size={28} />{n}</button>)}</div>
      </div>
    </div>
  );
};
