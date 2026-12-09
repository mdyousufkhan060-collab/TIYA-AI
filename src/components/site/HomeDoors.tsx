/**
 * 🔒 LOCKED (owner MD YOUSUF KHAN OK, Dec 9 2026 13:32 — mockups home_pc.jpg / home_phone_2col.jpg):
 * myrosebd.com homepage top (Dec 9 13:45 owner: admin screens bigger — one per row on phone, taller cards; 13:58: demo-shop banners bigger; 15:01: ROSE door = old site picture left + words right, phone shows all 12 shops in a loop; 15:32: INSIDE THE ADMIN = 8 blue banners; 15:39: smaller, one swipe row, moves by itself) — big title, two "doors" (ROSE AI left, ONLINE SHOP right), quick facts, the demo-shop
 * banners running in a line, and INSIDE THE ADMIN (real screens from public/seo). Own file; Landing.tsx shows it
 * as the #top section. Changes only when the owner asks.
 */
import React from 'react';

const SHOPS = ['fashionhub', 'foodbazaar', 'gadgetzone', 'glowbeauty', 'cakehouse', 'boighor', 'homenest', 'medicare', 'noorislamic', 'printpack', 'shopshotoi', 'sotadari'];
// Dec 9 2026 15:32 (owner): INSIDE THE ADMIN = 8 banners in his blue "Admin Panel" style (public/seo/banners), made from
// real demo-admin screens (staff = his own picture). Tap = that topic's page.
const BANNERS: Array<{ img: string; title: string; href: string }> = [
  { img: 'dashboard', title: 'Admin dashboard', href: '/ecommerce-admin-panel' },
  { img: 'orders', title: 'All orders', href: '/order-management' },
  { img: 'shield', title: 'Order Shield — fake order check', href: '/courier-fraud-check' },
  { img: 'courier', title: 'Courier booking', href: '/courier-management' },
  { img: 'invoice', title: 'Invoice and sticker', href: '/invoice-generator' },
  { img: 'website', title: 'Website and SEO', href: '/ecommerce-website-bangladesh' },
  { img: 'rose', title: 'ROSE auto-pilot', href: '/ecommerce-admin-panel' },
  { img: 'staff', title: 'Staff management', href: '/ecommerce-admin-panel' },
];

/** Dec 9 15:39 owner: the 8 banners smaller, side by side in one row — swipe left/right; it also moves by itself every 3 s
 *  (stops while a finger or the mouse is on it). */
const BannerRow: React.FC = () => {
  const ref = React.useRef<HTMLDivElement>(null);
  const hold = React.useRef(false);
  React.useEffect(() => {
    const t = window.setInterval(() => {
      const el = ref.current;
      if (!el || hold.current) return;
      const card = el.firstElementChild as HTMLElement | null;
      const step = (card?.offsetWidth || 300) + 14;
      if (el.scrollLeft + el.clientWidth >= el.scrollWidth - 8) el.scrollTo({ left: 0, behavior: 'smooth' });
      else el.scrollBy({ left: step, behavior: 'smooth' });
    }, 3000);
    return () => window.clearInterval(t);
  }, []);
  const on = () => { hold.current = true; };
  const off = () => { hold.current = false; };
  const move = (d: number) => { const el = ref.current; if (el) el.scrollBy({ left: d * ((el.firstElementChild as HTMLElement | null)?.offsetWidth || 300), behavior: 'smooth' }); };
  return (
    <div className="relative mx-auto max-w-[1400px] pb-12 pt-4" onMouseEnter={on} onMouseLeave={off} onTouchStart={on} onTouchEnd={() => window.setTimeout(off, 4000)}>
      <div ref={ref} className="flex snap-x snap-mandatory gap-3.5 overflow-x-auto scroll-smooth px-3 pb-2 md:px-7 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {BANNERS.map((c) => (
          <a key={c.img} href={c.href} className="block w-[78%] shrink-0 snap-start overflow-hidden rounded-2xl border border-white/[0.08] sm:w-[46%] md:w-[31%]">
            <img src={`/seo/banners/${c.img}.webp`} alt={`MY ROSE BD admin — ${c.title}`} width={1672} height={941} loading="lazy" className="block h-auto w-full" />
          </a>
        ))}
      </div>
      <button type="button" aria-label="Back" onClick={() => move(-1)} className="absolute left-2 top-1/2 hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-black/70 text-xl text-white hover:bg-black md:flex">‹</button>
      <button type="button" aria-label="Next" onClick={() => move(1)} className="absolute right-2 top-1/2 hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-black/70 text-xl text-white hover:bg-black md:flex">›</button>
    </div>
  );
};

