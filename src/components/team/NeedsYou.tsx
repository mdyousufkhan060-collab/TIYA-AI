/**
 * 🔒 Dec 30 2026 (owner OK 21:20 on the mockup): Team › NEEDS YOU. Everything the team waits for him with: people who want a call, MIRA's questions, ARIN's ads.
 * Main admin › Team, and MY ROSE SHOP › Team for a shop's owner (only his own business, database needs_you). Own file; the rules are in lib/needsYou.ts.
 */
import React, { useCallback, useEffect, useState } from 'react';
import { type AdCard, askAd, cardKind, doAd, hidden, hide, loadAds, loadPeople, type Person, setPerson } from '../../lib/needsYou';
import '../../styles/needs-you.css';

const bn = (s: string | number) => String(s).replace(/\d/g, (d) => '০১২৩৪৫৬৭৮৯'[+d]);
export const agoBn = (iso: string, now = Date.now()): string => {
  const m = Math.max(1, Math.round((now - Date.parse(iso)) / 60000));
  return m < 60 ? `${bn(m)} মিনিট আগে` : m < 1440 ? `${bn(Math.round(m / 60))} ঘণ্টা আগে` : `${bn(Math.round(m / 1440))} দিন আগে`;
};
export const look = (a: string, c: string) => ({ '--c': c, '--t': `var(--${a})` }) as React.CSSProperties;
const CH: Record<string, string> = { messenger: 'Messenger', facebook_comment: 'Facebook comment', whatsapp: 'WhatsApp', instagram: 'Instagram', email: 'Email' };
const INBOX = 'https://business.facebook.com/latest/inbox';

