/**
 * 🔒 Dec 22 2026 (owner OK on mockups admin_inbox_tree + phone/PC): Admin › 2.4 INBOX, one place for every shop's messages.
 * Step 1: channel bars (official logos) with NEW counts · step 2: who wrote on that channel (newest first, shop name) ·
 * step 3: the customer — name, phone (if they ever wrote one) with CALL / WhatsApp, the whole talk as bubbles, MIRA's
 * reply and SEND right here (MiraDraft → fb-webhook inbox_reply; the server only sends from the caller's own page).
 * Phone: one step per screen, on-screen ‹ and the phone's Back go one step back. PC (≥ 900 px): the three side by side.
 * Light = white inside white, dark = dark inside dark (Tailwind dark: under .adm-light rules). Looking never marks seen.
 * Own file.
 */
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Loader2, Phone } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { BrandLogo } from '../brand/BrandLogo';
import { MiraDraft } from '../workspace/InboxExtras';

type Row = { id: string; business_id: string; channel: string; direction: string; body: string; customer_name: string | null; sender_id: string | null; status: string | null; created_at: string; page_id: string | null };
type Conv = { key: string; ch: string; biz: string; name: string; msgs: Row[]; last: Row; lastIn: Row | null; fresh: number };

const CH: Array<[string, string, string]> = [
  ['messenger', 'Messenger', ''], ['whatsapp', 'WhatsApp', ''], ['facebook_comment', 'Facebook comments', ''],
  ['instagram', 'Instagram', 'after Meta OK'], ['youtube', 'YouTube', ''], ['email', 'Email', 'forward needed'],
];
const COL = ['#2563eb', '#ea580c', '#7c3aed', '#0d9488', '#db2777', '#16a34a', '#ca8a04'];
const bnDigits = (s: string) => s.replace(/[০-৯]/g, (d) => String('০১২৩৪৫৬৭৮৯'.indexOf(d)));
const phoneOf = (t: string) => (bnDigits(t).replace(/[\s-]/g, '').match(/(?:\+?88)?01[3-9]\d{8}/) || [''])[0].replace(/^\+?88/, '');
const when = (s: string) => {
  const d = new Date(s);
  return d.toDateString() === new Date().toDateString() ? d.toLocaleTimeString('en-GB', { hour: 'numeric', minute: '2-digit' }) : `${d.getDate()} ${d.toLocaleString('en-GB', { month: 'short' })}`;
};

