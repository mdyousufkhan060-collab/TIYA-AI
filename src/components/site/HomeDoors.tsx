/**
 * 🔒 LOCKED (owner MD YOUSUF KHAN OK, Dec 9 2026 13:32 — mockups home_pc.jpg / home_phone_2col.jpg):
 * myrosebd.com homepage top (Dec 9 13:45 owner: admin screens bigger — one per row on phone, taller cards; 13:58: demo-shop banners bigger) — big title, two "doors" (ROSE AI left, ONLINE SHOP right), quick facts, the demo-shop
 * banners running in a line, and INSIDE THE ADMIN (real screens from public/seo). Own file; Landing.tsx shows it
 * as the #top section. Changes only when the owner asks.
 */
import React from 'react';

const SHOPS = ['fashionhub', 'foodbazaar', 'gadgetzone', 'glowbeauty', 'cakehouse', 'boighor', 'homenest', 'medicare', 'noorislamic', 'printpack', 'shopshotoi', 'sotadari'];
const SCREENS: Array<{ img: string; title: string; text: string; href: string; wide?: boolean }> = [
  { img: 'orders', title: 'Every order in one list', text: 'Sound alert · incomplete · buy-later · bulk print', href: '/order-management', wide: true },
  { img: 'shield', title: 'Order Shield', text: 'Risk 0–100 · block', href: '/courier-fraud-check' },
  { img: 'courier', title: 'Courier', text: 'Steadfast booking', href: '/courier-management' },
  { img: 'invoice', title: 'Invoice + sticker', text: 'A4 to POS 58 mm', href: '/invoice-generator', wide: true },
  { img: 'admin', title: 'One admin, phone and PC', text: 'Staff · reports · pixels · ROSE voice', href: '/ecommerce-admin-panel', wide: true },
];

const CSS = `
@keyframes hdOrb{0%,100%{transform:scale(1);box-shadow:0 0 70px #ec489977}50%{transform:scale(1.05);box-shadow:0 0 110px #ec4899aa}}
@keyframes hdToast{0%,8%{opacity:0;transform:translateY(18px)}14%,86%{opacity:1;transform:none}94%,100%{opacity:0;transform:translateY(-8px)}}
@keyframes hdMarq{from{transform:translateX(0)}to{transform:translateX(-50%)}}
@keyframes hdPhone{0%,100%{transform:translateY(0)}50%{transform:translateY(-130px)}}
.hd-orb{animation:hdOrb 3.2s ease-in-out infinite}.hd-toast{animation:hdToast 6s ease-in-out infinite}
.hd-marq{animation:hdMarq 50s linear infinite}.hd-marq:hover{animation-play-state:paused}.hd-phone{animation:hdPhone 12s ease-in-out infinite}
@media (prefers-reduced-motion:reduce){.hd-orb,.hd-toast,.hd-marq,.hd-phone{animation:none}}`;

