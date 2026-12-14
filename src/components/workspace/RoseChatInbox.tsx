import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { ShopAutoReplies } from './ShopAutoReplies';
import { supabase } from '../../lib/supabase';

/** Website live chat inbox: every customer conversation, ROSE's answers, and the owner's replies. */
type Msg = { id: string; visitor: string; sender: 'customer' | 'rose' | 'owner'; body: string; created_at: string };
const box = 'rounded-xl border border-white/10 bg-white/[0.03] p-3';
const ago = (t: string) => {
  const m = Math.round((Date.now() - new Date(t).getTime()) / 60000);
  return m < 1 ? 'now' : m < 60 ? `${m}m` : m < 1440 ? `${Math.round(m / 60)}h` : new Date(t).toLocaleDateString('en-GB');
};

export const RoseChatInbox: React.FC<{ storeId?: string; businessId?: string; name: string }> = ({ storeId, businessId, name }) => {
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [open, setOpen] = useState('');
  const [text, setText] = useState('');
  const [err, setErr] = useState('');
  const load = useCallback(async () => {
    let q = supabase.from('rose_chat').select('id,visitor,sender,body,created_at').order('created_at', { ascending: false }).limit(500);
    q = storeId ? q.eq('store_id', storeId) : q.eq('business_id', businessId || '');
    const { data, error } = await q;
    if (error) setErr(error.message);
    setMsgs(((data as Msg[]) || []).reverse());
  }, [storeId, businessId]);
  useEffect(() => {
    void load();
    const t = setInterval(() => void load(), 8000);
    return () => clearInterval(t);
  }, [load]);
  const threads = useMemo(() => {
    const map = new Map<string, Msg[]>();
    msgs.forEach((m) => map.set(m.visitor, [...(map.get(m.visitor) || []), m]));
    return Array.from(map.entries()).map(([v, l]) => ({ v, l, last: l[l.length - 1] })).sort((a, b) => b.last.created_at.localeCompare(a.last.created_at));
  }, [msgs]);
  const send = async () => {
    const t = text.trim();
    if (!t || !open) return;
    setText('');
    const row: Record<string, string> = { visitor: open, sender: 'owner', body: t.slice(0, 1000) };
    if (storeId) row.store_id = storeId; else row.business_id = businessId || '';
    const { error } = await supabase.from('rose_chat').insert(row);
    if (error) setErr(error.message);
    void load();
  };
  // Dec 7 2026 23:06 (owner OK, inbox_livechat_mockup): WhatsApp-Web look — chat list on the left, the open chat on the
  // right (PC, this box ≥ 760 px); phone: the list, a tap opens the chat full width, ‹ goes back. Same data. LOCKED.
  const boxRef = React.useRef<HTMLDivElement | null>(null);
  const [wide, setWide] = useState(false);
  useEffect(() => {
    const el = boxRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(([e]) => setWide(e.contentRect.width >= 760));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const cur = open || (wide ? threads[0]?.v || '' : '');
  const th = threads.find((x) => x.v === cur);
  const who = (v: string) => `Customer ${v.slice(-4).toUpperCase()}`;
  const COLORS = ['#0f766e', '#be185d', '#2563eb', '#7c3aed', '#d97706', '#0891b2'];
  const col = (v: string) => COLORS[[...v].reduce((a, c) => a + c.charCodeAt(0), 0) % COLORS.length];
  const listPane = (
    <div className={`min-w-0 ${wide ? 'border-r border-white/[0.08]' : ''}`}>
      <p className="border-b border-white/[0.08] px-3 py-2 text-[10.5px] font-extrabold tracking-wider text-slate-400">CONVERSATIONS · {threads.length}</p>
      {err && <p className="px-3 py-1 text-[11px] text-rose-300">{err}</p>}
      {threads.length === 0 && <p className="px-3 py-3 text-[12px] text-slate-400">No chats yet. Customers write from the chat button on your website.</p>}
      <div className="max-h-[520px] overflow-y-auto">
        {threads.map((t) => (
          <button key={t.v} type="button" onClick={() => setOpen(t.v)} className={`flex w-full items-center gap-2.5 border-b border-white/[0.06] px-3 py-2 text-left ${cur === t.v && wide ? 'border-l-[3px] border-l-teal-600 bg-teal-500/10' : ''}`}>
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-[12px] font-extrabold text-[#fff]" style={{ background: col(t.v) }}>{t.v.slice(-1).toUpperCase()}</span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-[12.5px] font-bold text-white">{who(t.v)}</span>
              <span className="block truncate text-[12px] text-slate-400">{t.last.sender === 'customer' ? '' : t.last.sender === 'rose' ? 'ROSE: ' : 'You: '}{t.last.body}</span>
            </span>
            <span className="shrink-0 text-right text-[10px] text-slate-400">{ago(t.last.created_at)}{t.last.sender === 'customer' && <span className="mt-0.5 block"><span className="inline-block h-2 w-2 rounded-full bg-sky-500" /></span>}</span>
          </button>
        ))}
      </div>
    </div>
  );
  const threadPane = th ? (
    <div className="flex min-w-0 flex-col">
      <div className="flex items-center gap-2 border-b border-white/[0.08] px-3 py-2">
        {!wide && <button type="button" onClick={() => setOpen('')} className="text-[16px] font-bold text-teal-500" aria-label="All chats">‹</button>}
        <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full text-[11px] font-extrabold text-[#fff]" style={{ background: col(th.v) }}>{th.v.slice(-1).toUpperCase()}</span>
        <b className="min-w-0 flex-1 truncate text-[13px] text-white">{who(th.v)} <span className="text-[10.5px] font-normal text-slate-400">· {th.l.length} messages</span></b>
      </div>
      <div className="max-h-[420px] min-h-[260px] flex-1 space-y-2 overflow-y-auto bg-white/5 p-3">
        {th.l.map((m) => (
          <div key={m.id} className={`flex ${m.sender === 'customer' ? 'justify-start' : 'justify-end'}`}>
            <div className={`max-w-[75%] rounded-xl px-2.5 py-1.5 text-[12.5px] ${m.sender === 'customer' ? 'border border-white/[0.08] bg-[#11151E] text-white' : 'bg-teal-600 text-white'}`}>
              {m.sender !== 'customer' && <span className="block text-[9.5px] font-extrabold opacity-80">{m.sender === 'rose' ? 'ROSE' : name}</span>}
              {m.body}
              <span className="block text-right text-[9px] opacity-60">{ago(m.created_at)}</span>
            </div>
          </div>
        ))}
      </div>
      <div className="flex gap-2 border-t border-white/[0.08] p-2">
        <input value={text} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') void send(); }} placeholder="Write a reply…" className="min-w-0 flex-1 border border-white/15 bg-black/30 px-3 py-2 text-[13px] text-white" />
        <button type="button" onClick={() => void send()} className="bg-teal-600 px-4 text-[12px] font-extrabold text-white">SEND</button>
      </div>
    </div>
  ) : wide ? <div className="grid place-items-center p-6 text-[12px] text-slate-400">Choose a chat on the left</div> : null;
  return (
    <div ref={boxRef} className="border border-white/[0.08] bg-[#11151E]" data-testid="live-chat">
      {wide ? <div className="grid grid-cols-[320px_1fr]">{listPane}{threadPane}</div> : th ? threadPane : listPane}
    </div>
  );
};

/** Store admin: ROSE auto-answer switch + inbox. ROSE answers only for ROSE Business owners. */
export const StoreChatTab: React.FC<{ store: { id: string; name: string; chat_ai?: boolean; delivery_inside?: number; delivery_outside?: number; address?: string; city?: string } }> = ({ store }) => {
  const [ready, setReady] = useState<boolean | null>(null);
  const [on, setOn] = useState(store.chat_ai !== false);
  useEffect(() => {
    void supabase.rpc('store_ai_ready', { p_store: store.id }).then(({ data }) => setReady(Boolean(data)));
  }, [store.id]);
  const flip = async () => {
    const v = !on;
    setOn(v);
    await supabase.from('stores').update({ chat_ai: v }).eq('id', store.id);
  };
  return (
    <div className="space-y-2">
      {/* Dec 7 2026 23:06 (owner OK): the ROSE auto-answer line is one small strip on top */}
      <div className="flex flex-wrap items-center gap-2 border border-pink-300/50 bg-pink-500/10 px-3 py-1.5">
        <span className="min-w-0 flex-1 text-[11.5px] text-slate-300">
          <b className="text-white">🌹 ROSE answers customers by herself</b>
          {' · '}{ready === null ? 'Checking…' : ready ? 'Bangla or English, from your products, prices and delivery info, day and night.' : 'needs ROSE Business. Turn on: Settings → WORKSPACE → M MODE → BUSINESS (18+).'}
        </span>
        {ready && (
          <button type="button" role="switch" aria-checked={on} onClick={() => void flip()} className={`relative h-6 w-11 shrink-0 rounded-full ${on ? 'bg-teal-500' : 'bg-slate-500'}`}>
            <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white transition-all ${on ? 'left-[22px]' : 'left-0.5'}`} />
          </button>
        )}
      </div>
      {/* 🔒 Dec 14 2026 (owner): a website-only shop (no ROSE) → its own AUTO REPLIES, no AI (ShopAutoReplies.tsx) */}
      {ready === false && <ShopAutoReplies store={store} />}
      <RoseChatInbox storeId={store.id} name={store.name} />
    </div>
  );
};

/** ROSE Business: chat box for the owner's own website (any website builder). */
export const WebsiteChatWidget: React.FC<{ businessId: string; name: string }> = ({ businessId, name }) => {
  const [key, setKey] = useState('');
  const [err, setErr] = useState('');
  const [copied, setCopied] = useState(false);
  const get = async (reset = false) => {
    setErr('');
    const { data, error } = await supabase.rpc('my_chat_key', { p_reset: reset });
    if (error) setErr(error.message); else setKey(String(data));
  };
  const code = key ? `<script src="https://www.myrosebd.com/widget.js" data-key="${key}" async></script>` : '';
  return (
    <div className="space-y-2">
      <div className={box + ' space-y-2'}>
        <p className="text-[12px] font-bold tracking-wider text-white">WEBSITE CHAT · ROSE</p>
        <p className="text-[11px] text-slate-400">Put ROSE on your own website (WordPress, Shopify, Wix or any site). She answers your customers in Bangla or English from your Business Profile, products and FAQ. Paste this one line before &lt;/body&gt;.</p>
        {code ? (
          <>
            <p className="break-all rounded-lg bg-black/40 p-2 font-mono text-[10.5px] text-teal-200">{code}</p>
            <div className="flex gap-2">
              <button type="button" onClick={() => { void navigator.clipboard?.writeText(code).then(() => setCopied(true)); }} className="h-9 flex-1 rounded-lg bg-teal-600 text-[11px] font-bold text-white">{copied ? 'COPIED' : 'COPY CODE'}</button>
              <button type="button" onClick={() => void get(true)} className="h-9 rounded-lg border border-rose-400/40 px-3 text-[11px] font-bold text-rose-300">NEW CODE</button>
            </div>
          </>
        ) : (
          <button type="button" onClick={() => void get()} className="h-9 w-full rounded-lg border border-teal-400/40 text-[11px] font-bold text-teal-200">SHOW MY CHAT CODE</button>
        )}
        {err && <p className="text-[11px] text-rose-300">{err}</p>}
      </div>
      {key && <RoseChatInbox businessId={businessId} name={name} />}
    </div>
  );
};