export const NeedsYou: React.FC<{ onChange?: () => void }> = ({ onChange }) => {
  const [people, setPeople] = useState<Person[] | null>(null);
  const [ads, setAds] = useState<AdCard[]>([]);
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState('');
  const [note, setNote] = useState<{ t: string; undo?: string } | null>(null);
  const [q, setQ] = useState<{ ad: string; id: string; text: string; ready: boolean } | null>(null);
  const load = useCallback(async () => {
    const p = await loadPeople();
    if (!p) { setErr('Could not load. Open the page again.'); setPeople((x) => x || []); return; }
    setErr(''); setPeople(p.filter((x) => !hidden(x.k)));
  }, []);
  useEffect(() => { void load(); let on = true; void loadAds().then((a) => { if (on) setAds(a.filter((x) => !hidden(x.ad_id))); }); return () => { on = false; }; }, [load]);

  const act = async (p: Person, what: 'yes' | 'no' | 'done') => {
    setBusy(p.k); const ok = await setPerson(p.k, what); setBusy('');
    if (!ok) { setErr('Not saved. Try again.'); return; }
    setPeople((l) => (l || []).filter((x) => x.k !== p.k)); onChange?.();
    setNote(what === 'done' ? { t: `${p.name || 'এই কাস্টমার'} তালিকা থেকে সরানো হলো। তাকে কোনো মেসেজ যায়নি।`, undo: p.k }
      : { t: `${what === 'yes' ? 'YES' : 'NO'} দেওয়া হলো, MIRA এক মিনিটের মধ্যে ${p.name || 'কাস্টমার'}-কে জানিয়ে দেবে।` });
  };
  const undo = async (k: string) => { setNote(null); await setPerson(k, 'undo'); await load(); onChange?.(); };
  const later = (p: Person) => { hide(p.k, 1); setPeople((l) => (l || []).filter((x) => x.k !== p.k)); setNote({ t: 'কাল আবার দেখাব।' }); };
  const ask = async (a: AdCard) => {
    setBusy(a.ad_id); const r = await askAd(a); setBusy('');
    if (!r.ok || !r.id) { setNote({ t: String(r.message || 'এখন করা গেল না, একটু পরে চেষ্টা করুন।') }); return; }
    setQ({ ad: a.ad_id, id: String(r.id), text: String(r.question), ready: false });
    window.setTimeout(() => setQ((x) => (x && x.id === String(r.id) ? { ...x, ready: true } : x)), 2700); // he reads it first; the server refuses a faster yes
  };
  const confirm = async (a: AdCard) => {
    if (!q) return;
    setBusy(a.ad_id); const r = await doAd(q.id); setBusy(''); setQ(null); setNote({ t: r.message });
    if (r.ok) setAds((l) => l.filter((x) => x.ad_id !== a.ad_id));
  };
  const drop = (a: AdCard, days: number) => { hide(a.ad_id, days); setQ(null); setAds((l) => l.filter((x) => x.ad_id !== a.ad_id)); };
  const head = (agent: string, name: string, small: string, tag: string) => (
    <div className="ny-h"><img src={`/agents/sm/${agent}.webp`} alt="" /><div><b>{name}</b><small>{small}</small></div><span className="ny-tag">{tag}</span></div>
  );

  if (!people) return <div className="ny" data-testid="needs-you"><p className="ny-w">Loading…</p></div>;
  return (
    <div className="ny" data-testid="needs-you">
      {err && <div className="ny-note" role="alert">{err}<button type="button" onClick={() => void load()}>RETRY</button></div>}
      {note && <div className="ny-note" role="status"><span>{note.t}</span>{note.undo && <button type="button" onClick={() => void undo(note.undo!)}>UNDO</button>}</div>}
      {!err && !people.length && !ads.length && <p className="ny-w">এখন আপনার জন্য কেউ অপেক্ষায় নেই।</p>}
      <div className="ny-list">
        {ads.map((a) => (
          <div key={a.ad_id} className="ny-c" style={look('arin', '#60A5FA')}>
            {head('arin', 'ARIN', 'Facebook অ্যাড', 'AD')}
            <p className="ny-q">{q?.ad === a.ad_id ? q.text : a.name}</p>
            {q?.ad !== a.ad_id && <p className="ny-w">{a.say}</p>}
            <div className="ny-b">
              {q?.ad === a.ad_id
                ? <><button type="button" className="y" disabled={!q.ready || busy === a.ad_id} onClick={() => void confirm(a)}>CONFIRM</button><button type="button" onClick={() => setQ(null)}>BACK</button></>
                : <><button type="button" className="y" disabled={busy === a.ad_id} onClick={() => void ask(a)}>{a.do === 'pause' ? 'YES, PAUSE' : 'YES, CHANGE'}</button><button type="button" onClick={() => drop(a, 3)}>NO</button><button type="button" onClick={() => drop(a, 1)}>LATER</button></>}
            </div>
          </div>
        ))}
        {people.map((p) => {
          const call = cardKind(p) === 'call', b = busy === p.k;
          return (
            <div key={p.k} className="ny-c" style={look('mira', '#2DD4BF')}>
              {head('mira', 'MIRA', `${agoBn(p.at)} · ${CH[p.ch || ''] || 'Message'}`, call ? 'CALL' : 'YES / NO')}
              <p className="ny-q">{p.name || 'Customer'}{p.kind === 'discount' && p.pct ? ` · ${bn(p.pct)}% ছাড় চাইছেন` : ''}</p>
              {p.num && <p className="ny-n">{bn(p.num)}</p>}
              <p className="ny-w">{p.note || p.said}</p>
              {!call && <p className="ny-w">YES বা NO চাপলে MIRA কাস্টমারকে জানাবে।</p>}
              <div className="ny-b">
                {call ? <>
                  {p.num ? <a className="y" href={`tel:+88${p.num}`}>CALL</a> : <a className="y" href={INBOX} target="_blank" rel="noopener noreferrer">OPEN CHAT</a>}
                  {p.num && <a href={`https://wa.me/88${p.num}`} target="_blank" rel="noopener noreferrer">WHATSAPP</a>}
                  <button type="button" disabled={b} onClick={() => void act(p, 'done')}>DONE</button>
                  {!p.num && <button type="button" onClick={() => later(p)}>LATER</button>}
                </> : <>
                  <button type="button" className="y" disabled={b} onClick={() => void act(p, 'yes')}>YES</button>
                  <button type="button" disabled={b} onClick={() => void act(p, 'no')}>NO</button>
                  <button type="button" disabled={b} onClick={() => (p.ord ? later(p) : void act(p, 'done'))}>{p.ord ? 'LATER' : 'DONE'}</button>
                </>}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
export default NeedsYou;
