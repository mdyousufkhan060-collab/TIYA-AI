import { SignedInCard } from './GoogleAccount';
import { LifetimeBreakdown } from '../premium/LifetimeBreakdown'; // 🔒 Dec 14 2026
import { LifetimeGift, useLifetimeGift } from '../premium/LifetimeGift';
import React, { useEffect, useState } from 'react';
import InAppBar from './InAppBar'; // 🔒 Dec 14 2026: Facebook app browser → OPEN IN CHROME
import { openOutside } from '../../lib/inAppBrowser';
import { Loader2 } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { OneLineShop } from './OneLineShop'; // 🔒 Dec 13 2026: ROSE · ONE LINE
import { BuyPlan, lifetimeTerms, RESERVED_SLUGS, loadDemos, slugify, uploadImage, type Demo } from '../workspace/StorePanel';
import { BUSINESS_EXTRA, SELL_PLANS, STORE_DURATIONS, STORE_PLANS, tk, type StorePlanId } from '../../utils/storePlans';
import { livePrice, useLiveStorePrices } from '../../utils/liveStorePrices';
import { PLAN_CONDITIONS } from '../../utils/planConditions';
import StartMyStores, { type MyStore } from './StartMyStores';

/**
 * myrosebd.com/start?d=foodbazaar — take a demo store as your own:
 * Google sign-in with the company Gmail → company details → 15-day free trial starts → the store is live.
 */
