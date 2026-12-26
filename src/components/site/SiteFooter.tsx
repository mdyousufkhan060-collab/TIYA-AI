/**
 * 🔒 Dec 11 2026 09:31 (owner OK, footer-mockup-pc/phone.png): redesigned like an international site — gradient START band,
 * 5 columns (brand+social · PRODUCT · ECOMMERCE · POLICIES · CONTACT + Plans & prices button), © · pay logos · SSL row.
 * Earlier: LOCKED (owner MD YOUSUF KHAN OK, Dec 3 2026 2:14 PM, footer mockup v3): myrosebd.com footer — ROSE · MY ROSE BD,
 * Contact, Quick links, Policies; (Dec 3 5:54 PM: + PLANS & PRICES button, StorePlansTable.tsx); then the OFFICIAL social logos (a page with a link works, no link = pale, does
 * nothing; Dec 4 2026: Facebook link -> new Page facebook.com/myrosebd.official, old Page removed by Meta); then the payment logos we take (pictures only, never links); last line © · SSL Secure. Own file; Landing uses it.
 */
import { VerifiedTick } from './VerifiedTick';
import React, { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { ROSE_CONTACT, bdIntl } from '../../utils/roseContact';
import { StorePlansTable } from './StorePlansTable';

const SOCIAL: Array<[string, string]> = [['facebook', 'https://www.facebook.com/myrosebd.official'], ['instagram', ''], ['youtube', ''], ['tiktok', '']];
// Dec 4 2026 15:53 (owner): the links come from admin 07 › 7.1 Business info › SOCIAL LINKS (site_settings)
const SOCIAL_KEYS: Record<string, string> = { facebook: 'site_fb_page', instagram: 'site_social_instagram', youtube: 'site_social_youtube', tiktok: 'site_tiktok_account' };
const PAY: Array<[string, string]> = [['/brand/bkash.png', 'bKash'], ['/brand/nagad.png', 'Nagad'], ['/brand/rocket.png', 'Rocket']];

const Col: React.FC<{ title: string; children: React.ReactNode; className?: string }> = ({ title, children, className = '' }) => (
  <div className={className}>
    <p className="mb-3.5 text-[12px] font-bold tracking-[0.18em] text-white">{title}</p>
    <div className="space-y-2.5">{children}</div>
  </div>
);
const SEO: Array<[string, string]> = [['ecommerce-website-bangladesh', 'Ecommerce Website'], ['order-management', 'Order Management'], ['courier-management', 'Courier Management'], ['courier-fraud-check', 'Courier Fraud Check'], ['invoice-generator', 'Invoice Generator'], ['ecommerce-admin-panel', 'Admin Panel'], ['pricing', 'Pricing']];

export const SiteFooter: React.FC = () => {
  const link = 'block text-[#a9a3c4] hover:text-white';
  const [social, setSocial] = useState<Array<[string, string]>>(SOCIAL);
  useEffect(() => {
    void supabase.from('site_settings').select('key, value').in('key', Object.values(SOCIAL_KEYS)).then(({ data }) => {
      const v: Record<string, string> = {};
      ((data as Array<{ key: string; value: unknown }>) || []).forEach((r) => { if (typeof r.value === 'string' && /^https:\/\//.test(r.value)) v[r.key] = r.value; });
      setSocial(SOCIAL.map(([k, href]) => [k, v[SOCIAL_KEYS[k]] || href]));
    });
  }, []);
  const [plans, setPlans] = useState(false);
  useEffect(() => { if (window.location.hash === '#plans') setPlans(true); }, []);
  return (
    <>
      {/* 🔒 Dec 11 2026 09:31 (owner OK on footer-mockup-pc/phone.png): gradient start band that sits over the footer's top edge */}
      <div className="relative z-[2] mx-auto mt-6 max-w-[1200px] px-5 md:px-10">
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl bg-[linear-gradient(120deg,#ec4899,#7c3aed)] px-6 py-6 text-white shadow-[0_20px_50px_rgba(236,72,153,.25)] md:px-8 md:py-7">
          <div>
            <p className="text-xl font-extrabold md:text-2xl">Start your shop in 1 minute.</p>
            <p className="mt-1 text-sm text-white/85">15 days free · no card needed · ROSE runs it with you</p>
          </div>
          <a href="/start" className="rounded-full bg-white px-6 py-3 text-sm font-extrabold text-slate-900">Start free →</a>
        </div>
      </div>
      <footer id="contact" className="-mt-14 border-t border-[#1f1c33] bg-[#0b0a14] px-5 pb-7 pt-24 text-sm text-[#a9a3c4] md:px-10">
        <div className="mx-auto max-w-[1200px]">
          <div className="grid grid-cols-2 gap-7 md:grid-cols-[1.5fr_1fr_1fr_1fr_1.2fr] md:gap-9">
            <div className="col-span-2 md:col-span-1">
              <div className="flex items-center gap-2.5">
                <img src="/brand/rose-mark.png" alt="" className="h-11 w-11 rounded-full border border-[#3a3360] bg-[#1c1830] object-contain p-1" />
                <div className="text-lg font-extrabold leading-tight text-white">ROSE AI<span className="block text-[11px] tracking-[0.2em] text-pink-300">MY ROSE BD<span className="-ml-[0.2em] inline-flex"><VerifiedTick size={13} /></span></span></div>
              </div>
              <p className="mb-4 mt-3.5 max-w-[300px] leading-relaxed">Bangla voice AI assistant, online shops and business tools — made in Bangladesh.</p>
              <div className="flex gap-2.5">
                {social.map(([k, href]) => href
                  ? <a key={k} href={href} target="_blank" rel="noreferrer" aria-label={k} className="rounded-[10px] border border-[#2a2645] bg-[#16142a] p-1.5 hover:border-pink-400"><img src={`/brand/social/${k}.png`} alt={k} className="h-6 w-6" /></a>
                  : <span key={k} aria-label={`${k} (no link yet)`} className="rounded-[10px] border border-[#2a2645] bg-[#16142a] p-1.5 opacity-50"><img src={`/brand/social/${k}.png`} alt={k} className="h-6 w-6" /></span>)}
                <a href={`https://wa.me/${bdIntl(ROSE_CONTACT.phones[0])}`} target="_blank" rel="noreferrer" aria-label="whatsapp" className="rounded-[10px] border border-[#2a2645] bg-[#16142a] p-1.5 hover:border-pink-400"><img src="/brand/social/whatsapp.png" alt="WhatsApp" className="h-6 w-6" /></a>
              </div>
            </div>
            <Col title="PRODUCT">
              <a className={link} href="/app">Open ROSE</a>
              <a className={link} href="/start">Start a shop</a>
              <a className={link} href="/editor">Free video editor</a>
              <a className={link} href="/#templates">16 shop designs</a>
              <a className={link} href="/#download">Download</a>
              <a className={link} href="/developers">Meet the developers</a>
            </Col>
            {/* 🔒 Dec 9 2026 (owner OK, seo_landing_page_mockup): the 7 SEO pages (public/seo, tools/seo_pages.py) — now their own column */}
            <Col title="ECOMMERCE">
              {SEO.map(([h, t]) => <a key={h} className={link} href={`/${h}`}>{t}</a>)}
            </Col>
            <Col title="POLICIES">
              <a className={link} href="/terms.html">Terms</a>
              <a className={link} href="/privacy.html">Privacy</a>
              <a className={link} href="/refund.html">Refund</a>
              <a className={link} href="/acceptable-use.html">Acceptable use</a>
              <a className={link} href="/delete-account.html">Delete account</a>
            </Col>
            <Col title="CONTACT" className="col-span-2 md:col-span-1">
              <p className="flex items-center font-bold text-white">{ROSE_CONTACT.legalName}<VerifiedTick size={15} /></p>
              {/* 🔒 Dec 13 2026 (owner OK, mockup myrosebd_registered_business_footer_mockup): registered-business trust line (no licence number) */}
              <p className="!mt-1.5 flex items-start gap-1.5 rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-2.5 py-1.5 text-[12px] leading-snug text-emerald-300" data-testid="registered-business"><span className="font-extrabold">✓</span><span><b>Registered business · নিবন্ধিত প্রতিষ্ঠান</b><br />Trade licence · Dhaka South City Corporation</span></p>
              <p>📍 {ROSE_CONTACT.address}, Bangladesh</p>
              {ROSE_CONTACT.phones.map((n) => <a key={n} className={link} href={`https://wa.me/${bdIntl(n)}`} target="_blank" rel="noreferrer">📞 {n} · WhatsApp</a>)}
              <a className={link} href="mailto:info@myrosebd.com">✉ info@myrosebd.com</a>
              <a className={link} href={`mailto:${ROSE_CONTACT.supportEmail}`}>✉ Support: {ROSE_CONTACT.supportEmail}</a>
              {/* Dec 3 2026 5:54 PM (owner asked): plans & prices open for everyone — now one button here, the table opens below */}
              <button type="button" onClick={() => setPlans((o) => !o)} className="!mt-3.5 rounded-full border border-pink-400 px-4 py-2 font-bold text-pink-300 hover:bg-pink-500/10">Plans &amp; prices {plans ? '▴' : '▾'}</button>
            </Col>
          </div>
          <div id="plans" className={plans ? 'mx-auto mt-8 max-w-[620px]' : 'hidden'}>{plans && <StorePlansTable dark startOpen />}</div>
          <div className="mt-9 flex flex-wrap items-center justify-center gap-4 border-t border-[#1f1c33] pt-5 text-center text-[12.5px] md:justify-between">
            <span>© {new Date().getFullYear()} myrosebd.com · MY ROSE BD · All rights reserved</span>
            <div className="flex gap-2">
              {PAY.map(([src, name]) => <span key={name} title={name} className="flex h-[34px] w-[84px] items-center justify-center rounded-lg bg-white"><img src={src} alt={name} className="max-h-6 max-w-[70px] object-contain" /></span>)}
            </div>
            <span>🔒 SSL Secure · Made in Bangladesh</span>
          </div>
        </div>
      </footer>
    </>
  );
};
