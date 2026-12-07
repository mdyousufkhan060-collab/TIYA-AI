/**
 * LOCKED (owner MD YOUSUF KHAN OK, Dec 5 2026 9:04 PM, mockup "rose_new_video_ad_mockup"): NEW VIDEO AD inside
 * TRACKING & PIXELS › META BUSINESS & ADS (under CONNECT ADS — no new bar, no duplicate). ROSE does the whole ad in the SAME
 * ad account through Meta's official API (fb-ad-create): the video (his phone gallery, or a file on his PC that ROSE finds
 * by itself — Downloads / Desktop / Documents), ZAYAN writes the text, every box filled, built PAUSED, NAIRA checks, and it
 * starts ONLY after his YES to the plan and total. Payment / phone number are never touched: ROSE shows the link and the
 * exact box. His other ads are never changed. Voice: "একটা অ্যাড চালাও" (adVoice.ts). Own file; used by MetaAdsBox.tsx.
 */
// Dec 7 2026 16:54 (owner OK, mockup "rose_new_video_ad_page_video_mockup"): the GALLERY / COMPUTER buttons are gone. The ad
// is made on a video ALREADY POSTED on his Facebook Page (list read from Facebook, nothing stored), 1 USD a day by default,
// built PAUSED, started only after his YES. LOCKED.
import React, { useEffect, useRef, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { pcStep } from '../../lib/pcAgent';
import { takeAdAsk, type AdAsk } from '../../lib/adVoice';
import { inAndroidApp, phoneVideos, uploadPhoneVideo } from '../../lib/phoneVideos';

type Plan = {
  account: { id: string; name: string; currency: string; funded: boolean }; page: { id: string; name: string }; pages: Array<{ page_id: string; name: string }>;
  budget: number; days: number; total: number; currency: string; start: 'now' | '00:01'; start_at: string; end_at: string;
  text: string; headline: string; link: string;
};
type Fix = { message?: string; fix_url?: string; fix_step?: string };
type PcFile = { name: string; path: string; size: number; at: number };
type PageVid = { post_id: string; text: string; at: string; link: string; picture: string };
type Vid = { kind: 'file'; file: File; url: string } | { kind: 'pc'; f: PcFile } | { kind: 'post'; p: PageVid };

const VIDEO = /\.(mp4|mov|m4v|avi|mkv|webm|3gp)$/i;
const call = async (body: Record<string, unknown>) => {
  const { data, error } = await supabase.functions.invoke('fb-ad-create', { body });
  if (error) {
    try { return (await (error as { context?: { json?: () => Promise<unknown> } }).context?.json?.()) as any; } catch { return { ok: false, message: 'Facebook server did not answer.' }; }
  }
  return data as any;
};
const mb = (n: number) => (n ? `${(n / 1048576).toFixed(1)} MB` : "PC"); // Dec 6: size unknown for files found by folder look
const when = (iso: string) => { try { return new Date(iso).toLocaleString('en-GB', { timeZone: 'Asia/Dhaka', day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit', hour12: false }); } catch { return iso; } };

export const NewVideoAd: React.FC<{ input: string; btn: string; link: string }> = ({ input, btn, link: shopLink }) => {
  // Dec 6 2026 (test): MY ROSE BD's own shop is the ROSE company itself → its ads go to www.myrosebd.com, not the shop demo
  const defLink = /\/\/my-rose-bd\.myrosebd\.com/.test(shopLink || '') ? 'https://www.myrosebd.com' : shopLink;
  const [open, setOpen] = useState(false);
  const [vid, setVid] = useState<Vid | null>(null);
  const [pcList, setPcList] = useState<PcFile[] | null>(null);
  const [link, setLink] = useState(defLink);
  const [budget, setBudget] = useState('');
  const [days, setDays] = useState('5');
  const [start, setStart] = useState<'now' | '00:01'>('00:01');
  const [brief, setBrief] = useState('');
  const [failedJob, setFailedJob] = useState(''); // Dec 6 2026: a stopped build is continued, not made again
  const [plan, setPlan] = useState<Plan | null>(null);
  const [notes, setNotes] = useState<string[]>([]);
  const [fix, setFix] = useState<Fix | null>(null);
  const [job, setJob] = useState('');
  const [check, setCheck] = useState<Array<{ k: string; ok: boolean; v: string }> | null>(null);
  const [state, setState] = useState<'' | 'plan' | 'upload' | 'build' | 'ready' | 'active'>('');
  const [msg, setMsg] = useState('');
  const [ask, setAsk] = useState(false);
  const pick = useRef<HTMLInputElement>(null);
  const [pageVids, setPageVids] = useState<PageVid[] | null>(null);
  const [pages, setPages] = useState<Array<{ page_id: string; name: string }>>([]);
  const [pageId, setPageId] = useState('');
  const [pageName, setPageName] = useState('');

  /** his Page's posted videos, newest first (read from Facebook; nothing is stored) */
  const loadPageVids = async (pid = '', name = ''): Promise<void> => {
    setMsg('পেজের ভিডিও দেখছি…');
    const r = await call({ action: 'page_videos', page_id: pid || undefined });
    if (!r?.ok) { setMsg(r?.message || 'পেজের ভিডিও পাওয়া গেল না।'); setFix(r?.fix_step ? r : null); setPageVids([]); return; }
    setPages(r.pages || []); setPageId(r.page?.id || ''); setPageName(r.page?.name || '');
    const list = (r.videos || []) as PageVid[];
    setPageVids(list);
    if (!list.length) { setMsg('এই পেজে এখনো কোনো ভিডিও পোস্ট নেই। আগে Facebook-এ পেজে ভিডিওটা ছাড়ুন, তারপর এখানে আসবে।'); setVid(null); return; }
    const hit = name ? list.find((v) => v.text.toLowerCase().includes(name.toLowerCase())) : null;
    setVid({ kind: 'post', p: hit || list[0] }); setAsk(false); setMsg('');
  };
  useEffect(() => { if (open && pageVids === null) void loadPageVids(); // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  useEffect(() => setLink((l) => l || defLink), [defLink]);

  /** ROSE finds the video on his PC by itself: newest video (or the one whose name he said) */
  const findOnPc = async (name = ''): Promise<boolean> => {
    setMsg('পিসিতে ভিডিও খুঁজছি…');
    const r = await pcStep('recent_files', {});
    if (!r) { setMsg('পিসিতে ROSE এখন চালু নেই। পিসিতে ROSE খুলুন, অথবা Gallery চাপুন।'); return false; }
    let list = ((r.result?.files as PcFile[]) || []).filter((f) => VIDEO.test(f.name));
    // Dec 6 2026 (test: "ডাউনলোডের ROSE ভিডিও" not found — only the 15 newest files were looked at, all .exe/.apk):
    // when no video (or not the named one) is among the newest, ROSE looks through the whole folders too
    if (!list.length || (name && !list.some((f) => f.name.toLowerCase().includes(name.toLowerCase())))) {
      const more: PcFile[] = [];
      for (const folder of ['Downloads', 'Desktop', 'Documents']) {
        const l = await pcStep('list_folder', { folder });
        const base = String(l?.result?.folder || '');
        for (const n of ((l?.result?.items as string[]) || [])) if (base && VIDEO.test(n)) more.push({ name: n, path: `${base}\\${n}`, size: 0, at: 0 });
      }
      list = [...list, ...more.filter((m) => !list.some((x) => x.path === m.path))];
    }
    setPcList(list);
    if (!list.length) { setMsg('Downloads, Desktop বা Documents-এ কোনো ভিডিও পাইনি। ভিডিওটা এর কোনো একটায় রাখুন।'); return false; }
    const hit = name ? list.find((f) => f.name.toLowerCase().includes(name.toLowerCase())) : null;
    const best = hit || list[0];
    setVid({ kind: 'pc', f: best }); setMsg(''); setAsk(true);
    return true;
  };

  /** ROSE 35+: ROSE finds the video in his PHONE gallery by herself (newest first, or the name he said) */
  const findOnPhone = async (name = ''): Promise<boolean> => {
    setMsg('ফোনের গ্যালারিতে ভিডিও খুঁজছি…');
    const r = await phoneVideos();
    if (!r.files) { setMsg(r.message && !/unknown|চিনি না|not the Android/i.test(r.message) ? r.message : 'Gallery চাপুন, ভিডিওটা বাছুন।'); return false; }
    setPcList(r.files);
    if (!r.files.length) { setMsg('গ্যালারিতে কোনো ভিডিও পাইনি।'); return false; }
    const hit = name ? r.files.find((f) => f.name.toLowerCase().includes(name.toLowerCase())) : null;
    setVid({ kind: 'pc', f: hit || r.files[0] }); setMsg(''); setAsk(true);
    return true;
  };

  // his voice / chat words ("একটা অ্যাড চালাও", "ডাউনলোডের ROSE ভিডিও দিয়ে") open this box and start
  useEffect(() => {
    const go = (a: AdAsk | null) => {
      if (!a) return;
      setOpen(true); setBrief(a.words);
      // Dec 6 2026 (test: "দিনে ১ ডলার, ৩ দিন" left budget "auto" and days 5): his budget and days are taken from his words
      const w = a.words.replace(/[০-৯]/g, (c) => String('০১২৩৪৫৬৭৮৯'.indexOf(c)));
      const bm = w.match(/(\d+(?:\.\d+)?)\s*(?:ডলার|dollar|usd|\$|টাকা|tk|taka)/i) || w.match(/(?:\$)\s*(\d+(?:\.\d+)?)/);
      if (bm) setBudget(bm[1]);
      const dm = w.match(/(\d+)\s*(?:দিন|days?)(?!\S*\s*(?:ডলার|টাকা|\$))/i);
      if (dm && !/দিনে\s*$/.test(w.slice(0, (dm.index || 0) + dm[0].length).replace(/\d+\s*$/, ''))) setDays(dm[1]);
      void loadPageVids('', a.name); // Dec 7 2026: only a video already posted on his Page
      setTimeout(() => document.querySelector('[data-testid="new-video-ad"]')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 300);
    };
    go(takeAdAsk());
    const on = () => go(takeAdAsk());
    window.addEventListener('rose-new-ad', on);
    return () => window.removeEventListener('rose-new-ad', on);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const reset = () => { setPlan(null); setCheck(null); setJob(''); setState(''); setFix(null); setNotes([]); };
  const onFile = (f?: File | null) => {
    if (!f) return;
    if (!/^video\//.test(f.type) && !VIDEO.test(f.name)) { setMsg('এটা ভিডিও নয়।'); return; }
    if (f.size > 1024 * 1048576) { setMsg('ভিডিও ১ GB-এর বেশি বড়।'); return; }
    setVid({ kind: 'file', file: f, url: URL.createObjectURL(f) }); setAsk(false); setMsg(''); reset();
  };

  const makePlan = async () => {
    if (!vid) { setMsg('আগে ভিডিও দিন।'); return; }
    setState('plan'); setMsg('ZAYAN লেখা লিখছে, ROSE অ্যাকাউন্ট দেখছে…'); setFix(null);
    // Dec 6 2026 (test): ZAYAN guessed "skin care" for ROSE's own ad → tell it what ROSE is when the ad goes to myrosebd.com
    const aboutRose = /\/\/(www\.)?myrosebd\.com\/?$/.test(link) ? 'Product: ROSE AI — a Bangladeshi AI assistant app (voice + chat in Bangla) for Personal, Student and Business users; businesses get their own online shop, orders, courier and Facebook help. Free to start at myrosebd.com. ' : '';
    const r = await call({ action: 'ad_plan', link, budget: Number(budget) || undefined, days: Number(days) || 5, start, brief: aboutRose + brief, page_id: pageId || plan?.page.id, text: plan?.text, headline: plan?.headline, post_id: vid.kind === 'post' ? vid.p.post_id : undefined });
    setState('');
    if (!r?.ok) { setMsg(r?.message || 'হয়নি।'); setFix(r?.fix_step || r?.fix_url ? r : null); return; }
    setPlan(r.plan); setNotes(r.notes || []); setFix(r.fix || null); setBudget(String(r.plan.budget)); setMsg('');
  };

  /** the video → ROSE storage (phone file, or the PC sends it itself) */
  const upload = async (): Promise<string> => {
    const { data: u } = await supabase.auth.getUser();
    const me = u?.user?.id; if (!me || !vid) return '';
    const nm = (vid.kind === 'file' ? vid.file.name : vid.f.name).replace(/[^\w.\-]+/g, '_').slice(-80);
    const key = `${me}/ad-${Date.now()}-${nm}`;
    if (vid.kind === 'file') {
      const up = await supabase.storage.from('reel-uploads').upload(key, vid.file, { upsert: false, contentType: vid.file.type || 'video/mp4' });
      if (up.error) { setMsg(`ভিডিও তোলা গেল না: ${up.error.message}`); return ''; }
      return key;
    }
    const { data: su, error } = await supabase.storage.from('reel-uploads').createSignedUploadUrl(key);
    if (error || !su?.signedUrl) { setMsg('লিংক বানানো গেল না, আবার চেষ্টা করুন।'); return ''; }
    if (vid.f.path.startsWith('phone:')) {
      setMsg('ফোন থেকে ভিডিও পাঠাচ্ছি… (বড় ভিডিওতে কয়েক মিনিট লাগে)');
      const u = await uploadPhoneVideo(vid.f.path, su.signedUrl);
      if (!u.ok) { setMsg(u.message || 'ফোন ভিডিও পাঠাতে পারেনি।'); return ''; }
      return key;
    }
    const r = await pcStep('upload_file', { path: vid.f.path, url: su.signedUrl });
    if (r?.status !== 'done') { setMsg(r?.text || 'পিসি ভিডিও পাঠাতে পারেনি।'); return ''; }
    return key;
  };

  const build = async () => {
    if (!plan) return;
    setFix(null);
    // Dec 6 2026 (owner test): after a fix (e.g. the app went Live) BUILD continues the SAME job — the paused campaign,
    // ad set and video already made are reused, nothing is made twice
    let r: any;
    let resume = failedJob;
    if (!resume) {
      // the app was closed after a stopped build: the same plan (account, budget, days, link) within a day continues it
      const j = await call({ action: 'ad_jobs' });
      const same = (j?.jobs || []).find((x: any) => x.status === 'failed' && Date.now() - Date.parse(x.created_at) < 864e5 &&
        x.plan?.account?.id === plan.account?.id && Number(x.plan?.budget) === Number(plan.budget) && Number(x.plan?.days) === Number(plan.days) && x.plan?.link === plan.link);
      // the ad keeps the text it was built with: show that text, so what he approves is what runs
      if (same) { resume = same.id; setPlan((p: any) => (p ? { ...p, text: same.plan?.text || p.text, headline: same.plan?.headline || p.headline } : p)); }
    }
    if (resume) {
      setState('build'); setMsg('আগের কাজটা থেকেই আবার শুরু করছি (বন্ধ অবস্থায়)…');
      r = await call({ action: 'ad_build', job_id: resume });
    } else if (vid?.kind === 'post') {
      setState('build'); setMsg('ZAYAN পেজের ভিডিও দিয়ে অ্যাড বানাচ্ছে (বন্ধ অবস্থায়)…');
      r = await call({ action: 'ad_build', plan });
    } else {
      setState('upload'); setMsg('ভিডিও তুলছি…');
      const path = await upload();
      if (!path) { setState(''); return; }
      setState('build'); setMsg('ZAYAN অ্যাড বানাচ্ছে (বন্ধ অবস্থায়)…');
      r = await call({ action: 'ad_build', plan, video_path: path });
    }
    for (let i = 0; i < 60 && r?.ok && r.status === 'video'; i++) {
      setJob(r.job_id); setMsg(r.message || 'Facebook ভিডিওটা তৈরি করছে…');
      await new Promise((ok) => setTimeout(ok, 5000));
      r = await call({ action: 'ad_build', job_id: r.job_id });
    }
    if (!r?.ok) { setState(''); setMsg(r?.message || 'হয়নি।'); setFix(r); if (r?.job_id) setFailedJob(r.job_id); return; }
    setFailedJob(''); setJob(r.job_id); setCheck(r.check || []); setState('ready');
    setMsg(r.all_ok ? '' : `NAIRA সমস্যা পেয়েছে: ${(r.issues || []).join(', ')}`);
  };

  const startAd = async () => {
    if (!plan || !job) return;
    setMsg('চালু করছি…'); setFix(null);
    const r = await call({ action: 'ad_start', job_id: job, confirm: 'YES' });
    if (!r?.ok) { setMsg(r?.message || 'হয়নি।'); setFix(r); return; }
    setState('active'); setMsg('অ্যাড চালু হয়েছে ✅ Facebook রিভিউ শেষে দেখানো শুরু হবে।');
    if (r.ads_manager) setFix({ fix_url: r.ads_manager, fix_step: 'Ads Manager-এ অ্যাডটা দেখুন।' });
  };

  const Row = ({ k, v }: { k: string; v: React.ReactNode }) => (
    <div className="flex items-center justify-between gap-2 border-b border-white/10 py-1.5 text-[11.5px]"><span className="text-slate-400">{k}</span><span className="text-right text-white">{v}</span></div>
  );
  const busy = state === 'plan' || state === 'upload' || state === 'build';

  return (
    <div data-testid="new-video-ad" className="mt-1 border border-sky-500/50">
      <button type="button" onClick={() => setOpen((o) => !o)} className="flex w-full items-center gap-2 px-2.5 py-2 text-left">
        <span className="text-[11px] font-bold text-sky-300">B</span>
        <span><span className="block text-[12.5px] font-bold text-white">NEW VIDEO AD</span><span className="block h-[1.5px] w-7 bg-sky-400/70" /></span>
        <span className="ml-auto text-[11px] text-slate-400">{open ? '▲' : '▼'}</span>
      </button>
      {open && (
        <div className="space-y-2 px-2.5 pb-2.5">
          <div className="flex items-center gap-1.5 text-[10.5px] text-slate-400">
            <span>PAGE</span>
            {pages.length > 1
              ? <select value={pageId} disabled={busy} onChange={(e) => { reset(); void loadPageVids(e.target.value); }} className={input + ' flex-1'}>{pages.map((p) => <option key={p.page_id} value={p.page_id}>{p.name}</option>)}</select>
              : <b className="text-white">{pageName || '…'}</b>}
          </div>
          {(pageVids || []).length > 0 && (
            <div className="space-y-1">
              {(pageVids || []).slice(0, 6).map((v) => {
                const on = vid?.kind === 'post' && vid.p.post_id === v.post_id;
                return (
                  <button key={v.post_id} type="button" disabled={busy || !!check} onClick={() => { setVid({ kind: 'post', p: v }); reset(); }} className={`flex w-full items-center gap-2 p-1 text-left ${on ? 'border-2 border-sky-400' : 'border border-white/10'}`}>
                    {v.picture ? <img src={v.picture} alt="" className="h-9 w-14 shrink-0 object-cover" /> : <span className="flex h-9 w-14 shrink-0 items-center justify-center bg-slate-700 text-[11px]">▶</span>}
                    <span className="min-w-0 flex-1 text-[11px] leading-tight"><span className="block truncate text-white">{v.text || 'Video'}</span><span className="text-slate-400">{when(v.at)}</span></span>
                  </button>
                );
              })}
            </div>
          )}

          {vid && vid.kind !== 'post' && (
            <div className="border border-white/10 p-2 text-[11.5px] text-slate-300">
              {vid.kind === 'file'
                ? <video src={vid.url} muted controls playsInline className="max-h-56 w-full bg-black" />
                : <p>🎬 <b className="text-white">{vid.f.name}</b> · {mb(vid.f.size)} · {vid.f.path.startsWith('phone:') ? 'PHONE' : 'PC'}</p>}
              {ask && vid.kind === 'pc' && (
                <div className="mt-1.5 space-y-1">
                  <p className="text-amber-200">এই ভিডিওটা?</p>
                  {(pcList || []).slice(0, 4).map((f) => (
                    <button key={f.path} type="button" onClick={() => { setVid({ kind: 'pc', f }); setAsk(false); reset(); }} className={`block w-full px-2 py-1 text-left ${f.path === vid.f.path ? 'bg-sky-600/40 text-white' : 'border border-white/10'}`}>{f.name} · {mb(f.size)}</button>
                  ))}
                  <button type="button" onClick={() => setAsk(false)} className={btn + ' w-full'}>YES, THIS ONE</button>
                </div>
              )}
            </div>
          )}

          {vid && !ask && state !== 'active' && (
            <>
              <div className="grid grid-cols-2 gap-1.5">
                <label className="text-[10.5px] text-slate-400">BUDGET / DAY {plan ? `(${plan.currency})` : ''}<input value={budget} onChange={(e) => { setBudget(e.target.value.replace(/[^\d.]/g, '')); setPlan(null); setCheck(null); }} placeholder="1 USD" inputMode="decimal" className={input + ' w-full'} /></label>
                <label className="text-[10.5px] text-slate-400">DAYS<input value={days} onChange={(e) => { setDays(e.target.value.replace(/\D/g, '')); setPlan(null); setCheck(null); }} inputMode="numeric" className={input + ' w-full'} /></label>
              </div>
              <div className="flex gap-1.5 text-[11px]">
                {(['00:01', 'now'] as const).map((s) => (
                  <button key={s} type="button" onClick={() => { setStart(s); setPlan(null); setCheck(null); }} className={`flex-1 px-2 py-1 font-bold ${start === s ? 'bg-sky-600 text-white' : 'border border-white/15 text-slate-300'}`}>{s === 'now' ? 'START NOW' : 'START 00:01 (রাত ১২টা)'}</button>
                ))}
              </div>
              {vid.kind !== 'post' && <label className="block text-[10.5px] text-slate-400">LINK<input value={link} onChange={(e) => { setLink(e.target.value.trim()); setPlan(null); }} placeholder="https://myrosebd.com" className={input + ' w-full'} /></label>}
              {!plan && vid.kind !== 'post' && <label className="block text-[10.5px] text-slate-400">WHAT IS THE VIDEO ABOUT? (optional, for ZAYAN)<textarea value={brief} onChange={(e) => setBrief(e.target.value)} rows={2} className={input + ' w-full'} /></label>}
              {!plan && <button type="button" disabled={busy} onClick={() => void makePlan()} className={btn + ' w-full'}>{state === 'plan' ? '…' : 'MAKE PLAN'}</button>}
            </>
          )}

          {plan && state !== 'active' && (
            <div className="space-y-1">
              <Row k="Ad account" v={`${plan.account.name} · ${plan.currency}`} />
              <Row k="Page" v={plan.pages.length > 1 && !check
                ? <select value={plan.page.id} onChange={(e) => { const p = plan.pages.find((x) => x.page_id === e.target.value); if (p) setPlan({ ...plan, page: { id: p.page_id, name: p.name } }); }} className={input}>{plan.pages.map((p) => <option key={p.page_id} value={p.page_id}>{p.name}</option>)}</select>
                : plan.page.name} />
              <Row k="Budget" v={`${plan.budget} ${plan.currency} / day`} />
              <Row k="Days" v={`${plan.days} · ${when(plan.start_at)} → ${when(plan.end_at)}`} />
              <Row k="Area · Age" v="Bangladesh · 18+" />
              {vid?.kind === 'post' ? <Row k="Video" v="Page post (its text, likes, comments)" /> : <Row k="Button · Link" v={`Learn more · ${plan.link.replace(/^https?:\/\//, '').slice(0, 30)}`} />}
              <Row k="Pixel" v="Auto (UTM link)" />
              {vid?.kind !== 'post' && <>
              <p className="pt-1 text-[10.5px] text-slate-400">TEXT (ZAYAN)</p>
              <textarea value={plan.text} disabled={!!check} onChange={(e) => setPlan({ ...plan, text: e.target.value })} rows={4} className={input + ' w-full'} />
              <input value={plan.headline} disabled={!!check} onChange={(e) => setPlan({ ...plan, headline: e.target.value })} placeholder="Headline" className={input + ' w-full'} />
              </>}
              <p className="text-[12px] font-bold text-white">TOTAL: {plan.total} {plan.currency}</p>
              {notes.map((n) => <p key={n} className="text-[11px] text-amber-200">• {n}</p>)}
              {!check && <button type="button" disabled={busy} onClick={() => void build()} className={btn + ' w-full'}>{busy ? '…' : 'BUILD AD (PAUSED)'}</button>}
            </div>
          )}

          {check && state === 'ready' && (
            <div className="space-y-1">
              <p className="text-[11px] font-bold text-amber-200">NAIRA CHECK</p>
              {check.map((c) => <p key={c.k} className="text-[11px] text-slate-300">{c.ok ? '✅' : '⚠️'} {c.k}: <span className="text-white">{c.v}</span></p>)}
              <div className="flex gap-1.5 pt-1">
                <button type="button" onClick={() => { reset(); setMsg('বাতিল। অ্যাডটা বন্ধ অবস্থায় রইল, খরচ হবে না।'); }} className="flex-1 border border-white/15 px-2 py-1.5 text-[11.5px] font-bold text-slate-300">CANCEL</button>
                <button type="button" onClick={() => void startAd()} className={btn + ' flex-1'}>YES, START AD · {plan?.total} {plan?.currency}</button>
              </div>
            </div>
          )}

          {msg && <p className="text-[11.5px] text-sky-200">{msg}</p>}
          {fix && (fix.fix_step || fix.fix_url) && (
            <div className="border border-amber-400/40 bg-amber-500/10 p-2 text-[11.5px] text-amber-100">
              {fix.message && <p className="font-bold">{fix.message}</p>}
              {fix.fix_step && <p>{fix.fix_step}</p>}
              {fix.fix_url && <a href={fix.fix_url} target="_blank" rel="noopener noreferrer" className="mt-1 inline-block font-bold text-sky-300 underline">OPEN FACEBOOK ↗</a>}
            </div>
          )}
          <p className="text-[10.5px] text-slate-400">ROSE never adds a card or pays. Your other ads are not touched.</p>
        </div>
      )}
    </div>
  );
};
