import React, { useEffect, useState } from 'react';
import { VerifiedTick } from './VerifiedTick';
import { SiteFooter } from './SiteFooter';
import { HomeV2 } from './HomeV2';
import { RoseLogo } from '../brand/RoseLogo';
import {
  ArrowRight,
  Briefcase,
  Brain,
  ChevronDown,
  Download,
  GraduationCap,
  Languages,
  Menu,
  MessageCircle,
  Mic,
  MonitorSmartphone,
  ShieldCheck,
  Smartphone,
  Sparkles,
  User,
  X,
} from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useDevelopers } from './DevelopersPage';
import { YouTubeCard, useTutorialVideos } from '../TutorialVideos';
import { SiteReviews } from './SiteReviews';
import { AppCount, countApp } from './AppCount';
import { useFaqLd } from './homeFaqLd'; // Dec 15 2026: FAQ schema for AI answers
import { RoseCommunity } from './RoseCommunity';
import { GoogleChip } from './GoogleAccount';

/** Public website for ROSE (myrosebd.com). The app itself lives at /app. */

const APP_URL = '/app';

const FEATURES = [
  { icon: <Mic className="h-5 w-5" />, title: 'Live voice', text: 'Talk naturally. ROSE listens, understands Bangla & English mixed, and answers in a real voice.' },
  { icon: <Languages className="h-5 w-5" />, title: '22 languages + Bangla dialects', text: 'Standard Bangla, Dhaka, Chattogram, Sylhet, Noakhali, Barishal and more.' },
  { icon: <Brain className="h-5 w-5" />, title: 'Memory', text: 'Remembers your name, preferences and past talks, only with your permission.' },
  { icon: <Sparkles className="h-5 w-5" />, title: '12 personalities', text: 'Friendly, Teacher, Professional, Funny, Caring, Developer and your own custom style.' },
  { icon: <Smartphone className="h-5 w-5" />, title: 'Phone actions', text: 'Call, WhatsApp, Messenger, open apps by voice (Android app).' },
  { icon: <ShieldCheck className="h-5 w-5" />, title: 'Safe by age', text: 'Age-aware replies. Under 18 gets a safe, educational ROSE.' },
];

const MODES = [
  {
    icon: <User className="h-6 w-6" />,
    color: '#2DD4BF',
    title: 'PERSONAL',
    bn: 'আপনার ব্যক্তিগত সহকারী',
    points: ['Daily plans, tasks & reminders', 'Write messages, emails, posts', 'Captions, titles & hashtags for videos'],
  },
  {
    icon: <GraduationCap className="h-6 w-6" />,
    color: '#60A5FA',
    title: 'STUDENT',
    bn: 'পড়াশোনার সঙ্গী',
    points: ['Any subject in simple words', 'Math step by step', 'Notes, routines & MCQ practice'],
  },
  {
    icon: <Briefcase className="h-6 w-6" />,
    color: '#FBBF24',
    title: 'BUSINESS',
    bn: 'ব্যবসার AI সহকারী',
    points: ['Products, orders, customers', 'Answers customers from your price list', 'Sales, expenses & profit dashboard'],
  },
];

const FAQ = [
  ['Is ROSE free?', 'Yes. You can start free. Premium gives more voice and text replies; pay with bKash, Nagad or Rocket, or redeem a gift code.'],
  ['Does it understand Bangla?', 'Yes. Bangla is the default, with regional dialects. You can also switch to English or 20 other languages by just asking.'],
  ['Which devices?', 'Any phone or computer browser. Windows app on the Microsoft Store, Android app (APK) from this site; Play Store coming.'],
  ['Is my data safe?', 'Your account uses Google sign-in; we never see your Gmail password. You can delete your account and all data any time from Settings.'],
  ['Can my shop use it?', 'Yes. Choose Business mode, add your products and prices, and ROSE answers customer questions and tracks orders.'],
  // 🔒 Dec 15 2026 (owner: AI-answer SEO "1-2-3"): two more real answers; the same words are in index.html FAQPage schema — change both together
  ['How much does a shop website cost?', 'From 1,500 Tk a month for one shop or 3,000 Tk a month for three shops, with a 15-day free trial. Longer plans cost less per month, and your shop uses your own domain.'],
  ['How does it stop fake orders?', 'Before you ship, Order Shield checks the customer’s past courier deliveries and returns, so you can confirm or skip risky cash-on-delivery orders.'],
];

