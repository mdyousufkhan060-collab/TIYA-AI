/**
 * LOCKED (owner, Nov 29 2026 2:30 PM): Admin → 13 SITE STUDIO (ADMIN ONLY).
 * The admin opens ONE shop by its SUPPORT ID, sees its site (LIVE NOW / ROSE DRAFT / SIDE BY SIDE, PC / MOBILE),
 * tells ROSE big design changes by mic or typing, and decides: SAVE TO SHOP (only that shop changes, a new version
 * goes in HISTORY), REVERT (back one version), DISCARD (draft thrown away). HISTORY → RESTORE any version.
 * The shop's site shows it through public/demos/studio.js; ROSE's rules are in roseFiles/siteStudio.ts.
 * Approved design: SiteStudio-PC / SiteStudio-Mobile mockups (square, three columns on a PC, stacked on a phone).
 * Its own file, so nothing else changes it.
 */
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Mic, MicOff, Send, Monitor, Smartphone, Loader2, ExternalLink } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { premiumChat, premiumStt } from '../../lib/premium';
import { openQuietMic, type QuietMic } from '../../lib/quietMic';
import { STUDIO_SYSTEM, ADMIN_STUDIO_SYSTEM } from '../../utils/roseFiles/siteStudio';
import { applyAdminStudio, ADMIN_BARS, type AdminStudio, type AdminBar } from '../../lib/adminStudio';
import { StorePanel } from '../workspace/StorePanel';
import { OwnerAdminPreview } from './OwnerAdminPreview';
import { shopSite } from '../../lib/shopSite'; // Jan 1 2027: the address that really opens

type Studio = Record<string, unknown>;
type Shop = {
  id: string; name: string; slug: string; template: string; custom_domain: string | null; support_code: string; owner_email: string | null;
  published: boolean; suspended: boolean; logo: string | null; logo_url: string | null; color: string | null; products: number;
  studio: Studio | null; draft: Studio | null; history: Array<{ version: number; note: string; at: string }>;
  admin_studio: AdminStudio | null; admin_draft: AdminStudio | null; admin_history: Array<{ version: number; note: string; at: string }>;
  requests: Array<{ id: number; text: string; status: string; at: string }>;
};
type Mode = 'site' | 'admin';
type Msg = { me: boolean; text: string; changes?: string[] };
type Tab = 'live' | 'draft' | 'both';

const lbl = 'mb-2 flex items-center gap-2 text-[9.5px] font-extrabold tracking-[0.2em] text-slate-500';
const box = 'border border-[#E3E3E8] dark:border-[#2A2A2F] bg-[#F4F4F6] dark:bg-[#1C1C1F]'; // 🔒 Dec 19 2026: light = white/grey, dark = dark, text always readable
const same = (a: unknown, b: unknown) => JSON.stringify(a || {}) === JSON.stringify(b || {});
const when = (d: string) => new Date(d).toLocaleString('en-GB', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });

function Label({ color, children }: { color: string; children: React.ReactNode }) {
  return (
    <div className={lbl}>
      <span className="h-[11px] w-[3px]" style={{ background: color }} />
      {children}
    </div>
  );
}

/** the shop's site in a frame; PC view is drawn 1280 px wide and shrunk to fit */
function SiteFrame({ src, data, pc, label, mark }: { src: string; data: Studio | null; pc: boolean; label?: string; mark?: string }) {
  const wrap = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLIFrameElement>(null);
  const [w, setW] = useState(600);
  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setW(el.clientWidth));
    ro.observe(el);
    setW(el.clientWidth);
    return () => ro.disconnect();
  }, []);
  const send = useCallback(() => {
    if (data === null) return;
    try {
      frame.current?.contentWindow?.postMessage({ type: 'rose-studio', data }, '*');
    } catch {
      /* frame not ready */
    }
  }, [data]);
  useEffect(() => {
    send();
    const onMsg = (e: MessageEvent) => {
      if (e.source === frame.current?.contentWindow && e.data?.type === 'rose-studio-ready') send();
    };
    window.addEventListener('message', onMsg);
    return () => window.removeEventListener('message', onMsg);
  }, [send]);
  const vw = pc ? 1280 : 390;
  const scale = Math.min(1, (w - 24) / vw);
  const vh = pc ? 800 : 760;
  return (
    <div ref={wrap} className="relative flex justify-center overflow-hidden border border-[#E3E3E8] bg-[#F4F4F6] p-3 dark:border-[#2A2A2F] dark:bg-[#1C1C1F]" style={{ height: vh * scale + 24 }} data-bg="plain">
      {label && <span className="absolute left-2 top-2 z-10 bg-[#E11D48] px-2 py-0.5 text-[10px] font-black tracking-[0.15em] text-white">{label}</span>}
      <div style={{ width: vw * scale, height: vh * scale }}>
        <iframe
          ref={frame}
          title="shop"
          data-studio={mark}
          src={src}
          onLoad={() => {
            send();
            window.setTimeout(send, 1500);
            window.setTimeout(send, 4000);
          }}
          style={{ width: vw, height: vh, transform: `scale(${scale})`, transformOrigin: 'top left', border: 0, background: '#fff' }}
        />
      </div>
    </div>
  );
}

