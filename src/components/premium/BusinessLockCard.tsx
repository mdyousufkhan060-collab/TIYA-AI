/**
 * 🔒 BUSINESS LOCK CARD (owner MD YOUSUF KHAN OK, Dec 14 2026 13:51; mockup rose_business_locked_card_mockup).
 * Shown when a Business user's 30 free days are over and ROSE PREMIUM · YEARLY is not taken:
 *   - full-screen over ROSE for a shop owner (with OPEN MY SHOP ADMIN, the only door left open);
 *   - on the login page for a user who was signed out (no shop).
 * Contact: phone / WhatsApp / e-mail. Own file (lib/businessLock.ts has the rule).
 */
import React from 'react';
import { BIZ_CONTACT } from '../../lib/businessLock';

export const BusinessLockCard: React.FC<{ onOpenShop?: () => void; onSignOut?: () => void }> = ({ onOpenShop, onSignOut }) => (
  <div className="w-full max-w-[400px] rounded-xl border-2 border-amber-400 bg-amber-50 p-4 text-slate-900" data-testid="business-lock-card">
    <div className="flex items-center gap-3">
      <span className="flex h-10 w-10 items-center justify-center rounded-full bg-amber-200 text-[18px]">🔒</span>
      <div>
        <b className="block text-[13px] tracking-[0.12em] text-amber-800">ROSE BUSINESS</b>
        <span className="text-[12.5px] text-slate-700">আপনার ১ মাসের ফ্রি সময় শেষ</span>
      </div>
    </div>
    <p className="mt-3 text-[13.5px] leading-relaxed text-slate-800">
      ROSE আবার চালু করতে ১ বছরের প্ল্যান নিন — <b>৫,০০০ টাকা / বছর</b>। নিতে চাইলে আমাদের সাথে যোগাযোগ করুন।
      {onOpenShop ? ' আপনার ওয়েবসাইট আর অর্ডার আগের মতোই চলছে।' : ''}
    </p>
    <div className="mt-3 grid grid-cols-2 gap-2">
      <a href={`https://wa.me/${BIZ_CONTACT.whatsapp}`} target="_blank" rel="noreferrer" className="flex h-10 items-center justify-center bg-emerald-700 text-[11.5px] font-extrabold tracking-[0.12em] text-white">WHATSAPP</a>
      <a href={`tel:${BIZ_CONTACT.phone}`} className="flex h-10 items-center justify-center border border-slate-300 bg-white text-[11.5px] font-extrabold tracking-[0.12em] text-slate-800">CALL</a>
    </div>
    <p className="mt-2 text-[12.5px] text-slate-700">
      📞 {BIZ_CONTACT.phone} (ফোন / WhatsApp) · ✉️ <a className="font-bold text-amber-800" href={`mailto:${BIZ_CONTACT.email}`}>{BIZ_CONTACT.email}</a>
    </p>
    {(onOpenShop || onSignOut) && (
      <div className="mt-3 flex gap-2">
        {onOpenShop && <button type="button" onClick={onOpenShop} className="h-10 flex-1 bg-slate-900 text-[11.5px] font-extrabold tracking-[0.12em] text-white">OPEN MY SHOP ADMIN</button>}
        {onSignOut && <button type="button" onClick={onSignOut} className="h-10 border border-slate-300 bg-white px-4 text-[11.5px] font-bold text-slate-700">LOG OUT</button>}
      </div>
    )}
  </div>
);
