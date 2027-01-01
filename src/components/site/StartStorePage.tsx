import { StartPhones } from './StartPhones'; // 🔒 Dec 31 2026: every shop inside a phone, Google under each
import { StartMaking } from './StartMaking'; // 🔒 Dec 31 2026 22:46: no price page after the login
import { EasyLogin } from './EasyLogin'; // 🔒 Dec 25 2026: no form, straight into the shop
import { openMyShop, TEMP_NAME, TEMP_NAME_BN, tempSlug } from '../../lib/easyShop';
import { LifetimeBreakdown } from '../premium/LifetimeBreakdown'; // 🔒 Dec 14 2026
import { useLifetimeGift } from '../premium/LifetimeGift';
import React, { useEffect, useRef, useState } from 'react';
import { toChrome } from '../../lib/phoneBrowser';
import InAppBar from './InAppBar'; // 🔒 Dec 14 2026: Facebook app browser → OPEN IN CHROME
import { openOutside } from '../../lib/inAppBrowser';
import { Loader2 } from 'lucide-react';
import { rememberStartTry } from '../../lib/startAgain';
import { supabase, SUPABASE_PUBLISHABLE_KEY, SUPABASE_URL } from '../../lib/supabase';
import { BuyPlan, lifetimeTerms, RESERVED_SLUGS, loadDemos, slugify, uploadImage, type Demo } from '../workspace/StorePanel';
import { demoOwn } from '../../lib/demoSeed'; // 🔒 Dec 27 2026: each product's own choices
import { SELL_PLANS, STORE_DURATIONS, STORE_PLANS, tk, type StorePlanId } from '../../utils/storePlans';
import { livePrice, useLiveStorePrices } from '../../utils/liveStorePrices';
import { perMonth } from './WebPriceTable'; // 🔒 Dec 25 2026
import { PLAN_CONDITIONS } from '../../utils/planConditions';
import StartMyStores, { type MyStore } from './StartMyStores';

/**
 * myrosebd.com/start?d=foodbazaar — take a demo store as your own:
 * 🔒 Dec 25 2026 (owner OK, easy-start-phone): tap a design → Google sign-in → the shop is made and opens; no form.
 */
const KEY = 'rose_start_store';