/** LOCKED (Nov 29 3:05 PM): the shop's admin bars as its owner sees them (with this look); tap one to open it for real */
function AdminBarsPreview({ look, label, onOpen }: { look: AdminStudio | null; label: string; onOpen: (k: string) => void }) {
  const base: AdminBar[] = ADMIN_BARS.map(([k, t, i, c]) => [true, k, t, i, c, '']);
  const bars = applyAdminStudio(base, look);
  const hidden = ADMIN_BARS.filter(([k]) => !bars.some((b) => b[1] === k));
  return (
    <div className="border border-[#E3E3E8] bg-white dark:border-[#2A2A2F] dark:bg-[#0B0B0D]">
      <div className="flex items-center gap-2 border-b border-[#E3E3E8] px-3 py-2.5 text-[13px] font-extrabold text-slate-900 dark:border-[#2A2A2F] dark:text-slate-100">
        Shop admin · bars
        <span className="ml-auto border border-[#D97706] px-1.5 py-0.5 text-[10px] font-bold text-[#D97706]">{label}</span>
      </div>
      {bars.map((b, i) => (
        <button key={b[1]} type="button" onClick={() => onOpen(b[1])} className="flex w-full items-center gap-2.5 border-b border-[#E3E3E8] dark:border-[#2A2A2F] px-3 py-2.5 text-left text-[13px] font-semibold text-slate-900 dark:text-slate-100" style={{ borderLeft: `3px solid ${b[4]}` }}>
          <span className="w-5 font-mono text-[10.5px]" style={{ color: b[4] }}>{String(i + 1).padStart(2, '0')}</span>
          <span className="text-[15px]">{b[3]}</span>
          <span className="min-w-0 flex-1 truncate">{b[2]}</span>
          <span className="text-[9px] font-black tracking-wider text-slate-500">OPEN ›</span>
        </button>
      ))}
      {hidden.map(([k, t]) => (
        <div key={k} className="flex items-center gap-2.5 border-b border-[#E3E3E8] dark:border-[#2A2A2F] px-3 py-2 text-[11px] text-slate-400" style={{ borderLeft: '3px solid #334155' }}>
          <span className="w-5" />
          <span className="min-w-0 flex-1 truncate line-through">{t}</span>
          <span className="text-[9px] font-black tracking-wider">HIDDEN</span>
        </div>
      ))}
    </div>
  );
}

/** LOCKED (Nov 29 2:50 PM): ask the draft page what parts it has (name, sample text, colours), so ROSE knows what he means */
function scanDraft(): Promise<string> {
  return new Promise((resolve) => {
    const f = document.querySelector('iframe[data-studio="draft"]') as HTMLIFrameElement | null;
    if (!f?.contentWindow) return resolve('');
    const t = window.setTimeout(() => {
      window.removeEventListener('message', on);
      resolve('');
    }, 1500);
    function on(e: MessageEvent) {
      if (e.source !== f!.contentWindow || e.data?.type !== 'rose-studio-parts') return;
      window.clearTimeout(t);
      window.removeEventListener('message', on);
      const parts = (e.data.parts || []) as Array<{ sel: string; what: string; count: number; text: string; bg: string; color: string; radius: string }>;
      resolve(parts.map((p) => `${p.sel} = ${p.what} ×${p.count} · "${p.text}" · bg ${p.bg} · text ${p.color} · corners ${p.radius}`).join('\n'));
    }
    window.addEventListener('message', on);
    f.contentWindow.postMessage({ type: 'rose-studio-scan' }, '*');
  });
}

