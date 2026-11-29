import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { premiumChat } from '../../lib/premium';

/**
 * LOCKED (owner, Nov 29 2026 10:10 PM): PAGE VIDEO · REELS (approved design). His Facebook Pages through Meta's official
 * API (edge function fb-page) — no phone tapping. CONNECT FACEBOOK → choose page → CHOOSE VIDEO → ZAYAN writes caption +
 * hashtags (rose-vision, from pictures of the video) → AI-MADE switch → POST NOW / SCHEDULE → NAIRA checks → POST.
 * The same page on phone and PC. Its own file.
 */
type Page = { page_id: string; name: string; picture: string | null };
type Reel = { id: string; page_name: string | null; status: string; schedule_at: string | null; created_at: string; note: string | null };
export const FB_RETURN_PATH = '/app/fb-connect';

/** six pictures from the chosen video (for ZAYAN), taken in the browser — nothing heavy is sent */
async function framesOf(file: File): Promise<{ frames: string[]; seconds: number }> {
  const url = URL.createObjectURL(file);
  try {
    const v = document.createElement('video');
    v.src = url;
    v.muted = true;
    v.playsInline = true;
    await new Promise<void>((ok, bad) => {
      v.onloadedmetadata = () => ok();
      v.onerror = () => bad(new Error('video'));
    });
    const dur = Number.isFinite(v.duration) ? v.duration : 10;
    const c = document.createElement('canvas');
    const w = 480;
    c.width = w;
    c.height = Math.round((w * (v.videoHeight || 854)) / (v.videoWidth || 480));
    const ctx = c.getContext('2d');
    const out: string[] = [];
    for (let i = 1; i <= 6; i++) {
      v.currentTime = (dur * i) / 7;
      await new Promise<void>((ok) => {
        v.onseeked = () => ok();
        window.setTimeout(ok, 2500);
      });
      ctx?.drawImage(v, 0, 0, c.width, c.height);
      out.push(c.toDataURL('image/jpeg', 0.7).split(',')[1] || '');
    }
    return { frames: out.filter(Boolean), seconds: Math.round(dur) };
  } finally {
    URL.revokeObjectURL(url);
  }
}

