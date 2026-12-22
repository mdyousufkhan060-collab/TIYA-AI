import React, { useCallback, useEffect, useState } from 'react';
import { Copy, ExternalLink, Loader2, Send, Volume2 } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { speakText } from '../../lib/feedback';

/**
 * 🔒 INBOX EXTRAS (owner MD YOUSUF KHAN OK, Dec 14 2026 09:55, mockup rose_all_messages_inbox_mockup). Own file; the
 * locked BusinessInbox.tsx only wires it in. Same INBOX everywhere (shop admin, ROSE, main admin › All inbox):
 *  · WEBSITE CHAT joins the list (the shop's live-chat conversations, one row per customer, newest customer line)
 *  · ROSE line on top: how many new messages on each channel; 🔊 = ROSE says it aloud
 *  · MIRA DRAFT under an opened message: a ready reply from the shop's real data (edge function mira-draft)
 *    COPY · OPEN (the WhatsApp Business / Business Suite app, or e-mail) · website chat: SEND after his tap
 * Nothing is ever sent by itself. Messages from personal WhatsApp / Messenger never come here.
 */
export type WebMsg = { id: string; channel: 'website'; body: string; customer_name: string | null; status: string | null; created_at: string; storeId: string; visitor: string };

/** the shop's website chats, one row per customer (new = the customer wrote last) */
export function useWebChats(bid: string | null): { web: WebMsg[]; reload: () => void } {
  const [web, setWeb] = useState<WebMsg[]>([]);
  const load = useCallback(async () => {
    if (!bid) { setWeb([]); return; }
    const { data: b } = await supabase.from('businesses').select('owner_id').eq('id', bid).maybeSingle();
    const owner = (b as { owner_id?: string } | null)?.owner_id;
    if (!owner) return;
    const { data: st } = await supabase.from('stores').select('id').eq('owner_id', owner).limit(5);
    const ids = ((st as Array<{ id: string }>) || []).map((s) => s.id);
    if (!ids.length) { setWeb([]); return; }
    const { data } = await supabase.from('rose_chat').select('id,store_id,visitor,sender,body,created_at').in('store_id', ids).order('created_at', { ascending: false }).limit(400);
    const seen = new Map<string, WebMsg>();
    const lastSender = new Map<string, string>();
    for (const r of (data as Array<{ id: string; store_id: string; visitor: string; sender: string; body: string; created_at: string }>) || []) {
      const k = r.store_id + ':' + r.visitor;
      if (!lastSender.has(k)) lastSender.set(k, r.sender);
      if (r.sender === 'customer' && !seen.has(k)) {
        seen.set(k, { id: 'web:' + r.id, channel: 'website', body: r.body, customer_name: 'Visitor ' + r.visitor.replace(/[^a-zA-Z0-9]/g, '').slice(-4).toUpperCase(), status: lastSender.get(k) === 'customer' ? 'new' : 'seen', created_at: r.created_at, storeId: r.store_id, visitor: r.visitor });
      }
    }
    setWeb([...seen.values()].slice(0, 100));
  }, [bid]);
  useEffect(() => {
    void load();
    const t = window.setInterval(() => void load(), 15000);
    return () => window.clearInterval(t);
  }, [load]);
  return { web, reload: () => void load() };
}

const NAME: Record<string, string> = { whatsapp: 'WhatsApp', messenger: 'Page', email: 'Email', website: 'Website chat' };

/** ROSE's line on top: new messages by channel, and 🔊 to hear it */
export const RoseInboxLine: React.FC<{ counts: Record<string, number> }> = ({ counts }) => {
  const total = (counts.whatsapp || 0) + (counts.messenger || 0) + (counts.email || 0) + (counts.website || 0);
  const parts = ['whatsapp', 'messenger', 'email', 'website'].filter((c) => counts[c]).map((c) => `${NAME[c]} ${counts[c]}`);
  const line = total ? `${total}টা নতুন মেসেজ এসেছে — ${parts.join(', ')}। খুলে দেখলে MIRA উত্তর লিখে দেবে।` : 'নতুন কোনো মেসেজ নেই।';
  return (
    <div className="flex items-center gap-2 border border-violet-500/40 bg-violet-500/10 px-3 py-2 text-[12.5px] leading-snug text-violet-200" data-testid="rose-inbox-line">
      <b className="shrink-0 text-violet-300">ROSE</b>
      <span className="min-w-0 flex-1">{line}</span>
      <button type="button" aria-label="ROSE বলুক" onClick={() => void speakText(line.replace('—', ','))} className="shrink-0 border border-violet-400/50 p-1.5 text-violet-200"><Volume2 className="h-3.5 w-3.5" /></button>
    </div>
  );
};