export const AdminSiteStudio: React.FC = () => {
  const [code, setCode] = useState('');
  const [shop, setShop] = useState<Shop | null>(null);
  const [draft, setDraft] = useState<Studio>({});
  const [mode, setMode] = useState<Mode>('site');
  const [adminDraft, setAdminDraft] = useState<AdminStudio>({});
  const [fullAdmin, setFullAdmin] = useState<string | null>(null);
  const [tab, setTab] = useState<Tab>('draft');
  const [pc, setPc] = useState(() => typeof window !== 'undefined' && window.innerWidth >= 1024);
  const [allMsgs, setAllMsgs] = useState<Record<Mode, Msg[]>>({ site: [], admin: [] });
  const msgs = allMsgs[mode];
  const setMsgs = (f: (m: Msg[]) => Msg[]) => setAllMsgs((a) => ({ ...a, [mode]: f(a[mode]) }));
  const [text, setText] = useState('');
  const [busy, setBusy] = useState('');
  const [err, setErr] = useState('');
  const [note, setNote] = useState('');
  const [listening, setListening] = useState(false);
  const micRef = useRef<QuietMic | null>(null);
  const chatEnd = useRef<HTMLDivElement>(null);

  const load = useCallback(async (c: string) => {
    const q = c.trim();
    if (!q) return;
    setBusy('Opening…');
    setErr('');
    const { data, error } = await supabase.rpc('studio_open', { p_code: q });
    setBusy('');
    if (error) return setErr(error.message);
    if (!data) return setErr('এই Support ID দিয়ে কোনো দোকান পাওয়া যায়নি।');
    const s = data as Shop;
    setShop(s);
    setDraft((s.draft || s.studio || {}) as Studio);
    setAdminDraft((s.admin_draft || s.admin_studio || {}) as AdminStudio);
    setAllMsgs((a) => ({
      site: a.site.length && shop?.id === s.id ? a.site : [{ me: false, text: `${s.name} খুলেছি। কী বদলাতে চান বলুন: ব্যানার, রং, বাটন, ফন্ট, কয় কলামে প্রোডাক্ট, কোনো অংশ লুকানো…` }],
      admin: a.admin.length && shop?.id === s.id ? a.admin : [{ me: false, text: `${s.name}-এর অ্যাডমিন প্যানেল। বলুন কোন বার উপরে-নিচে সরাবো, নাম, আইকন বা রং বদলাবো, লুকাবো। নতুন কাজ চাইলে লিস্টে রাখবো। ভেতরে কিছু বদলাতে বারটা চেপে খুলুন।` }],
    }));
    setTab('draft');
  }, [shop?.id]);

  useEffect(() => {
    chatEnd.current?.scrollIntoView({ block: 'nearest' });
  }, [msgs]);
  useEffect(() => () => micRef.current?.close(), []);

  const live = (shop?.studio || {}) as Studio;
  const adminLive = (shop?.admin_studio || {}) as AdminStudio;
  const changed = shop ? (mode === 'site' ? !same(draft, live) : !same(adminDraft, adminLive)) : false;
  const base = typeof window !== 'undefined' ? window.location.origin : 'https://www.myrosebd.com';
  const liveUrl = shop ? `${base}/shop/${shop.slug}` : '';
  const publicUrl = shop ? (shop.custom_domain ? `https://${shop.custom_domain}` : `https://${shopSite(shop)}`) : '';

  const ask = async (q0?: string) => {
    const q = (q0 ?? text).trim();
    if (!q || !shop || busy) return;
    setText('');
    setMsgs((m) => [...m, { me: true, text: q }]);
    setBusy('ROSE is working…');
    if (tab !== 'draft') setTab('draft');
    if (mode === 'admin') {
      const hist2 = msgs.slice(-6).map((m) => ({ role: (m.me ? 'user' : 'assistant') as 'user' | 'assistant', content: m.text }));
      const ra = await premiumChat([{ role: 'system', content: `${ADMIN_STUDIO_SYSTEM}\n\nSHOP: ${shop.name}\nCURRENT DRAFT:\n${JSON.stringify(adminDraft)}` }, ...hist2, { role: 'user', content: q }], { maxTokens: 2048 });
      setBusy('');
      let ja: { reply?: string; note?: string; changes?: string[]; admin?: AdminStudio; request?: string } | null = null;
      try {
        const t = String(ra.text || '').replace(/```(?:json)?/gi, '');
        ja = JSON.parse(t.slice(t.indexOf('{'), t.lastIndexOf('}') + 1));
      } catch {
        ja = null;
      }
      if (!ra.ok || !ja) {
        setMsgs((m) => [...m, { me: false, text: (ja?.reply || ra.message || ra.text || 'ROSE উত্তর দিতে পারেনি, আবার বলুন।').slice(0, 400) }]);
        return;
      }
      if (ja.request && String(ja.request).trim()) {
        await supabase.rpc('studio_request', { p_store: shop.id, p_text: String(ja.request).trim() });
        void load(shop.support_code || shop.slug);
      }
      const nextA = ja.admin && typeof ja.admin === 'object' ? ja.admin : adminDraft;
      const sameA = same(nextA, adminDraft);
      setAdminDraft(nextA);
      if (ja.note) setNote(String(ja.note).slice(0, 80));
      setMsgs((m) => [...m, { me: false, text: String(ja!.reply || 'করে দিয়েছি।').slice(0, 400), changes: sameA ? [] : (ja!.changes || []).slice(0, 6).map(String).filter((c) => c && !/^none$/i.test(c)) }]);
      if (!sameA) await supabase.rpc('studio_set_draft', { p_store: shop.id, p_draft: nextA, p_kind: 'admin' });
      return;
    }
    const parts = await scanDraft();
    const info = `SHOP: ${shop.name} · design ${shop.template} · main colour ${shop.color || ''} · ${publicUrl}\nWHAT IS ON THE PAGE NOW (selector = part ×count · sample text · colours):\n${parts || '(page not read)'}\nCURRENT DRAFT:\n${JSON.stringify(draft)}`;
    const history = msgs.slice(-6).map((m) => ({ role: (m.me ? 'user' : 'assistant') as 'user' | 'assistant', content: m.text }));
    const r = await premiumChat([{ role: 'system', content: STUDIO_SYSTEM + '\n\n' + info }, ...history, { role: 'user', content: q }], { maxTokens: 4096 });
    setBusy('');
    if (!r.ok || !r.text) {
      setMsgs((m) => [...m, { me: false, text: r.message || 'ROSE উত্তর দিতে পারেনি, আবার বলুন।' }]);
      return;
    }
    let j: { reply?: string; note?: string; changes?: string[]; studio?: Studio } | null = null;
    try {
      const t = r.text.replace(/```(?:json)?/gi, '');
      j = JSON.parse(t.slice(t.indexOf('{'), t.lastIndexOf('}') + 1));
    } catch {
      j = null;
    }
    if (!j || typeof j.studio !== 'object' || !j.studio) {
      setMsgs((m) => [...m, { me: false, text: (j?.reply || r.text || '').slice(0, 400) }]);
      return;
    }
    const next = j.studio as Studio;
    // LOCKED (Nov 29 2:55 PM): a colour request may only change "paint" — a css change that recolours is dropped
    if (/রং|রঙ|কালার|colou?r|লাল|সবুজ|নীল|হলুদ|কালো|সাদা|গোলাপি|বেগুনি|কমলা|সোনালি/i.test(q) && String(next.css || '') !== String(draft.css || '') && /background|color\s*:|--[ca]\b/i.test(String(next.css || ''))) {
      next.css = draft.css;
    }
    const unchanged = same(next, draft);
    setDraft(next);
    if (j.note) setNote(String(j.note).slice(0, 80));
    setMsgs((m) => [...m, { me: false, text: String(j!.reply || 'করে দিয়েছি।').slice(0, 400), changes: same(next, draft) ? [] : Array.isArray(j!.changes) ? j!.changes.slice(0, 6).map(String).filter((c) => c && !/^none$/i.test(c)) : [] }]);
    setTab('draft');
    if (!unchanged) await supabase.rpc('studio_set_draft', { p_store: shop.id, p_draft: next });
  };

  const toggleMic = async () => {
    if (listening) {
      micRef.current?.flush();
      micRef.current?.close();
      micRef.current = null;
      setListening(false);
      return;
    }
    try {
      const mic = await openQuietMic(async (wav) => {
        const r = await premiumStt(wav, 'Bengali');
        if (r.ok && r.text) {
          micRef.current?.close();
          micRef.current = null;
          setListening(false);
          void ask(r.text);
        }
      });
      micRef.current = mic;
      mic.setListening(true);
      setListening(true);
    } catch {
      setErr('মাইক চালু করা যায়নি। মাইকের অনুমতি দিন।');
    }
  };

  const reload = async () => shop && (await load(shop.support_code || shop.slug));
  const save = async () => {
    if (!shop || !changed || busy) return;
    setBusy('Saving…');
    const { error } = await supabase.rpc('studio_save', { p_store: shop.id, p_note: note || (mode === 'admin' ? 'Admin bars change' : 'Design change'), p_kind: mode });
    setBusy('');
    if (error) return setErr(error.message);
    setNote('');
    setMsgs((m) => [...m, { me: false, text: mode === 'admin' ? `SAVE হয়েছে। এখন শুধু ${shop.name}-এর অ্যাডমিন প্যানেলে নতুন বার সাজানো চালু।` : `SAVE হয়েছে। এখন শুধু ${shop.name}-এর সাইটে নতুন ডিজাইন চালু।` }]);
    await reload();
    setTab('live');
  };
  const discard = async () => {
    if (!shop || busy) return;
    setBusy('…');
    await supabase.rpc('studio_discard', { p_store: shop.id, p_kind: mode });
    setBusy('');
    if (mode === 'admin') setAdminDraft(adminLive);
    else setDraft(live);
    setNote('');
    setMsgs((m) => [...m, { me: false, text: 'খসড়া ফেলে দিয়েছি। লাইভ সাইট যেমন ছিল তেমনই আছে।' }]);
  };
  const restore = async (v: number) => {
    if (!shop || busy) return;
    setBusy('…');
    const { error } = await supabase.rpc('studio_restore', { p_store: shop.id, p_version: v, p_kind: mode });
    setBusy('');
    if (error) return setErr(error.message);
    setMsgs((m) => [...m, { me: false, text: `v${v} আবার লাইভ করেছি।` }]);
    await reload();
    setTab('live');
  };
  const hist = (mode === 'admin' ? shop?.admin_history : shop?.history) || [];
  const revert = () => {
    if (hist.length < 2) return setErr('ফেরত যাওয়ার মতো আগের কোনো সংস্করণ নেই।');
    void restore(hist[1].version);
  };

  const seg = (t: Tab, name: string) => (
    <button type="button" onClick={() => setTab(t)} className={`flex-1 px-3 py-2.5 text-[10px] font-extrabold tracking-[0.12em] ${tab === t ? 'bg-[#E11D48] text-white' : 'text-slate-600 dark:text-slate-300'}`}>
      {name}
    </button>
  );

  // ------------------------------------------------------------ parts
  const search = (
    <div>
      <Label color="#22d3ee">SUPPORT ID</Label>
      <div className="flex">
        <input
          value={code}
          onChange={(e) => setCode(e.target.value.toUpperCase())}
          onKeyDown={(e) => e.key === 'Enter' && void load(code)}
          placeholder="RS-123456"
          className="min-w-0 flex-1 rounded-none border border-[#E3E3E8] dark:border-[#2A2A2F] bg-white dark:bg-[#0B0B0D] px-3 py-2.5 font-mono text-[14px] tracking-wider text-slate-900 outline-none placeholder:text-slate-400 dark:text-slate-100"
          data-testid="studio-code"
        />
        <button type="button" onClick={() => void load(code)} className="rounded-none bg-[#E11D48] px-4 text-[12px] font-black tracking-wider text-white" data-testid="studio-open">
          OPEN
        </button>
      </div>
    </div>
  );
  const shopCard = shop && (
    <div>
      <Label color="#f472b6">SHOP</Label>
      <div className={box}>
        <div className="flex items-center gap-3 p-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden text-xl" style={{ background: shop.color || '#7c1d4f' }}>
            {shop.logo_url ? <img src={shop.logo_url} alt="" className="h-full w-full object-cover" /> : shop.logo || '🛍️'}
          </div>
          <div className="min-w-0 flex-1">
            <div className="truncate text-[15px] font-extrabold text-slate-900 dark:text-slate-100">{shop.name}</div>
            <a href={publicUrl} target="_blank" rel="noreferrer" className="flex items-center gap-1 truncate text-[10.5px] text-slate-500">
              {publicUrl.replace('https://', '')} <ExternalLink className="h-3 w-3" />
            </a>
          </div>
          <span className={`flex items-center gap-1.5 text-[9px] font-black ${shop.suspended ? 'text-rose-400' : shop.published ? 'text-emerald-400' : 'text-amber-300'}`}>
            <span className="h-1.5 w-1.5 rounded-full bg-current" />
            {shop.suspended ? 'CLOSED' : shop.published ? 'LIVE' : 'DRAFT'}
          </span>
        </div>
        <div className="grid grid-cols-2 border-t border-[#E3E3E8] dark:border-[#2A2A2F] text-[10px] text-slate-500">
          <div className="px-3 py-2">Design<b className="block text-[12px] text-slate-900 dark:text-slate-100">{shop.template}</b></div>
          <div className="border-l border-[#E3E3E8] dark:border-[#2A2A2F] px-3 py-2">Products<b className="block text-[12px] text-slate-900 dark:text-slate-100">{shop.products}</b></div>
          <div className="col-span-2 truncate border-t border-[#E3E3E8] dark:border-[#2A2A2F] px-3 py-2">Owner<b className="block truncate text-[12px] text-slate-900 dark:text-slate-100">{shop.owner_email || '—'}</b></div>
        </div>
      </div>
    </div>
  );
  const history = shop && (
    <div>
      <Label color="#a78bfa">HISTORY</Label>
      <div className={box}>
        {hist.length === 0 && <div className="px-3 py-3 text-[11px] text-slate-500">No saved versions yet. The first SAVE makes v1 (original) and v2.</div>}
        {hist.map((h, i) => (
          <div key={h.version} className="flex items-center gap-2.5 border-b border-[#E3E3E8] dark:border-[#2A2A2F] px-3 py-2.5 text-[11.5px] last:border-b-0">
            <span className="w-6 font-mono text-[11px] text-violet-400">v{h.version}</span>
            <div className="min-w-0 flex-1">
              <div className="truncate text-slate-800 dark:text-slate-100">{h.note || '—'}</div>
              <div className="text-[9.5px] text-slate-500">{when(h.at)}</div>
            </div>
            {i === 0 ? (
              <span className="border border-emerald-800 px-2 py-1 text-[9px] font-black tracking-wider text-emerald-400">LIVE</span>
            ) : (
              <button type="button" onClick={() => void restore(h.version)} className="border border-[#E3E3E8] dark:border-[#2A2A2F] px-2 py-1 text-[9px] font-black tracking-wider text-slate-400">
                RESTORE
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
  const modeSwitch = shop && (
    <div className="flex border border-[#E3E3E8] dark:border-[#2A2A2F]">
      {([['site', '🌐 WEBSITE', '#22d3ee'], ['admin', '🗂 ADMIN PANEL', '#e879f9']] as Array<[Mode, string, string]>).map(([m, t, c]) => (
        <button key={m} type="button" onClick={() => { setMode(m); setTab(m === 'admin' ? 'live' : 'draft'); }} data-testid={`studio-mode-${m}`} className={`flex-1 py-3 text-[11.5px] font-black tracking-[0.15em] ${mode === m ? '' : 'text-slate-600 dark:text-slate-300'}`} style={mode === m ? { background: '#E11D48', color: '#fff' } : undefined} data-c={c}>
          {t}
        </button>
      ))}
    </div>
  );
  const requests = shop && mode === 'admin' && (
    <div>
      <Label color="#e879f9">NEW FEATURE REQUESTS · NEEDS DEVELOPER</Label>
      <div className="border border-[#E3E3E8] dark:border-[#2A2A2F] bg-[#F4F4F6] dark:bg-[#1C1C1F]">
        {shop.requests.length === 0 && <div className="px-3 py-3 text-[12px] text-slate-600 dark:text-slate-300">নতুন কাজ (নতুন বার, নতুন রিপোর্ট…) রোজকে বললে এখানে জমা হবে। লিস্টটা ডেভেলপারকে দিলে সে বানিয়ে দেবে।</div>}
        {shop.requests.map((r) => (
          <div key={r.id} className="flex items-start gap-2 border-b border-[#E3E3E8] dark:border-[#2A2A2F] px-3 py-2.5 text-[11.5px] last:border-b-0">
            <div className="min-w-0 flex-1">
              <div className={r.status === 'done' ? 'text-slate-500 line-through' : 'text-slate-800 dark:text-slate-100'}>{r.text}</div>
              <div className="text-[9.5px] text-slate-500">{when(r.at)}</div>
            </div>
            <button type="button" onClick={async () => { await supabase.rpc('studio_request_status', { p_id: r.id, p_status: r.status === 'done' ? 'waiting' : 'done' }); void reload(); }} className={`shrink-0 border px-1.5 py-0.5 text-[9px] font-black ${r.status === 'done' ? 'border-emerald-800 text-emerald-400' : 'border-amber-700 text-amber-400'}`}>
              {r.status === 'done' ? 'DONE' : 'WAITING'}
            </button>
            <button type="button" onClick={async () => { await supabase.rpc('studio_request_status', { p_id: r.id, p_status: 'delete' }); void reload(); }} className="shrink-0 border border-[#E3E3E8] dark:border-[#2A2A2F] px-1.5 py-0.5 text-[9px] font-black text-slate-500">
              ✕
            </button>
          </div>
        ))}
      </div>
    </div>
  );
  const adminPreview = shop && (
    <div className="flex min-w-0 flex-col gap-2.5">
      <div className="flex items-center gap-2">
        <div className="flex flex-1 border border-[#E3E3E8] dark:border-[#2A2A2F]">
          {seg('live', 'LIVE NOW')}
          {seg('draft', 'ROSE DRAFT')}
          {seg('both', 'SIDE BY SIDE')}
        </div>
      </div>
      <div className="flex items-center gap-2">
        <div className="min-w-0 flex-1 truncate border border-[#E3E3E8] bg-[#F4F4F6] px-3 py-2.5 text-[13px] font-semibold dark:border-[#2A2A2F] dark:bg-[#1C1C1F]">{shop.name} admin · exactly what the owner sees</div>
        <button type="button" onClick={() => setFullAdmin('home')} data-testid="studio-full-admin" className="shrink-0 bg-[#E11D48] px-3.5 py-2.5 text-[12px] font-black tracking-wider text-white">OPEN FULL ADMIN ↗</button>
      </div>
      {/* 🔒 Dec 19 2026 (owner OK, site_studio_mockup): the owner's real admin bars; ROSE's admin-bar draft still shows under ROSE DRAFT */}
      {tab === 'live' && <OwnerAdminPreview name={shop.name} url={publicUrl} live={shop.suspended ? '● CLOSED' : shop.published ? '● LIVE' : '● DRAFT'} logo={shop.logo_url ? <img src={shop.logo_url} alt="" className="h-full w-full object-cover" /> : shop.logo || '🛍️'} onOpen={(k) => setFullAdmin(k)} />}
      {tab === 'draft' && <AdminBarsPreview look={adminDraft} label={changed ? 'DRAFT · NOT SAVED' : 'NO CHANGES YET'} onOpen={(k) => setFullAdmin(k)} />}
      {tab === 'both' && (
        <div className="grid grid-cols-2 gap-2">
          <AdminBarsPreview look={shop.admin_studio} label="LIVE" onOpen={(k) => setFullAdmin(k)} />
          <AdminBarsPreview look={adminDraft} label="DRAFT" onOpen={(k) => setFullAdmin(k)} />
        </div>
      )}
    </div>
  );
  const preview = shop && mode === 'admin' ? adminPreview : shop && (
    <div className="flex min-w-0 flex-col gap-2.5">
      <div className="flex items-center gap-2">
        <div className="flex flex-1 border border-[#E3E3E8] dark:border-[#2A2A2F] lg:max-w-[380px]">
          {seg('live', 'LIVE NOW')}
          {seg('draft', 'ROSE DRAFT')}
          {seg('both', 'SIDE BY SIDE')}
        </div>
        <div className="hidden flex-1 lg:block" />
        <div className="flex gap-1">
          <button type="button" onClick={() => setPc(true)} aria-label="PC" className={`border px-2.5 py-2 ${pc ? 'border-[#E11D48] bg-[#E11D48] text-white' : 'border-[#E3E3E8] dark:border-[#2A2A2F] text-slate-600 dark:text-slate-300'}`}>
            <Monitor className="h-4 w-4" />
          </button>
          <button type="button" onClick={() => setPc(false)} aria-label="Mobile" className={`border px-2.5 py-2 ${!pc ? 'border-[#E11D48] bg-[#E11D48] text-white' : 'border-[#E3E3E8] dark:border-[#2A2A2F] text-slate-600 dark:text-slate-300'}`}>
            <Smartphone className="h-4 w-4" />
          </button>
        </div>
      </div>
      {tab === 'live' && <SiteFrame key={`l${pc}${hist[0]?.version ?? 0}`} src={liveUrl} data={null} pc={pc} label="LIVE NOW" />}
      {tab === 'draft' && <SiteFrame key={`d${pc}`} src={`${liveUrl}?studio=preview`} data={draft} pc={pc} label={changed ? 'DRAFT · NOT SAVED' : 'NO CHANGES YET'} mark="draft" />}
      {tab === 'both' && (
        <div className="grid grid-cols-2 gap-2">
          <SiteFrame key={`bl${pc}`} src={liveUrl} data={null} pc={pc} label="LIVE" />
          <SiteFrame key={`bd${pc}`} src={`${liveUrl}?studio=preview`} data={draft} pc={pc} label="DRAFT" mark="draft" />
        </div>
      )}
    </div>
  );
  const inputRow = (
    <div className="flex gap-1.5 border-t border-[#E3E3E8] dark:border-[#2A2A2F] p-2.5">
          <input
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && void ask()}
            placeholder={listening ? 'Listening… বলুন' : 'Tell ROSE what to change…'}
            className="min-w-0 flex-1 rounded-none border border-[#E3E3E8] dark:border-[#2A2A2F] bg-white dark:bg-[#0B0B0D] px-3 py-2.5 text-[13px] text-slate-900 outline-none placeholder:text-slate-400 dark:text-slate-100"
            data-testid="studio-input"
          />
          <button type="button" onClick={() => void toggleMic()} aria-label="Mic" className={`flex w-11 items-center justify-center text-white ${listening ? 'animate-pulse bg-rose-700' : 'bg-[#E11D48]'}`}>
            {listening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
          </button>
          <button type="button" onClick={() => void ask()} aria-label="Send" className="flex w-11 items-center justify-center border border-[#E3E3E8] text-slate-700 dark:border-[#2A2A2F] dark:text-slate-200">
            <Send className="h-4 w-4" />
          </button>
    </div>
  );
  const chat = shop && (
    <div className="flex min-h-0 flex-col">
      <Label color="#f472b6">TELL ROSE · VOICE OR TYPE</Label>
      <div className={`${box} flex min-h-[220px] flex-1 flex-col lg:min-h-0`}>
        <div className="max-h-[340px] flex-1 overflow-y-auto lg:max-h-none">
          {msgs.map((m, i) => (
            <div key={i} className={`border-b border-[#E3E3E8] dark:border-[#2A2A2F] px-3 py-2.5 text-[13px] leading-relaxed text-slate-800 dark:text-slate-100 ${m.me ? '' : 'bg-white dark:bg-[#141416]'}`}>
              <div className={`mb-0.5 text-[9px] font-black tracking-[0.15em] ${m.me ? 'text-blue-400' : 'text-pink-400'}`}>{m.me ? 'ADMIN' : 'ROSE'}</div>
              {m.text}
              {!!m.changes?.length && (
                <div className="mt-1.5 flex flex-wrap gap-1">
                  {m.changes.map((c) => (
                    <span key={c} className="border border-emerald-900 bg-emerald-950 px-1.5 py-0.5 text-[9.5px] text-emerald-400">{c}</span>
                  ))}
                </div>
              )}
            </div>
          ))}
          {busy && (
            <div className="flex items-center gap-2 px-3 py-2.5 text-[11px] text-slate-400">
              <Loader2 className="h-3.5 w-3.5 animate-spin" /> {busy}
            </div>
          )}
          <div ref={chatEnd} />
        </div>
        <div className="flex flex-wrap gap-1.5 px-3 py-2">
          {(mode === 'admin' ? ['ORDERS বার সবার উপরে আনো', 'SEO বার লুকাও', 'PRODUCTS বার সবুজ করো', 'নতুন রিপোর্ট বার চাই'] : ['প্রোডাক্ট ২ কলামে', 'উপরে বড় ব্যানার দাও', 'WhatsApp বাটন দাও', 'ফন্ট বদলাও']).map((s) => (
            <button key={s} type="button" onClick={() => setText(s)} className="border border-[#E3E3E8] dark:border-[#2A2A2F] bg-white px-2 py-1 text-[11.5px] font-semibold text-slate-700 dark:bg-[#0B0B0D] dark:text-slate-200">{s}</button>
          ))}
        </div>
        <div className="hidden lg:block">{inputRow}</div>
      </div>
    </div>
  );
  const actions = shop && (
    <div className="-mx-4 border-t border-[#E3E3E8] dark:border-[#2A2A2F] bg-white dark:bg-[#0B0B0D] px-4 pb-3 pt-2.5 lg:mx-0 lg:border-0 lg:bg-transparent lg:p-0">
      <div className="grid grid-cols-[2fr_1fr_1fr] gap-1.5">
        <button type="button" onClick={() => void save()} disabled={!changed || !!busy} className="bg-[#16A34A] py-3 text-[12px] font-black tracking-[0.12em] text-white disabled:opacity-40" data-testid="studio-save">
          SAVE TO SHOP
        </button>
        <button type="button" onClick={revert} disabled={!!busy} className="border border-[#D97706] py-3 text-[12px] font-black tracking-[0.12em] text-[#D97706] disabled:opacity-40" data-testid="studio-revert">
          REVERT
        </button>
        <button type="button" onClick={() => void discard()} disabled={!changed || !!busy} className="border border-[#E3E3E8] py-3 text-[12px] font-black tracking-[0.12em] text-slate-600 dark:border-[#2A2A2F] dark:text-slate-300 disabled:opacity-40" data-testid="studio-discard">
          DISCARD
        </button>
      </div>
      <p className="mt-1.5 text-[9.5px] leading-snug text-slate-500">
        SAVE: only {shop.name}{mode === 'admin' ? "'s admin panel" : ''} changes, at once. REVERT: back to the version before. DISCARD: throw away this draft.
      </p>
    </div>
  );

  return (
    <div className="text-slate-900 dark:text-slate-100" data-testid="admin-site-studio">
      <div className="mb-3 flex items-center gap-2">
        <span className="bg-[#D97706] px-2 py-1 text-[10px] font-black tracking-[0.15em] text-white">ADMIN ONLY</span>
        <span className="text-[10.5px] text-slate-500">Big design changes for one shop · ROSE does them, you SAVE</span>
      </div>
      {err && (
        <button type="button" onClick={() => setErr('')} className="mb-3 block w-full border border-rose-300 bg-rose-50 px-3 py-2 text-left text-[12.5px] text-rose-700 dark:border-rose-900 dark:bg-rose-950/50 dark:text-rose-300">
          {err}
        </button>
      )}
      {shop && fullAdmin && (
        <StorePanel
          userId=""
          forceStoreId={shop.id}
          startTab={fullAdmin === 'dashboard' ? 'home' : fullAdmin}
          adminLook={tab === 'live' ? shop.admin_studio || null : adminDraft}
          onExit={() => setFullAdmin(null)}
        />
      )}
      {!shop ? (
        <div className="max-w-md">{search}{busy && <div className="mt-2 text-[11px] text-slate-400">{busy}</div>}</div>
      ) : (
        <div className="flex flex-col gap-4 lg:grid lg:grid-cols-[280px_minmax(0,1fr)_340px] lg:items-start lg:gap-4">
          <div className="flex flex-col gap-4">
            {search}
            {shopCard}
            {modeSwitch}
            <div className="hidden lg:block">{history}</div>
            <div className="hidden lg:block">{requests}</div>
          </div>
          {preview}
          <div className="flex flex-col gap-3 lg:sticky lg:top-0">
            {chat}
            <div className="hidden lg:block">{actions}</div>
          </div>
          <div className="lg:hidden">{requests}</div>
          <div className="lg:hidden">{history}</div>
          <div className="sticky bottom-0 z-10 -mx-4 bg-white dark:bg-[#0B0B0D] lg:hidden">
            <div className="px-4">{inputRow}</div>
            {actions}
          </div>
        </div>
      )}
    </div>
  );
};
