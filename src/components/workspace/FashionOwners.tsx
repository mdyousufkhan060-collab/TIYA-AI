/**
 * Dec 28 2026 18:45 (owner): OWNERS of MY ROSE FASHION. One MAIN Gmail and up to four more. Any owner can add one; only the MAIN Gmail can take
 * somebody out. The database asks who is asking (fashion_owner_*), and an owner counts only when he came in with "Continue with Google". Own file.
 */
import React, { useCallback, useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';

type Own = { email: string; name: string; main: boolean; came: boolean };
type List = { list: Own[]; me: string; me_main: boolean; no_main: boolean; admin: boolean; max: number };

export const FashionOwners: React.FC = () => {
  const [o, setO] = useState<List | null>(null), [mail, setMail] = useState(''), [name, setName] = useState(''), [err, setErr] = useState(''), [busy, setBusy] = useState(false);
  const load = useCallback(async () => { const { data, error } = await supabase.rpc('fashion_owners_list'); if (error) setErr(error.message); else setO(data as List); }, []);
  useEffect(() => { void load(); }, [load]);
  if (!o) return <section className="c"><p className="em">{err || 'Loading…'}</p></section>;
  const call = async (fn: string, a: Record<string, string>) => { setBusy(true); setErr(''); const { error } = await supabase.rpc(fn, a); setBusy(false); if (error) return setErr(error.message); setMail(''); setName(''); await load(); };
  const first = o.no_main, room = o.list.length < o.max;
  return (
    <section className="c" data-testid="fn-owner-list"><div className="h"><h3>Owners</h3><small>{o.list.length} of {o.max}</small></div>
      {first && <p className="em">আগে এক নম্বর মালিকের Gmail দিন। শুধু সে-ই অন্যদের বাদ দিতে পারবে।</p>}
      {o.list.map((x, i) => <div className="it" key={x.email}><span className="av" aria-hidden="true">{i + 1}</span><div className="tx">{x.name || x.email.split('@')[0]}{x.main ? ' · MAIN' : ''}<span>{x.email}{x.came ? '' : ' · not logged in yet'}</span></div>{o.me_main && !x.main && <button type="button" className="bt" style={{ marginLeft: 0 }} disabled={busy} onClick={() => { if (window.confirm(`Take ${x.email} out? He can no longer open this admin.`)) void call('fashion_owner_remove', { p_email: x.email }); }}>Remove</button>}</div>)}
      {err && <p className="er" role="alert" style={{ paddingTop: 10 }}>{err}</p>}
      {(first ? o.admin : room) && <div className="fm ow"><input value={name} onChange={(e) => setName(e.target.value.slice(0, 60))} placeholder="Name" aria-label="Name" /><input type="email" autoCapitalize="none" value={mail} onChange={(e) => setMail(e.target.value.trim().toLowerCase())} placeholder="name@gmail.com" aria-label="Gmail" data-testid="fn-own-mail" /><button type="button" className="bt p xl" disabled={busy || !/^[^\s@]+@gmail\.com$/.test(mail)} onClick={() => void call(first ? 'fashion_owner_main' : 'fashion_owner_add', { p_email: mail, p_name: name })} data-testid="fn-own-add">{first ? 'Set main Gmail' : 'Add owner'}</button></div>}
      {!first && <p className="em" style={{ paddingTop: 0 }}>মালিক যোগ করতে পারে সবাই, বাদ দিতে পারে শুধু MAIN Gmail। ঢুকতে হবে Continue with Google দিয়ে।</p>}
    </section>
  );
};
