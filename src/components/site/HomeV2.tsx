/**
 * 🔒 Dec 11 2026 09:30 (owner OK on homepage-mockup.png: "ইন্টারন্যাশনাল ভাবে… গোছাও"): the NEW HOMEPAGE TOP — one clear
 * hero (one message, Start free + video), the numbers, ROSE AI + Online Shop side by side, the 13 shop designs as tall
 * phones (ShopPhoneRail.tsx), how it works in 3 steps, and 6 real admin screens. One dark style, one pink accent, round
 * cards. Pricing, Download, FAQ and the footer follow in Landing.tsx. Own file.
 */
import React from 'react';
import { ShopPhoneRail } from './ShopPhoneRail';
import { HomeEditor } from './HomeEditor'; // 🔒 Dec 24 2026

const K: React.FC<{ c?: string; children: React.ReactNode }> = ({ c = 'text-pink-300', children }) => <p className={`text-xs font-bold tracking-[0.3em] ${c}`}>{children}</p>;
const H2: React.FC<{ children: React.ReactNode }> = ({ children }) => <h2 className="mt-2 text-[30px] font-extrabold leading-[1.1] tracking-tight md:text-[44px]">{children}</h2>;
export const Sec: React.FC<{ id?: string; children: React.ReactNode; className?: string }> = ({ id, children, className = '' }) => (
  <section id={id} className={`border-t border-white/[0.06] py-16 md:py-24 ${className}`}><div className="mx-auto max-w-[1200px] px-5 md:px-10">{children}</div></section>
);
export const btnMain = 'inline-flex h-12 items-center justify-center gap-2 rounded-full bg-gradient-to-r from-pink-500 to-pink-400 px-7 text-[15px] font-bold text-white shadow-[0_0_30px_-8px_#ec4899] active:scale-[0.98]';
export const btnGhost = 'inline-flex h-12 items-center justify-center gap-2 rounded-full border border-white/20 px-7 text-[15px] font-semibold text-slate-100 hover:bg-white/5';

const ADMIN: Array<[string, string, string]> = [
  ['orders', 'Orders', 'Every order in one place, with call and status.'],
  ['shield', 'Order Shield', 'Fake and risky orders flagged before you ship.'],
  ['courier', 'Courier in one tap', 'Steadfast, Pathao and RedX booking.'],
  ['invoice', 'Invoices', 'Printable receipts, sent at once.'],
  ['dashboard', 'Dashboard', 'Sales, visitors and ads at a glance.'],
  ['rose', 'ROSE autopilot', 'Answers customers and asks you before acting.'],
];