type AnyMsg = { id: string; channel: string; body: string; customer_name: string | null; storeId?: string; visitor?: string };

function openApp(channel: string, customer: string | null) {
  const native = typeof window !== 'undefined' ? window.TiyaNative : undefined;
  if (channel === 'email') {
    const addr = (customer || '').split(' · ')[1] || '';
    window.location.href = 'mailto:' + addr;
    return;
  }
  if (native?.run) {
    try { void native.run(JSON.stringify({ action: 'open_app', app: channel === 'whatsapp' ? 'WhatsApp Business' : 'Meta Business Suite' })); return; } catch { /* web fallback below */ }
  }
  window.open(channel === 'whatsapp' ? 'https://web.whatsapp.com/' : 'https://business.facebook.com/latest/inbox', '_blank', 'noopener');
}

/** 🔒 Dec 22 2026 (owner): MIRA ON / OFF for ONE customer. OFF = the owner talks; ON again by itself 5 min after the
 *  later of "switched off" and his last message (fb-webhook + _shared/miraPause.ts do the real work). */
const PAUSE_MS = 5 * 60000;
export const MiraSwitch: React.FC<{ bid: string; channel: string; who: string }> = ({ bid, channel, who }) => {
  const [row, setRow] = useState<{ paused_at: string; last_owner_at: string | null } | null>(null);
  const [now, setNow] = useState(Date.now());
  const load = React.useCallback(async () => {
    const { data } = await supabase.from('mira_pauses').select('paused_at,last_owner_at').eq('business_id', bid).eq('channel', channel).eq('who', who).maybeSingle();
    setRow((data as typeof row) || null);
  }, [bid, channel, who]);
  useEffect(() => { void load(); const t = window.setInterval(() => { setNow(Date.now()); }, 1000); const r = window.setInterval(() => void load(), 20000); return () => { window.clearInterval(t); window.clearInterval(r); }; }, [load]);
  const end = row ? Math.max(new Date(row.paused_at).getTime(), row.last_owner_at ? new Date(row.last_owner_at).getTime() : 0) + PAUSE_MS : 0;
  const off = Boolean(row && end > now);
  const left = Math.max(0, Math.round((end - now) / 1000));
  const flip = async () => {
    if (off) { await supabase.from('mira_pauses').delete().eq('business_id', bid).eq('channel', channel).eq('who', who); setRow(null); return; }
    const r = { business_id: bid, channel, who, paused_at: new Date().toISOString(), last_owner_at: null };
    await supabase.from('mira_pauses').upsert(r);
    setRow(r);
  };
  return (
    <button type="button" onClick={() => void flip()} data-testid="mira-switch"
      className={`ml-auto flex items-center gap-1.5 border px-2 py-0.5 text-[10.5px] font-extrabold ${off ? 'border-amber-500 bg-amber-50 text-amber-800 dark:bg-amber-500/10 dark:text-amber-300' : 'border-emerald-600 bg-emerald-50 text-emerald-800 dark:bg-emerald-500/10 dark:text-emerald-300'}`}>
      {off ? `⏸ MIRA OFF · YOU TALK · ${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}` : '🤖 MIRA ON'}
    </button>
  );
};

const DRAFTS = new Map<string, { draft: string; naira: { status: string; why: string } | null }>(); // this visit only

