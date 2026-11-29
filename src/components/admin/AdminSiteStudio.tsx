/**
 * LOCKED (owner, Nov 29 2026 2:30 PM): Admin → 15 SITE STUDIO (ADMIN ONLY).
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
import { STUDIO_SYSTEM } from '../../utils/roseFiles/siteStudio';

type Studio = Record<string, unknown>;
type Shop = {
  id: string; name: string; slug: string; template: string; custom_domain: string | null; support_code: string; owner_email: string | null;
  published: boolean; suspended: boolean; logo: string | null; logo_url: string | null; color: string | null; products: number;
  studio: Studio | null; draft: Studio | null; history: Array<{ version: number; note: string; at: string }>;
};
type Msg = { me: boolean; text: string; changes?: string[] };
type Tab = 'live' | 'draft' | 'both';

const lbl = 'mb-2 flex items-center gap-2 text-[9.5px] font-extrabold tracking-[0.2em] text-slate-500';
const box = 'border border-[#172033] bg-[#0b111c]';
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
    <div ref={wrap} className="relative flex justify-center overflow-hidden border border-[#172033] p-3" style={{ background: 'repeating-linear-gradient(45deg,#0a0f19 0 10px,#0b111c 10px 20px)', height: vh * scale + 24 }}>
      {label && <span className="absolute left-2 top-2 z-10 bg-amber-500 px-2 py-0.5 text-[9px] font-black tracking-[0.15em] text-[#111]">{label}</span>}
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
  const [tab, setTab] = useState<Tab>('draft');
  const [pc, setPc] = useState(() => typeof window !== 'undefined' && window.innerWidth >= 1024);
  const [msgs, setMsgs] = useState<Msg[]>([]);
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
    setMsgs([{ me: false, text: `${s.name} খুলেছি। কী বদলাতে চান বলুন: ব্যানার, রং, বাটন, ফন্ট, কয় কলামে প্রোডাক্ট, কোনো অংশ লুকানো…` }]);
    setTab('draft');
  }, []);

  useEffect(() => {
    chatEnd.current?.scrollIntoView({ block: 'nearest' });
  }, [msgs]);
  useEffect(() => () => micRef.current?.close(), []);

  const live = (shop?.studio || {}) as Studio;
  const changed = shop ? !same(draft, live) : false;
  const base = typeof window !== 'undefined' ? window.location.origin : 'https://www.myrosebd.com';
  const liveUrl = shop ? `${base}/shop/${shop.slug}` : '';
  const publicUrl = shop ? (shop.custom_domain ? `https://${shop.custom_domain}` : `https://${shop.slug}.myrosebd.com`) : '';

  const ask = async (q0?: string) => {
    const q = (q0 ?? text).trim();
    if (!q || !shop || busy) return;
    setText('');
    setMsgs((m) => [...m, { me: true, text: q }]);
    setBusy('ROSE is working…');
    if (tab !== 'draft') setTab('draft');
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
    const { error } = await supabase.rpc('studio_save', { p_store: shop.id, p_note: note || 'Design change' });
    setBusy('');
    if (error) return setErr(error.message);
    setNote('');
    setMsgs((m) => [...m, { me: false, text: `SAVE হয়েছে। এখন শুধু ${shop.name}-এর সাইটে নতুন ডিজাইন চালু।` }]);
    await reload();
    setTab('live');
  };
  const discard = async () => {
    if (!shop || busy) return;
    setBusy('…');
    await supabase.rpc('studio_discard', { p_store: shop.id });
    setBusy('');
    setDraft(live);
    setNote('');
    setMsgs((m) => [...m, { me: false, text: 'খসড়া ফেলে দিয়েছি। লাইভ সাইট যেমন ছিল তেমনই আছে।' }]);
  };
  const restore = async (v: number) => {
    if (!shop || busy) return;
    setBusy('…');
    const { error } = await supabase.rpc('studio_restore', { p_store: shop.id, p_version: v });
    setBusy('');
    if (error) return setErr(error.message);
    setMsgs((m) => [...m, { me: false, text: `v${v} আবার লাইভ করেছি।` }]);
    await reload();
    setTab('live');
  };
  const hist = shop?.history || [];
  const revert = () => {
    if (hist.length < 2) return setErr('ফেরত যাওয়ার মতো আগের কোনো সংস্করণ নেই।');
    void restore(hist[1].version);
  };

  const seg = (t: Tab, name: string) => (
    <button type="button" onClick={() => setTab(t)} className={`flex-1 px-3 py-2.5 text-[10px] font-extrabold tracking-[0.12em] ${tab === t ? 'bg-slate-200 text-[#0b0f17]' : 'text-slate-500'}`}>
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
          className="min-w-0 flex-1 rounded-none border border-[#1f3b3f] bg-[#07161a] px-3 py-2.5 font-mono text-[13px] tracking-wider text-teal-300 outline-none placeholder:text-teal-900"
          data-testid="studio-code"
        />
        <button type="button" onClick={() => void load(code)} className="rounded-none bg-teal-400 px-4 text-[11px] font-black tracking-wider text-[#04110f]" data-testid="studio-open">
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
            <div className="truncate text-[14px] font-extrabold">{shop.name}</div>
            <a href={publicUrl} target="_blank" rel="noreferrer" className="flex items-center gap-1 truncate text-[10.5px] text-slate-500">
              {publicUrl.replace('https://', '')} <ExternalLink className="h-3 w-3" />
            </a>
          </div>
          <span className={`flex items-center gap-1.5 text-[9px] font-black ${shop.suspended ? 'text-rose-400' : shop.published ? 'text-emerald-400' : 'text-amber-300'}`}>
            <span className="h-1.5 w-1.5 rounded-full bg-current" />
            {shop.suspended ? 'CLOSED' : shop.published ? 'LIVE' : 'DRAFT'}
          </span>
        </div>
        <div className="grid grid-cols-2 border-t border-[#172033] text-[10px] text-slate-500">
          <div className="px-3 py-2">Design<b className="block text-[12px] text-slate-200">{shop.template}</b></div>
          <div className="border-l border-[#172033] px-3 py-2">Products<b className="block text-[12px] text-slate-200">{shop.products}</b></div>
          <div className="col-span-2 truncate border-t border-[#172033] px-3 py-2">Owner<b className="block truncate text-[12px] text-slate-200">{shop.owner_email || '—'}</b></div>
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
          <div key={h.version} className="flex items-center gap-2.5 border-b border-[#131b2b] px-3 py-2.5 text-[11.5px] last:border-b-0">
            <span className="w-6 font-mono text-[11px] text-violet-400">v{h.version}</span>
            <div className="min-w-0 flex-1">
              <div className="truncate">{h.note || '—'}</div>
              <div className="text-[9.5px] text-slate-500">{when(h.at)}</div>
            </div>
            {i === 0 ? (
              <span className="border border-emerald-800 px-2 py-1 text-[9px] font-black tracking-wider text-emerald-400">LIVE</span>
            ) : (
              <button type="button" onClick={() => void restore(h.version)} className="border border-[#243049] px-2 py-1 text-[9px] font-black tracking-wider text-slate-400">
                RESTORE
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
  const preview = shop && (
    <div className="flex min-w-0 flex-col gap-2.5">
      <div className="flex items-center gap-2">
        <div className="flex flex-1 border border-[#1f2a3d] lg:max-w-[380px]">
          {seg('live', 'LIVE NOW')}
          {seg('draft', 'ROSE DRAFT')}
          {seg('both', 'SIDE BY SIDE')}
        </div>
        <div className="hidden flex-1 lg:block" />
        <div className="flex gap-1">
          <button type="button" onClick={() => setPc(true)} aria-label="PC" className={`border px-2.5 py-2 ${pc ? 'border-teal-300 text-teal-300' : 'border-[#1f2a3d] text-slate-500'}`}>
            <Monitor className="h-4 w-4" />
          </button>
          <button type="button" onClick={() => setPc(false)} aria-label="Mobile" className={`border px-2.5 py-2 ${!pc ? 'border-teal-300 text-teal-300' : 'border-[#1f2a3d] text-slate-500'}`}>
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
    <div className="flex gap-1.5 border-t border-[#172033] p-2.5">
          <input
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && void ask()}
            placeholder={listening ? 'Listening… বলুন' : 'Tell ROSE what to change…'}
            className="min-w-0 flex-1 rounded-none border border-[#243049] bg-[#080d16] px-3 py-2.5 text-[12px] text-slate-100 outline-none placeholder:text-slate-500"
            data-testid="studio-input"
          />
          <button type="button" onClick={() => void toggleMic()} aria-label="Mic" className={`flex w-11 items-center justify-center ${listening ? 'animate-pulse bg-rose-600' : 'bg-blue-600'}`}>
            {listening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
          </button>
          <button type="button" onClick={() => void ask()} aria-label="Send" className="flex w-11 items-center justify-center bg-[#1e293b] text-slate-300">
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
            <div key={i} className={`border-b border-[#131b2b] px-3 py-2.5 text-[12px] leading-relaxed ${m.me ? '' : 'bg-[#0d1422]'}`}>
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
          {['প্রোডাক্ট ২ কলামে', 'উপরে বড় ব্যানার দাও', 'WhatsApp বাটন দাও', 'ফন্ট বদলাও'].map((s) => (
            <button key={s} type="button" onClick={() => setText(s)} className="border border-[#1f2a3d] px-2 py-1 text-[10px] text-slate-400">{s}</button>
          ))}
        </div>
        <div className="hidden lg:block">{inputRow}</div>
      </div>
    </div>
  );
  const actions = shop && (
    <div className="-mx-4 border-t border-[#172033] bg-[#080c15] px-4 pb-3 pt-2.5 lg:mx-0 lg:border-0 lg:bg-transparent lg:p-0">
      <div className="grid grid-cols-[2fr_1fr_1fr] gap-1.5">
        <button type="button" onClick={() => void save()} disabled={!changed || !!busy} className="bg-emerald-500 py-3 text-[11px] font-black tracking-[0.12em] text-[#04110f] disabled:opacity-40" data-testid="studio-save">
          SAVE TO SHOP
        </button>
        <button type="button" onClick={revert} disabled={!!busy} className="border border-amber-500 py-3 text-[11px] font-black tracking-[0.12em] text-amber-400 disabled:opacity-40" data-testid="studio-revert">
          REVERT
        </button>
        <button type="button" onClick={() => void discard()} disabled={!changed || !!busy} className="border border-slate-600 py-3 text-[11px] font-black tracking-[0.12em] text-slate-400 disabled:opacity-40" data-testid="studio-discard">
          DISCARD
        </button>
      </div>
      <p className="mt-1.5 text-[9.5px] leading-snug text-slate-500">
        SAVE: only {shop.name} changes, at once. REVERT: back to the version before. DISCARD: throw away this draft.
      </p>
    </div>
  );

  return (
    <div className="text-slate-200" data-testid="admin-site-studio">
      <div className="mb-3 flex items-center gap-2">
        <span className="bg-amber-400 px-2 py-1 text-[9px] font-black tracking-[0.15em] text-[#0b0f17]">ADMIN ONLY</span>
        <span className="text-[10.5px] text-slate-500">Big design changes for one shop · ROSE does them, you SAVE</span>
      </div>
      {err && (
        <button type="button" onClick={() => setErr('')} className="mb-3 block w-full border border-rose-900 bg-rose-950/50 px-3 py-2 text-left text-[11.5px] text-rose-300">
          {err}
        </button>
      )}
      {!shop ? (
        <div className="max-w-md">{search}{busy && <div className="mt-2 text-[11px] text-slate-400">{busy}</div>}</div>
      ) : (
        <div className="flex flex-col gap-4 lg:grid lg:grid-cols-[280px_minmax(0,1fr)_340px] lg:items-start lg:gap-4">
          <div className="flex flex-col gap-4">
            {search}
            {shopCard}
            <div className="hidden lg:block">{history}</div>
          </div>
          {preview}
          <div className="flex flex-col gap-3 lg:sticky lg:top-0">
            {chat}
            <div className="hidden lg:block">{actions}</div>
          </div>
          <div className="lg:hidden">{history}</div>
          <div className="sticky bottom-0 z-10 -mx-4 bg-[#080c15] lg:hidden">
            <div className="px-4">{inputRow}</div>
            {actions}
          </div>
        </div>
      )}
    </div>
  );
};