const KEY = 'rose_start_store';
const DISTRICTS = ['Dhaka', 'Bagerhat', 'Bandarban', 'Barguna', 'Barishal', 'Bhola', 'Bogura', 'Brahmanbaria', 'Chandpur', 'Chapainawabganj', 'Chattogram', 'Chuadanga', "Cox's Bazar", 'Cumilla', 'Dinajpur', 'Faridpur', 'Feni', 'Gaibandha', 'Gazipur', 'Gopalganj', 'Habiganj', 'Jamalpur', 'Jashore', 'Jhalokati', 'Jhenaidah', 'Joypurhat', 'Khagrachhari', 'Khulna', 'Kishoreganj', 'Kurigram', 'Kushtia', 'Lakshmipur', 'Lalmonirhat', 'Madaripur', 'Magura', 'Manikganj', 'Meherpur', 'Moulvibazar', 'Munshiganj', 'Mymensingh', 'Naogaon', 'Narail', 'Narayanganj', 'Narsingdi', 'Natore', 'Netrokona', 'Nilphamari', 'Noakhali', 'Pabna', 'Panchagarh', 'Patuakhali', 'Pirojpur', 'Rajbari', 'Rajshahi', 'Rangamati', 'Rangpur', 'Satkhira', 'Shariatpur', 'Sherpur', 'Sirajganj', 'Sunamganj', 'Sylhet', 'Tangail', 'Thakurgaon'];
const phoneOk = (p: string) => /^01[3-9]\d{8}$/.test(p);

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
  const [msg, setMsg] = useState('');
  // 🔒 Dec 13 2026 (owner OK): optional promo code (another shop's code, e.g. IYABD); kept across the Google login
  const [promo, setPromo] = useState(() => (new URLSearchParams(window.location.search).get('ref') || (() => { try { return localStorage.getItem('rose_start_promo') || ''; } catch { return ''; } })()).toUpperCase());
  const setPromoKeep = (v: string) => { const t = v.toUpperCase().replace(/[^A-Z0-9-]/g, '').slice(0, 40); setPromo(t); try { localStorage.setItem('rose_start_promo', t); } catch { /* ignore */ } };
  const [done, setDone] = useState<{ url: string; ends: string } | null>(null);
  // plan chosen here: 15-day free trial, PERSONAL · STUDENT or BUSINESS PREMIUM (1-12 months) or the one-time LIFETIME website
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
      setEmail(em);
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
      setReady(true);
    };
    void check();
    const { data: sub } = supabase.auth.onAuthStateChange(() => void check());
    return () => sub.subscription.unsubscribe();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const d = demos[key];
  const set = (k: keyof typeof f, v: string | boolean) => setF((x) => ({ ...x, [k]: v }));
  const google = async () => {
    if (key) localStorage.setItem(KEY, key);
    { const u = new URL(window.location.href); if (key) u.searchParams.set('d', key); if (openOutside(u.toString())) return; } // 🔒 Dec 14 2026: Google login is blocked inside the Facebook app
    try { sessionStorage.setItem('rose_start_google', '1'); } catch { /* ignore */ }
    await supabase.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: `${window.location.origin}/start?d=${encodeURIComponent(key)}`, queryParams: { prompt: 'select_account' } } });
  };

  // Dec 3 2026 5:30 PM (owner OK, mockup): from a demo's "Use this design" — no design list again; Google, or no Google:
  // Gmail + password + shop details on the same page, then the store opens at once (15-day free trial)
  const fromDemo = Boolean(qs.get('d'));
  const [pw, setPw] = useState('');
  const [mail, setMail] = useState('');
  const [showPlans, setShowPlans] = useState(false);
  const direct = async () => {
    setMsg('');
    const em = mail.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(em)) return setMsg('Write a correct Gmail.');
    if (pw.length < 6) return setMsg('Password: at least 6 letters or numbers.');
    if (f.name.trim().length < 3) return setMsg('Write the company name (3+ letters).');
    if (!phoneOk(f.whatsapp)) return setMsg('Phone / WhatsApp number must be 11 digits (01XXXXXXXXX).');
    setBusy(true);
    try {
      let { data, error } = await supabase.auth.signUp({ email: em, password: pw, options: { emailRedirectTo: `${window.location.origin}/start?d=${encodeURIComponent(key)}` } });
      if (error && /registered|exists/i.test(error.message)) {
        const r = await supabase.auth.signInWithPassword({ email: em, password: pw });
        if (r.error) throw new Error('This Gmail already has an account. Write its password, or use Continue with Google.');
        data = { user: r.data.user, session: r.data.session } as typeof data;
        error = null;
      }
      if (error) throw new Error(error.message);
      if (!data.session) {
        setBusy(false);
        return setMsg('We sent a link to ' + em + '. Open your Gmail, tap the link, and you come back here — then tap START once more.');
      }
      setEmail(em);
      setBusy(false);
      await create(em);
    } catch (e) {
      setBusy(false);
      setMsg(e instanceof Error ? e.message : String(e));
    }
  };

  const create = async (emailOverride?: string) => {
    setMsg('');
    const slug = slugify(f.slug || f.name);
    if (!d) return setMsg('Choose a design first.');
    if (f.name.trim().length < 3) return setMsg('Write the company name (3+ letters).');
    if (slug.length < 3 || RESERVED_SLUGS.includes(slug)) return setMsg('This web address is not allowed. Choose another.');
    if (!/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(emailOverride || f.email || email || '')) return setMsg('Sign in with your Gmail first.');
    if (!phoneOk(f.whatsapp)) return setMsg('Phone / WhatsApp number must be 11 digits (01XXXXXXXXX).');
    setBusy(true);
    try {
      const { data: acc } = await supabase.rpc('my_website_access');
      const a = acc as { email?: string; ends_at?: string; stores_limit?: number } | null;
      if (existing.length) {
        // another website under the same Gmail: the plan's website count decides (BUSINESS PREMIUM = 3)
        const { data: adm } = await supabase.rpc('is_admin');
        if (!adm && existing.length >= (a?.stores_limit || 1)) {
          setChoice('monthly'); setTier('business'); setNeedPay(true);
          throw new Error(`Your plan allows ${a?.stores_limit || 1} website. For more websites, take BUSINESS PREMIUM below, then tap START again.`);
        }
      }
      if (!a || !a.email) {
        const { error } = await supabase.rpc('start_website_trial');
        if (error) throw new Error(error.message);
      } else if (a.ends_at && new Date(a.ends_at) < new Date()) {
        if (choice !== 'trial') { setNeedPay(true); throw new Error('Your free trial was used before. Pay for the plan below first, then tap START again.'); }
        throw new Error('Your free trial or plan has ended. Buy a plan in the app: myrosebd.com/app → Settings → WORKSPACE → STORE · WEBSITE.');
      }
      const { data: st, error } = await supabase
        .from('stores')
        .insert({
          slug, template: key, name: f.name.trim(), name_bn: f.nameBn.trim(), tagline: d.tagline, logo: d.logo, color: d.color, accent: d.accent,
          city: f.city.trim(), phone: f.whatsapp, whatsapp: f.whatsapp, phone2: '', email: (emailOverride || f.email || email || '').trim(), email2: '',
          address: f.address.trim(), banners: d.banners, trust: d.trust, note: d.note, published: true, ref_by: promo || null,
        })
        .select('id, slug')
        .single();
      if (error || !st) throw new Error(error?.message.includes('duplicate') ? 'This web address is taken. Try another.' : error?.message || 'Could not create the store.');
      const id = (st as { id: string }).id;
      const oneLineCats = String(f.cats || '').split('|').map((c) => c.trim()).filter(Boolean).slice(0, 6);
      if (oneLineCats.length) {
        // 🔒 Dec 13 2026: ROSE · ONE LINE gave the shop's own categories → those, no demo products (prices are the owner's)
        await supabase.from('store_categories').insert(oneLineCats.map((c, i) => ({ store_id: id, name: c, icon: d.categories[i % d.categories.length]?.[1] || '🛍️', sort: i })));
      } else if (f.sample) {
        const cats = d.categories.map((c, i) => ({ store_id: id, name: c[0], icon: c[1], sort: i }));
        const { data: made } = await supabase.from('store_categories').insert(cats).select('id,name');
        const byName = new Map(((made as Array<{ id: string; name: string }>) || []).map((c) => [c.name, c.id]));
        await supabase.from('store_products').insert(
          // Dec 7 2026: extra demo-only products (8th field 'x') are not copied into a new real shop
          d.products.filter((p) => (p as unknown as unknown[])[7] !== 'x').map((p, i) => ({
            store_id: id, name: p[0], category_id: byName.get(p[1]) || null, emoji: p[2], price: p[3], old_price: p[4] || null, stock: 50,
            rx: p[5] === 'rx', options_label: d.options?.label || '', options: d.options?.values || [], sort: i, images: p[6] ? [String(p[6])] : [],
          })),
        );
      }
      const patch: Record<string, unknown> = {};
      if (logo) patch.logo_url = await uploadImage(id, logo, 400).catch(() => '');
      if (banners.length) {
        const urls = await Promise.all(banners.slice(0, 4).map((b) => uploadImage(id, b, 1400).catch(() => '')));
        patch.banners = urls.filter(Boolean).map((u, i) => ({ ...(d.banners[i] || d.banners[0]), title: i ? (d.banners[i] || d.banners[0]).title : f.name.trim(), img: u }));
      }
      if (Object.keys(patch).length) await supabase.from('stores').update(patch).eq('id', id);
      let url = `${window.location.origin}/shop/${slug}`;
      const { data: sd } = await supabase.functions.invoke('store-subdomain', { body: { store_id: id } }).catch(() => ({ data: null }));
      if ((sd as { ok?: boolean } | null)?.ok) url = `https://${slug}.myrosebd.com`;
      const { data: acc2 } = await supabase.rpc('my_website_access');
      localStorage.removeItem(KEY);
      localStorage.removeItem(KEY + '_form');
      setDone({ url, ends: (acc2 as { ends_at?: string } | null)?.ends_at || '' });
    } catch (e) {
      setMsg(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  };

  // LOCKED (owner, Nov 28 2026 8:14 PM): pink, square-corner /start design approved from the review file
  // (public/demos/start-preview.html). Full width on every screen, no dark side edges. Do not change unless the owner asks.
  const shell = (body: React.ReactNode) => (
    <div className="flex h-[100dvh] w-full flex-col overflow-y-auto overscroll-y-contain bg-[#fde8f0] text-[#3b0a24] [&_*]:rounded-none" style={{ fontFamily: 'Poppins, system-ui, -apple-system, "Segoe UI", Roboto, "Noto Sans Bengali", sans-serif' }}>
      <div className="w-full flex-1 bg-[linear-gradient(180deg,#fbd3e3_0,#fde8f0_260px)] px-[clamp(14px,3vw,48px)] pt-[18px]">
        <a href="/demos" className="text-[13px] font-bold text-[#e5337f]">‹ All designs</a>
        <h1 className="mb-0.5 mt-2 text-[clamp(24px,3vw,38px)] font-extrabold tracking-tight text-[#6d0f3f]">Get your own store</h1>
        <p className="mb-4 text-[clamp(14px,1.4vw,17px)] font-semibold text-[#e5337f]">নিজের অনলাইন দোকান খুলুন · ১৫ দিন ফ্রি</p>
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

  if (!ready) return shell(<Loader2 className="h-6 w-6 animate-spin text-[#e5337f]" />);

  const photo = (x: Demo) => {
    const p = (x.products || []).find((q) => q[6]);
    const u = p ? String(p[6]) : '';
    return !u ? '' : /^https?:/.test(u) ? u : `https://images.unsplash.com/${u}?w=600&q=65&auto=format&fit=crop`;
  };
  const SV = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };
  const icon = (k: string) => {
    const c = 'h-[26px] w-[26px] shrink-0 text-[#e5337f]';
    if (k === 'fashionhub') return <svg viewBox="0 0 24 24" className={c} {...SV}><path d="M12 7a2 2 0 1 1 2-2c0 1-2 1.5-2 3v1L2.5 16.5c-.7.6-.3 1.5.6 1.5h17.8c.9 0 1.3-.9.6-1.5L12 9" /></svg>;
    if (k === 'sotadari') return <svg viewBox="0 0 24 24" className={c} {...SV}><path d="M2 3h3l2.6 12h11L21 7H6.2" /><circle cx="9" cy="19.5" r="1.5" /><circle cx="17" cy="19.5" r="1.5" /></svg>;
    if (k === 'shopshotoi') return <svg viewBox="0 0 24 24" className={c} {...SV}><path d="M12 2 3 7v10l9 5 9-5V7l-9-5Z" /><path d="M3 7l9 5 9-5M12 12v10" /></svg>;
    if (k === 'homenest') return <svg viewBox="0 0 24 24" className={c} {...SV}><path d="M4 11V8a3 3 0 0 1 3-3h10a3 3 0 0 1 3 3v3" /><path d="M2 13a2 2 0 0 1 4 0v2h12v-2a2 2 0 0 1 4 0v5H2v-5ZM5 18v2M19 18v2" /></svg>;
    if (k === 'medicare') return <svg viewBox="0 0 24 24" className={c} {...SV}><rect x="2.5" y="8" width="19" height="8" rx="4" transform="rotate(-45 12 12)" /><path d="M8.5 8.5l7 7" /></svg>;
    if (k === 'glowbeauty') return <svg viewBox="0 0 24 24" className={c} {...SV}><path d="M9 3h6v5H9zM8 8h8v13H8z" /><path d="M9 3l3-1 3 1" /></svg>;
    if (k === 'gadgetzone') return <svg viewBox="0 0 24 24" className={c} {...SV}><rect x="6" y="2" width="12" height="20" rx="2" /><path d="M11 18h2" /></svg>;
    if (k === 'noorislamic') return <svg viewBox="0 0 24 24" className={c} {...SV}><path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5Z" /><path d="M17 4l.6 1.4L19 6l-1.4.6L17 8l-.6-1.4L15 6l1.4-.6Z" /></svg>;
    if (k === 'boighor') return <svg viewBox="0 0 24 24" className={c} {...SV}><path d="M4 4h6a2 2 0 0 1 2 2v14a2 2 0 0 0-2-2H4zM20 4h-6a2 2 0 0 0-2 2v14a2 2 0 0 1 2-2h6z" /></svg>;
    if (k === 'tour') return <svg viewBox="0 0 24 24" className={c} {...SV}><path d="M2 16l20-8-6 12-3-5-5 3 1-5z" /></svg>;
    if (k === 'cakehouse') return <svg viewBox="0 0 24 24" className={c} {...SV}><path d="M4 21h16v-8H4zM4 16c2 1.5 4 1.5 6 0s4-1.5 6 0 4 1.5 4 0M12 13V9M12 6.5c-1-1-1-2.5 0-3.5 1 1 1 2.5 0 3.5Z" /></svg>;
    if (k === 'printpack') return <svg viewBox="0 0 24 24" className={c} {...SV}><path d="M3 12V3h9l9 9-9 9-9-9Z" /><circle cx="7.5" cy="7.5" r="1.5" /></svg>;
    return <svg viewBox="0 0 24 24" className={c} fill="currentColor"><path d="M8 7V6a4 4 0 0 1 8 0v1h3l1 15H4L5 7h3Zm2 0h4V6a2 2 0 0 0-4 0v1Z" /></svg>;
  };
  // design cards: 2 a row on phones, 3 on tablets, as many as fit on computers (fills the screen)
  const designs = (
    <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-[repeat(auto-fill,minmax(210px,1fr))] lg:gap-3.5 min-[1800px]:grid-cols-[repeat(auto-fill,minmax(260px,1fr))]">
      {Object.entries(demos).map(([k, x]) => (
        <button key={k} type="button" onClick={() => { setKey(k); localStorage.setItem(KEY, k); }} className={`relative flex flex-col bg-[#fff6f9] text-left transition ${key === k ? 'border-[3px] border-[#e5337f] shadow-[0_8px_22px_rgba(229,51,127,0.25)]' : 'border-[1.5px] border-[#f3b8cf] hover:border-[#f472a8]'}`}>
          {photo(x) ? <img src={photo(x)} alt={x.name} loading="lazy" className="aspect-[16/10] w-full bg-[#f9d5e3] object-cover" /> : <span className="grid aspect-[16/10] w-full place-items-center bg-[#f9d5e3] text-4xl">{x.logo}</span>}
          {key === k && <span className="absolute right-2 top-2 bg-[#e5337f] px-2 py-1 text-[11px] font-extrabold tracking-wider text-white">CHOSEN</span>}
          <span className="flex items-center gap-2.5 border-t-[1.5px] border-[#f3b8cf] px-3 py-2.5">
            {icon(k)}
            <span className="min-w-0">
              <span className="block truncate text-[15px] font-extrabold leading-tight">{x.name}</span>
              <span className="block truncate text-[12.5px] text-[#6b5160]">{x.type}</span>
            </span>
          </span>
        </button>
      ))}
    </div>
  );
  const twoCol = (left: React.ReactNode, right: React.ReactNode) => (
    <div className="grid gap-[22px] lg:grid-cols-[minmax(0,1fr)_clamp(360px,32vw,560px)] lg:items-start lg:gap-[clamp(20px,2.5vw,44px)]">
      <section>{left}</section>
      <aside className={`${panel} lg:sticky lg:top-[18px]`}>{right}</aside>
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
                <span className="block text-[11px] text-[#6b5160]">{p === 'business' ? `+${tk(BUSINESS_EXTRA)} · design changes` : `from ${tk(livePrice(live, p, 1))}`}</span>
              </button>
            ))}
          </div>
          <div className="grid grid-cols-5 gap-1">
            {STORE_DURATIONS.map((x) => (
              <button key={x.months} type="button" onClick={() => setMonths(x.months)} className={`py-1.5 text-center ${months === x.months ? on : off}`}>
                <span className="block text-[12.5px] font-bold">{x.months} mo</span>
                <span className="block text-[10.5px]">{tk(livePrice(live, tier, x.months))}</span>
                <span className="block text-[10px] font-semibold text-[#e5337f]">{x.off ? `-${x.off}%` : ' '}</span>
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
      {choice === 'lifetime' && (
        <LifetimeGift lifePrice={lifePrice} />
      )}
      <p className="border-l-4 border-[#e5337f] bg-[#fde3ed] px-3 py-2 text-[12px] leading-relaxed text-[#3b0a24]"><b className="text-[#6d0f3f]">Service:</b> Free service for life: small problems, fixes and small changes cost nothing. A big change or a new design is charged separately — the amount is agreed with you first. Monthly / yearly plans: just renew, hosting is included. LIFETIME: from year 2 only the yearly domain &amp; hosting (7,999 Tk); ROSE only if you want it.</p>
      <button type="button" onClick={() => setCond((v) => !v)} className="text-[12.5px] font-extrabold tracking-wide text-[#6d0f3f] underline">CONDITIONS {cond ? '▾' : '›'}</button>
      {cond && (
        <ol className="list-decimal space-y-1 border-[1.5px] border-[#f3b8cf] bg-white py-2.5 pl-7 pr-3 text-[12px] leading-relaxed text-[#3b0a24]">
          {PLAN_CONDITIONS.map((c) => <li key={c}>{c}</li>)}
        </ol>
      )}
      {needPay && choice !== 'trial' && <BuyPlan startPlan={choice === 'lifetime' ? 'lifetime' : tier} startMonths={months} />}
    </div>
  );
  // Dec 3 2026 5:54 PM (owner asked): plans are never hidden — a clear PLANS & PRICES button opens them right under it
  const plansToggle = (
    <div className="space-y-2">
      <button type="button" onClick={() => setShowPlans((v) => !v)} className="flex h-[48px] w-full items-center justify-center gap-2 border-2 border-[#6d0f3f] bg-white text-[14.5px] font-extrabold tracking-wide text-[#6d0f3f]" data-testid="start-plans-btn">
        📋 PLANS & PRICES · প্ল্যান বাছুন {showPlans ? '▴' : '▾'}
      </button>
      {!showPlans && <p className="text-center text-[12px] font-semibold text-[#16a34a]">✓ এখন: {choice === 'trial' ? '১৫ দিন ফ্রি ট্রায়াল' : choice === 'lifetime' ? 'LIFETIME website' : `${STORE_PLANS[tier].label} · ${months} মাস`}</p>}
      {showPlans && plans}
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

  const chosenLine = d && (
    <>
      <p className="mb-3.5 border-l-4 border-[#e5337f] bg-[#fde3ed] px-3 py-2.5 text-[14px]">Chosen design: <b className="text-[#6d0f3f]">{d.name}</b> · {d.type}</p>
      <a href={`/demos/store.html?s=${key}`} target="_blank" rel="noreferrer" className="mb-4 inline-block text-[14px] font-semibold text-[#e5337f] underline">See the {d.name} demo first</a>
    </>
  );

  // LOCKED (owner OK, Nov 30 2026 · Start-login-mockup-2): Gmail login card — pink header, chosen design + বদলান,
  // big Continue with Google, 3 ✓ lines, password note. Sticky on PC (twoCol aside), under the designs on phone.
  const toDesigns = () => document.getElementById('start-designs')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  const ok = (b: string, t: string) => (
    <li className="flex items-start gap-2.5 text-[13.5px] text-[#3b0a24]"><span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-[#dcfce7] text-[13px] font-extrabold text-[#16a34a] [border-radius:9999px]">✓</span><span><b>{b}</b> {t}</span></li>
  );
  const inp = 'mt-1.5 block w-full border-[1.5px] border-[#f3b8cf] bg-white px-3 py-2.5 text-[14.5px] text-[#3b0a24] placeholder:text-[#b08a9c] focus:border-[#e5337f] focus:outline-none';
  const lab = 'block text-[13px] font-bold text-[#6d0f3f]';
  const shopFields = (
    <>
      <OneLineShop onFill={(r) => setF((x) => ({ ...x, name: r.name || x.name, nameBn: r.name_bn || x.nameBn, slug: '', city: r.district || x.city, address: r.area || x.address, cats: r.categories.join('|') }))} />
      <label className={lab}>Company name (English) *
        <input className={inp} value={f.name} onChange={(e) => set('name', e.target.value)} placeholder="Rahim Fashion" /></label>
      <div className="grid grid-cols-2 gap-2.5">
        <label className={lab}>Phone / WhatsApp *
          <input className={inp} value={f.whatsapp} onChange={(e) => set('whatsapp', e.target.value.replace(/\D/g, '').slice(0, 11))} inputMode="numeric" placeholder="01XXXXXXXXX" /></label>
        <label className={lab}>District *
          <select className={inp} value={DISTRICTS.includes(f.city) ? f.city : 'Dhaka'} onChange={(e) => set('city', e.target.value)}>
            {DISTRICTS.map((x) => <option key={x} value={x}>{x}</option>)}
          </select></label>
      </div>
      <label className={lab}>Address <span className="font-normal text-[#6b5160]">(optional)</span>
        <input className={inp} value={f.address} onChange={(e) => set('address', e.target.value)} placeholder="House, road, area" /></label>
      <label className={lab}>Web address
        <span className="flex items-center gap-1.5"><input className={inp} value={f.slug || slugify(f.name)} onChange={(e) => set('slug', slugify(e.target.value))} placeholder="rahim-fashion" /><span className="mt-1.5 shrink-0 text-[12.5px] text-[#6b5160]">.myrosebd.com</span></span></label>
      <label className={lab}>Promo code <span className="font-normal text-[#6b5160]">(optional — না থাকলে খালি রাখুন)</span>
        <input className={inp} value={promo} onChange={(e) => setPromoKeep(e.target.value)} placeholder="IYABD" autoCapitalize="characters" /></label>
    </>
  );
  // the chosen design, big, with বদলান (back to all demos)
  const chosenCard = d && (
    <div className="border-[1.5px] border-[#f3b8cf] bg-white" data-testid="start-chosen">
      {photo(d) ? <img src={photo(d)} alt={d.name} className="aspect-[16/9] w-full object-cover lg:aspect-auto lg:h-[230px]" /> : null}
      <div className="flex items-center gap-2.5 px-3.5 py-3">
        {icon(key)}
        <div className="min-w-0 flex-1">
          <p className="truncate text-[17px] font-extrabold text-[#6d0f3f]">{d.name}</p>
          <p className="truncate text-[13px] text-[#6b5160]">{d.type}{d.tagline ? ` · ${d.tagline}` : ''}</p>
        </div>
        <a href="/demos" className="shrink-0 text-[13px] font-extrabold text-[#e5337f]">বদলান</a>
      </div>
      <div className="flex gap-3 border-t border-dashed border-[#f3b8cf] px-3.5 py-2.5 text-[12.5px] font-semibold">
        <a href={`/demos/store.html?s=${key}`} target="_blank" rel="noreferrer" className="text-[#e5337f] underline">Open demo ↗</a>
        <span className="text-[#16a34a]">✓ ১৫ দিন সম্পূর্ণ ফ্রি</span>
      </div>
    </div>
  );
  if (!email && fromDemo && d)
    return shell(
      <div className="mx-auto grid max-w-[1180px] gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(380px,460px)] lg:items-start lg:gap-8" data-testid="start-from-demo">
        <section className="space-y-3 lg:sticky lg:top-[18px]">
          {chosenCard}
          <div className={panel + ' space-y-3'}>
            <p className="bg-[linear-gradient(120deg,#e5337f,#a3134f)] -m-[18px] mb-0 px-[18px] py-3 text-[17px] font-extrabold text-white lg:-m-[26px] lg:mb-0 lg:px-[26px]">আপনার দোকান খুলুন · ১৫ দিন ফ্রি</p>
            <button type="button" onClick={() => void google()} className="flex h-[56px] w-full items-center justify-center gap-3 border-[1.5px] border-[#e2d5db] bg-white text-[16px] font-bold text-[#222]" data-testid="start-google">
              <img src="/brand/google.svg" alt="" className="h-6 w-6" onError={(e) => ((e.target as HTMLImageElement).style.display = 'none')} /> Continue with Google
            </button>
            <p className="text-[12.5px] text-[#6b5160]">Google দিয়ে ঢুকলে শুধু দোকানের তথ্য দিতে হবে। আগে লগইন করা থাকলে নিজে থেকেই পরের ধাপে যাবেন।</p>
          </div>
        </section>
        <section className={panel + ' space-y-2.5'} data-testid="start-direct">
          <p className="text-center text-[13px] font-bold text-[#9b7b8a]">— অথবা Google ছাড়া —</p>
          <label className={lab}>Gmail *
            <input className={inp} type="email" autoComplete="email" value={mail} onChange={(e) => setMail(e.target.value)} placeholder="yourname@gmail.com" /></label>
          <label className={lab}>Password * <span className="font-normal text-[#6b5160]">(ROSE অ্যাপে এটা দিয়ে লগইন করবেন)</span>
            <input className={inp} type="password" autoComplete="new-password" value={pw} onChange={(e) => setPw(e.target.value)} placeholder="6+ letters or numbers" /></label>
          {shopFields}
          {plansToggle}
          {msg && <p className="border-l-4 border-[#e5337f] bg-[#fde3ed] px-3 py-2 text-[13px] font-semibold text-[#b0205f]">{msg}</p>}
          <button type="button" disabled={busy} onClick={() => void direct()} className={btnMain} data-testid="start-direct-go">
            {busy && <Loader2 className="h-4 w-4 animate-spin" />} {choice === 'trial' ? 'START 15-DAY FREE STORE' : `START STORE · THEN PAY ${tk(planPrice)}`}
          </button>
          <p className="text-center text-[12px] text-[#6b5160]">লোগো, ব্যানার, আরও ফোন পরে Settings-এ · <a className="underline" href="/terms.html">Terms</a></p>
        </section>
      </div>,
    );

  if (!email)
    return shell(
      twoCol(
        <>
          {step(1, 'Choose a design', 'ডিজাইন বাছুন')}
          <div id="start-designs" className="scroll-mt-4">{designs}</div>
        </>,
        <div className="-m-[18px] lg:-m-[26px]" data-testid="start-login-card">
          <div className="bg-[linear-gradient(120deg,#e5337f,#a3134f)] px-[18px] py-4 text-white lg:px-[26px]">
            <p className="text-[11px] font-bold tracking-[0.2em] opacity-90">STEP 2 OF 3</p>
            <p className="text-[clamp(19px,1.8vw,24px)] font-extrabold">Gmail দিয়ে লগইন করুন</p>
            <p className="text-[12.5px] opacity-90">কোম্পানির Gmail দিয়ে — এক চাপে</p>
          </div>
          <div className="space-y-3.5 bg-white p-[18px] lg:p-[26px]">
            <div className="flex items-center gap-2 bg-[#fde3ed] px-3 py-2.5 text-[13.5px]">
              <span>🎨 ডিজাইন:</span>
              {d ? <span className="min-w-0 flex-1 truncate"><b className="text-[#6d0f3f]">{d.name}</b> · {d.type}</span> : <span className="flex-1 text-[#6b5160]">এখনো বাছা হয়নি</span>}
              <button type="button" onClick={toDesigns} className="shrink-0 text-[12.5px] font-extrabold text-[#e5337f]">{d ? 'বদলান' : 'বাছুন'}</button>
            </div>
            {/* LOCKED (owner, Nov 30): the Gmail button always works (design can be chosen after); already signed in = no new login */}
            <button type="button" onClick={() => void google()} className="flex h-[58px] w-full items-center justify-center gap-3 border-[1.5px] border-[#e2d5db] bg-white text-[16.5px] font-bold text-[#1f1f1f] shadow-[0_3px_10px_rgba(0,0,0,0.07)] hover:bg-[#fafafa]" data-testid="start-google">
              <img src="/brand/google.svg" alt="" className="h-6 w-6" onError={(e) => ((e.target as HTMLImageElement).style.display = 'none')} /> Continue with Google
            </button>
            <ul className="space-y-2.5">
              {ok('১৫ দিন সম্পূর্ণ ফ্রি', '— এখন কোনো টাকা লাগবে না')}
              {ok('প্রতি Gmail-এ একবার', 'ফ্রি ট্রায়াল')}
              {ok('আগে লগইন করা থাকলে', 'নিজে থেকেই পরের ধাপে চলে যাবেন')}
            </ul>
            <p className="border-t border-dashed border-[#f3b8cf] pt-2.5 text-[12.5px] text-[#6b5160]">🔒 পাসওয়ার্ড আমরা দেখি না — লগইন করায় Google নিজে।</p>
            {d && <a href={`/demos/store.html?s=${key}`} target="_blank" rel="noreferrer" className="inline-block text-[13px] font-semibold text-[#e5337f] underline">See the {d.name} demo first ↗</a>}
          </div>
        </div>,
      ),
    );

  if (existing.length && !another)
    return shell(
      <StartMyStores
        list={existing}
        email={email}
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

  return shell(
    twoCol(
      fromDemo && d ? <div className="lg:sticky lg:top-[18px]">{chosenCard}</div> : <>
        {step(1, 'Choose a design', 'ডিজাইন বাছুন')}
        {designs}
        {d && <a href={`/demos/store.html?s=${key}`} target="_blank" rel="noreferrer" className="mt-3 inline-block text-[14px] font-semibold text-[#e5337f] underline">See the {d.name} demo first ↗</a>}
      </>,
      <div
        className="space-y-2.5"
        onFocusCapture={(e) => {
          const t = e.target as HTMLElement;
          if (!/^(INPUT|TEXTAREA)$/.test(t.tagName) || (t as HTMLInputElement).type === 'file') return;
          window.setTimeout(() => t.scrollIntoView({ block: 'center', behavior: 'smooth' }), 280);
        }}
      >
        {/* LOCKED (owner OK, Nov 30 · Start-login-mockup-2): signed-in card — masked Gmail, Logout, continue, Use another Gmail (GoogleAccount.tsx) */}
        {email && <SignedInCard email={email} back={`/start${key ? `?d=${encodeURIComponent(key)}` : ''}`} onContinue={() => document.getElementById('start-company')?.scrollIntoView({ behavior: 'smooth', block: 'start' })} />}
        <div id="start-company" className="scroll-mt-4">{step(3, 'Your company details', 'কোম্পানির তথ্য')}</div>
        <div className="grid grid-cols-2 gap-2.5">
          <label className={lab}>Company name (English) *
            <input className={inp} value={f.name} onChange={(e) => set('name', e.target.value)} placeholder="Rahim Fashion" /></label>
          <label className={lab}>Company name (Bangla)
            <input className={inp} value={f.nameBn} onChange={(e) => set('nameBn', e.target.value)} placeholder="রহিম ফ্যাশন" /></label>
        </div>
        <div className="grid grid-cols-2 gap-2.5">
          <label className={lab}>Phone / WhatsApp *
            <input className={inp} value={f.whatsapp} onChange={(e) => set('whatsapp', e.target.value.replace(/\D/g, '').slice(0, 11))} inputMode="numeric" placeholder="01XXXXXXXXX" /></label>
          <label className={lab}>District *
            <select className={inp} value={DISTRICTS.includes(f.city) ? f.city : 'Dhaka'} onChange={(e) => set('city', e.target.value)}>
              {DISTRICTS.map((x) => <option key={x} value={x}>{x}</option>)}
            </select></label>
        </div>
        <label className={lab}>Address <span className="font-normal text-[#6b5160]">(optional)</span>
          <input className={inp} value={f.address} onChange={(e) => set('address', e.target.value)} placeholder="House, road, area" /></label>
        <label className={lab}>Web address *
          <span className="flex items-center gap-1.5"><input className={inp} value={f.slug || slugify(f.name)} onChange={(e) => set('slug', slugify(e.target.value))} placeholder="rahim-fashion" /><span className="mt-1.5 shrink-0 text-[13px] font-normal text-[#6b5160]">.myrosebd.com</span></span></label>
{fromDemo ? plansToggle : plans}
        <div className="space-y-1.5 pt-1">
          {msg && <p className="border-l-4 border-[#e5337f] bg-[#fde3ed] px-3 py-2 text-[13px] font-semibold text-[#b0205f]">{msg}</p>}
          <button type="button" disabled={busy || !d} onClick={() => void create()} className={btnMain}>
            {busy && <Loader2 className="h-4 w-4 animate-spin" />} {choice === 'trial' ? 'START 15-DAY FREE STORE' : `START STORE · THEN PAY ${tk(planPrice)}`}
          </button>
          <p className="text-center text-[12px] text-[#6b5160]">Logo, banners, more phones and emails: add later in Settings · <a className="underline" href="/terms.html">Terms</a></p>
        </div>
      </div>,
    ),
  );
}