/** MIRA's ready reply under an opened message */
export const MiraDraft: React.FC<{ m: AnyMsg; canSend: boolean; bare?: boolean }> = ({ m, canSend, bare }) => {
  const [draft, setDraft] = useState('');
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState('');
  const [naira, setNaira] = useState<{ status: string; why: string } | null>(null); // 🔒 Dec 16 2026 (owner OK, naira-badge-mockup)
  const boxRef = React.useRef<HTMLDivElement | null>(null);
  useEffect(() => { try { boxRef.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } catch { /* ignore */ } }, []);
  const ask = async (fresh = false) => {
    // 🔒 Dec 22 2026 (owner: "প্রথম ঢুকলে লোডিং হতে থাকে"): a draft already written opens at once
    const hit = !fresh && DRAFTS.get(m.id);
    if (hit) { setDraft(hit.draft); setNaira(hit.naira); return; }
    setBusy(true); setNote(''); setNaira(null);
    const body = { ...(m.channel === 'website' ? { store_id: m.storeId, visitor: m.visitor } : { message_id: m.id }), fresh };
    const { data, error } = await supabase.functions.invoke('mira-draft', { body });
    const d = data as { draft?: string; error?: string; naira?: { status: string; why: string } | null } | null;
    if (d?.draft) { setDraft(d.draft); setNaira(d.naira || null); DRAFTS.set(m.id, { draft: d.draft, naira: d.naira || null }); }
    else setNote(d?.error || (error ? 'MIRA এখন উত্তর লিখতে পারছে না।' : ''));
    setBusy(false);
  };
  useEffect(() => { void ask(); }, [m.id]); // eslint-disable-line react-hooks/exhaustive-deps
  // 🔒 Dec 22 2026 (owner: "এখানেই দেখায় … সরাসরি"): Messenger / Page comment that came straight from Meta can be answered
  // from here (fb-webhook inbox_reply — it checks the page is the caller's own; Messenger only within Meta's 24 h window).
  const [direct, setDirect] = useState(false);
  const [who, setWho] = useState<{ bid: string; who: string } | null>(null);
  useEffect(() => {
    setDirect(false); setWho(null);
    if (m.channel !== 'messenger' && m.channel !== 'facebook_comment') return;
    void supabase.from('business_messages').select('ext_id,page_id,sender_id,business_id').eq('id', m.id).maybeSingle().then(({ data }) => {
      const r = data as { ext_id: string | null; page_id: string | null; sender_id: string | null; business_id: string } | null;
      setDirect(Boolean(r?.ext_id && r?.page_id && (m.channel !== 'messenger' || r?.sender_id)));
      if (r?.sender_id && r.business_id) setWho({ bid: r.business_id, who: r.sender_id });
    });
  }, [m.id, m.channel]);
  const sendFb = async () => {
    if (!draft.trim()) return;
    setBusy(true); setNote('');
    const { data, error } = await supabase.functions.invoke('fb-webhook', { body: { action: 'inbox_reply', message_id: m.id, text: draft.trim().slice(0, 1500) } });
    let d = data as { ok?: boolean; message?: string } | null;
    if (error) { try { d = await (error as { context?: { json?: () => Promise<unknown> } }).context?.json?.() as typeof d; } catch { /* keep */ } }
    setBusy(false);
    if (d?.ok) { setNote('পাঠানো হয়েছে ✓'); return; }
    const why = String(d?.message || '');
    setNote(/24|window|outside/i.test(why) ? 'Meta ২৪ ঘণ্টা পার হওয়া চ্যাটে উত্তর পাঠাতে দেয় না — OPEN Page চেপে সেখান থেকে পাঠান।' : 'পাঠানো যায়নি: ' + (why || 'আবার চেষ্টা করুন'));
  };
  const copy = async () => {
    try { await navigator.clipboard.writeText(draft); setNote('কপি হয়েছে। এখন অ্যাপ খুলে পেস্ট করে পাঠান।'); } catch { setNote(draft); }
  };
  const send = async () => {
    if (!draft.trim() || !m.storeId || !m.visitor) return;
    setBusy(true);
    const { error } = await supabase.from('rose_chat').insert({ store_id: m.storeId, visitor: m.visitor, sender: 'owner', body: draft.trim().slice(0, 1000) });
    setBusy(false);
    setNote(error ? 'পাঠানো যায়নি: ' + error.message : 'পাঠানো হয়েছে ✓');
  };
  return (
    <div ref={boxRef} className={bare ? 'p-2.5' : 'mx-3 mb-2 ml-14 border border-violet-500/30 bg-violet-500/[0.06] p-2.5'} data-testid="mira-draft">{/* Dec 18 2026: bare = inside the new INBOX card */}
      <div className="mb-1 flex items-center justify-between gap-2">
        <p className="text-[10.5px] font-extrabold tracking-wider text-violet-700 dark:text-violet-300">MIRA DRAFT</p>
        {who && <MiraSwitch bid={who.bid} channel={m.channel} who={who.who} />}
        {naira && !busy && (naira.status === 'ok'
          ? <span className="border border-teal-400/50 bg-teal-400/10 px-1.5 py-0.5 text-[10.5px] font-bold text-teal-300">NAIRA ✓ মিলিয়ে দেখেছে</span>
          : <span className="border border-amber-300/50 bg-amber-300/10 px-1.5 py-0.5 text-[10.5px] font-bold text-amber-300">{naira.status === 'fixed' ? 'NAIRA ✓ ভুল ঠিক করেছে' : 'NAIRA ⚠ নিরাপদ উত্তর'}</span>)}
      </div>
      {busy && !draft ? (
        <p className="flex items-center gap-2 text-[12px] text-slate-500 dark:text-slate-400"><Loader2 className="h-3.5 w-3.5 animate-spin" /> MIRA লিখছে… (৫–১০ সেকেন্ড)</p>
      ) : (
        <textarea value={draft} onChange={(e) => setDraft(e.target.value)} rows={3} className="w-full resize-y border border-slate-300 bg-white p-2 text-[12.5px] leading-relaxed text-slate-900 dark:border-white/10 dark:bg-black/20 dark:text-slate-100" />
      )}
      {naira && !busy && naira.status !== 'ok' && naira.why && (
        <p className="mt-1 text-[11px] text-slate-400">{naira.status === 'fixed' ? 'প্রথম লেখায় ছিল: ' + naira.why + ' — ঠিক করা হয়েছে।' : 'নিশ্চিত হওয়া যায়নি: ' + naira.why + ' — নিজে দেখে উত্তর বদলে দিন।'}</p>
      )}
      <div className="mt-1.5 flex flex-wrap gap-1.5 text-[11px]">
        {direct && <button type="button" disabled={busy || !draft} onClick={() => void sendFb()} data-testid="mira-send-fb" className="flex items-center gap-1 border border-violet-500 bg-violet-600 px-3 py-1 font-extrabold text-white disabled:opacity-50"><Send className="h-3 w-3" /> SEND</button>}
        {m.channel === 'website' && canSend ? (
          <button type="button" disabled={busy || !draft} onClick={() => void send()} className="flex items-center gap-1 border border-teal-500 bg-teal-600 px-2.5 py-1 font-extrabold text-white"><Send className="h-3 w-3" /> SEND</button>
        ) : (
          <>
            <button type="button" disabled={!draft} onClick={() => void copy()} className="flex items-center gap-1 border border-slate-300 px-2.5 py-1 font-extrabold text-slate-700 dark:border-white/25 dark:text-slate-200"><Copy className="h-3 w-3" /> COPY</button>
            {m.channel !== 'website' && <button type="button" onClick={() => openApp(m.channel, m.customer_name)} className="flex items-center gap-1 border border-slate-300 px-2.5 py-1 font-extrabold text-slate-700 dark:border-white/25 dark:text-slate-200"><ExternalLink className="h-3 w-3" /> OPEN {NAME[m.channel] || ''}</button>}
          </>
        )}
        {!busy && <button type="button" onClick={() => void ask(true)} className="border border-slate-300 px-2.5 py-1 text-slate-500 dark:border-white/15 dark:text-slate-400">AGAIN</button>}
      </div>
      {!direct && (m.channel === 'messenger' || m.channel === 'whatsapp' || m.channel === 'facebook_comment') && (
        <p className="mt-1.5 font-['Hind_Siliguri'] text-[11px] text-slate-500 dark:text-slate-400">
          {m.channel === 'whatsapp' ? 'WhatsApp-এ এখান থেকে সরাসরি পাঠানো যাবে Meta-র WhatsApp অনুমোদনের পর। এখন COPY করে WhatsApp-এ পাঠান।' : 'এই মেসেজটা ফোনের নোটিফিকেশন থেকে এসেছিল, তাই এখান থেকে সরাসরি পাঠানো যায় না। COPY করে OPEN Page-এ পাঠান। নতুন মেসেজগুলোতে SEND থাকবে।'}
        </p>
      )}
      {note && <p className="mt-1.5 text-[11.5px] text-amber-700 dark:text-amber-400">{note}</p>}
    </div>
  );
};

/** 🔒 Dec 14 2026: a bell tap asked to open one message (lib/notifyJump.ts) — read once */
export function takeInboxOpen(): string {
  try { const v = sessionStorage.getItem('rose_inbox_open') || ''; if (v) sessionStorage.removeItem('rose_inbox_open'); return v; } catch { return ''; }
}
/** the INBOX is already on screen and a bell tap asks for another message */
export function useInboxOpenEvent(setOpenId: (id: string) => void): void {
  useEffect(() => {
    const go = (e: Event) => { const id = String((e as CustomEvent).detail || ''); if (id) { setOpenId(id); try { sessionStorage.removeItem('rose_inbox_open'); } catch { /* ignore */ } } };
    window.addEventListener('rose-inbox-open', go);
    return () => window.removeEventListener('rose-inbox-open', go);
  }, [setOpenId]);
}
