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
import { useBackHandler } from '../../lib/backStack';
import { useVoiceOff, VoiceOffBox, VoiceTag } from '../workspace/InboxVoice'; // 🔒 Dec 30 2026 12:47 (owner OK): VOICE OFF + UNBLOCK on a website chat
import { MiraLearned, useTaught } from '../workspace/MiraLearned'; // 🔒 Dec 30 2026 16:02 (owner OK): what MIRA learned from the owner's answers
import { Brain } from 'lucide-react';
import { MiraCalls, newMiraCalls } from './MiraCalls'; // 🔒 Dec 27 2026 (owner OK): CALLS from myrosebd.com/call

type Row = { storeId?: string; visitor?: string; id: string; business_id: string; channel: string; direction: string; body: string; customer_name: string | null; sender_id: string | null; status: string | null; created_at: string; page_id: string | null };
type Conv = { key: string; ch: string; biz: string; name: string; msgs: Row[]; last: Row; lastIn: Row | null; fresh: number };

// Dec 22 2026 13:27 (owner): his order — Messenger · WhatsApp · Instagram · Facebook · TikTok · Gmail
const CH: Array<[string, string, string]> = [
  ['messenger', 'Messenger', ''], ['whatsapp', 'WhatsApp', ''], ['instagram', 'Instagram', 'after Meta OK'],
  ['facebook_comment', 'Facebook', ''], ['tiktok', 'TikTok', 'coming'], ['email', 'Gmail', 'forward needed'],
  ['website', 'Website chat', ''],
];
type Cust = { orders?: Array<{ no: number; at: string; total: number; status: string; items: string }>; viewed?: Array<{ name: string; times: number }> } | null;
const COL = ['#2563eb', '#ea580c', '#7c3aed', '#0d9488', '#db2777', '#16a34a', '#ca8a04'];
const bnDigits = (s: string) => s.replace(/[০-৯]/g, (d) => String('০১২৩৪৫৬৭৮৯'.indexOf(d)));
const phoneOf = (t: string) => (bnDigits(t).replace(/[\s-]/g, '').match(/(?:\+?88)?01[3-9]\d{8}/) || [''])[0].replace(/^\+?88/, '');
const when = (s: string) => {
  const d = new Date(s);
  return d.toDateString() === new Date().toDateString() ? d.toLocaleTimeString('en-GB', { hour: 'numeric', minute: '2-digit' }) : `${d.getDate()} ${d.toLocaleString('en-GB', { month: 'short' })}`;
};

/** Dec 22 2026 14:08 (owner: "এম আর রিয়েল দুইটাই যেন এক রকম"): the SAME page in the shops' INBOX and ROSE — with
 *  businessId it shows only that business (the owner's view); extra = its website chats; top = CONNECT / YES-NO above. */