const CSS = `
@keyframes hdOrb{0%,100%{transform:scale(1);box-shadow:0 0 70px #ec489977}50%{transform:scale(1.05);box-shadow:0 0 110px #ec4899aa}}
@keyframes hdToast{0%,8%{opacity:0;transform:translateY(18px)}14%,86%{opacity:1;transform:none}94%,100%{opacity:0;transform:translateY(-8px)}}
@keyframes hdMarq{from{transform:translateX(0)}to{transform:translateX(-50%)}}
@keyframes hdPhone{from{transform:translateY(0)}to{transform:translateY(-50%)}}
.hd-orb{animation:hdOrb 3.2s ease-in-out infinite}.hd-toast{animation:hdToast 6s ease-in-out infinite}
.hd-marq{animation:hdMarq 50s linear infinite}.hd-marq:hover{animation-play-state:paused}.hd-phone{animation:hdPhone 36s linear infinite}.hd-phone:hover{animation-play-state:paused}
@keyframes hdLive{0%,100%{opacity:1}50%{opacity:.35}}.hd-live{animation:hdLive 1.6s ease-in-out infinite}
@media (prefers-reduced-motion:reduce){.hd-orb,.hd-toast,.hd-marq,.hd-phone,.hd-live{animation:none}}`;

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
      {/* ROSE door — Dec 9 15:01 owner: the website's old ROSE picture (with the robot doll) on the left, the words on the right */}
      <div className="relative grid grid-cols-[0.8fr_1.2fr] overflow-hidden rounded-[28px] border border-[#5b1d3d] md:min-h-[470px] md:grid-cols-[0.9fr_1.1fr]" style={{ background: 'radial-gradient(120% 90% at 80% 0%,#4a1532 0%,#1a0d1f 55%,#0d0a14 100%)' }}>
        <div className="relative min-h-[300px] overflow-hidden">
          <img src="/rose-doll.webp" alt="ROSE, the Bangla voice AI assistant" className="absolute inset-0 h-full w-full object-cover object-[40%_20%]" />
          <div aria-hidden className="absolute inset-y-0 right-0 w-1/4" style={{ background: 'linear-gradient(90deg,rgba(26,13,31,0),#1d0e21)' }} />
          <span className="absolute bottom-3 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full border border-pink-400 bg-black/55 px-2.5 py-1 text-[9px] font-bold tracking-[0.15em] text-pink-100 md:bottom-5 md:px-3.5 md:py-1.5 md:text-xs"><span className="hd-live">●</span> LISTENING</span>
        </div>
        <div className="relative px-4 py-5 md:py-8 md:pl-4 md:pr-8">
          <p className="text-xs font-bold tracking-[0.22em] text-pink-300">ROSE AI</p>
          <h2 className="mt-2 text-[22px] font-extrabold leading-[1.1] md:text-[34px]">Talk in Bangla.<br />ROSE listens.</h2>
          <p className="mt-2 text-[13px] text-slate-300 md:text-[15px]">Voice and chat for daily life, study and business — 22 languages, 12 personalities.</p>
          <div className="mt-3 flex flex-wrap gap-1.5">{['Personal', 'Student', 'Business'].map((c) => <span key={c} className="rounded-full border border-white/15 px-2.5 py-1 text-[11px] text-slate-200 md:px-3 md:text-xs">{c}</span>)}</div>
          <a href={appUrl} className="mt-5 inline-flex items-center gap-2 rounded-2xl bg-pink-500 px-4 py-2.5 text-[13px] font-extrabold text-white hover:bg-pink-400 md:px-6 md:py-3 md:text-[15px]">🎙 {signedIn ? 'Open ROSE' : 'Talk to ROSE'}</a>
          <div aria-hidden className="mt-5 space-y-2 text-[12px] md:text-[13px]">
            <p className="ml-8 rounded-2xl bg-pink-500 px-3.5 py-2.5">আজ আমার কী কী কাজ আছে?</p>
            <p className="rounded-2xl border border-white/10 bg-white/[0.08] px-3.5 py-2.5">আজ ৩টা কাজ — সকালে ক্লাস, বিকেলে অর্ডার প্যাকিং…</p>
          </div>
        </div>
      </div>

      <div className="relative overflow-hidden rounded-[28px] border border-[#13504a] p-6 md:min-h-[470px] md:p-8 md:pr-[300px]" style={{ background: 'radial-gradient(120% 90% at 80% 0%,#0d3b36 0%,#0b1c1d 55%,#090f12 100%)' }}>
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
        <div aria-hidden className="absolute right-6 top-6 hidden h-[430px] w-[260px] overflow-hidden rounded-[32px] border-[7px] border-[#1d2430] bg-[#f1f5f9] md:block">
          <div className="hd-phone px-1.5 pt-1.5">{[...SHOPS, ...SHOPS].map((s, i) => <img key={i} src={`/banners/demo-${s}.jpg`} alt="" className="mb-1.5 block w-full rounded-lg" loading="lazy" />)}</div>
        </div>
        <div className="hd-toast mt-4 rounded-2xl bg-white px-4 py-3 text-[13px] text-slate-900 shadow-2xl md:absolute md:right-[230px] md:top-[320px] md:mt-0 md:w-[230px]">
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
    <BannerRow />
  </div>
);

export default HomeDoors;
