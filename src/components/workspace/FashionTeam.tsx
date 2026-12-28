/**
 * 🔒 Dec 28 2026 23:25 (owner): TEAM of MY ROSE FASHION, its own bar. Seven places: 4 owners with full access (number 1 = the MAIN Gmail, nobody can take it out;
 * only the MAIN Gmail adds or takes out the other three), one manager, one moderator, one support (every owner may add or take them out).
 * The database asks who is asking (fashion_owner_*, fashion_staff_*). An owner counts only with "Continue with Google". Own file (was FashionOwners.tsx).
 */
import React, { useCallback, useEffect, useState } from 'react';
import { Plus } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import './dash/mixHome.css';
import './fashion-net.css';
import './fashion-cards.css';

type P = { email: string; name: string; main?: boolean; came: boolean; role?: string };
type List = { list: P[]; staff?: P[]; me: string; me_main: boolean; no_main: boolean; admin: boolean; max: number };
const ROLE: Array<[string, string, string]> = [['manager', 'Manager', 'orders · products · design · chat'], ['moderator', 'Moderator', 'products · reviews'], ['support', 'Support', 'chat · sees orders']];

export const FashionTeam: React.FC = () => {
  const [o, setO] = useState<List | null>(null), [err, setErr] = useState(''), [open, setOpen] = useState(''), [mail, setMail] = useState(''), [name, setName] = useState(''), [busy, setBusy] = useState(false);
  const load = useCallback(async () => { const { data, error } = await supabase.rpc('fashion_owners_list'); if (error) setErr(error.message); else setO(data as List); }, []);
  useEffect(() => { void load(); }, [load]);
  if (!o) return <div className="mx fnx"><section className="c"><p className="em">{err || 'Loading…'}</p></section></div>;
  const call = async (fn: string, a: Record<string, string>) => { setBusy(true); setErr(''); const { error } = await supabase.rpc(fn, a); setBusy(false); if (error) return setErr(error.message); setMail(''); setName(''); setOpen(''); await load(); };
  const show = (k: string) => { setOpen(open === k ? '' : k); setErr(''); setMail(''); setName(''); };
  const add = () => void (open.startsWith('own') ? call(o.no_main ? 'fashion_owner_main' : 'fashion_owner_add', { p_email: mail, p_name: name }) : call('fashion_staff_add', { p_role: open, p_email: mail, p_name: name }));
  const out = (p: P, fn: string) => { if (window.confirm(`Take ${p.email} out? This Gmail can no longer open this admin.`)) void call(fn, { p_email: p.email }); };
  const slot = (n: number, k: string, title: string, sub: string, p: P | undefined, mayAdd: boolean, mayOut: boolean, fn: string) => (
    <React.Fragment key={k}><div className="it tm" data-testid={`tm-${k}`}><span className="av" aria-hidden="true">{n}</span><div className="tx">{p ? p.name || p.email.split('@')[0] : title}<span>{p ? p.email : sub}</span>{p && <span>{title}{p.came ? '' : ' · not logged in yet'}</span>}</div>
      {p ? mayOut && <button type="button" className="bt" disabled={busy} onClick={() => out(p, fn)}>Remove</button> : mayAdd && <button type="button" className="bt p" disabled={busy} onClick={() => show(k)} aria-expanded={open === k}><Plus size={15} style={{ display: 'inline', verticalAlign: '-3px' }} /> Add</button>}</div>
      {open === k && !p && <div className="fm ow"><input value={name} onChange={(e) => setName(e.target.value.slice(0, 60))} placeholder="Name" aria-label="Name" /><input type="email" autoCapitalize="none" autoComplete="off" value={mail} onChange={(e) => setMail(e.target.value.trim().toLowerCase())} placeholder="name@gmail.com" aria-label="Gmail" data-testid="tm-mail" /><button type="button" className="bt p xl" disabled={busy || !/^[^\s@]+@gmail\.com$/.test(mail)} onClick={add} data-testid="tm-save">Give access</button>{err && <p className="er" role="alert" style={{ gridColumn: '1/-1', padding: 0 }}>{err}</p>}</div>}</React.Fragment>);
  const staff = o.staff || [];
  return (
    <div className="mx fnx" data-testid="fashion-team">
      <div className="hd"><div><h2>Team</h2><p>{o.list.length + staff.length} of {o.staff ? 7 : 4}</p></div></div>
      {err && !open && <p className="er" role="alert" style={{ padding: '0 4px' }}>{err}</p>}
      <section className="c"><div className="h"><h3>Owners</h3><small>full access</small></div>
        {Array.from({ length: Math.max(4, o.list.length) }, (_, i) => { const p = o.list[i]; return slot(i + 1, `own${i}`, i === 0 ? 'Main owner' : 'Owner', i === 0 ? 'main Gmail' : 'empty', p, i === o.list.length && (o.no_main ? o.admin : o.me_main), o.me_main && !p?.main, 'fashion_owner_remove'); })}
        <p className="em">মেইন Gmail কেউ বাদ দিতে পারে না। বাকি মালিক যোগ করা বা বাদ দেওয়া শুধু মেইন Gmail থেকে হয়।</p></section>
      {o.staff && <section className="c"><div className="h"><h3>Staff</h3></div>
        {ROLE.map(([k, t, s], i) => slot(5 + i, k, t, s, staff.find((x) => x.role === k), true, true, 'fashion_staff_remove'))}
        <p className="em">এই তিনজনকে যেকোনো মালিক যোগ বা বাদ দিতে পারে। সবাই ঢুকবে myrosebd.com/fashion-admin থেকে, Google দিয়ে।</p></section>}
    </div>
  );
};