export const AdminInboxHub: React.FC<{ businessId?: string; extra?: Row[]; top?: React.ReactNode; admin?: boolean; shops?: string[] }> = ({ businessId, extra, top, admin = false, shops }) => {
  const [rows, setRows] = useState<Row[] | null>(null);
  const [biz, setBiz] = useState<Record<string, string>>({});
  const [owners, setOwners] = useState<Record<string, string>>({});
  const [cust, setCust] = useState<Cust>(null);
  const [ch, setCh] = useState('');
  const [sel, setSel] = useState('');
  const [wide, setWide] = useState(false);
  const box = useRef<HTMLDivElement | null>(null);
  const shopIds = [...new Set((extra || []).map((x) => x.storeId || '').filter(Boolean))].sort();
  const vo = useVoiceOff(shopIds), taught = useTaught(shops || shopIds), learnedHere = (shops || shopIds).length > 0;
  // 🔒 Dec 27 2026 (owner OK, MIRA-call-mockup): the main admin's own INBOX has CALLS too (myrosebd.com/call); shops do not see it
  const mine = !businessId, [callsNew, setCallsNew] = useState(0);
  useEffect(() => { if (mine) void newMiraCalls().then(setCallsNew).catch(() => undefined); }, [mine, ch]);

  const load = useCallback(async () => {
    const [{ data: m }, { data: b }] = await Promise.all([
      (businessId
        ? supabase.from('business_messages').select('id,business_id,channel,direction,body,customer_name,sender_id,status,created_at,page_id').eq('business_id', businessId)
        : supabase.from('business_messages').select('id,business_id,channel,direction,body,customer_name,sender_id,status,created_at,page_id'))
        .in('channel', [...CH.map((c) => c[0]), 'youtube']).order('created_at', { ascending: false }).limit(800),
      (businessId ? supabase.from('businesses').select('id,name,owner_id').eq('id', businessId) : supabase.from('businesses').select('id,name,owner_id')),
    ]);
    setRows((m as Row[]) || []);
    const bl = (b as Array<{ id: string; name: string; owner_id: string }>) || [];
    setBiz(Object.fromEntries(bl.map((x) => [x.id, x.name])));
    setOwners(Object.fromEntries(bl.map((x) => [x.id, x.owner_id])));
  }, [businessId]);
  useEffect(() => { void load(); }, [load]);
  useEffect(() => {
    const c = supabase.channel('admin-inbox-hub-' + (businessId || 'all')).on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'business_messages', ...(businessId ? { filter: `business_id=eq.${businessId}` } : {}) }, () => void load()).subscribe();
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
    for (const r of [...(rows || []), ...(extra || [])].sort((a, b) => a.created_at.localeCompare(b.created_at))) {
      const who = r.sender_id || r.customer_name || r.id;
      const key = `${r.business_id}|${r.channel}|${who}`;
      let c = map.get(key);
      if (!c) { c = { key, ch: r.channel, biz: r.business_id, name: r.customer_name || 'Customer', msgs: [], last: r, lastIn: null, fresh: 0 }; map.set(key, c); }
      c.msgs.push(r); c.last = r;
      if (r.direction === 'in') { c.lastIn = r; if (r.customer_name) c.name = r.customer_name; if (r.status === 'new') c.fresh++; }
    }
    return [...map.values()].filter((c) => c.lastIn).sort((a, b) => b.last.created_at.localeCompare(a.last.created_at));
  }, [rows, extra]);
  const newOf = (k: string) => convs.filter((c) => k === 'all' || c.ch === k).reduce((a, c) => a + c.fresh, 0);
  const list = convs.filter((c) => ch === 'all' || c.ch === ch).sort((a, b) => (b.fresh > 0 ? 1 : 0) - (a.fresh > 0 ? 1 : 0) || b.last.created_at.localeCompare(a.last.created_at));
  const cur = convs.find((c) => c.key === sel) || null;

  // phone Back and the admin's on-screen Back = one step back (lib/backStack; prio above the admin page's 5)
  const step = sel ? 3 : ch ? 2 : 1;
  const goCh = (k: string) => { setCh(k); setSel(''); };
  const goSel = (k: string) => setSel(k);
  const back = () => { if (sel) setSel(''); else setCh(''); };
  useEffect(() => { if (wide && !ch) setCh('all'); }, [wide, ch]); // PC opens on ALL
  useBackHandler(!wide && step > 1, back, 9);

  const line = 'border-slate-200 dark:border-white/10';
  const sub = 'text-slate-500 dark:text-slate-400';
  const card = `border ${line} bg-white text-slate-900 dark:bg-[#0b0f17] dark:text-slate-100`;
  const nw = 'shrink-0 bg-red-100 px-1.5 py-0.5 text-[10px] font-extrabold text-red-700 dark:bg-red-500/20 dark:text-red-300';
  const total = (k: string) => convs.filter((c) => k === 'all' || c.ch === k).reduce((a, c) => a + c.msgs.filter((m) => m.direction === 'in').length, 0);

  if (!rows) return <div className="grid h-24 place-items-center"><Loader2 className="h-5 w-5 animate-spin text-teal-500" /></div>;

  // DASHBOARD — how many messages came from each place
  const kpis = (
    <div className={`grid gap-2 ${wide ? 'grid-cols-7' : 'grid-cols-2'}`} data-testid="aih-kpis">
      {[['all', 'ALL MESSAGES', ''] as [string, string, string], ...CH].map(([k, t2, note]) => (
        <button key={k} type="button" onClick={() => goCh(k)} className={`${card} px-3 py-2.5 text-left`}>
          <span className={`flex items-center gap-1.5 text-[11.5px] ${sub}`}>{k !== 'all' && <BrandLogo k={k} size={16} />}{t2}</span>
          <b className="block text-[24px] leading-tight">{total(k)}</b>
          {newOf(k) > 0 ? <span className="text-[11px] font-extrabold text-red-600 dark:text-red-400">{newOf(k)} NEW</span> : <span className={`text-[11px] ${sub}`}>{total(k) ? 'no new' : note || '—'}</span>}
        </button>
      ))}
    </div>
  );

  // PC: one row of channel buttons with logos
  const tabs = (
    <div className={`grid grid-cols-7 ${card}`} data-testid="aih-tabs">
      {[['all', 'ALL', ''] as [string, string, string], ...CH].map(([k, t2]) => (
        <button key={k} type="button" onClick={() => goCh(k)} data-testid={`aih-ch-${k}`}
          className={`flex items-center gap-2 border-r px-3 py-2.5 text-[13.5px] font-bold last:border-r-0 ${line} ${ch === k ? 'bg-violet-50 shadow-[inset_0_-3px_0_#7c3aed] dark:bg-violet-500/10' : ''}`}>
          {k === 'all' ? <span>≡</span> : <BrandLogo k={k} size={24} />}{t2}{newOf(k) > 0 && <span className={`ml-auto ${nw}`}>{newOf(k)}</span>}
        </button>
      ))}
      {mine && (
        <button type="button" onClick={() => goCh('calls')} data-testid="aih-ch-calls"
          className={`flex items-center gap-2 px-3 py-2.5 text-[13.5px] font-bold ${ch === 'calls' ? 'bg-violet-50 shadow-[inset_0_-3px_0_#7c3aed] dark:bg-violet-500/10' : ''}`}>
          <Phone className="h-5 w-5 text-teal-600 dark:text-teal-300" />CALLS{callsNew > 0 && <span className={`ml-auto ${nw}`}>{callsNew}</span>}
        </button>
      )}
      {learnedHere && (
        <button type="button" onClick={() => goCh('learned')} data-testid="aih-ch-learned"
          className={`col-span-7 flex items-center gap-2 border-t px-3 py-2.5 text-[13.5px] font-bold ${line} ${ch === 'learned' ? 'bg-violet-50 shadow-[inset_0_-3px_0_#7c3aed] dark:bg-violet-500/10' : ''}`}>
          <Brain className="h-5 w-5 text-rose-600 dark:text-rose-400" />MIRA LEARNED · {taught.rows.length}
        </button>
      )}
    </div>
  );

  // phone step 1: the channel bars
  const channels = (
    <div className={card} data-testid="aih-channels">
      {CH.map(([k, t2, note], i) => {
        const n = newOf(k), all = convs.filter((c) => c.ch === k).length;
        return (
          <button key={k} type="button" onClick={() => goCh(k)} data-testid={`aih-bar-${k}`}
            className={`flex w-full items-center gap-2.5 border-b px-3 py-2.5 text-left last:border-b-0 ${line}`}>
            <span className={`w-8 text-[10.5px] ${sub}`}>2.4.{i + 1}</span>
            <BrandLogo k={k} size={22} />
            <span className="min-w-0 flex-1"><span className="block text-[13.5px] font-bold">{t2}</span><span className={`block text-[11px] ${sub}`}>{all ? `${all} customers` : note || 'no messages yet'}</span></span>
            {n > 0 && <span className={nw}>{n} NEW</span>}
            <span className={sub}>›</span>
          </button>
        );
      })}
      {mine && (
        <button type="button" onClick={() => goCh('calls')} data-testid="aih-bar-calls" className={`flex w-full items-center gap-2.5 border-t px-3 py-2.5 text-left ${line}`}>
          <span className={`w-8 text-[10.5px] ${sub}`}>2.4.{CH.length + 1}</span>
          <Phone className="h-[22px] w-[22px] text-teal-600 dark:text-teal-300" />
          <span className="min-w-0 flex-1"><span className="block text-[13.5px] font-bold">CALLS</span><span className={`block text-[11px] ${sub}`}>talks with MIRA on the website</span></span>
          {callsNew > 0 && <span className={nw}>{callsNew} CALL BACK</span>}
          <span className={sub}>›</span>
        </button>
      )}
      {learnedHere && (
        <button type="button" onClick={() => goCh('learned')} data-testid="aih-bar-learned" className={`flex w-full items-center gap-2.5 border-t px-3 py-2.5 text-left ${line}`}>
          <span className={`w-8 text-[10.5px] ${sub}`}>2.4.{CH.length + (mine ? 2 : 1)}</span>
          <Brain className="h-[22px] w-[22px] text-rose-600 dark:text-rose-400" />
          <span className="min-w-0 flex-1"><span className="block text-[13.5px] font-bold">MIRA LEARNED</span><span className={`block text-[11px] ${sub}`}>{taught.rows.length ? `${taught.rows.length} from your own answers` : 'from your own answers'}</span></span>
          <span className={sub}>›</span>
        </button>
      )}
    </div>
  );

  const people = (
    <div className={card} data-testid="aih-list">
      <div className={`flex items-center gap-2 border-b px-3 py-2 ${line}`}>
        {!wide && <button type="button" onClick={back} className="text-[13px] font-extrabold text-rose-600">‹ Back</button>}
        <b className={wide ? 'text-[13px]' : 'mx-auto text-[13px]'}>{ch === 'all' ? 'ALL' : CH.find((c) => c[0] === ch)?.[1]} · {newOf(ch)} NEW · newest first</b>
      </div>
      {!list.length && <p className={`p-3 text-[12.5px] ${sub}`}>{CH.find((c) => c[0] === ch)?.[2] === 'coming' ? 'TikTok-এর মেসেজ আনার ব্যবস্থা এখনো নেই।' : 'এখানে এখনো কোনো মেসেজ নেই।'}</p>}
      <div className={wide ? 'max-h-[calc(100dvh-330px)] overflow-y-auto' : ''}>
        {list.map((c, i) => (
          <button key={c.key} type="button" onClick={() => goSel(c.key)} className={`flex w-full items-center gap-2.5 border-b px-3 py-2.5 text-left ${line} ${sel === c.key ? 'bg-violet-50 dark:bg-violet-500/10' : ''}`}>
            <span className="relative grid h-10 w-10 shrink-0 place-items-center rounded-full text-[14px] font-bold text-white" style={{ background: COL[i % COL.length] }}>
              {c.name.trim()[0]?.toUpperCase() || '?'}<span className="absolute -bottom-0.5 -right-0.5"><BrandLogo k={c.ch} size={15} /></span>
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-[13.5px] font-bold">{c.name} {!businessId && <span className={`font-normal ${sub}`}>· {biz[c.biz] || 'shop'}</span>}</span>
              {(() => { const ph = phoneOf(c.msgs.map((m) => m.body).join(' ') + ' ' + c.name); return ph ? <span className="block text-[11px] font-bold text-green-700 dark:text-green-400">📞 {ph}</span> : null; })()}<span className={`block truncate font-['Hind_Siliguri'] text-[12px] ${sub}`}>{(c.lastIn?.body || '').slice(0, 80)}</span>
            </span>
            <span className="flex shrink-0 flex-col items-end gap-1"><span className={`text-[10.5px] ${sub}`}>{when(c.last.created_at)}</span>{c.fresh > 0 && <span className={nw}>{c.fresh}</span>}<VoiceTag off={vo.of(c.lastIn)} /></span>
          </button>
        ))}
      </div>
    </div>
  );

  const chat = cur && (() => {
    const phone = phoneOf(cur.msgs.map((m) => m.body).join(' ') + ' ' + (cur.name || ''));
    // where else this person wrote (same Meta id or same name, same shop)
    const mine = convs.filter((x) => x.biz === cur.biz && (x.key === cur.key || (cur.last.sender_id && x.msgs.some((m) => m.sender_id === cur.last.sender_id)) || x.name === cur.name));
    const orders = cust?.orders || [];
    const bought = orders.filter((o) => !/cancel|return/i.test(o.status)).reduce((a, o) => a + Number(o.total), 0);
    const first = mine.reduce((a, x) => (x.msgs[0].created_at < a ? x.msgs[0].created_at : a), cur.msgs[0].created_at);
    const openUrl = cur.ch === 'whatsapp' ? (phone ? `https://wa.me/88${phone}` : 'https://web.whatsapp.com/') : cur.ch === 'email' ? '' : 'https://business.facebook.com/latest/inbox';
    const head = (
      <div className={`flex flex-wrap items-center gap-3 border-b px-3 py-3 ${line}`}>
        {!wide && <button type="button" onClick={back} className="text-[14px] font-extrabold text-rose-600">‹</button>}
        <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-blue-600 text-[18px] font-bold text-white">{cur.name.trim()[0]?.toUpperCase() || '?'}</span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-[16px] font-bold">{cur.name} <span className={`text-[12px] font-normal ${sub}`}>· {biz[cur.biz] || ''}</span></span>
          <span className={`block text-[11.5px] ${sub}`}>📞 {phone || 'ফোন নম্বর এখনো জানা নেই'}</span>
          <span className="mt-1 flex flex-wrap gap-1.5">{mine.map((x) => (
            <span key={x.key} className={`flex items-center gap-1 border px-1.5 py-0.5 text-[11px] ${line}`}><BrandLogo k={x.ch} size={14} />{CH.find((c) => c[0] === x.ch)?.[1] || x.ch} · {x.msgs.filter((m) => m.direction === 'in').length}</span>
          ))}</span>
        </span>
        {phone && <a href={`tel:${phone}`} className="flex items-center gap-1 border border-green-600 px-3 py-1.5 text-[12px] font-extrabold text-green-700 dark:text-green-400"><Phone className="h-3.5 w-3.5" />CALL</a>}
        {phone && <a href={`https://wa.me/88${phone}`} target="_blank" rel="noopener noreferrer" className="border border-green-600 px-3 py-1.5 text-[12px] font-extrabold text-green-700 dark:text-green-400">WhatsApp</a>}
        {openUrl && <a href={openUrl} target="_blank" rel="noopener noreferrer" className={`border px-3 py-1.5 text-[12px] font-extrabold ${line}`}>OPEN ↗</a>}
      </div>
    );
    const stats = (
      <div className={`grid grid-cols-4 border-b ${line}`}>
        {[['ORDERS', String(orders.length)], ['BOUGHT', `৳${bought.toLocaleString('en-IN')}`], ['FIRST MESSAGE', when(first)], ['SHOP', biz[cur.biz] || '—']].map(([a, b2]) => (
          <div key={a} className={`border-r px-3 py-2 last:border-r-0 ${line}`}><p className={`text-[10.5px] ${sub}`}>{a}</p><b className="block truncate text-[15px]">{b2}</b></div>
        ))}
      </div>
    );
    const talk = (
      <div className={`space-y-2 overflow-y-auto px-3 py-3 ${wide ? 'max-h-[calc(100dvh-560px)] min-h-[200px]' : 'max-h-[50vh]'}`}>
        {cur.msgs.map((m) => (
          <div key={m.id} className={`max-w-[75%] px-3 py-2 font-['Hind_Siliguri'] text-[13.5px] leading-snug ${m.direction === 'in' ? 'bg-slate-100 text-slate-900 dark:bg-white/10 dark:text-slate-100' : 'ml-auto bg-violet-600 text-white'}`}>
            <span className="whitespace-pre-wrap break-words">{m.body}</span>
            <span className={`mt-0.5 block text-[10px] ${m.direction === 'in' ? sub : 'text-right text-violet-100'}`}>{CH.find((c) => c[0] === m.channel)?.[1] || m.channel} · {m.direction === 'in' ? '' : 'MIRA / you · '}{when(m.created_at)}</span>
          </div>
        ))}
      </div>
    );
    const side = (
      <div className="space-y-3 px-3 py-3 text-[12.5px]">
        <div><p className={`mb-1 text-[11px] font-bold tracking-wider ${sub}`}>WHERE THEY WROTE</p>{mine.map((x) => <p key={x.key}>{CH.find((c) => c[0] === x.ch)?.[1] || x.ch} — {x.msgs.filter((m) => m.direction === 'in').length} messages</p>)}</div>
        <div><p className={`mb-1 text-[11px] font-bold tracking-wider ${sub}`}>LOOKED AT ON WEBSITE</p>{cust?.viewed?.length ? cust.viewed.slice(0, 6).map((v) => <p key={v.name}>👀 {v.name}{v.times > 1 ? ` ×${v.times}` : ''}</p>) : <p className={sub}>— nothing yet</p>}</div>
        <div><p className={`mb-1 text-[11px] font-bold tracking-wider ${sub}`}>ORDERS</p>{orders.length ? orders.slice(0, 6).map((o) => <p key={o.no}>🛒 #{o.no} · ৳{Number(o.total).toLocaleString('en-IN')} · {o.status}</p>) : <p className={sub}>— none</p>}</div>
      </div>
    );
    return (
      <div className={card} data-testid="aih-chat">
        {head}<VoiceOffBox off={vo.of(cur.lastIn)} onDone={() => void vo.load()} />{stats}
        {wide ? <div className="grid" style={{ gridTemplateColumns: 'minmax(0,1fr) 280px' }}><div className={`border-r ${line}`}>{talk}</div>{side}</div> : <>{talk}<details className={`border-t ${line}`}><summary className={`cursor-pointer px-3 py-2 text-[12px] font-bold ${sub}`}>MORE ABOUT THIS CUSTOMER</summary>{side}</details></>}
        {cur.lastIn && <div className={`border-t ${line}`}><MiraDraft key={cur.lastIn.id} m={cur.lastIn} canSend={!(admin && businessId)} bare /></div>}
      </div>
    );
  })();

  if (ch === 'learned') {
    return (
      <div ref={box} className="space-y-3" data-testid="admin-inbox-hub">
        {wide ? tabs : <button type="button" onClick={back} className="text-[13px] font-extrabold text-rose-600">‹ Back</button>}
        <MiraLearned rows={taught.rows} onDone={() => void taught.load()} />
      </div>
    );
  }

  if (ch === 'calls') {
    return (
      <div ref={box} className="space-y-3" data-testid="admin-inbox-hub">
        {wide ? tabs : <button type="button" onClick={back} className="text-[13px] font-extrabold text-rose-600">‹ Back</button>}
        <MiraCalls />
      </div>
    );
  }

  if (wide) {
    return (
      <div ref={box} className="space-y-3" data-testid="admin-inbox-hub">
        {top}{kpis}{tabs}
        <div className="grid items-start gap-3" style={{ gridTemplateColumns: '360px minmax(0,1fr)' }}>
          {ch ? people : <div className={`${card} p-3 text-[12.5px] ${sub}`}>উপর থেকে একটা চ্যানেল বাছুন।</div>}
          {chat || <div className={`${card} p-4 text-[12.5px] ${sub}`}>{ch ? 'বাম থেকে একজন কাস্টমার বাছুন — তাঁর সব তথ্য, কথোপকথন আর উত্তর এখানে দেখাবে।' : ''}</div>}
        </div>
      </div>
    );
  }
  return <div ref={box} className="space-y-2" data-testid="admin-inbox-hub">{step === 1 ? <>{top}{kpis}{channels}</> : step === 2 ? people : chat}</div>;
};