interface Plan {
  id: string;
  name: string;
  price_bdt: number;
  months: number;
  voice_credits: number;
  text_credits: number;
  tokens?: number | null;
}

const LandingVideos: React.FC = () => {
  const list = useTutorialVideos(null);
  if (!list.length) return null;
  return (
    <section id="videos" className="mx-auto max-w-[1760px] px-5 lg:px-10 pb-16">
      <p className="text-xs font-bold tracking-[0.3em] text-red-300">WATCH</p>
      <h2 className="mt-2 text-3xl font-extrabold md:text-4xl">See ROSE in action.</h2>
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {list.slice(0, 6).map((v) => (
          <YouTubeCard key={v.id} video={v} />
        ))}
      </div>
    </section>
  );
};

export const Landing: React.FC = () => {
  useFaqLd(FAQ);
  const [menu, setMenu] = useState(false);
  // Dec 9 2026: the ☰ list closes on a tap anywhere else (the tap itself still works)
  useEffect(() => {
    if (!menu) return;
    const off = (e: PointerEvent) => { if (!(e.target as HTMLElement | null)?.closest('[data-menu]')) setMenu(false); };
    window.addEventListener('pointerdown', off, true);
    return () => window.removeEventListener('pointerdown', off, true);
  }, [menu]);
  const [open, setOpen] = useState<number | null>(0);
  const [plans, setPlans] = useState<Plan[]>([]);
  const [installEvt, setInstallEvt] = useState<any>(null);
  const [links, setLinks] = useState<{ apk?: string; windows?: string; play?: string }>({});
  const devs = useDevelopers();
  const [pick, setPick] = useState<string | null>(null);
  const signedIn = (() => {
    try {
      for (let i = 0; i < window.localStorage.length; i++) {
        const k = window.localStorage.key(i) || '';
        if (k.startsWith('sb-') && k.endsWith('-auth-token')) return true;
      }
    } catch {
      /* ignore */
    }
    return false;
  })();

  useEffect(() => {
    document.title = 'ROSE – Bangla Voice AI Assistant';
    void supabase
      .from('premium_plans')
      .select('id,name,price_bdt,months,voice_credits,text_credits,tokens')
      .eq('is_active', true)
      .order('sort')
      .then(({ data }) => setPlans((data as Plan[]) || []));
    const onPrompt = (e: Event) => {
      e.preventDefault();
      setInstallEvt(e);
    };
    void supabase.from('site_settings').select('key, value').in('key', ['apk_url', 'windows_url', 'play_url']).then(({ data }) => {
      const m: Record<string, string> = {};
      ((data as Array<{ key: string; value: unknown }>) || []).forEach((r) => { if (typeof r.value === 'string' && /^https:\/\//.test(r.value)) m[r.key] = r.value; });
      setLinks({ apk: m.play_url || m.apk_url, windows: m.windows_url, play: m.play_url });
    });
    window.addEventListener('beforeinstallprompt', onPrompt);
    return () => window.removeEventListener('beforeinstallprompt', onPrompt);
  }, []);

  const install = async () => {
    if (!installEvt) {
      window.location.href = APP_URL;
      return;
    }
    installEvt.prompt();
    setInstallEvt(null);
  };

  // one long page: every button jumps to its part, and plain scrolling shows everything in this order
  // 🔒 Dec 11 2026 (owner OK): the new homepage sections; Videos / Reviews / Community / Developers are own pages (menu)
  const extra = (() => { const m = window.location.pathname.match(/^\/(videos|reviews|community)\/?$/); return m ? m[1] : ''; })();
  const nav: Array<[string, string]> = [
    ['Home', 'top'],
    ['ROSE AI', 'rose'],
    ['Online Shop', 'shop'],
    ['Templates', 'templates'],
    ['Pricing', 'pricing'],
    ['Download', 'download'],
    ['FAQ', 'faq'],
  ];
  const pages: Array<[string, string]> = [['Video Editor', '/editor'], ['Videos', '/videos'], ['Reviews', '/reviews'], ['Community', '/community'], ['Developers', '/developers'], ['Shop demos', '/demos'], ['Contact', '/rose-support']];
  const [active, setActive] = useState('top');
  const scrollRef = React.useRef<HTMLDivElement>(null);
  const chipsRef = React.useRef<HTMLDivElement>(null);
  const go = (id: string) => {
    if (extra) { window.location.href = id === 'top' ? '/' : `/#${id}`; return; }
    const box = scrollRef.current;
    const el = document.getElementById(id);
    if (!box || !el) return;
    box.scrollTo({ top: id === 'top' ? 0 : el.offsetTop - 76, behavior: 'smooth' });
  };
  useEffect(() => {
    const box = scrollRef.current;
    if (!box) return;
    const on = () => {
      let cur = 'top';
      for (const [, id] of nav) {
        const el = document.getElementById(id);
        if (el && el.offsetTop - 80 <= box.scrollTop) cur = id;
      }
      setActive((a) => (a === cur ? a : cur));
    };
    box.addEventListener('scroll', on, { passive: true });
    return () => box.removeEventListener('scroll', on);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  // Dec 7 2026 (owner: ROSE on the PC said "scrolled" and the page did not move): this page scrolls inside its own box,
  // so Page Down / arrows / Space and a #section link (ROSE's website tour) now move that box too
  useEffect(() => {
    const box = scrollRef.current;
    if (!box) return;
    const toHash = () => { const h = decodeURIComponent(window.location.hash.replace(/^#/, '')); if (h) window.setTimeout(() => go(h), 300); };
    toHash();
    window.addEventListener('hashchange', toHash);
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (t && (/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName) || t.isContentEditable)) return;
      if (box.contains(t) && t !== box && t !== document.body) return; // the box handles its own keys
      const page = box.clientHeight * 0.85;
      const by: Record<string, number> = { PageDown: page, PageUp: -page, ArrowDown: 80, ArrowUp: -80, ' ': e.shiftKey ? -page : page };
      if (e.key === 'Home') { box.scrollTo({ top: 0, behavior: 'smooth' }); e.preventDefault(); return; }
      if (e.key === 'End') { box.scrollTo({ top: box.scrollHeight, behavior: 'smooth' }); e.preventDefault(); return; }
      const d = by[e.key];
      if (d) { box.scrollBy({ top: d, behavior: 'smooth' }); e.preventDefault(); }
    };
    window.addEventListener('keydown', onKey);
    return () => { window.removeEventListener('hashchange', toHash); window.removeEventListener('keydown', onKey); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => {
    const chip = chipsRef.current?.querySelector(`[data-id="${active}"]`) as HTMLElement | null;
    chip?.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' });
  }, [active]);


  const btnMain =
    'inline-flex h-12 items-center justify-center gap-2 rounded-[4px] bg-[#FF4D8D] px-6 text-sm font-bold tracking-wide text-white shadow-[0_0_30px_-6px_#FF4D8D] active:scale-[0.98]';
  const btnGhost =
    'inline-flex h-12 items-center justify-center gap-2 rounded-[4px] border border-white/20 px-6 text-sm font-semibold text-white hover:bg-white/5';

  return (
    <div ref={scrollRef} className="h-[100dvh] overflow-y-auto overscroll-y-contain bg-black text-white [scrollbar-width:none] [&::-webkit-scrollbar]:hidden" style={{ fontFamily: "'DM Sans', 'Noto Sans Bengali', sans-serif", WebkitOverflowScrolling: 'touch' }}>
      {/* NAV: logo row + the section buttons (they stay on top while scrolling) */}
      <header className="sticky top-0 z-40 border-b border-white/[0.06] bg-black/85 backdrop-blur-md">
        {/* 🔒 Dec 9 2026 (owner OK, home mockup): one row — ☰ (all sections), logo, MY ROSE BD, the sections on wide PCs, then Sign in + GET STARTED */}
        <div className="relative mx-auto flex h-14 max-w-[1760px] items-center gap-2.5 px-4 lg:px-10">
          <button type="button" aria-label="Menu" data-menu onClick={() => setMenu((m) => !m)} className="text-[22px] leading-none text-white">☰</button>
          <button type="button" onClick={() => go('top')} className="flex items-center gap-2">
            <RoseLogo size={30} className="text-white" />
            <span className="inline-flex items-center"><span className="text-[15px] font-extrabold tracking-[0.14em]">MY ROSE BD</span><span className="relative -top-px inline-flex"><VerifiedTick size={15} /></span></span>
          </button>
          <nav className="ml-auto hidden items-center gap-5 text-[13.5px] text-slate-400 xl:flex">
            {nav.filter(([, id]) => id !== 'top').map(([l, id]) => (
              <button key={id} type="button" data-id={id} onClick={() => go(id)} className={active === id ? 'text-pink-200' : 'hover:text-white'}>{l}</button>
            ))}
          </nav>
          <div className="ml-auto flex items-center gap-2 xl:ml-4">
            {/* LOCKED (owner, Nov 30): Gmail sign-in on the website (GoogleAccount.tsx) */}
            <span className="hidden sm:inline-flex"><GoogleChip back="/" /></span>
            {/* 🔒 Dec 14 2026 (owner OK, contrast mockup): a bit darker pink (pink-600) so the white text reads clearly */}
            <a href={APP_URL} className="inline-flex h-9 items-center rounded-full bg-pink-600 px-5 text-xs font-bold text-white shadow-[0_0_24px_-6px_#FF4D8D] hover:bg-pink-500">
            {signedIn ? 'OPEN ROSE' : 'GET STARTED'}
            </a>
          </div>
          {menu && (
            <div data-menu className="absolute left-3 top-14 z-50 w-60 overflow-hidden rounded-2xl border border-white/10 bg-[#0d1017] py-1 shadow-2xl">
              {nav.map(([l, id]) => (
                <button key={id} type="button" onClick={() => { setMenu(false); go(id); }} className={`block w-full px-4 py-2.5 text-left text-sm ${active === id ? 'text-pink-200' : 'text-slate-300 hover:bg-white/5'}`}>{l}</button>
              ))}
              <div className="border-t border-white/10 py-1">{pages.map(([l, h]) => <a key={h} href={h} className="block px-4 py-2.5 text-sm text-slate-300 hover:bg-white/5">{l}</a>)}</div>
              <div className="border-t border-white/10 px-3 py-2 sm:hidden"><GoogleChip back="/" /></div>
            </div>
          )}
        </div>
      </header>

      {/* 🔒 Dec 11 2026 (owner OK, homepage-mockup.png): new clean homepage top (HomeV2.tsx). Videos, Reviews and Community have
          their own pages now (/videos, /reviews, /community — same Landing, page view below) */}
      {extra ? (
        <section id="top" role="main" className="pt-6">
          {extra === 'videos' && <LandingVideos />}
          {extra === 'reviews' && <SiteReviews />}
          {extra === 'community' && <RoseCommunity />}
        </section>
      ) : (
        <HomeV2 appUrl={APP_URL} signedIn={signedIn} />
      )}

      {!extra && (<>
      {/* PRICING */}
      <section id="pricing" className="mx-auto max-w-[1200px] border-t border-white/[0.06] px-5 py-16 md:px-10 md:py-24">
        <p className="text-xs font-bold tracking-[0.3em] text-pink-300">PRICING</p>
        <h2 className="mt-2 text-3xl font-extrabold md:text-4xl">Start free. Go Premium anytime.</h2>
        {(() => {
          // 🔒 Dec 4 2026 12:11 (owner OK): plans show ROSE tokens (one balance for voice + typing); top-ups are the packs
          const tok = (p: Plan) => Number(p.tokens ?? (Number(p.voice_credits) * 80 + Number(p.text_credits) * 3)) || 0;
          const isPack = (p: Plan) => /top-up/i.test(String(p.name)) || Number(p.text_credits) === 0 || Number(p.voice_credits) === 0;
          const main = plans.filter((p) => !isPack(p));
          const packs = plans.filter(isPack);
          const selected = pick ?? (main[1]?.id || main[0]?.id || 'free');
          const n = (x: number) => Number(x || 0).toLocaleString('en-IN');
          const cards = [
            {
              id: 'free',
              name: 'FREE',
              price: 0,
              per: '',
              lines: ['Daily free replies', 'Text + voice with your own free key', 'Personal, Student, Business modes'],
              href: APP_URL,
            },
            ...main.map((p) => ({
              id: p.id,
              name: String(p.name).toUpperCase(),
              price: Number(p.price_bdt),
              per: p.months > 1 ? `/ ${p.months} months` : '/ month',
              lines: [`${n(tok(p))} ROSE tokens`, 'Talk + type from one balance', 'No API key needed'],
              href: `${APP_URL}?buy=${p.id}`,
            })),
          ];
          return (
            <>
              <div className={`mt-8 grid gap-3 sm:grid-cols-2 ${cards.length >= 4 ? 'lg:grid-cols-4' : 'lg:grid-cols-3'}`}>
                {cards.map((c) => {
                  const on = selected === c.id;
                  return (
                    <div
                      key={c.id}
                      role="button"
                      tabIndex={0}
                      onClick={() => setPick(c.id)}
                      onKeyDown={(e) => e.key === 'Enter' && setPick(c.id)}
                      className={`flex cursor-pointer flex-col rounded-[4px] border p-5 transition-all ${
                        on ? 'border-pink-400 bg-pink-500/[0.07] shadow-[0_0_40px_-12px_#FF4D8D]' : 'border-white/[0.08] bg-white/[0.03] hover:border-white/25'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <h3 className="text-sm font-extrabold tracking-[0.2em]">{c.name}</h3>
                        <span className={`flex h-5 w-5 items-center justify-center rounded-[3px] border ${on ? 'border-pink-400 bg-pink-400' : 'border-white/25'}`}>
                          {on && <span className="h-2 w-2 bg-black" />}
                        </span>
                      </div>
                      <p className="mt-3 text-3xl font-extrabold">
                        ৳{n(c.price)} <span className="text-xs font-semibold text-slate-400">{c.per}</span>
                      </p>
                      <ul className="mt-3 flex-1 space-y-1.5 text-xs text-slate-300">
                        {c.lines.map((l) => (
                          <li key={l} className="flex items-start gap-2">
                            <span className="mt-1.5 h-1.5 w-1.5 shrink-0 bg-pink-400" />
                            {l}
                          </li>
                        ))}
                      </ul>
                      <a
                        href={c.href}
                        onClick={(e) => e.stopPropagation()}
                        className={`mt-5 flex h-11 items-center justify-center rounded-[4px] text-xs font-bold ${on ? 'bg-[#FF4D8D] text-white' : 'border border-white/20'}`}
                      >
                        {c.id === 'free' ? 'START FREE' : `GET ${c.name}`}
                      </a>
                    </div>
                  );
                })}
              </div>
              {packs.length > 0 && (
                <>
                  <p className="mt-6 text-xs font-bold tracking-[0.25em] text-teal-300">NEED MORE? TOP-UP PACKS</p>
                  <div className="mt-3 grid gap-3 sm:grid-cols-2">
                    {packs.map((p) => (
                      <a
                        key={p.id}
                        href={`${APP_URL}?buy=${p.id}`}
                        className="flex items-center justify-between gap-3 rounded-[4px] border border-teal-400/30 bg-teal-500/[0.05] px-4 py-3 hover:border-teal-300/60"
                      >
                        <span>
                          <span className="block text-sm font-extrabold tracking-wider">{String(p.name).toUpperCase()}</span>
                          <span className="block text-xs text-slate-400">
                            {`${n(tok(p))} ROSE tokens`}
                          </span>
                        </span>
                        <span className="text-xl font-extrabold">৳{n(Number(p.price_bdt))}</span>
                      </a>
                    ))}
                  </div>
                </>
              )}
            </>
          );
        })()}
        <p className="mt-3 text-xs text-slate-500">Pay with bKash · Nagad · Rocket · Gift code</p>
      </section>

      {/* DOWNLOAD */}
      <section id="download" className="border-y border-white/[0.06] bg-[#06070B]">
        <div className="mx-auto max-w-[1200px] px-5 py-16 md:px-10 md:py-24">
          <p className="text-xs font-bold tracking-[0.3em] text-teal-300">DOWNLOAD</p>
          <h2 className="mt-2 text-3xl font-extrabold md:text-4xl">Use ROSE everywhere.</h2>
          <div className="mt-8 grid gap-3 md:grid-cols-3">
            <button type="button" onClick={install} className="flex items-center gap-4 rounded-[4px] border border-teal-400/50 bg-teal-500/[0.06] p-5 text-left">
              <MonitorSmartphone className="h-8 w-8 text-teal-300" />
              <span>
                <span className="block text-sm font-bold">Web app · Install now</span>
                <span className="block text-xs text-slate-400">Any phone or computer browser</span>
              </span>
            </button>
            {/* Dec 2 2026 (owner): never "Coming soon" — without a set link the card opens /beta (APK v12.1.3 is live there) */}
            <a href={links.apk || '/beta'} onClick={() => { if (links.apk && !links.play) countApp('landing'); }} className="flex items-center gap-4 rounded-[4px] border border-emerald-400/50 bg-emerald-500/[0.06] p-5">
              <Download className="h-8 w-8 text-slate-300" />
              <span>
                <span className="block text-sm font-bold">Android · APK{links.play ? ' / Google Play' : ''}</span>
                <span className="block text-xs text-slate-400">Download now · tap, then open the file and tap Install</span>
                <AppCount />
              </span>
            </a>
            {/* Dec 2 2026 (owner OK): how to install the APK — 2-minute video in ROSE's own voice */}
            <a href="/guide/apk.html" className="flex items-center gap-4 rounded-[4px] border border-pink-400/50 bg-pink-500/[0.06] p-5">
              <span className="flex h-8 w-8 items-center justify-center text-xl text-pink-300">▶</span>
              <span>
                <span className="block text-sm font-bold">How to install the APK · 2 min video</span>
                <span className="block text-xs text-slate-400">Download, which permissions to allow, and why it is safe</span>
              </span>
            </a>
            {/* Dec 4 2026 (owner OK, LOCKED): Microsoft's own "Get it from Microsoft" badge (official image from
                get.microsoft.com, never redrawn) on the left · name · download sign on the right; the whole card opens the Store */}
            <a href={links.windows || undefined} target={links.windows ? '_blank' : undefined} rel="noopener" className={`flex items-center gap-4 rounded-[4px] border p-5 ${links.windows ? 'border-sky-400/50 bg-sky-500/[0.06]' : 'border-white/[0.08] opacity-80'}`}>
              {links.windows ? (
                <img src="https://get.microsoft.com/images/en-us%20dark.svg" alt="Get it from Microsoft" className="h-12 w-auto shrink-0" loading="lazy" onError={(e) => { (e.currentTarget as HTMLImageElement).style.display = 'none'; }} />
              ) : (
                <Download className="h-8 w-8 text-slate-300" />
              )}
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-bold">Windows · PC</span>
                <span className="block text-xs text-slate-400">{links.windows ? 'Microsoft Store · free' : 'Now: open in Chrome or Edge, tap Install in the address bar'}</span>
              </span>
              {links.windows && (
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border-2 border-sky-400 text-sky-300">
                  <Download className="h-5 w-5" />
                </span>
              )}
            </a>
          </div>
          <div className="mt-4 grid gap-2 text-xs text-slate-400 md:grid-cols-3">
            <p><b className="text-slate-200">Phone (Android):</b> open myrosebd.com/app in Chrome → ⋮ → Add to Home screen / Install app.</p>
            <p><b className="text-slate-200">iPhone:</b> open in Safari → Share → Add to Home Screen.</p>
            <p><b className="text-slate-200">PC:</b> Chrome or Edge → the install icon at the right of the address bar → Install.</p>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="mx-auto max-w-[1200px] px-5 py-16 md:px-10 md:py-24">
        <p className="text-xs font-bold tracking-[0.3em] text-pink-300">FAQ</p>
        <h2 className="mt-2 text-3xl font-extrabold">Questions</h2>
        <div className="mt-6 space-y-2">
          {FAQ.map(([q, a], i) => (
            <div key={q} className="rounded-[4px] border border-white/[0.08]">
              <button type="button" onClick={() => setOpen(open === i ? null : i)} className="flex w-full items-center justify-between gap-3 px-4 py-4 text-left text-sm font-semibold">
                {q}
                <ChevronDown className={`h-4 w-4 shrink-0 transition-transform ${open === i ? 'rotate-180' : ''}`} />
              </button>
              {open === i && <p className="px-4 pb-4 text-sm leading-relaxed text-slate-400">{a}</p>}
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="relative overflow-hidden border-t border-white/[0.06]">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_100%,rgba(255,77,141,0.25),transparent_60%)]" />
        <div className="relative mx-auto max-w-3xl px-5 lg:px-10 py-20 text-center">
          <h2 className="text-3xl font-extrabold md:text-5xl">ROSE is waiting for you.</h2>
          <p className="mt-3 text-slate-300">রোজ আপনার অপেক্ষায় আছে।</p>
          <a href={APP_URL} className={`${btnMain} mt-7`}>
            <MessageCircle className="h-4 w-4" /> Talk to ROSE
          </a>
        </div>
      </section>

      </>)}

      {/* CONTACT + POLICIES */}
      {/* Dec 3 2026 2:14 PM (owner OK, mockup v3): the new footer (SiteFooter.tsx) */}
      <SiteFooter />
    </div>
  );
};

export default Landing;