export const HomeV2: React.FC<{ appUrl: string; signedIn: boolean }> = ({ appUrl, signedIn }) => (
  <>
    {/* HERO */}
    <section id="top" role="main" className="relative overflow-hidden">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_50%_at_75%_30%,rgba(236,72,153,.18),transparent_70%)]" />
      <div className="relative mx-auto grid max-w-[1200px] items-center gap-10 px-5 pb-16 pt-12 md:grid-cols-[1.1fr_.9fr] md:px-10 md:pb-24 md:pt-20">
        <div>
          <span className="inline-block rounded-full border border-white/15 px-3.5 py-1.5 text-[13px] text-slate-300">🇧🇩 Made in Bangladesh · বাংলায় কথা বলে</span>
          <h1 className="mt-5 text-[44px] font-extrabold leading-[1.02] tracking-[-0.03em] md:text-[68px]">
            Your business,<br />run by <span className="bg-gradient-to-r from-pink-400 via-violet-400 to-teal-300 bg-clip-text text-transparent">AI</span>.<br />In Bangla.
          </h1>
          <p className="mt-5 max-w-[520px] text-[17px] leading-relaxed text-slate-400">ROSE talks with you, answers your customers and runs your online shop — orders, courier, fake-order check — from one app on your phone and PC.</p>
          <div className="mt-7 flex flex-wrap gap-3">
            <a href="/start" className={btnMain}>Start free · 15 days</a>
            <a href={signedIn ? appUrl : '#templates'} className={btnGhost}>{signedIn ? 'Open ROSE' : 'See shop designs'}</a>
          </div>
          <p className="mt-4 text-sm text-slate-500">Android · Windows · Web · Sign in with Google</p>
        </div>
        <div aria-hidden className="relative mx-auto h-[430px] w-full max-w-[360px] md:h-[560px] md:max-w-[460px]">
          <ShopPhoneRail only={['foodbazaar', 'fashionhub']} bare />
          <div className="absolute -left-2 top-[58%] z-10 rounded-2xl bg-white px-4 py-3 text-[14px] text-slate-900 shadow-2xl">🛒 নতুন অর্ডার এসেছে · ৳1,250<b className="block">Courier-এ পাঠাবো?</b></div>
          <div className="absolute bottom-[2%] right-[4%] z-10 rounded-2xl bg-white px-4 py-2.5 text-[14px] font-bold text-slate-900 shadow-2xl">✅ Order Shield · Safe 8/100</div>
        </div>
      </div>
      {/* numbers */}
      <div className="mx-auto max-w-[1200px] px-5 md:px-10">
        <div className="grid grid-cols-2 gap-y-5 border-y border-white/[0.06] py-7 text-center md:grid-cols-4">
          {([['22', 'languages'], ['13', 'shop designs'], ['1 min', 'to go live'], ['24/7', 'ROSE answers']] as Array<[string, string]>).map(([n, l]) => (
            <div key={l}><b className="block text-[30px] font-extrabold">{n}</b><span className="text-sm text-slate-400">{l}</span></div>
          ))}
        </div>
      </div>
    </section>

    {/* TWO POWERS */}
    <Sec id="rose">
      <K>TWO POWERS, ONE APP</K>
      <H2>An AI that talks — and a shop that sells.</H2>
      <div className="mt-10 grid gap-5 md:grid-cols-2">
        <a href={appUrl} className="block rounded-[28px] border border-white/[0.08] p-7 md:p-9" style={{ background: 'radial-gradient(120% 100% at 0 0,#3b0d2c,#0d0e13 60%)' }}>
          <K>ROSE AI</K>
          <h3 className="mt-2 text-[26px] font-extrabold md:text-[30px]">Your Bangla voice assistant</h3>
          <p className="mt-2 leading-relaxed text-slate-400">Talk naturally. ROSE opens apps on your PC, writes, explains, reminds, and helps students and families.</p>
          <ul className="mt-4 space-y-1.5 text-slate-200"><li>🎙 Live voice in Bangla and 21 more languages</li><li>💻 Controls your Windows PC</li><li>👩‍💼 A team of 5 AI agents</li></ul>
          <p className="mt-5 font-bold text-pink-300">Talk to ROSE →</p>
        </a>
        <a id="shop" href="/start" className="block rounded-[28px] border border-white/[0.08] p-7 md:p-9" style={{ background: 'radial-gradient(120% 100% at 100% 0,#0d3b36,#0d0e13 60%)' }}>
          <K c="text-teal-300">ONLINE SHOP</K>
          <h3 className="mt-2 text-[26px] font-extrabold md:text-[30px]">Your website in 1 minute</h3>
          <p className="mt-2 leading-relaxed text-slate-400">Pick a design, add your name and phone — your shop is live with COD, bKash/Nagad and courier.</p>
          <ul className="mt-4 space-y-1.5 text-slate-200"><li>🛡 Order Shield blocks fake orders</li><li>📦 Steadfast · Pathao · RedX</li><li>📱 Full admin on your phone</li></ul>
          <p className="mt-5 font-bold text-teal-300">Start free · 15 days →</p>
        </a>
      </div>
    </Sec>

    <HomeEditor />

    {/* TEMPLATES */}
    <section id="templates" className="border-t border-white/[0.06] py-16 md:py-24">
      <div className="mx-auto max-w-[1200px] px-5 md:px-10">
        <K>TEMPLATES</K>
        <H2>16 shop designs. Ready today.</H2>
        <p className="mt-3 text-[17px] text-slate-400">Tap a design to open the live demo — or its admin panel.</p>
      </div>
      <div className="mx-auto mt-9 max-w-[1440px]"><ShopPhoneRail /></div>
      <div className="mx-auto mt-6 max-w-[1200px] px-5 md:px-10"><a href="/demos" className={btnGhost}>See all 16 designs →</a></div>
    </section>

    {/* HOW IT WORKS */}
    <Sec id="how">
      <K>HOW IT WORKS</K>
      <H2>Live in three steps.</H2>
      <div className="mt-10 grid gap-5 md:grid-cols-3">
        {([['Pick a design', '16 designs for food, fashion, grocery, pharmacy, computer parts, industrial and more.'], ['Add name & phone', 'Your logo and products — or let ROSE add them by voice.'], ['Start selling', 'yourshop.myrosebd.com or your own domain, in 1 minute.']] as Array<[string, string]>).map(([t, d], i) => (
          <div key={t} className="rounded-3xl border border-white/[0.08] bg-[#0d0e13] p-7">
            <span className="grid h-11 w-11 place-items-center rounded-full bg-pink-400 text-lg font-extrabold text-black">{i + 1}</span>
            <h3 className="mt-4 text-[21px] font-bold">{t}</h3>
            <p className="mt-1.5 text-slate-400">{d}</p>
          </div>
        ))}
      </div>
    </Sec>

    {/* INSIDE THE ADMIN */}
    <Sec id="admin">
      <K c="text-teal-300">INSIDE THE ADMIN</K>
      <H2>Everything a Bangladeshi shop needs.</H2>
      <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {ADMIN.map(([f, t, d]) => (
          <div key={f} className="overflow-hidden rounded-3xl border border-white/[0.08] bg-[#0d0e13]">
            <img src={`/seo/banners/${f}.webp?v=2`} alt={t} loading="lazy" className="h-[190px] w-full object-cover object-top" />
            <div className="p-5"><h3 className="text-[19px] font-bold">{t}</h3><p className="mt-1 text-[14.5px] text-slate-400">{d}</p></div>
          </div>
        ))}
      </div>
    </Sec>
  </>
);