export const HomeDoors: React.FC<{ appUrl: string; signedIn: boolean }> = ({ appUrl, signedIn }) => (
  <div className="relative">
    <style>{CSS}</style>
    <div className="mx-auto max-w-[1400px] px-3 pb-6 pt-7 text-center md:px-7 md:pt-12">
      <p className="text-[11px] font-bold tracking-[0.3em] text-pink-300">MADE IN BANGLADESH</p>
      <h1 className="mt-3 text-[32px] font-extrabold leading-[1.05] tracking-tight md:text-[56px]">
        One home for your <span className="bg-gradient-to-r from-pink-400 via-violet-400 to-teal-300 bg-clip-text text-transparent">voice AI</span>
        <br className="hidden md:block" /> and your <span className="bg-gradient-to-r from-pink-400 via-violet-400 to-teal-300 bg-clip-text text-transparent">online shop</span>.
      </h1>
      <p className="mt-3 text-sm text-slate-400 md:text-[17px]">Talk to ROSE in Bangla — or open your shop in minutes. Choose your door.</p>
      <p className="mt-1 text-sm text-slate-500">বাংলায় ROSE-এর সাথে কথা বলুন — অথবা কয়েক মিনিটে নিজের অনলাইন দোকান খুলুন।</p>
    </div>

    {/* THE TWO DOORS */}
    <div className="mx-auto grid max-w-[1400px] gap-4 px-3 md:grid-cols-2 md:px-7">
      <div className="relative overflow-hidden rounded-[28px] border border-[#5b1d3d] p-6 md:min-h-[470px] md:p-8" style={{ background: 'radial-gradient(120% 90% at 20% 0%,#4a1532 0%,#1a0d1f 55%,#0d0a14 100%)' }}>
        <p className="text-xs font-bold tracking-[0.22em] text-pink-300">ROSE AI</p>
        <h2 className="mt-2 text-[26px] font-extrabold leading-[1.1] md:text-[34px]">Talk in Bangla.<br />ROSE listens.</h2>
        <p className="mt-2 max-w-[330px] text-[15px] text-slate-300">Voice and chat for daily life, study and business — 22 languages, 12 personalities.</p>
        <div className="mt-3 flex flex-wrap gap-1.5">{['Personal', 'Student', 'Business'].map((c) => <span key={c} className="rounded-full border border-white/15 px-3 py-1 text-xs text-slate-200">{c}</span>)}</div>
        <a href={appUrl} className="mt-5 inline-flex items-center gap-2 rounded-2xl bg-pink-500 px-6 py-3 text-[15px] font-extrabold text-white hover:bg-pink-400">🎙 {signedIn ? 'Open ROSE' : 'Talk to ROSE'}</a>
        <div aria-hidden className="hd-orb absolute right-4 top-4 h-[70px] w-[70px] rounded-full md:right-9 md:top-16 md:h-[230px] md:w-[230px]" style={{ background: 'radial-gradient(circle at 40% 35%,#f9a8d4 0%,#ec4899 35%,#6d28d9 75%)' }} />
        <div aria-hidden className="mt-4 space-y-2 text-[13px] md:absolute md:bottom-7 md:right-7 md:mt-0 md:w-[300px]">
          <p className="ml-14 rounded-2xl bg-pink-500 px-3.5 py-2.5">আজ আমার কী কী কাজ আছে?</p>
          <p className="rounded-2xl border border-white/10 bg-white/[0.08] px-3.5 py-2.5">আজ ৩টা কাজ — সকালে ক্লাস, বিকেলে অর্ডার প্যাকিং…</p>
          <p className="ml-14 hidden w-36 rounded-2xl bg-pink-500 px-3.5 py-2.5 md:block">ধন্যবাদ ROSE</p>
        </div>
      </div>

      <div className="relative overflow-hidden rounded-[28px] border border-[#13504a] p-6 md:min-h-[470px] md:p-8" style={{ background: 'radial-gradient(120% 90% at 80% 0%,#0d3b36 0%,#0b1c1d 55%,#090f12 100%)' }}>
        <p className="text-xs font-bold tracking-[0.22em] text-teal-300">ONLINE SHOP</p>
        <h2 className="mt-2 text-[26px] font-extrabold leading-[1.1] md:text-[34px]">Your shop.<br />Live in minutes.</h2>
        <p className="mt-2 max-w-[330px] text-[15px] text-slate-300">13 designs, your own domain, COD and bKash/Nagad, courier and fake-order check.</p>
        <div className="mt-3 flex flex-wrap gap-1.5">{['Order Shield', 'Steadfast', 'Invoice'].map((c) => <span key={c} className="rounded-full border border-white/15 px-3 py-1 text-xs text-slate-200">{c}</span>)}</div>
        <div className="mt-5 flex flex-wrap items-center gap-3">
          <a href="/start" className="inline-flex rounded-2xl bg-teal-500 px-6 py-3 text-[15px] font-extrabold text-[#04211e] hover:bg-teal-400">Start free · 15 days</a>
          <a href="/mall" className="text-sm font-semibold text-teal-200 hover:text-white">See demo shops ›</a>
        </div>
        <div className="mt-4 grid grid-cols-2 gap-2 md:hidden">
          <img src="/banners/demo-fashionhub.jpg" alt="FashionHub demo shop" className="w-full rounded-lg" loading="lazy" />
          <img src="/banners/demo-foodbazaar.jpg" alt="FoodBazaar demo shop" className="w-full rounded-lg" loading="lazy" />
        </div>
        <div aria-hidden className="absolute right-8 top-7 hidden h-[420px] w-[210px] overflow-hidden rounded-[30px] border-[7px] border-[#1d2430] bg-white md:block">
          <div className="hd-phone">{['glowbeauty', 'cakehouse', 'gadgetzone', 'sotadari', 'homenest', 'medicare'].map((s) => <img key={s} src={`/banners/demo-${s}.jpg`} alt="" className="mb-1.5 block w-full" loading="lazy" />)}</div>
        </div>
        <div className="hd-toast mt-4 rounded-2xl bg-white px-4 py-3 text-[13px] text-slate-900 shadow-2xl md:absolute md:right-[190px] md:top-[300px] md:mt-0 md:w-[230px]">
          🛍 New order · <span className="font-bold text-green-600">1,250 Tk</span><b className="block">Risk 8/100 · Safe ✓</b>
        </div>
      </div>
    </div>

    {/* QUICK FACTS */}
    <div className="mx-auto grid max-w-[700px] grid-cols-2 gap-4 px-4 py-7 text-center text-[13px] text-slate-400 md:grid-cols-4">
      {([['22', 'languages'], ['13', 'shop designs'], ['15 days', 'free trial'], ['24/7', 'ROSE']] as Array<[string, string]>).map(([n, l]) => (
        <div key={l}><b className="block text-[26px] font-extrabold text-white">{n}</b>{l}</div>
      ))}
    </div>

    {/* DEMO SHOPS RUNNING IN A LINE (tap = open that demo shop) */}
    <div className="overflow-hidden py-2">
      <div className="hd-marq flex w-max gap-3 md:gap-4">
        {[...SHOPS, ...SHOPS].map((s, i) => (
          <a key={i} href={`https://${s}.myrosebd.com/`} aria-label={`${s} demo shop`} tabIndex={i < SHOPS.length ? 0 : -1}>
            <img src={`/banners/demo-${s}.jpg`} alt={i < SHOPS.length ? `${s} demo shop` : ''} className="h-[96px] w-auto rounded-2xl md:h-[150px]" loading="lazy" />
          </a>
        ))}
      </div>
    </div>

    {/* INSIDE THE ADMIN — real screens */}
    <div className="mx-auto max-w-[1400px] px-3 pt-8 md:px-7">
      <p className="text-xs font-bold tracking-[0.25em] text-teal-300">INSIDE THE ADMIN</p>
      <h2 className="mt-1.5 text-[28px] font-extrabold md:text-[30px]">Real screens. Not promises.</h2>
    </div>
    <div className="mx-auto grid max-w-[1400px] auto-rows-[260px] grid-cols-1 gap-3.5 px-3 pb-12 pt-4 md:auto-rows-[300px] md:grid-cols-[2fr_1fr_1fr] md:px-7">
      {SCREENS.map((c) => (
        <a key={c.img} href={c.href} className={`relative overflow-hidden rounded-[22px] border border-white/[0.07] bg-[#0f141d] hover:border-white/20 ${c.img === 'admin' ? 'md:col-span-2' : ''}`}>
          <h3 className="relative z-[1] px-4 pt-4 text-base font-bold">{c.title}</h3>
          <p className="relative z-[1] px-4 text-xs text-slate-400">{c.text}</p>
          <img src={`/seo/${c.img}.webp`} alt={c.title} loading="lazy" className="absolute left-4 top-[70px] w-[180%] max-w-none rounded-tl-[10px] md:w-[125%]" />
        </a>
      ))}
    </div>
  </div>
);

export default HomeDoors;
