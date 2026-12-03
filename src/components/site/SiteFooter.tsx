/**
 * LOCKED (owner MD YOUSUF KHAN OK, Dec 3 2026 2:14 PM, footer mockup v3): myrosebd.com footer — ROSE · MY ROSE BD,
 * Contact, Quick links, Policies; then the OFFICIAL social logos (a page with a link works, no link = pale, does
 * nothing); then the payment logos we take (pictures only, never links); last line © · SSL Secure. Own file; Landing uses it.
 */
import React, { useState } from 'react';
import { SOCIAL_SVG } from './socialIcons';
import { ROSE_CONTACT, bdIntl } from '../../utils/roseContact';

const SOCIAL: Array<[string, string]> = [['facebook', 'https://www.facebook.com/myrosebd'], ['instagram', ''], ['youtube', ''], ['tiktok', '']];
const PAY: Array<[string, string]> = [['/brand/bkash.png', 'bKash'], ['/brand/nagad.png', 'Nagad'], ['/brand/rocket.png', 'Rocket']];
const WA_SVG = '<svg viewBox="0 0 24 24" style="background:#25D366"><path fill="#fff" transform="translate(4.2 4.2) scale(.65)" d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>';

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
            <p>📍 {ROSE_CONTACT.address}, Bangladesh</p>
            {ROSE_CONTACT.phones.map((n) => <a key={n} className={link} href={`https://wa.me/${bdIntl(n)}`} target="_blank" rel="noreferrer">📞 {n} · WhatsApp</a>)}
            <a className={link} href="mailto:info@myrosebd.com">✉ info@myrosebd.com</a>
            <a className={link} href={`mailto:${ROSE_CONTACT.supportEmail}`}>✉ Support: {ROSE_CONTACT.supportEmail}</a>
          </Col>
          <Col title="Quick links">
            <a className={link} href="/app">Open ROSE</a>
            <a className={link} href="/start">Start a shop</a>
            <a className={link} href="/#store">12 demo shops</a>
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
        <div className="mt-5 flex justify-center gap-3 border-t border-white/10 pt-5">
          {SOCIAL.map(([k, href]) => href
            ? <a key={k} href={href} target="_blank" rel="noreferrer" aria-label={k} className="block h-9 w-9 overflow-hidden rounded-full [&>svg]:h-full [&>svg]:w-full" dangerouslySetInnerHTML={{ __html: SOCIAL_SVG[k] }} />
            : <span key={k} aria-label={`${k} (no link yet)`} className="block h-9 w-9 overflow-hidden rounded-full opacity-30 [&>svg]:h-full [&>svg]:w-full" dangerouslySetInnerHTML={{ __html: SOCIAL_SVG[k] }} />)}
          <a href={`https://wa.me/${bdIntl(ROSE_CONTACT.phones[0])}`} target="_blank" rel="noreferrer" aria-label="whatsapp" className="block h-9 w-9 overflow-hidden rounded-full [&>svg]:h-full [&>svg]:w-full" dangerouslySetInnerHTML={{ __html: WA_SVG }} />
        </div>
        <div className="mt-4 flex flex-wrap justify-center gap-2 border-t border-white/10 pt-4">
          {PAY.map(([src, name]) => <span key={name} title={name} className="flex h-8 w-[30%] max-w-[120px] items-center justify-center rounded-md bg-white px-2 md:w-auto md:min-w-[90px]"><img src={src} alt={name} className="max-h-6 max-w-[80px] object-contain" /></span>)}
        </div>
        <div className="mt-4 flex flex-wrap justify-center gap-x-4 gap-y-1 border-t border-white/10 pt-4 text-center text-xs text-violet-200/60 md:justify-between">
          <span>© {new Date().getFullYear()} myrosebd.com · MY ROSE BD · All rights reserved</span>
          <span>🔒 SSL Secure · Made in Bangladesh</span>
        </div>
      </div>
    </footer>
  );
};