export const AdminInboxHub: React.FC = () => {
  const [rows, setRows] = useState<Row[] | null>(null);
  const [biz, setBiz] = useState<Record<string, string>>({});
  const [ch, setCh] = useState('');
  const [sel, setSel] = useState('');
  const [wide, setWide] = useState(false);
  const box = useRef<HTMLDivElement | null>(null);

  const load = useCallback(async () => {
    const [{ data: m }, { data: b }] = await Promise.all([
      supabase.from('business_messages').select('id,business_id,channel,direction,body,customer_name,sender_id,status,created_at,page_id')
        .in('channel', CH.map((c) => c[0])).order('created_at', { ascending: false }).limit(800),
      supabase.from('businesses').select('id,name'),
    ]);
    setRows((m as Row[]) || []);
    setBiz(Object.fromEntries(((b as Array<{ id: string; name: string }>) || []).map((x) => [x.id, x.name])));
  }, []);
  useEffect(() => { void load(); }, [load]);
  useEffect(() => {
    const c = supabase.channel('admin-inbox-hub').on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'business_messages' }, () => void load()).subscribe();
    return () => { void supabase.removeChannel(c); };
  }, [load]);
  useEffect(() => {
    const el = box.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(([e]) => setWide(e.contentRect.width >= 900));
    ro.observe(el);
    return () => ro.disconnect();
  }, [rows]);

  const convs = useMemo(() => {
    const map = new Map<string, Conv>();
    for (const r of [...(rows || [])].reverse()) {
      const who = r.sender_id || r.customer_name || r.id;
      const key = `${r.business_id}|${r.channel}|${who}`;
      let c = map.get(key);
      if (!c) { c = { key, ch: r.channel, biz: r.business_id, name: r.customer_name || 'Customer', msgs: [], last: r, lastIn: null, fresh: 0 }; map.set(key, c); }
      c.msgs.push(r); c.last = r;
      if (r.direction === 'in') { c.lastIn = r; if (r.customer_name) c.name = r.customer_name; if (r.status === 'new') c.fresh++; }
    }
    return [...map.values()].filter((c) => c.lastIn).sort((a, b) => b.last.created_at.localeCompare(a.last.created_at));
  }, [rows]);
  const newOf = (k: string) => convs.filter((c) => c.ch === k).reduce((a, c) => a + c.fresh, 0);
  const list = convs.filter((c) => c.ch === ch).sort((a, b) => (b.fresh > 0 ? 1 : 0) - (a.fresh > 0 ? 1 : 0) || b.last.created_at.localeCompare(a.last.created_at));
  const cur = convs.find((c) => c.key === sel) || null;

  // phone Back = one step back (owner rule: back returns to the exact page it came from)
  const step = sel ? 3 : ch ? 2 : 1;
  const stepRef = useRef(step);
  stepRef.current = step;
  const goCh = (k: string) => { setCh(k); setSel(''); if (!wide) try { history.pushState({ aih: 2 }, ''); } catch { /* ignore */ } };
  const goSel = (k: string) => { setSel(k); if (!wide) try { history.pushState({ aih: 3 }, ''); } catch { /* ignore */ } };
  useEffect(() => {
    const on = () => { if (stepRef.current === 3) setSel(''); else if (stepRef.current === 2) setCh(''); };
    window.addEventListener('popstate', on);
    return () => window.removeEventListener('popstate', on);
  }, []);
  const back = () => { try { history.back(); } catch { if (sel) setSel(''); else setCh(''); } };

  const line = 'border-slate-200 dark:border-white/10';
  const sub = 'text-slate-500 dark:text-slate-400';
  const card = `border ${line} bg-white text-slate-900 dark:bg-[#0b0f17] dark:text-slate-100`;
  const nw = 'shrink-0 bg-red-100 px-1.5 py-0.5 text-[10px] font-extrabold text-red-700 dark:bg-red-500/20 dark:text-red-300';

  if (!rows) return <div className="grid h-24 place-items-center"><Loader2 className="h-5 w-5 animate-spin text-teal-500" /></div>;

  const channels = (
    <div className={card} data-testid="aih-channels">
      {CH.map(([k, t, note], i) => {
        const n = newOf(k), all = convs.filter((c) => c.ch === k).length;
        return (
          <button key={k} type="button" onClick={() => goCh(k)} data-testid={`aih-ch-${k}`}
            className={`flex w-full items-center gap-2.5 border-b px-3 py-2.5 text-left last:border-b-0 ${line} ${ch === k ? 'bg-violet-50 dark:bg-violet-500/10' : ''}`}>
            <span className={`w-8 text-[10.5px] ${sub}`}>2.4.{i + 1}</span>
            <BrandLogo k={k} size={22} />
            <span className="min-w-0 flex-1"><span className="block text-[13.5px] font-bold">{t}</span><span className={`block text-[11px] ${sub}`}>{all ? `${all} customers` : note || 'no messages yet'}</span></span>
            {n > 0 && <span className={nw}>{n} NEW</span>}
            <span className={sub}>›</span>
          </button>
        );
      })}
    </div>
  );

  const people = (
    <div className={card} data-testid="aih-list">
      <div className={`flex items-center gap-2 border-b px-3 py-2 ${line}`}>
        {!wide && <button type="button" onClick={back} className="text-[13px] font-extrabold text-rose-600">‹ Back</button>}
        <b className="mx-auto text-[13px]">{CH.find((c) => c[0] === ch)?.[1]} · {newOf(ch)} NEW</b>
      </div>
      {!list.length && <p className={`p-3 text-[12.5px] ${sub}`}>এখানে এখনো কোনো মেসেজ নেই।</p>}
      <div className={wide ? 'max-h-[calc(100dvh-260px)] overflow-y-auto' : ''}>
        {list.map((c, i) => (
          <button key={c.key} type="button" onClick={() => goSel(c.key)} className={`flex w-full items-center gap-2.5 border-b px-3 py-2 text-left ${line} ${sel === c.key ? 'bg-violet-50 dark:bg-violet-500/10' : ''}`}>
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-[13px] font-bold text-white" style={{ background: COL[i % COL.length] }}>{c.name.trim()[0]?.toUpperCase() || '?'}</span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-[13px] font-bold">{c.name} <span className={`font-normal ${sub}`}>· {biz[c.biz] || 'shop'}</span></span>
              <span className={`block truncate font-['Hind_Siliguri'] text-[12px] ${sub}`}>{(c.lastIn?.body || '').slice(0, 80)}</span>
            </span>
            <span className="flex shrink-0 flex-col items-end gap-1"><span className={`text-[10px] ${sub}`}>{when(c.last.created_at)}</span>{c.fresh > 0 && <span className={nw}>{c.fresh}</span>}</span>
          </button>
        ))}
      </div>
    </div>
  );

  const chat = cur && (() => {
    const phone = phoneOf(cur.msgs.map((m) => m.body).join(' ') + ' ' + (cur.name || ''));
    return (
      <div className={card} data-testid="aih-chat">
        <div className={`flex items-center gap-2.5 border-b px-3 py-2 ${line}`}>
          {!wide && <button type="button" onClick={back} className="text-[13px] font-extrabold text-rose-600">‹</button>}
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-blue-600 text-[15px] font-bold text-white">{cur.name.trim()[0]?.toUpperCase() || '?'}</span>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-[14px] font-bold">{cur.name} <span className={`font-normal ${sub}`}>· {biz[cur.biz] || ''}</span></span>
            <span className={`flex items-center gap-1 text-[11px] ${sub}`}><BrandLogo k={cur.ch} size={13} />{CH.find((c) => c[0] === cur.ch)?.[1]}{phone ? ` · ${phone}` : ' · ফোন নম্বর এখনো জানা নেই'}</span>
          </span>
          {phone && <a href={`tel:${phone}`} className="flex items-center gap-1 border border-green-600 px-2 py-1 text-[11px] font-extrabold text-green-700 dark:text-green-400"><Phone className="h-3 w-3" />CALL</a>}
          {phone && <a href={`https://wa.me/88${phone}`} target="_blank" rel="noopener noreferrer" className="border border-green-600 px-2 py-1 text-[11px] font-extrabold text-green-700 dark:text-green-400">WhatsApp</a>}
        </div>
        <div className={`space-y-1.5 overflow-y-auto px-3 py-2.5 ${wide ? 'max-h-[calc(100dvh-470px)] min-h-[160px]' : 'max-h-[50vh]'}`}>
          {cur.msgs.map((m) => (
            <div key={m.id} className={`max-w-[82%] px-3 py-2 font-['Hind_Siliguri'] text-[13px] leading-snug ${m.direction === 'in' ? 'bg-slate-100 text-slate-900 dark:bg-white/10 dark:text-slate-100' : 'ml-auto bg-violet-600 text-white'}`}>
              <span className="whitespace-pre-wrap break-words">{m.body}</span>
              <span className={`mt-0.5 block text-[9.5px] ${m.direction === 'in' ? sub : 'text-violet-100'} ${m.direction === 'in' ? '' : 'text-right'}`}>{m.direction === 'in' ? '' : 'MIRA / you · '}{when(m.created_at)}</span>
            </div>
          ))}
        </div>
        {cur.lastIn && <div className={`border-t ${line}`}><MiraDraft key={cur.lastIn.id} m={cur.lastIn} canSend bare /></div>}
      </div>
    );
  })();

  if (wide) {
    return (
      <div ref={box} className="grid items-start gap-2" style={{ gridTemplateColumns: '250px 320px minmax(0,1fr)' }} data-testid="admin-inbox-hub">
        {channels}
        {ch ? people : <div className={`${card} p-3 text-[12.5px] ${sub}`}>বাম থেকে একটা চ্যানেল বাছুন।</div>}
        {chat || <div className={`${card} p-3 text-[12.5px] ${sub}`}>{ch ? 'একজন কাস্টমার বাছুন — কথোপকথন, ফোন আর উত্তর এখানে দেখাবে।' : ''}</div>}
      </div>
    );
  }
  return <div ref={box} data-testid="admin-inbox-hub">{step === 1 ? channels : step === 2 ? people : chat}</div>;
};