export const PageVideo: React.FC<{ userId: string }> = ({ userId }) => {
  const [pages, setPages] = useState<Page[]>([]);
  const [pageId, setPageId] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [thumb, setThumb] = useState('');
  const [caption, setCaption] = useState('');
  const [tags, setTags] = useState('');
  const [zayan, setZayan] = useState<'idle' | 'busy' | 'done'>('idle');
  const [ai, setAi] = useState(false);
  const [later, setLater] = useState(false);
  const [when, setWhen] = useState('');
  const [naira, setNaira] = useState('');
  const [busy, setBusy] = useState('');
  const [msg, setMsg] = useState('');
  const [reels, setReels] = useState<Reel[]>([]);
  const inp = useRef<HTMLInputElement>(null);

  const load = useCallback(async () => {
    const [{ data: p }, { data: r }] = await Promise.all([
      supabase.rpc('fb_my_pages'),
      supabase.from('fb_reels').select('id,page_name,status,schedule_at,created_at,note').eq('user_id', userId).order('created_at', { ascending: false }).limit(12),
    ]);
    const list = (p as Page[]) || [];
    setPages(list);
    setPageId((cur) => cur || list[0]?.page_id || '');
    setReels((r as Reel[]) || []);
  }, [userId]);
  useEffect(() => {
    void load();
    try {
      const m = sessionStorage.getItem('rose_fb_msg');
      if (m) {
        setMsg(m);
        sessionStorage.removeItem('rose_fb_msg');
      }
    } catch {
      /* none */
    }
  }, [load]);

  const connect = async () => {
    setBusy('connect');
    const { data } = await supabase.functions.invoke('fb-page', { body: { action: 'login_url', redirect: window.location.origin + FB_RETURN_PATH } });
    const url = (data as { url?: string } | null)?.url;
    if (url) window.location.href = url;
    else {
      setBusy('');
      setMsg('Facebook-এ যাওয়ার লিংক পাওয়া যায়নি।');
    }
  };

  const log = (from: string, to: string, text: string) => void supabase.from('team_log').insert({ user_id: userId, from_who: from, to_who: to, text });

  const writeWords = async (f: File) => {
    setZayan('busy');
    setNaira('');
    log('ROSE', 'ZAYAN', `ভিডিওটা দেখে ক্যাপশন আর হ্যাশট্যাগ লেখো (${f.name})`);
    try {
      const { frames, seconds } = await framesOf(f);
      const prompt =
        `This is the owner's own video, shown as pictures taken from it (${seconds} seconds). It will be posted as a Facebook Reel on the Page "${pages.find((p) => p.page_id === pageId)?.name || ''}". ` +
        'Write ready-to-post words in Bengali (keep brand or English words as they are) made to reach as many people as possible: a strong first-line hook, short and clear, 1-2 fitting emojis, a soft call to like/share/follow. 5-8 fitting popular hashtags (Bangla and English). Never promise views, never mislead. ' +
        'Return ONLY JSON: {"caption":"...","hashtags":["#..."]}';
      const { data } = await supabase.functions.invoke('rose-vision', { body: { frames, prompt } });
      const m = String((data as { text?: string } | null)?.text || '').match(/\{[\s\S]*\}/);
      const j = m ? JSON.parse(m[0]) : null;
      if (!j?.caption) throw new Error((data as { message?: string } | null)?.message || 'no words');
      setCaption(String(j.caption));
      setTags((Array.isArray(j.hashtags) ? j.hashtags : []).map(String).slice(0, 8).join(' '));
      setZayan('done');
      log('ZAYAN', 'ROSE', 'ক্যাপশন আর হ্যাশট্যাগ রেডি।');
    } catch (e) {
      setZayan('idle');
      setMsg('জায়ান ভিডিওটা বুঝতে পারেনি। ক্যাপশন নিজে লিখে দিন, অথবা WRITE AGAIN চাপুন।');
    }
  };

  const pick = (f: File | null) => {
    if (!f) return;
    setFile(f);
    setThumb(URL.createObjectURL(f));
    setCaption('');
    setTags('');
    setMsg('');
    void writeWords(f);
  };

  const post = async () => {
    setMsg('');
    if (!file || !pageId) return setMsg('পেজ আর ভিডিও দুটোই বেছে নিন।');
    const text = `${caption.trim()}${tags.trim() ? `\n\n${tags.trim()}` : ''}`;
    if (!text.trim()) return setMsg('ক্যাপশন খালি।');
    const at = later ? new Date(when) : null;
    if (later && (!when || isNaN(+at!))) return setMsg('সিডিউলের তারিখ আর সময় দিন।');
    // NAIRA checks the words first
    setBusy('naira');
    try {
      const r = await premiumChat(
        [
          { role: 'system', content: 'You are NAIRA, the strict checker in ROSE\'s team. Check this Facebook Reel caption: polite, no false promises, no wrong religious claims, good Bengali, hashtags fit. Return ONLY JSON {"score":1-10,"note":"one short Bengali line"}.' },
          { role: 'user', content: text },
        ],
        { maxTokens: 200 },
      );
      const m = String(r.text || '').match(/\{[\s\S]*\}/);
      const j = m ? JSON.parse(m[0]) : null;
      if (j?.score) {
        setNaira(`${j.score}/10 · ${j.note || ''}`);
        log('NAIRA', 'ROSE', `ক্যাপশন ${j.score}/10 · ${j.note || ''}`);
      }
    } catch {
      /* the check is a help, never a block */
    }
    setBusy('upload');
    log('ROSE', 'ZAYAN', `${pages.find((p) => p.page_id === pageId)?.name} পেজে Reel ${later ? 'সিডিউল' : 'পোস্ট'} করো`);
    const path = `${userId}/${Date.now()}-${file.name.replace(/[^\w.-]+/g, '_').slice(-60)}`;
    const up = await supabase.storage.from('reel-uploads').upload(path, file, { contentType: file.type || 'video/mp4', upsert: false });
    if (up.error) {
      setBusy('');
      return setMsg('ভিডিও আপলোড হয়নি: ' + up.error.message);
    }
    setBusy('post');
    const { data, error } = await supabase.functions.invoke('fb-page', { body: { action: 'reel', page_id: pageId, path, caption: text, ai, schedule_at: at ? at.toISOString() : null } });
    let res = data as { ok?: boolean; status?: string; note?: string; message?: string } | null;
    if (error) {
      try {
        res = await (error as { context?: { json?: () => Promise<unknown> } }).context?.json?.() as typeof res;
      } catch {
        /* keep */
      }
    }
    setBusy('');
    if (res?.ok) {
      setMsg(res.status === 'scheduled' ? 'সিডিউল হয়ে গেছে। Facebook নিজেই ওই সময়ে পোস্ট করবে।' : 'Reel পোস্ট হয়ে গেছে। Facebook-এ দেখাতে এক-দুই মিনিট লাগতে পারে।' + (res.note ? ` ${res.note}` : ''));
      log('ZAYAN', 'ROSE', res.status === 'scheduled' ? 'Reel সিডিউল হয়ে গেছে।' : 'Reel পোস্ট হয়ে গেছে।');
      setFile(null);
      setThumb('');
      setCaption('');
      setTags('');
      setZayan('idle');
    } else setMsg(res?.message || 'পোস্ট হয়নি।');
    void load();
  };

  const card = 'rounded-2xl border border-[#23305a] bg-[#121a35] p-3.5';
  const lab = 'mb-2 text-[11px] font-extrabold tracking-[0.12em] text-[#8ea0c8]';
  const left = (
    <>
      <div className={card}>
        <p className={lab}>FACEBOOK PAGE</p>
        {pages.length ? (
          <div className="flex items-center gap-2.5">
            <select value={pageId} onChange={(e) => setPageId(e.target.value)} className="h-11 min-w-0 flex-1 rounded-xl border border-[#2c3d73] bg-[#1a2650] px-3 text-[14px] font-bold text-white">
              {pages.map((p) => <option key={p.page_id} value={p.page_id}>{p.name}</option>)}
            </select>
            <span className="text-[12px] font-extrabold text-teal-300">● CONNECTED</span>
          </div>
        ) : (
          <p className="text-[12px] text-slate-400">No page connected yet.</p>
        )}
        <button type="button" onClick={() => void connect()} disabled={busy === 'connect'} className="mt-2.5 w-full rounded-xl bg-[#1877f2] py-2.5 text-[13px] font-extrabold text-white disabled:opacity-60">
          {busy === 'connect' ? 'OPENING FACEBOOK…' : pages.length ? 'RECONNECT FACEBOOK' : 'CONNECT FACEBOOK'}
        </button>
      </div>
      <div className={card}>
        <p className={lab}>VIDEO</p>
        <div className="flex items-center gap-3">
          <div className="flex h-[110px] w-[84px] shrink-0 items-center justify-center overflow-hidden rounded-xl bg-gradient-to-br from-[#3b2a6b] to-[#1b4d6b] text-2xl text-white">
            {thumb ? <video src={thumb} muted playsInline className="h-full w-full object-cover" /> : '▶'}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-[13.5px] font-bold text-white">{file ? file.name : 'No video chosen'}</p>
            <p className="mb-2.5 mt-1 text-[12px] text-[#8ea0c8]">{file ? `${Math.round(file.size / 1048576)} MB` : 'From this PC or the phone gallery'}</p>
            <button type="button" onClick={() => inp.current?.click()} className="w-full rounded-xl border border-[#2c3d73] bg-[#1a2650] py-2.5 text-[13px] font-extrabold text-white">CHOOSE VIDEO</button>
            <input ref={inp} type="file" accept="video/*" className="hidden" onChange={(e) => pick(e.target.files?.[0] || null)} />
          </div>
        </div>
      </div>
    </>
  );
  const right = (
    <>
      <div className={card}>
        <div className="flex items-center justify-between">
          <span className="flex items-center gap-2 text-[12px] font-bold text-amber-300"><img src="/agents/zayan.png" alt="" className="h-6 w-6 rounded-full" />{zayan === 'busy' ? 'ZAYAN IS WATCHING…' : 'ZAYAN WROTE THIS'}</span>
          <button type="button" disabled={!file || zayan === 'busy'} onClick={() => file && void writeWords(file)} className="rounded-lg border border-[#2c3d73] bg-[#1a2650] px-2.5 py-1.5 text-[11px] font-extrabold text-white disabled:opacity-50">WRITE AGAIN</button>
        </div>
        {zayan === 'busy' ? (
          <p className="mt-3 flex items-center gap-2 text-[12px] text-slate-400"><Loader2 className="h-4 w-4 animate-spin" /> Writing caption and hashtags…</p>
        ) : (
          <>
            <textarea value={caption} onChange={(e) => setCaption(e.target.value)} rows={3} placeholder="Caption" className="mt-2 w-full rounded-xl border border-[#23305a] bg-[#0d1430] p-2.5 text-[13.5px] leading-relaxed text-white outline-none" />
            <input value={tags} onChange={(e) => setTags(e.target.value)} placeholder="#hashtags" className="mt-1.5 w-full rounded-xl border border-[#23305a] bg-[#0d1430] px-2.5 py-2 text-[12.5px] text-sky-300 outline-none" />
          </>
        )}
      </div>
      <div className={`${card} flex items-center justify-between`}>
        <span><span className="block text-[13.5px] font-extrabold text-white">AI-MADE VIDEO</span><span className="text-[11.5px] text-[#8ea0c8]">Adds Facebook's AI label</span></span>
        <button type="button" onClick={() => setAi(!ai)} aria-label="AI-made video" className={`relative h-6 w-11 rounded-full transition ${ai ? 'bg-teal-400' : 'bg-slate-600'}`}>
          <span className={`absolute top-[3px] h-[18px] w-[18px] rounded-full bg-white transition-all ${ai ? 'left-[23px]' : 'left-[3px]'}`} />
        </button>
      </div>
      <div className={card}>
        <p className={lab}>WHEN</p>
        <div className="flex gap-1 rounded-xl bg-[#0d1430] p-1">
          {(['POST NOW', 'SCHEDULE'] as const).map((t, i) => (
            <button key={t} type="button" onClick={() => setLater(i === 1)} className={`flex-1 rounded-lg py-2 text-[12.5px] font-extrabold ${later === (i === 1) ? 'bg-[#ff4d8d] text-white' : 'text-slate-200'}`}>{t}</button>
          ))}
        </div>
        {later && <input type="datetime-local" value={when} onChange={(e) => setWhen(e.target.value)} className="mt-2.5 h-11 w-full rounded-xl border border-[#2c3d73] bg-[#1a2650] px-3 text-[14px] font-bold text-white [color-scheme:dark]" />}
      </div>
      {naira && <p className="flex items-center gap-2 px-1 text-[12px] font-bold text-violet-300"><img src="/agents/naira.png" alt="" className="h-6 w-6 rounded-full" />NAIRA CHECKED: {naira}</p>}
      <button type="button" onClick={() => void post()} disabled={!!busy || !file || !pageId || zayan === 'busy'} className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#ff4d8d] to-[#ff7a59] py-4 text-[15px] font-extrabold text-white disabled:opacity-50">
        {busy && busy !== 'connect' && <Loader2 className="h-5 w-5 animate-spin" />}
        {busy === 'naira' ? 'NAIRA IS CHECKING…' : busy === 'upload' ? 'UPLOADING VIDEO…' : busy === 'post' ? 'SENDING TO FACEBOOK…' : later ? 'SCHEDULE AS REEL' : 'POST AS REEL'}
      </button>
      {msg && <p className="px-1 text-[12.5px] text-amber-200">{msg}</p>}
    </>
  );
  const list = (
    <div className={card}>
      <p className={lab}>UPCOMING & POSTED</p>
      {reels.length === 0 && <p className="text-[12px] text-slate-500">Nothing yet.</p>}
      {reels.map((r) => (
        <div key={r.id} className="flex items-center justify-between gap-2 border-b border-[#1e2a4d] py-2 text-[12.5px] text-slate-200 last:border-0">
          <span className="min-w-0 truncate">{r.page_name} · {new Date(r.schedule_at || r.created_at).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })}{r.note ? ` · ${r.note}` : ''}</span>
          <span className={`shrink-0 rounded-md px-2 py-0.5 text-[10.5px] font-extrabold ${r.status === 'posted' ? 'bg-teal-400/20 text-teal-300' : r.status === 'scheduled' ? 'bg-amber-400/20 text-amber-300' : r.status === 'failed' ? 'bg-rose-400/20 text-rose-300' : 'bg-sky-400/20 text-sky-300'}`}>{r.status.toUpperCase()}</span>
        </div>
      ))}
    </div>
  );
  return (
    <div className="space-y-2.5 text-white lg:grid lg:grid-cols-2 lg:gap-4 lg:space-y-0">
      <div className="space-y-2.5">{left}<div className="hidden lg:block">{list}</div></div>
      <div className="space-y-2.5">{right}<div className="lg:hidden">{list}</div></div>
    </div>
  );
};

/** back from Facebook's permission page (/app/fb-connect?code=…): the server keeps the Page tokens */
export async function finishFbConnect(): Promise<string | null> {
  const u = new URL(window.location.href);
  if (!u.pathname.startsWith(FB_RETURN_PATH)) return null;
  const code = u.searchParams.get('code');
  window.history.replaceState(null, '', '/app');
  if (!code) return u.searchParams.get('error_description') || 'Facebook-এ অনুমতি দেওয়া হয়নি।';
  const { data, error } = await supabase.functions.invoke('fb-page', { body: { action: 'connect', code, redirect: u.origin + FB_RETURN_PATH } });
  let res = data as { ok?: boolean; pages?: Array<{ name: string }>; message?: string } | null;
  if (error) {
    try {
      res = await (error as { context?: { json?: () => Promise<unknown> } }).context?.json?.() as typeof res;
    } catch {
      /* keep */
    }
  }
  return res?.ok ? `Facebook যুক্ত হয়েছে: ${(res.pages || []).map((p) => p.name).join(', ')}` : res?.message || 'Facebook যুক্ত হয়নি।';
}
