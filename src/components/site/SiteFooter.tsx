/**
 * LOCKED (owner MD YOUSUF KHAN OK, Dec 3 2026 2:14 PM, footer mockup v3): myrosebd.com footer — ROSE · MY ROSE BD,
 * Contact, Quick links, Policies; (Dec 3 5:54 PM: + PLANS & PRICES button, StorePlansTable.tsx); then the OFFICIAL social logos (a page with a link works, no link = pale, does
 * nothing; Dec 4 2026: Facebook link -> new Page facebook.com/myrosebd.official, old Page removed by Meta); then the payment logos we take (pictures only, never links); last line © · SSL Secure. Own file; Landing uses it.
 */
import React, { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { ROSE_CONTACT, bdIntl } from '../../utils/roseContact';
import { StorePlansTable } from './StorePlansTable';

const SOCIAL: Array<[string, string]> = [['facebook', 'https://www.facebook.com/myrosebd.official'], ['instagram', ''], ['youtube', ''], ['tiktok', '']];
// Dec 4 2026 15:53 (owner): the links come from admin 07 › 7.1 Business info › SOCIAL LINKS (site_settings)
const SOCIAL_KEYS: Record<string, string> = { facebook: 'site_fb_page', instagram: 'site_social_instagram', youtube: 'site_social_youtube', tiktok: 'site_tiktok_account' };
const PAY: Array<[string, string]> = [['/brand/bkash.png', 'bKash'], ['/brand/nagad.png', 'Nagad'], ['/brand/rocket.png', 'Rocket']];

const Col: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => {
  const [open, setOpen] = useState(false);
  return (
    <div className="border-t border-white/10 py-2 md:border-0 md:py-0">
      <button type="button" onClick={() => setOpen((o) => !o)} className="flex w-full items-center justify-between text-left text-sm font-bold text-white md:pointer-events-none md:mb-2">
        {title}<span className="md:hidden">{open ? '⌃' : '⌄'}</span>
      </button>
      <div className={`${open ? 'block' : 'hidden'} space-y-1 pt-1 md:block md:pt-0`}>{children}</div>
    </div>
  );
};

export const SiteFooter: React.FC = () => {
  const link = 'block text-violet-200/80 hover:text-white';
  const [social, setSocial] = useState<Array<[string, string]>>(SOCIAL);
  useEffect(() => {
    void supabase.from('site_settings').select('key, value').in('key', Object.values(SOCIAL_KEYS)).then(({ data }) => {
      const v: Record<string, string> = {};
      ((data as Array<{ key: string; value: unknown }>) || []).forEach((r) => { if (typeof r.value === 'string' && /^https:\/\//.test(r.value)) v[r.key] = r.value; });
      setSocial(SOCIAL.map(([k, href]) => [k, v[SOCIAL_KEYS[k]] || href]));
    });
  }, []);
  return (
    <footer id="contact" className="bg-[#14112b] px-5 py-10 text-sm text-violet-200/80 lg:px-10">
      <div className="mx-auto max-w-[1760px]">
        <div className="grid gap-6 md:grid-cols-[1.4fr_1fr_1fr_1fr] md:gap-8">
          <div>
            <div className="flex items-center gap-2">
              <img src="/brand/rose-mark.png" alt="" className="h-10 w-10 rounded-full bg-white object-contain" />
              <span className="text-lg font-extrabold text-pink-300">ROSE AI</span>
              <span className="text-xs font-bold text-white">MY ROSE BD</span>
            </div>
            <p className="mt-3 leading-relaxed">Bangla voice AI assistant, online shops and business tools — made in Bangladesh.</p>
          </div>
          <Col title="Contact">
            <p className="font-semibold text-white">{ROSE_CONTACT.legalName}</p>
            <p>📍 {ROSE_CONTACT.address}, Bangladesh</p>
            {ROSE_CONTACT.phones.map((n) => <a key={n} className={link} href={`https://wa.me/${bdIntl(n)}`} target="_blank" rel="noreferrer">📞 {n} · WhatsApp</a>)}
            <a className={link} href="mailto:info@myrosebd.com">✉ info@myrosebd.com</a>
            <a className={link} href={`mailto:${ROSE_CONTACT.supportEmail}`}>✉ Support: {ROSE_CONTACT.supportEmail}</a>
          </Col>
          <Col title="Quick links">
            <a className={link} href="/app">Open ROSE</a>
            <a className={link} href="/start">Start a shop</a>
            <a className={link} href="#plans">Plans & prices</a>
            <a className={link} href="/#store">13 demo shops</a>
            <a className={link} href="/developers">Meet the developers</a>
          </Col>
          <Col title="Policies">
            <a className={link} href="/terms.html">Terms</a>
            <a className={link} href="/privacy.html">Privacy</a>
            <a className={link} href="/refund.html">Refund</a>
            <a className={link} href="/acceptable-use.html">Acceptable use</a>
            <a className={link} href="/delete-account.html">Delete account</a>
          </Col>
        </div>
        {/* Dec 3 2026 5:54 PM (owner asked): website plans & prices open for everyone, one button */}
        <div id="plans" className="mx-auto mt-6 max-w-[620px]"><StorePlansTable dark /></div>
        <div className="mt-5 flex justify-center gap-3 border-t border-white/10 pt-5">
          {social.map(([k, href]) => href
            ? <a key={k} href={href} target="_blank" rel="noreferrer" aria-label={k}><img src={`/brand/social/${k}.png`} alt={k} className="h-10 w-10" /></a>
            : <span key={k} aria-label={`${k} (no link yet)`} className="opacity-50"><img src={`/brand/social/${k}.png`} alt={k} className="h-10 w-10" /></span>)}
          <a href={`https://wa.me/${bdIntl(ROSE_CONTACT.phones[0])}`} target="_blank" rel="noreferrer" aria-label="whatsapp"><img src="/brand/social/whatsapp.png" alt="WhatsApp" className="h-10 w-10" /></a>
        </div>
        <div className="mt-4 flex flex-wrap justify-center gap-2 border-t border-white/10 pt-4">
          {PAY.map(([src, name]) => <span key={name} title={name} className="flex h-9 w-[30%] max-w-[120px] items-center justify-center rounded-md bg-white px-2 md:w-auto md:min-w-[90px]"><img src={src} alt={name} className="max-h-6 max-w-[80px] object-contain" /></span>)}
        </div>
        {/* 🔒 Dec 9 2026 (owner OK, seo_landing_page_mockup): one line of links to the 7 SEO pages (public/seo, tools/seo_pages.py) */}
        <p className="mt-4 border-t border-white/10 pt-4 text-center text-xs leading-6 text-violet-200/70">
          <span className="font-bold text-violet-100">Ecommerce: </span>
          {([['ecommerce-website-bangladesh', 'Ecommerce Website'], ['order-management', 'Order Management'], ['courier-management', 'Courier Management'], ['courier-fraud-check', 'Courier Fraud Check'], ['invoice-generator', 'Invoice Generator'], ['ecommerce-admin-panel', 'Admin Panel'], ['pricing', 'Pricing']] as Array<[string, string]>).map(([h, t], i) => (
            <React.Fragment key={h}>{i > 0 && ' · '}<a href={`/${h}`} className="hover:text-white">{t}</a></React.Fragment>
          ))}
        </p>
        <div className="mt-4 flex flex-wrap justify-center gap-x-4 gap-y-1 border-t border-white/10 pt-4 text-center text-xs text-violet-200/60 md:justify-between">
          <span>© {new Date().getFullYear()} myrosebd.com · MY ROSE BD · All rights reserved</span>
          <span>🔒 SSL Secure · Made in Bangladesh</span>
        </div>
      </div>
    </footer>
  );
};
