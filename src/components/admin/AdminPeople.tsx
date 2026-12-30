/**
 * 🔒 Dec 30 2026 (owner OK, Admin-dashboard-first-mockup): one Gmail = one long row, and the top of its page: what he paid, what he uses,
 * where he came from. Used by AdminCustomers.tsx when it is opened from the admin's first page (AdminBoard.tsx). All switches stay under it.
 */
import React, { useEffect, useState } from 'react';
import { ChevronRight, ExternalLink, Globe } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { PLACES, PlaceLogo } from './AdminBoard';
import { BrandLogo } from '../brand/BrandLogo';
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

/** the names of the columns (only where the list is wide) */
export const PeopleHead: React.FC = () => <div className="abp-head"><span>GMAIL</span><span>SHOP</span><span>TYPE</span><span>WEBSITE</span><span>ROSE</span><span>SIGNED IN WITH</span><span>LAST SEEN</span></div>;

const WAY: Array<[string, string]> = [['google', 'Google'], ['facebook', 'Facebook'], ['email', 'Email']];
const waysOf = (c: { providers?: string[] | null }) => (c.providers?.length ? c.providers : ['email']);
/** who signs in from where, in one line */
export const PeopleSignIn: React.FC<{ rows: Array<{ providers?: string[] | null; last_sign_in_at?: string | null; last_seen_at: string | null }> }> = ({ rows }) => {
  const since = (d: number) => rows.filter((r) => r.last_seen_at && Date.now() - new Date(r.last_seen_at).getTime() < d * 864e5).length;
  return (
    <div className="abp abp-in" data-testid="people-signin">
      {WAY.map(([k, t]) => <span key={k}><BrandLogo k={k} size={30} /><b>{rows.filter((r) => waysOf(r).includes(k)).length}</b><small>{t}</small></span>)}
      <span className="r"><b>{since(1)}</b><small>seen today</small></span><span><b>{since(7)}</b><small>in 7 days</small></span><span><b>{since(30)}</b><small>in 30 days</small></span>
    </div>
  );
};

export const PeopleRow: React.FC<{ c: P & { providers?: string[] | null }; on: boolean; onClick: () => void; admin?: boolean; rose: string }> = ({ c, on, onClick, admin, rose }) => {
  const s = c.stores[0], [st, cl] = site(c), shop = s ? `${s.name}${c.stores.length > 1 ? ` +${c.stores.length - 1}` : ''}` : '', type = (c.mode || 'personal').toUpperCase();
  return (
    <button type="button" id={`cust-row-${c.id}`} className={`abp-row ${on ? 'on' : ''}`} onClick={onClick} data-testid={`people-${c.email}`}>
      <GmailPic src={c.avatar || ''} letter={(c.email[0] || '?').toUpperCase()} size={42} />
      <span className="abp-m">
        <b>{c.email}</b>
        <small>{c.name || '—'}<span className="abp-n">{s ? ` · ${shop} · ${shopHost(s as never)}` : ''}</span></small>
        <em className={`abp-n ${cl}`}>{admin ? 'ADMIN · ' : ''}{type} · {st}{c.blocked ? ' · BLOCKED' : ''}</em>
      </span>
      <span className="abp-x">{s ? <><b>{shop}</b><small>{shopHost(s as never)}</small></> : <small>—</small>}</span>
      <span className="abp-x"><b>{admin ? 'ADMIN' : type}</b>{admin && <small>{type}</small>}{c.blocked && <small className="no">BLOCKED</small>}</span>
      <span className={`abp-x ${cl}`}><b>{st.replace('WEBSITE · ', '')}</b></span>
      <span className={`abp-x ${rose === 'FREE' ? 'mu' : rose === 'TRIAL' ? 'wa' : 'ok'}`}><b>{rose}</b></span>
      <span className="abp-x abp-lg">{waysOf(c).map((w) => <BrandLogo key={w} k={w} size={24} />)}</span>
      <span className="abp-x"><b>{seen(c.last_seen_at)}</b></span>
      <ChevronRight size={20} />
    </button>
  );
};

/** 🔒 Dec 30 2026 10:57 (owner): see the website he is making, as a visitor sees it. NEVER his admin panel (that opens only with his Support ID). */
export const ViewWebsite: React.FC<{ stores: P['stores'] }> = ({ stores }) => (
  <div className="abp abp-web" data-testid="view-website">
    {stores.map((s) => {
      const open = s.published !== false && !s.suspended;
      return (
        <a key={s.slug} href={open ? `https://${shopHost(s as never)}` : `https://myrosebd.com/shop/${s.slug}`} target="_blank" rel="noopener noreferrer">
          <Globe size={20} /><span><b>VIEW WEBSITE{stores.length > 1 ? ` · ${s.name}` : ''}</b><small>{shopHost(s as never)} · {s.suspended ? 'closed' : open ? 'open for buyers' : 'not published yet'}</small></span><ExternalLink size={18} />
        </a>
      );
    })}
  </div>
);

/** a line of "What he uses" opens its own bar */
const GO: Record<string, string> = { WEBSITE: 'Website', 'ROSE PREMIUM': 'ROSE', 'ROSE BUSINESS': 'ROSE', 'AI KEY': 'AI key', 'PAGE · WHATSAPP · EMAIL': 'Connections', 'ROSE APP': 'ROSE' };
let cameMap: Record<string, string> | null = null;
export const PeopleTop: React.FC<{ c: P; paid: number | null; aiWord: string; aiOn: boolean; premium: boolean; channels: string[] | null; onGo?: (bar: string) => void }> = ({ onGo, c, paid, aiWord, aiOn, premium, channels }) => {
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
    <div className="abp abp-top" data-testid="people-top">
      <div className="abp-2"><div className="ab-c"><small>Total paid</small><b>{paid == null ? '…' : `৳${Math.round(paid).toLocaleString('en-IN')}`}</b></div><div className="ab-c"><small>Last seen</small><b>{seen(c.last_seen_at)}</b></div></div>
      <div className="ab-c abp-uses">
        <h3>What he uses</h3>
        {rows.map(([k, n, v, cls]) => <button type="button" key={k} className="abp-u" onClick={() => onGo?.(k === 'WEBSITE' && !channels ? 'Overview' : GO[k])}><span><b>{k}</b><small>{n}</small></span><strong className={cls}>{v}</strong><ChevronRight size={16} /></button>)}
      </div>
      <div className="ab-c">
        <h3>Came from<span>{msg || (src ? '' : 'not known · tap to choose')}</span></h3>
        <div className="abp-from">{PLACES.map(([k, n]) => <button key={k} type="button" aria-pressed={src === k} className={src === k ? 'on' : ''} onClick={() => void set(k)}><PlaceLogo k={k} size={28} />{n}</button>)}</div>
      </div>
    </div>
  );
};
