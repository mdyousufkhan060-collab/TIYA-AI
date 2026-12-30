import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { startFbConnect } from '../../lib/fbConnect';
import { PostCheckReport, type PostStats } from '../workspace/PostCheckReport';

/**
 * LOCKED (owner, Nov 29 2026 11:45 PM): PAGE INBOX · LIVE (approved design, Inbox-pc-v2). Replaces PAGE VIDEO · REELS:
 * ROSE does NOT upload videos any more — the owner posts by hand. Meta tells ROSE (edge function fb-webhook) about every
 * new video / post and every customer comment. MIRA answers from the business data; a big discount, complaint, refund,
 * angry customer or anything not in the data goes to the owner (YES / NO here, by e-mail, and ROSE says it by voice).
 * Messenger and WhatsApp join the same list in step 2. The same page on phone and PC. Its own file.
 */
type Page = { page_id: string; name: string; picture: string | null };
type Msg = {
  id: string; channel: string; direction: string; body: string; customer_name: string | null; ai_generated: boolean | null;
  status: string | null; post_id: string | null; ext_id: string | null; page_id: string | null; created_at: string;
};
type Ask = { id: string; status: string; requested_percent: number | null; message: string | null; source_message_id: string | null };
type Post = {
  id: string; page_name: string | null; kind: string | null; link: string | null; post_id: string; created_at: string;
  // AUTO POST CHECK (LOCKED Dec 2 2026): filled by fb-webhook a minute after posting, numbers 24 h later
  report: any | null; checked_at: string | null; stats: PostStats | null;
};
type Rules = {
  max_discount_percent: number | null; comment_auto: boolean | null; alert_voice: boolean | null; alert_email: boolean | null;
};
type Chan = 'all' | 'facebook_comment' | 'messenger' | 'whatsapp';

const CH: Record<string, { label: string; dot: string; short: string }> = {
  facebook_comment: { label: 'Comment', dot: 'bg-[#1877f2]', short: 'f' },
  messenger: { label: 'Messenger', dot: 'bg-gradient-to-br from-purple-500 to-pink-500', short: 'm' },
  whatsapp: { label: 'WhatsApp', dot: 'bg-green-500', short: 'w' },
};
const time = (s: string) => new Date(s).toLocaleTimeString('en-GB', { hour: 'numeric', minute: '2-digit' });
const isToday = (s: string) => new Date(s).toDateString() === new Date().toDateString();

function badge(status: string | null) {
  switch (status) {
    case 'auto_replied': return { t: 'AUTO REPLIED', c: 'border-emerald-400/40 bg-emerald-400/10 text-emerald-300' };
    case 'needs_you': case 'ai_failed': return { t: 'NEEDS YOU', c: 'border-amber-400/50 bg-amber-400/10 text-amber-300' };
    case 'owner_yes': case 'owner_no': case 'owner_replied': return { t: 'DONE', c: 'border-sky-400/40 bg-sky-400/10 text-sky-300' };
    case 'no_premium': return { t: 'NO PREMIUM', c: 'border-rose-400/40 bg-rose-400/10 text-rose-300' };
    case 'waiting': return { t: 'AUTO OFF', c: 'border-slate-400/40 bg-slate-400/10 text-slate-300' };
    case 'ignored': return { t: 'SPAM', c: 'border-slate-400/40 bg-slate-400/10 text-slate-400' };
    default: return { t: 'NEW', c: 'border-pink-400/40 bg-pink-400/10 text-pink-300' };
  }
}