export default function StartStorePage() {
  const qs = new URLSearchParams(window.location.search);
  const [key, setKey] = useState(qs.get('d') || localStorage.getItem(KEY) || '');
  const [demos, setDemos] = useState<Record<string, Demo>>({});
  const [email, setEmail] = useState<string | null>(null);
  const [ready, setReady] = useState(false);
  // Dec 1 2026 (owner): every website of this Gmail (StartMyStores.tsx); TAKE ANOTHER WEBSITE opens a fresh form
  const [existing, setExisting] = useState<MyStore[]>([]);
  const [another, setAnother] = useState(false);
  const [fromGoogle, setFromGoogle] = useState(false);
  const pre = (k: string) => (qs.get(k) || '').slice(0, 200);
  const [f, setF] = useState(() => {
    let saved: Record<string, string> = {};
    try { saved = JSON.parse(localStorage.getItem(KEY + '_form') || '{}'); } catch { /* ignore */ }
    const v = (k: string, q: string, d = '') => pre(q) || saved[k] || d;
    return {
      name: v('name', 'name'), nameBn: v('nameBn', 'bn'), slug: v('slug', 'slug'), email: '', email2: v('email2', 'e2'),
      whatsapp: v('whatsapp', 'wa').replace(/\D/g, '').slice(0, 11), phone2: v('phone2', 'ph2').replace(/\D/g, '').slice(0, 11),
      address: v('address', 'addr'), city: v('city', 'city', 'Dhaka'), sample: true, cats: v('cats', 'cats'),
    };
  });
  useEffect(() => {
    try { localStorage.setItem(KEY + '_form', JSON.stringify(f)); } catch { /* ignore */ }
  }, [f]);
  const [logo] = useState<File | null>(null);
  const [banners] = useState<File[]>([]);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState(() => (new URLSearchParams(window.location.search).get('again') ? 'লগইন শেষ হয়নি। ওপরের Google বাটনে আবার চাপ দিয়ে Gmail বাছুন।' : ''));
  // 🔒 Dec 13 2026 (owner OK): optional promo code (another shop's code, e.g. IYABD); kept across the Google login
  const [promo, setPromo] = useState(() => (new URLSearchParams(window.location.search).get('ref') || (() => { try { return localStorage.getItem('rose_start_promo') || ''; } catch { return ''; } })()).toUpperCase());
  const setPromoKeep = (v: string) => { const t = v.toUpperCase().replace(/[^A-Z0-9-]/g, '').slice(0, 40); setPromo(t); try { localStorage.setItem('rose_start_promo', t); } catch { /* ignore */ } };
  const [done, setDone] = useState<{ url: string; ends: string } | null>(null);
  // plan chosen here: 15-day free trial, 1 SHOP or 3 SHOPS (1-12 months) or the one-time LIFETIME website
  // Dec 3 2026 5:54 PM (owner asked): the chosen plan is kept through Google sign-in (sessionStorage)
  const savedPlan = (() => { try { return JSON.parse(sessionStorage.getItem('rose_start_plan') || 'null'); } catch { return null; } })();
  const [choice, setChoice] = useState<'trial' | 'monthly' | 'lifetime'>(qs.get('plan') === 'lifetime' ? 'lifetime' : savedPlan?.choice || 'trial');
  const [tier, setTier] = useState<StorePlanId>(savedPlan?.tier || 'starter');
  const [months, setMonths] = useState<number>(savedPlan?.months || 12);
  useEffect(() => {
    try { sessionStorage.setItem('rose_start_plan', JSON.stringify({ choice, tier, months })); } catch { /* ignore */ }
  }, [choice, tier, months]);
  const live = useLiveStorePrices();
  const lifePrice = live.lifetime;
  const gift = useLifetimeGift();
  const [needPay, setNeedPay] = useState(false);
  const [cond, setCond] = useState(false);

  useEffect(() => {
    document.title = 'Get your store · ROSE';
    if (qs.get('d')) localStorage.setItem(KEY, qs.get('d')!);
    void loadDemos().then(setDemos);
    const check = async () => {
      const { data } = await supabase.auth.getSession();
      const em = data.session?.user?.email || null;
      if (em) {
        setF((x) => ({ ...x, email: x.email || em }));
        const { data: st } = await supabase.from('stores').select('id,slug,name,template,subdomain_ready,custom_domain,domain_ready').eq('owner_id', data.session!.user.id).order('created_at');
        if (st && st[0]) {
          setExisting(st as MyStore[]);
          try { if (sessionStorage.getItem('rose_start_google')) { sessionStorage.removeItem('rose_start_google'); setFromGoogle(true); } } catch { /* ignore */ }
          // sign-up is over: a later Google login must open the app, not this page
          localStorage.removeItem(KEY);
          localStorage.removeItem(KEY + '_form');
        }
      }
      setEmail(em); // after his shops are known, so a second shop is never made by mistake
      setReady(true);
    };
    void check();
    const { data: sub } = supabase.auth.onAuthStateChange(() => void check());
    return () => sub.subscription.unsubscribe();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const d = demos[key];
  // 🔒 Dec 31 2026 22:46 (owner): back from Google → the calm screen until his shop opens; it goes away only when no shop is being made
  const [making, setMaking] = useState(() => { try { return choice === 'trial' && Boolean(qs.get('d')) && !qs.get('again') && sessionStorage.getItem('rose_start_google') === '1'; } catch { return false; } });
  useEffect(() => {
    if (!ready || (email && !existing.length)) return;
    const t = window.setTimeout(() => setMaking(false), existing.length ? 0 : 1500); // the login can arrive a moment after the page
    return () => window.clearTimeout(t);
  }, [ready, email, existing.length]);
  useEffect(() => { if (!making || busy) return; const t = window.setTimeout(() => setMaking(false), 20000); return () => window.clearTimeout(t); }, [making, busy]);
  const [askedPrices, setAskedPrices] = useState(false);
  // 🔒 Dec 25 2026: back from Google (he tapped Continue here) → the shop is made by itself, once
  const autoRef = useRef(false);
  useEffect(() => {
    if (!ready || !email || !d || autoRef.current || existing.length || choice !== 'trial') return;
    let tapped = false; try { tapped = sessionStorage.getItem('rose_start_google') === '1'; } catch { /* ignore */ }
    if (!tapped) return;
    autoRef.current = true;
    try { sessionStorage.removeItem('rose_start_google'); } catch { /* ignore */ }
    // 🔒 Dec 31 2026 21:34: only after a Gmail was really chosen just now; back from Google without choosing makes no shop
    void (async () => {
      let before = ''; try { before = sessionStorage.getItem('rose_start_before') || ''; sessionStorage.removeItem('rose_start_before'); } catch { /* ignore */ }
      const { data } = await supabase.auth.getSession();
      if (before && data.session?.user?.last_sign_in_at === before) return setMaking(false);
      void create();
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, email, d, existing.length, choice]);
  const set = (k: keyof typeof f, v: string | boolean) => setF((x) => ({ ...x, [k]: v }));
  // 🔒 Dec 31 2026: the design is handed over by the button itself (never the one chosen before)
  const google = async (design: string = key) => {
    if (design) localStorage.setItem(KEY, design);
    { const u = new URL(window.location.href); if (design) u.searchParams.set('d', design); if (openOutside(u.toString())) return; if (await toChrome(u.toString())) return; } // 🔒 Dec 14 2026: Google login is blocked inside the Facebook app · Jan 1 2027: makers' browsers → Chrome (phoneBrowser.ts)
    rememberStartTry(design); // 🔒 Dec 31 2026: lib/startAgain.ts
    const { data: now } = await supabase.auth.getSession();
    try { sessionStorage.setItem('rose_start_google', '1'); sessionStorage.setItem('rose_start_before', now.session?.user?.last_sign_in_at || ''); } catch { /* ignore */ }
    await supabase.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: `${window.location.origin}/start?d=${encodeURIComponent(design)}`, queryParams: { prompt: 'select_account' } } });
  };

  // Dec 3 2026 5:30 PM (owner OK, mockup): from a demo's "Use this design" — no design list again; Google, or no Google:
  // Gmail + password + shop details on the same page, then the store opens at once (15-day free trial)
  const [cameWithDesign] = useState(() => Boolean(qs.get('d'))); // from a demo's "Use this design"
  // 🔒 Dec 25 2026 (owner OK): phone = the designs, then the login card (?d=…); the phone's back button returns to the designs
  const [card, setCard] = useState(cameWithDesign);
  useEffect(() => {
    const back = () => { const k = new URLSearchParams(window.location.search).get('d'); setCard(Boolean(k)); if (k) setKey(k); };
    window.addEventListener('popstate', back);
    return () => window.removeEventListener('popstate', back);
  }, []);
  const pick = (k: string) => {
    setKey(k); setMsg(''); localStorage.setItem(KEY, k);
    const u = new URL(window.location.href); u.searchParams.set('d', k);
    if (card) window.history.replaceState({ easy: 1 }, '', u); else window.history.pushState({ easy: 1 }, '', u);
    setCard(true);
    if (window.innerWidth < 1024) window.setTimeout(() => document.getElementById('start-scroll')?.scrollTo({ top: 0 }), 0);
  };
  const toDesigns = () => {
    if ((window.history.state as { easy?: number } | null)?.easy) return window.history.back();
    const u = new URL(window.location.href); u.searchParams.delete('d'); window.history.replaceState(null, '', u); setCard(false);
  };
  const create = async (emailOverride?: string) => {
    setMsg('');
    // 🔒 Dec 25 2026: a name is only here when a link brought one (?name=…); else a working name, changed later in the admin
    const shopName = f.name.trim().length >= 3 ? f.name.trim() : TEMP_NAME;
    let slug = f.name.trim().length >= 3 ? slugify(f.slug || f.name) : tempSlug();
    if (!d) return setMsg('আগে একটা ডিজাইনে চাপ দিন।');
    if (slug.length < 3 || RESERVED_SLUGS.includes(slug)) slug = tempSlug();
    if (!/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(emailOverride || f.email || email || '')) return setMsg('Sign in with your Gmail first.');
    setBusy(true);
    if (choice === 'trial') setMaking(true);
    try {
      const { data: acc } = await supabase.rpc('my_website_access');
      const a = acc as { email?: string; ends_at?: string; stores_limit?: number } | null;
      if (existing.length) {
        // another website under the same Gmail: the plan's website count decides (BUSINESS PREMIUM = 3)
        const { data: adm } = await supabase.rpc('is_admin');
        if (!adm && existing.length >= (a?.stores_limit || 1)) {
          setChoice('monthly'); setTier('business'); setNeedPay(true);
          throw new Error(`Your plan allows ${a?.stores_limit || 1} website. For more websites, take the 3 SHOPS plan below, then tap START again.`);
        }
      }
      if (!a || !a.email) {
        const { error } = await supabase.rpc('start_website_trial');
        if (error) throw new Error(error.message);
      } else if (a.ends_at && new Date(a.ends_at) < new Date()) {
        if (choice !== 'trial') { setNeedPay(true); throw new Error('Your free trial was used before. Pay for the plan below first, then tap START again.'); }
        throw new Error('এই Gmail-এর ফ্রি ১৫ দিন আগেই শেষ হয়েছে। প্ল্যান নিতে WhatsApp করুন: 01719188777');
      }
      const row = (sl: string) => supabase
        .from('stores')
        .insert({
          slug: sl, template: key, name: shopName, name_bn: f.nameBn.trim() || (shopName === TEMP_NAME ? TEMP_NAME_BN : ''), tagline: d.tagline, logo: d.logo, color: d.color, accent: d.accent,
          city: f.city.trim(), phone: f.whatsapp, whatsapp: f.whatsapp, phone2: '', email: (emailOverride || f.email || email || '').trim(), email2: '',
          address: f.address.trim(), banners: d.banners, trust: d.trust, note: d.note, published: true, ref_by: promo || null,
        })
        .select('id, slug')
        .single();
      let { data: st, error } = await row(slug);
      for (let i = 0; i < 3 && error?.message.includes('duplicate'); i++) { slug = tempSlug(); ({ data: st, error } = await row(slug)); } // address taken → a free one
      if (error || !st) throw new Error(error?.message.includes('duplicate') ? 'This web address is taken. Try another.' : error?.message || 'Could not create the store.');
      const id = (st as { id: string }).id;
      const oneLineCats = String(f.cats || '').split('|').map((c) => c.trim()).filter(Boolean).slice(0, 6);
      if (oneLineCats.length) {
        // 🔒 Dec 13 2026: ROSE · ONE LINE gave the shop's own categories → those, no demo products (prices are the owner's)
        await supabase.from('store_categories').insert(oneLineCats.map((c, i) => ({ store_id: id, name: c, icon: d.categories[i % d.categories.length]?.[1] || '🛍️', sort: i })));
      } else if (f.sample) {
        const cats = d.categories.filter((c) => (c as unknown as unknown[])[4] !== 'x').map((c, i) => ({ store_id: id, name: c[0], icon: c[1], sort: i }));
        const { data: made } = await supabase.from('store_categories').insert(cats).select('id,name');
        const byName = new Map(((made as Array<{ id: string; name: string }>) || []).map((c) => [c.name, c.id]));
        await supabase.from('store_products').insert(
          // Dec 7 2026: extra demo-only products (8th field 'x') are not copied into a new real shop
          d.products.filter((p) => (p as unknown as unknown[])[7] !== 'x').map((p, i) => ({
            store_id: id, name: p[0], category_id: byName.get(p[1]) || null, emoji: p[2], price: p[3], old_price: p[4] || null, stock: 50,
            rx: p[5] === 'rx', ...demoOwn(p[0], d.options), sort: i, images: p[6] ? [String(p[6])] : [],
          })),
        );
      }
      const patch: Record<string, unknown> = {};
      if (logo) patch.logo_url = await uploadImage(id, logo, 400).catch(() => '');
      if (banners.length) {
        const urls = await Promise.all(banners.slice(0, 4).map((b) => uploadImage(id, b, 1400).catch(() => '')));
        patch.banners = urls.filter(Boolean).map((u, i) => ({ ...(d.banners[i] || d.banners[0]), title: i ? (d.banners[i] || d.banners[0]).title : shopName, img: u }));
      }
      if (Object.keys(patch).length) await supabase.from('stores').update(patch).eq('id', id);
      let url = `${window.location.origin}/shop/${slug}`;
      if (choice === 'trial') {
        // 🔒 Dec 25 2026: straight into his own shop; its own address is made ready behind (keepalive), the page works at once
        const { data: ss } = await supabase.auth.getSession();
        void fetch(`${SUPABASE_URL}/functions/v1/store-subdomain`, { method: 'POST', keepalive: true, headers: { 'Content-Type': 'application/json', apikey: SUPABASE_PUBLISHABLE_KEY, Authorization: `Bearer ${ss.session?.access_token || ''}` }, body: JSON.stringify({ store_id: id }) }).catch(() => undefined);
        localStorage.removeItem(KEY); localStorage.removeItem(KEY + '_form');
        await openMyShop(id, slug);
        return;
      }
      const { data: sd } = await supabase.functions.invoke('store-subdomain', { body: { store_id: id } }).catch(() => ({ data: null }));
      if ((sd as { ok?: boolean } | null)?.ok) url = `https://${slug}.myrosebd.com`;
      const { data: acc2 } = await supabase.rpc('my_website_access');
      localStorage.removeItem(KEY);
      localStorage.removeItem(KEY + '_form');
      setDone({ url, ends: (acc2 as { ends_at?: string } | null)?.ends_at || '' });
    } catch (e) {
      setMaking(false);
      setMsg(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  };

  // LOCKED (owner, Nov 28 2026 8:14 PM): pink, square-corner /start design approved from the review file
  // (public/demos/start-preview.html). Full width on every screen, no dark side edges. Do not change unless the owner asks.
  const shell = (body: React.ReactNode) => (
    <div id="start-scroll" className="flex h-[100dvh] w-full flex-col overflow-y-auto overscroll-y-contain bg-[#fde8f0] text-[#3b0a24] [&_*]:rounded-none" style={{ fontFamily: 'Poppins, system-ui, -apple-system, "Segoe UI", Roboto, "Noto Sans Bengali", sans-serif' }}>
      <div className="w-full flex-1 bg-[linear-gradient(180deg,#fbd3e3_0,#fde8f0_260px)] px-[clamp(14px,3vw,48px)] pt-[18px]">
        <a href="/demos" onClick={(e) => { if (card && !existing.length && !done) { e.preventDefault(); toDesigns(); } }} className="inline-block py-1 text-[14px] font-bold text-[#c21f66]">‹ All designs</a>
        <h1 className="mb-0.5 mt-2 text-[clamp(24px,3vw,38px)] font-extrabold tracking-tight text-[#6d0f3f]">নিজের অনলাইন দোকান খুলুন</h1>
        <p className="mb-4 text-[clamp(14px,1.4vw,17px)] font-semibold text-[#e5337f]">{card ? '১৫ দিন ফ্রি' : 'আপনার দোকান কম্পিউটারে আর মোবাইলে এমন দেখাবে · পছন্দেরটায় চাপ দিন'}</p>
        <InAppBar design={key} />
        {body}
        <p className="mt-7 pb-3.5 text-center text-[12.5px] text-[#6b5160]">ROSE · myrosebd.com · Help: WhatsApp 01719188777 · <a className="underline" href="/policies.html">Policies</a></p>
      </div>
      <div className="h-16 w-full shrink-0 bg-[linear-gradient(90deg,#6d0f3f,#b0205f_60%,#6d0f3f)] [clip-path:polygon(0_55%,18%_30%,40%_50%,62%_20%,82%_45%,100%_25%,100%_100%,0_100%)]" />
    </div>
  );
  const step = (n: number, t: string, b: string) => (
    <p className="mb-3 mt-1 flex items-center gap-2.5 text-[15px] font-semibold">
      <b className="grid h-7 w-7 shrink-0 place-items-center bg-[#6d0f3f] text-[14px] text-white">{n}</b>
      <span>{t} <span className="font-medium text-[#6b5160]">{b}</span></span>
    </p>
  );
  const panel = 'border-[1.5px] border-[#f3b8cf] bg-[#fff6f9] p-[18px] shadow-[0_10px_28px_rgba(109,15,63,0.08)] lg:p-[26px]';

  if (making && !(ready && existing.length)) return <StartMaking ready={ready && Boolean(email)} />;
  if (!ready) return shell(<Loader2 className="h-6 w-6 animate-spin text-[#e5337f]" />);

  const photo = (x: Demo) => {
    const p = (x.products || []).find((q) => q[6]);
    const u = p ? String(p[6]) : '';
    return !u ? '' : /^https?:/.test(u) ? u : `https://images.unsplash.com/${u}?w=600&q=65&auto=format&fit=crop`;
  };
  // 🔒 Dec 31 2026 (owner OK): the phones. 21:34 (owner: "সিলেক্ট করতে হবে"): the Google button always shows the list of Gmails, also when one is signed in already
  const designs = (
    <StartPhones demos={demos} chosen={key} narrow={card} email={email} busy={busy} photo={photo} onPrices={(k) => { setAskedPrices(true); pick(k); }}
      onGoogle={(k) => { setKey(k); void google(k); }} />
  );
  const twoCol = (left: React.ReactNode, right: React.ReactNode, showCard = true) => (
    <div className="grid gap-[22px] lg:grid-cols-[minmax(0,1fr)_clamp(360px,32vw,560px)] lg:items-start lg:gap-[clamp(20px,2.5vw,44px)]">
      <section>{left}</section>
      <aside className={`${panel} lg:sticky lg:top-[18px] ${showCard ? '' : 'hidden lg:block'}`}>{right}</aside>
    </div>
  );

  const planPrice = choice === 'lifetime' ? lifePrice : choice === 'monthly' ? livePrice(live, tier, months) : 0;
  const on = 'border-[3px] border-[#e5337f] bg-[#fde3ed]';
  const off = 'border-[1.5px] border-[#f3b8cf] bg-white';
  const plans = (
    <div className="space-y-2">
      {step(3, 'Choose a plan', 'প্ল্যান বাছুন')}
      <div className="grid gap-2 sm:grid-cols-3">
        {([
          ['trial', '15-day free trial', '0 Tk · pay later'],
          ['monthly', 'Monthly plan', `from ${tk(livePrice(live, 'starter', 1))} / month`],
          ['lifetime', 'Lifetime website', `${tk(lifePrice)} once`],
        ] as Array<['trial' | 'monthly' | 'lifetime', string, string]>).map(([k, t, sub]) => (
          <button key={k} type="button" onClick={() => setChoice(k)} className={`p-[11px] text-left ${choice === k ? on : off}`}>
            <span className="block text-[14px] font-bold">{t}</span>
            <span className="block text-[12px] font-semibold text-[#e5337f]">{sub}</span>
          </button>
        ))}
      </div>
      {choice === 'monthly' && (
        <div className="space-y-2 border-[1.5px] border-[#f3b8cf] bg-white p-3">
          <div className="grid grid-cols-2 gap-1.5">
            {SELL_PLANS.map((p) => (
              <button key={p} type="button" onClick={() => setTier(p)} className={`px-2 py-2 text-center ${tier === p ? on : off}`}>
                <span className="block text-[12.5px] font-bold">{STORE_PLANS[p].label}</span>
                <span className="block text-[11px] text-[#6b5160]">{`${tk(livePrice(live, p, 1))} / month`}</span>
              </button>
            ))}
          </div>
          <div className="grid grid-cols-5 gap-1">
            {STORE_DURATIONS.map((x) => (
              <button key={x.months} type="button" onClick={() => setMonths(x.months)} className={`py-1.5 text-center ${months === x.months ? on : off}`}>
                <span className="block text-[12.5px] font-bold">{x.months} mo</span>
                <span className="block text-[10.5px]">{tk(perMonth(live, tier, x.months).month)}/mo</span>
                <span className="block text-[10px] font-semibold text-[#e5337f]">{perMonth(live, tier, x.months).save ? `save ${tk(perMonth(live, tier, x.months).save)}` : ' '}</span>
              </button>
            ))}
          </div>
          <p className="text-right text-[14px] font-extrabold text-[#6d0f3f]">{STORE_PLANS[tier].label} · {months} months = {tk(planPrice)}</p>
        </div>
      )}
      {choice === 'lifetime' && (
        <div className="border-[1.5px] border-[#e5337f] bg-[#fde3ed] p-3">
          <p className="text-[13.5px] font-extrabold text-[#6d0f3f]">Lifetime website · {tk(lifePrice)} one-time</p>
          <p className="mt-1 text-[12px] leading-relaxed text-[#3b0a24]"><b>Terms:</b> {lifetimeTerms(lifePrice, gift?.months)}</p>
          <div className="mt-2"><LifetimeBreakdown lifePrice={lifePrice} /></div>
        </div>
      )}
      <p className="border-l-4 border-[#e5337f] bg-[#fde3ed] px-3 py-2 text-[12px] leading-relaxed text-[#3b0a24]"><b className="text-[#6d0f3f]">Service:</b> Free service for life: small problems, fixes and small changes cost nothing. A big change or a new design is charged separately — the amount is agreed with you first. Monthly / yearly plans: just renew, hosting is included. LIFETIME: from year 2 only the yearly domain &amp; hosting (8,000 Tk); ROSE only if you want it.</p>
      <button type="button" onClick={() => setCond((v) => !v)} className="text-[12.5px] font-extrabold tracking-wide text-[#6d0f3f] underline">CONDITIONS {cond ? '▾' : '›'}</button>
      {cond && (
        <ol className="list-decimal space-y-1 border-[1.5px] border-[#f3b8cf] bg-white py-2.5 pl-7 pr-3 text-[12px] leading-relaxed text-[#3b0a24]">
          {PLAN_CONDITIONS.map((c) => <li key={c}>{c}</li>)}
        </ol>
      )}
      {needPay && choice !== 'trial' && <BuyPlan startPlan={choice === 'lifetime' ? 'lifetime' : tier} startMonths={months} />}
    </div>
  );
  const btnMain = 'flex h-[52px] w-full items-center justify-center gap-2 bg-[#6d0f3f] text-[15px] font-extrabold tracking-wide text-white hover:bg-[#8a1450] disabled:opacity-60';
  const btnLine = 'flex h-[52px] w-full items-center justify-center gap-2 border-2 border-[#6d0f3f] bg-white text-[15px] font-extrabold text-[#6d0f3f] hover:bg-[#6d0f3f] hover:text-white';

  if (done)
    return shell(
      <div className={`${panel} mx-auto max-w-[760px] space-y-3`}>
        <p className="text-xl font-extrabold text-[#6d0f3f]">Your store is live! 🎉</p>
        <a href={done.url} target="_blank" rel="noreferrer" className="block break-all text-[16px] font-bold text-[#e5337f] underline">{done.url.replace(/^https?:\/\//, '')}</a>
        {done.ends && <p className="text-[13.5px] text-[#3b0a24]">Free until {new Date(done.ends).toLocaleDateString('en-GB')}. After that choose 3, 6, 9, 12 or 24 months to keep it open.</p>}
        {choice !== 'trial' && (
          <div className="space-y-2 border-[1.5px] border-[#e5337f] bg-[#fde3ed] p-3">
            <p className="text-[14px] font-extrabold text-[#6d0f3f]">Now pay for your {choice === 'lifetime' ? 'LIFETIME website' : `${STORE_PLANS[tier].label} plan (${months} months)`}: {tk(planPrice)}</p>
            <p className="text-[12.5px] text-[#3b0a24]">Your store is already open with the 15-day trial. When the payment is checked, your plan starts by itself.</p>
            <BuyPlan startPlan={choice === 'lifetime' ? 'lifetime' : tier} startMonths={months} />
          </div>
        )}
        <a href={done.url} target="_blank" rel="noreferrer" className={btnLine}>OPEN MY STORE</a>
        <a href="/app" className={btnMain}>MANAGE: PRODUCTS · ORDERS · PLAN</a>
        <p className="text-[12.5px] text-[#6b5160]">To change the name, phone, address, logo or banners later: myrosebd.com/app → sign in with this Gmail → Settings → WORKSPACE → MY DETAILS (name, phone, address) and WEBSITE ADMIN → HOMEPAGE & DESIGN (logo, banners). Or on your shop: Account → Store admin.</p>
      </div>,
    );

  if (existing.length && !another)
    return shell(
      <StartMyStores
        list={existing}
        email={email || ''}
        autoGo={fromGoogle}
        onAnother={() => {
          // a brand-new website: nothing carried over from the old one
          setF((x) => ({ ...x, name: '', nameBn: '', slug: '', whatsapp: '', phone2: '', address: '', email2: '', city: 'Dhaka', sample: true, cats: '' }));
          setMsg('');
          setAnother(true);
          window.setTimeout(() => window.scrollTo({ top: 0 }), 0);
        }}
      />,
    );

  // 🔒 Dec 25 2026 (owner OK, mockups easy-start-phone / easy-start-pc-dark): tap a design → login card with the prices → shop.
  // Replaces the Nov 30 login card, the Dec 3 no-Google form and the company-details form (name and number come later in the admin).
  if (!card) return shell(<div id="start-designs">{designs}</div>); // 🔒 Dec 31 2026: the phones over the whole width; the login card comes with a chosen design
  return shell(
    twoCol(
      <div className={card ? 'hidden lg:block' : ''} id="start-designs">{designs}</div>,
      <div className={`-m-[18px] lg:-m-[26px] ${card ? '' : 'hidden lg:block'}`}>
        <EasyLogin key={askedPrices ? 'p' : 'n'} prices={askedPrices} d={d} pic={d ? photo(d) : ''} demoKey={key} email={email} busy={busy} msg={msg} promo={promo} onPromo={setPromoKeep} onChange={toDesigns}
          onGo={() => { if (email) void create(); else void google(); }} plan={choice !== 'trial' ? <div className="mt-3">{plans}</div> : null} />
      </div>,
      card,
    ),
  );
}