export const PageInbox: React.FC<{ userId: string; onOpenRules?: () => void }> = ({ userId, onOpenRules }) => {
  // Dec 6 2026 00:45 (owner: buttons cut off on the right in the PC app): three columns only when THIS panel is wide
  // enough (its own width, not the screen's) — between the PC menu and the chat it stacks and nothing is cut
  const boxRef = useRef<HTMLDivElement | null>(null);
  const [wide, setWide] = useState(false);
  useEffect(() => {
    const el = boxRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(([e]) => setWide(e.contentRect.width >= 1100));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const [bid, setBid] = useState<string | null>(null);
  const [pages, setPages] = useState<Page[]>([]);
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [asks, setAsks] = useState<Ask[]>([]);
  const [post, setPost] = useState<Post | null>(null);
  const [showReport, setShowReport] = useState(false);
  const [rules, setRules] = useState<Rules | null>(null);
  const [chan, setChan] = useState<Chan>('all');
  const [sel, setSel] = useState<string | null>(null);
  const [answer, setAnswer] = useState('');
  const [busy, setBusy] = useState('');
  const [note, setNote] = useState('');
  const [loaded, setLoaded] = useState(false);

  const load = useCallback(async () => {
    const [{ data: b }, { data: p }, { data: po }] = await Promise.all([
      supabase.rpc('my_business_id'),
      supabase.rpc('fb_my_pages'),
      supabase.from('fb_page_posts').select('id,page_name,kind,link,post_id,created_at,report,checked_at,stats').eq('user_id', userId).order('created_at', { ascending: false }).limit(1),
    ]);
    setPages((p as Page[]) || []);
    setPost(((po as Post[]) || [])[0] || null);
    const id = (b as string | null) || null;
    setBid(id);
    if (id) {
      const [{ data: m }, { data: a }, { data: r }] = await Promise.all([
        supabase.from('business_messages').select('id,channel,direction,body,customer_name,ai_generated,status,post_id,ext_id,page_id,created_at').eq('business_id', id).in('channel', ['facebook_comment', 'messenger', 'whatsapp']).order('created_at', { ascending: false }).limit(200),
        supabase.from('business_approvals').select('id,status,requested_percent,message,source_message_id').eq('business_id', id).not('source_message_id', 'is', null).order('created_at', { ascending: false }).limit(60),
        supabase.from('business_ai_settings').select('max_discount_percent,comment_auto,alert_voice,alert_email').eq('business_id', id).maybeSingle(),
      ]);
      setMsgs((m as Msg[]) || []);
      setAsks((a as Ask[]) || []);
      setRules((r as Rules) || { max_discount_percent: 0, comment_auto: true, alert_voice: true, alert_email: true });
    }
    setLoaded(true);
  }, [userId]);

  useEffect(() => {
    void load();
    try {
      const m = sessionStorage.getItem('rose_fb_msg');
      if (m) { setNote(m); sessionStorage.removeItem('rose_fb_msg'); }
    } catch { /* none */ }
    const ch = supabase
      .channel(`page-inbox-${userId}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'business_messages' }, () => void load())
      .on('postgres_changes', { event: '*', schema: 'public', table: 'business_approvals' }, () => void load())
      .on('postgres_changes', { event: '*', schema: 'public', table: 'fb_page_posts', filter: `user_id=eq.${userId}` }, () => void load())
      .subscribe();
    return () => { void supabase.removeChannel(ch); };
  }, [load, userId]);

  // conversations = what customers wrote; MIRA's / the owner's replies are shown under each one
  const ins = useMemo(() => msgs.filter((m) => m.direction === 'in' && (chan === 'all' || m.channel === chan)), [msgs, chan]);
  const repliesOf = useCallback(
    (m: Msg) => msgs.filter((o) => o.direction === 'out' && o.post_id === m.post_id && o.customer_name === m.customer_name && o.created_at >= m.created_at).sort((a, b) => a.created_at.localeCompare(b.created_at)).slice(0, 3),
    [msgs],
  );
  const cur = ins.find((m) => m.id === sel) || ins.find((m) => m.status === 'needs_you') || ins[0] || null;
  const curAsk = cur ? asks.find((a) => a.source_message_id === cur.id) : undefined;
  const pending = asks.filter((a) => a.status === 'pending');
  const count = (c: Chan) => msgs.filter((m) => m.direction === 'in' && (c === 'all' || m.channel === c) && m.status === 'needs_you').length;
  const today = useMemo(() => {
    const t = msgs.filter((m) => isToday(m.created_at));
    const outs = t.filter((m) => m.direction === 'out' && m.ai_generated);
    const pairs = t.filter((m) => m.direction === 'in' && m.status === 'auto_replied').map((m) => {
      const r = repliesOf(m)[0];
      return r ? (new Date(r.created_at).getTime() - new Date(m.created_at).getTime()) / 1000 : null;
    }).filter((x): x is number => x !== null && x >= 0);
    return { mira: outs.length, comments: t.filter((m) => m.direction === 'in').length, avg: pairs.length ? Math.round(pairs.reduce((a, b) => a + b, 0) / pairs.length) : null };
  }, [msgs, repliesOf]);

  const decide = async (a: Ask, yes: boolean) => {
    setBusy(yes ? 'yes' : 'no');
    await supabase.from('business_approvals').update({ status: yes ? 'approved' : 'rejected', decided_via: 'app' }).eq('id', a.id).eq('status', 'pending');
    setBusy('');
    setNote(yes ? 'YES দেওয়া হলো। মিরা এক মিনিটের মধ্যে কমেন্টের উত্তর দিয়ে দেবে।' : 'NO দেওয়া হলো। মিরা ভদ্রভাবে জানিয়ে দেবে।');
    void load();
  };
  const sendMine = async () => {
    if (!cur || !answer.trim()) return;
    setBusy('mine');
    const { data, error } = await supabase.functions.invoke('fb-webhook', { body: { action: 'inbox_reply', message_id: cur.id, text: answer.trim() } });
    setBusy('');
    const ok = !error && (data as { ok?: boolean } | null)?.ok;
    setNote(ok ? 'আপনার উত্তর কমেন্টে চলে গেছে।' : (data as { message?: string } | null)?.message || 'উত্তর যায়নি, আবার চেষ্টা করুন।');
    if (ok) setAnswer('');
    void load();
  };
  const saveRule = async (patch: Partial<Rules>) => {
    if (!bid) return;
    setRules((r) => ({ ...(r as Rules), ...patch }));
    await supabase.from('business_ai_settings').upsert({ business_id: bid, ...patch, updated_at: new Date().toISOString() }, { onConflict: 'business_id' });
  };
  const connect = async () => {
    setBusy('connect');
    const err = await startFbConnect();
    if (err) { setBusy(''); setNote(err); return; }
    // if Facebook did not open (some phone apps block it), the button comes back after 8 seconds
    window.setTimeout(() => { setBusy(''); setNote('Facebook খোলেনি? PC-র ব্রাউজার থেকে myrosebd.com/app খুলে RECONNECT FACEBOOK চাপুন।'); }, 8000);
  };

  const card = 'rounded-2xl border border-[#22336e] bg-gradient-to-b from-[#0b1640] to-[#081233] p-3.5';
  const lab = 'mb-2.5 text-[11px] font-extrabold tracking-[0.14em] text-[#8ea0c8]';
  const sw = (on: boolean | null | undefined, set: () => void, label: string) => (
    <button type="button" onClick={set} aria-label={label} className={`relative h-[22px] w-10 shrink-0 rounded-full transition ${on !== false ? 'bg-emerald-500' : 'bg-slate-600'}`}>
      <span className={`absolute top-[3px] h-4 w-4 rounded-full bg-white transition-all ${on !== false ? 'left-[21px]' : 'left-[3px]'}`} />
    </button>
  );

  if (!loaded) return <p className="flex items-center gap-2 p-4 text-[13px] text-slate-400"><Loader2 className="h-4 w-4 animate-spin" /> Loading…</p>;

  const pagesCard = (
    <div className={card}>
      <p className={lab}>FACEBOOK PAGES</p>
      {pages.length ? pages.map((p) => (
        <div key={p.page_id} className="flex items-center justify-between border-b border-[#16234e] py-1.5 text-[13px] font-bold last:border-0">
          <span className="truncate">{p.name}</span><span className="text-[11px] font-extrabold text-emerald-300">● LISTENING</span>
        </div>
      )) : <p className="text-[12px] text-slate-400">No page connected yet.</p>}
      <button type="button" onClick={() => void connect()} disabled={busy === 'connect'} className="mt-2.5 w-full rounded-xl bg-[#1877f2] py-2.5 text-[13px] font-extrabold text-white disabled:opacity-60">
        {busy === 'connect' ? 'OPENING FACEBOOK…' : pages.length ? 'RECONNECT FACEBOOK' : 'CONNECT FACEBOOK'}
      </button>
    </div>
  );

  const leftCol = (
    <div className="space-y-3">
      <div className={card}>
        <p className={lab}>CHANNELS</p>
        {([['all', 'ALL', 'bg-gradient-to-br from-pink-400 to-indigo-500', '★'], ['facebook_comment', 'COMMENTS', CH.facebook_comment.dot, 'f'], ['messenger', 'MESSENGER', CH.messenger.dot, 'm'], ['whatsapp', 'WHATSAPP', CH.whatsapp.dot, 'w']] as Array<[Chan, string, string, string]>).map(([k, t, dot, s]) => (
          <button key={k} type="button" onClick={() => { setChan(k); setSel(null); }} className={`mb-1.5 flex w-full items-center gap-2.5 rounded-xl border px-2.5 py-2 text-[13px] font-extrabold ${chan === k ? 'border-sky-400 bg-gradient-to-r from-blue-600/40 to-violet-600/30' : 'border-[#22336e] bg-[#0d1c52]'}`}>
            <span className={`flex h-6 w-6 items-center justify-center rounded-lg text-[12px] text-white ${dot}`}>{s}</span>{t}
            {k === 'messenger' || k === 'whatsapp' ? <span className="ml-auto text-[10px] text-slate-400">STEP 2</span> : <span className={`ml-auto rounded-full px-2 text-[11px] ${count(k) ? 'bg-pink-500 text-white' : 'bg-slate-700 text-slate-300'}`}>{count(k)}</span>}
          </button>
        ))}
      </div>
      <div className={card}>
        <p className={lab}>TODAY</p>
        <div className="grid grid-cols-2 gap-2">
          {[[today.mira, 'Answered by MIRA', 'text-teal-300'], [today.comments, 'Comments in', 'text-sky-300'], [pending.length, 'Asked you', 'text-amber-300'], [today.avg === null ? '–' : `${today.avg}s`, 'Reply time', 'text-white']].map(([v, t, c]) => (
            <div key={String(t)} className="rounded-xl bg-[#0d1c52] p-2.5"><b className={`block text-[22px] ${c}`}>{v}</b><span className="text-[11px] text-[#9fb0d6]">{t}</span></div>
          ))}
        </div>
      </div>
      {wide && pagesCard}
    </div>
  );

  const list = (
    <div className={card}>
      <p className={lab}>CONVERSATIONS</p>
      {!bid && <p className="text-[12.5px] text-amber-200">আগে WORKSPACE › Business Profile পূরণ করুন, তাহলে মিরা আপনার পণ্য আর নিয়ম দেখে উত্তর দিতে পারবে।</p>}
      {bid && ins.length === 0 && <p className="text-[12.5px] text-slate-400">{chan === 'messenger' || chan === 'whatsapp' ? 'Messenger আর WhatsApp আসবে ২ নম্বর ধাপে।' : 'এখনো কোনো কমেন্ট আসেনি। পেজে ভিডিও ছাড়ুন, কেউ কমেন্ট করলে এখানে দেখাবে।'}</p>}
      <div className="max-h-[620px] space-y-2 overflow-y-auto pr-0.5">
        {ins.map((m) => {
          const r = repliesOf(m)[0];
          const bd = badge(m.status);
          const c = CH[m.channel] || CH.facebook_comment;
          return (
            <button key={m.id} type="button" onClick={() => setSel(m.id)} className={`flex w-full items-center gap-2.5 rounded-xl border p-2.5 text-left ${cur?.id === m.id ? 'border-pink-400 bg-gradient-to-r from-violet-900/50 to-[#0d1c52]' : 'border-[#22336e] bg-[#0d1c52]'}`}>
              <span className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-indigo-600 text-[14px] font-extrabold">
                {(m.customer_name || '?').slice(0, 1)}
                <i className={`absolute -bottom-0.5 -right-0.5 flex h-4 w-4 items-center justify-center rounded-full border-2 border-[#0d1c52] text-[8px] not-italic text-white ${c.dot}`}>{c.short}</i>
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[12.5px]"><b>{m.customer_name || 'Customer'}</b> <span className="text-[11px] text-[#8ea0c8]">· {c.label} · {time(m.created_at)}</span></span>
                <span className="block truncate text-[13px]">{m.body}</span>
                {r && <span className="block truncate text-[12px] text-teal-200">{r.ai_generated ? 'MIRA' : 'You'}: {r.body}</span>}
              </span>
              <span className={`shrink-0 rounded-lg border px-2 py-1 text-[10px] font-extrabold ${bd.c}`}>{bd.t}</span>
            </button>
          );
        })}
      </div>
    </div>
  );

  const thread = cur && (
    <div className={card}>
      <p className={lab}>{(cur.customer_name || 'CUSTOMER').toUpperCase()} · {(CH[cur.channel] || CH.facebook_comment).label.toUpperCase()}</p>
      <div className="mb-2 max-w-[88%] rounded-2xl rounded-bl-sm bg-[#16234e] px-3 py-2 text-[13px] leading-relaxed">{cur.body}</div>
      {repliesOf(cur).map((r) => (
        <div key={r.id}>
          <div className="mb-1 ml-auto max-w-[88%] rounded-2xl rounded-br-sm bg-gradient-to-br from-teal-700 to-teal-600 px-3 py-2 text-[13px] leading-relaxed">{r.body}</div>
          <p className="mb-2 flex items-center justify-end gap-1.5 text-[10.5px] font-extrabold text-teal-300">
            {r.ai_generated && <img src="/agents/mira.png" alt="" className="h-4 w-4 rounded-full" />}{r.ai_generated ? 'MIRA' : 'YOU'} · {time(r.created_at)}{r.status === 'failed' ? ' · NOT SENT' : ''}
          </p>
        </div>
      ))}
      {curAsk?.status === 'pending' && (
        <div className="rounded-2xl border border-amber-400 bg-amber-400/10 p-3 text-[13px] leading-relaxed">
          <p className="mb-1 flex items-center gap-2 font-extrabold text-amber-300"><img src="/icons/shop-admin-192.png?v=1" alt="" className="h-5 w-5 rounded bg-white object-contain" />ROSE → YOU</p>
          <p>{(curAsk.message || '').split(' — ').slice(1).join(' — ') || curAsk.message}</p>
          <div className="mt-2.5 flex flex-wrap gap-2">
            <button type="button" disabled={!!busy} onClick={() => void decide(curAsk, true)} className="rounded-xl bg-green-600 px-3.5 py-2 text-[12px] font-extrabold disabled:opacity-60">YES{curAsk.requested_percent ? ` ${curAsk.requested_percent}%` : ''}</button>
            <button type="button" disabled={!!busy} onClick={() => void decide(curAsk, false)} className="rounded-xl bg-red-600 px-3.5 py-2 text-[12px] font-extrabold disabled:opacity-60">NO</button>
          </div>
        </div>
      )}
      {cur.channel === 'facebook_comment' && (
        <div className="mt-2.5">
          <textarea value={answer} onChange={(e) => setAnswer(e.target.value)} rows={2} placeholder="MY ANSWER · write your own reply" className="w-full rounded-xl border border-[#23305a] bg-[#0d1430] p-2.5 text-[13px] text-white outline-none" />
          <button type="button" disabled={!answer.trim() || !!busy} onClick={() => void sendMine()} className="mt-1.5 flex w-full items-center justify-center gap-2 rounded-xl bg-[#334155] py-2.5 text-[12.5px] font-extrabold disabled:opacity-50">
            {busy === 'mine' && <Loader2 className="h-4 w-4 animate-spin" />}SEND MY ANSWER
          </button>
        </div>
      )}
    </div>
  );

  const owner = (
    <div className={card}>
      <p className={lab}>TELL THE OWNER · HOW</p>
      <div className="grid grid-cols-2 gap-2">
        {[
          ['🔊', 'VOICE', 'ROSE app on phone / PC', rules?.alert_voice, () => void saveRule({ alert_voice: rules?.alert_voice === false })],
          ['✉', 'GMAIL', 'YES / NO by e-mail', rules?.alert_email, () => void saveRule({ alert_email: rules?.alert_email === false })],
        ].map(([i, t, s, on, f]) => (
          <div key={String(t)} className="flex items-center gap-2 rounded-xl border border-[#22336e] bg-[#0d1c52] p-2.5 text-[12px] font-extrabold">
            <span>{i as string}</span><span className="min-w-0 flex-1">{t as string}<small className="block truncate font-normal text-[#9fb0d6]">{s as string}</small></span>
            {sw(on as boolean | null, f as () => void, String(t))}
          </div>
        ))}
        {['WHATSAPP', 'MESSENGER'].map((t) => (
          <div key={t} className="flex items-center gap-2 rounded-xl border border-[#22336e] bg-[#0d1c52] p-2.5 text-[12px] font-extrabold opacity-60">
            <span className="flex-1">{t}<small className="block font-normal text-[#9fb0d6]">Step 2</small></span><span className="text-[10px] text-slate-400">SOON</span>
          </div>
        ))}
      </div>
    </div>
  );

  const rulesCard = (
    <div className={card}>
      <p className={lab}>REPLY RULES · ROSE KNOWS BEFORE</p>
      <div className="flex items-center gap-2 border-b border-[#16234e] py-2 text-[12.5px] font-bold">
        <span className="flex-1">MIRA ANSWERS COMMENTS<small className="block font-normal text-[#9fb0d6]">Off = she only collects them for you</small></span>
        {sw(rules?.comment_auto, () => void saveRule({ comment_auto: rules?.comment_auto === false }), 'MIRA answers comments')}
      </div>
      <div className="flex items-center gap-2 border-b border-[#16234e] py-2 text-[12.5px] font-bold">
        <span className="flex-1">DISCOUNT<small className="block font-normal text-[#9fb0d6]">Up to this MIRA gives · more → asks you</small></span>
        <input type="number" min={0} max={90} value={rules?.max_discount_percent ?? 0} onChange={(e) => void saveRule({ max_discount_percent: Math.max(0, Math.min(90, Number(e.target.value) || 0)) })} className="h-9 w-16 rounded-lg border border-[#2c3d73] bg-[#1a2650] px-2 text-center text-[13px] font-extrabold text-white" />
        <span className="text-[12px]">%</span>
      </div>
      <div className="flex items-center gap-2 border-b border-[#16234e] py-2 text-[12.5px] font-bold">
        <span className="flex-1">PRICES · PRODUCTS · FAQ · DELIVERY<small className="block font-normal text-[#9fb0d6]">From your Business Profile</small></span>
        {onOpenRules && <button type="button" onClick={onOpenRules} className="rounded-lg border border-emerald-400/40 bg-emerald-400/10 px-2 py-1 text-[10.5px] font-extrabold text-emerald-300">OPEN</button>}
      </div>
      <div className="flex items-center gap-2 py-2 text-[12.5px] font-bold">
        <span className="flex-1">COMPLAINT · REFUND · ANGRY<small className="block font-normal text-[#9fb0d6]">Always asks you first</small></span>
        <span className="rounded-lg border border-amber-400/50 bg-amber-400/10 px-2 py-1 text-[10.5px] font-extrabold text-amber-300">ASK YOU</span>
      </div>
    </div>
  );

  return (
    <div className="space-y-3 text-white">
      {post && (
        <div className="flex items-center gap-3 rounded-2xl border border-indigo-400/50 bg-gradient-to-r from-blue-700/40 to-pink-700/30 p-3">
          <span className="flex h-10 w-14 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-pink-400 to-indigo-500 text-lg">▶</span>
          <span className="min-w-0 flex-1 text-[12.5px]">
            <b className="text-[13.5px]">{post.kind === 'video' || post.kind === 'reel' ? 'NEW VIDEO' : 'NEW POST'} ON {(post.page_name || '').toUpperCase()}</b> · {time(post.created_at)}
            {post.link && <> · <a href={post.link} target="_blank" rel="noreferrer" className="font-extrabold text-sky-300">OPEN</a></>}
            <span className="block text-slate-600 dark:text-indigo-100/80">You posted it yourself · MIRA is answering its comments</span>
            {post.checked_at ? (
              <button type="button" onClick={() => setShowReport(true)} className="mt-1.5 rounded-lg border border-pink-400/70 bg-pink-500/15 px-3 py-1 text-[11px] font-extrabold text-pink-100">
                SEE REPORT
              </button>
            ) : (
              <span className="mt-1 block text-[11px] text-slate-600 dark:text-indigo-200/70">ROSE is checking this post…</span>
            )}
          </span>
          {post.checked_at && typeof post.report?.score === 'number' && (
            <svg viewBox="0 0 64 64" className="h-14 w-14 shrink-0" aria-label={`Score ${post.report.score}`}>
              <circle cx="32" cy="32" r="26" fill="none" stroke="#2d3440" strokeWidth="6" />
              <circle cx="32" cy="32" r="26" fill="none" strokeWidth="6" strokeLinecap="round" transform="rotate(-90 32 32)"
                stroke={post.report.score >= 80 ? '#34D399' : post.report.score >= 60 ? '#FBBF24' : '#F87171'}
                strokeDasharray={`${(163.4 * post.report.score) / 100} 163.4`} />
              <text x="32" y="38" textAnchor="middle" fill="#fff" fontSize="18" fontWeight="900">{post.report.score}</text>
            </svg>
          )}
        </div>
      )}
      {showReport && post?.report && (
        <PostCheckReport
          title={`POST REPORT · ${(post.page_name || '').toUpperCase()}`}
          report={{ ...post.report, id: post.id, at: new Date(post.checked_at || post.created_at).getTime(), name: post.page_name || '' }}
          fixedCaption={String(post.report.fixed_caption || '')}
          stats={post.stats}
          onClose={() => setShowReport(false)}
        />
      )}
      {note && <p className="rounded-xl border border-amber-400/30 bg-amber-400/10 px-3 py-2 text-[12.5px] text-amber-100">{note}</p>}
      {/* three columns only on a wide screen; in the PC Settings panel and on the phone everything stacks */}
      <div ref={boxRef} className={wide ? 'grid grid-cols-[250px_minmax(0,1fr)_minmax(0,430px)] gap-3.5' : 'space-y-3'}>
        {wide ? <div className="min-w-0">{leftCol}</div> : <div>{pagesCard}</div>}
        <div className="min-w-0">{list}</div>
        <div className="min-w-0 space-y-3">{thread}{owner}{rulesCard}</div>
        {!wide && <div>{leftCol}</div>}
      </div>
    </div>
  );
};
