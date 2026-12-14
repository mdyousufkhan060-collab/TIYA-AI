/**
 * 🔒 SHOP PLAN BAR (owner MD YOUSUF KHAN OK, Dec 14 2026 14:08 · mockup shop_plan_expiry_mockup). Own file.
 * Top of the WEBSITE ADMIN (owner only; the same admin is used in ROSE, the installed admin app and the demo admin):
 *   - 7 days or less left → yellow line "ওয়েবসাইটের মেয়াদ আর N দিন" + RENEW;
 *   - plan ended, inside the 3 extra days → red line "মেয়াদ শেষ — N দিনের মধ্যে RENEW করুন…" + RENEW.
 * RENEW opens the same plan chooser (MyPlans.tsx ShopPlanPage). NAIRA says it aloud once a day when the admin opens.
 * The server side (bell + phone push 7/3/1 days, 3 extra days, paused shop page) is in migration website_plan_expiry.
 */
import React, { useEffect, useState } from 'react';
import { ShopPlanPage } from '../premium/MyPlans';
import { HostingRenew } from '../premium/HostingRenew';
import { speakText } from '../../lib/feedback';
import { AGENT_VOICE } from '../../lib/agentTalk';
import { roseLocked } from '../../lib/businessLock';

const GRACE_DAYS = 3;
const bn = (n: number) => String(n).replace(/\d/g, (d) => '০১২৩৪৫৬৭৮৯'[Number(d)]);

export const ShopPlanBar: React.FC<{ endsAt?: string | null; hostingUntil?: string | null; onPaid: () => void }> = ({ endsAt, hostingUntil, onPaid }) => {
  const [open, setOpen] = useState(false);
  // 🔒 Dec 14 2026: a LIFETIME website (ends 2099) counts its yearly domain & hosting instead (no fee set → no line)
  const life = Boolean(endsAt && new Date(endsAt).getFullYear() >= 2099);
  const realEnd = life ? hostingUntil : endsAt;
  const end = realEnd ? new Date(realEnd).getTime() : NaN;
  const left = Number.isFinite(end) ? Math.ceil((end - Date.now()) / 864e5) : 99;
  const graceLeft = Number.isFinite(end) ? Math.ceil((end + GRACE_DAYS * 864e5 - Date.now()) / 864e5) : 0;
  const show = left <= 7 && graceLeft > 0;
  const ended = left <= 0;
  const text = ended
    ? `${life ? 'ডোমেইন ও হোস্টিং ভাড়া শেষ' : 'মেয়াদ শেষ'} — ${bn(graceLeft)} দিনের মধ্যে RENEW করুন, নইলে দোকান সাময়িক বন্ধ হবে`
    : `${life ? 'ডোমেইন ও হোস্টিং ভাড়া' : 'ওয়েবসাইটের মেয়াদ'} আর ${bn(left)} দিন`;

  useEffect(() => {
    if (!show || roseLocked()) return;
    const key = 'rose_plan_said_' + new Date().toISOString().slice(0, 10);
    try { if (localStorage.getItem(key)) return; localStorage.setItem(key, '1'); } catch { return; }
    const t = window.setTimeout(() => {
      void speakText(`NAIRA বলছি। ${text}। দোকানের অ্যাডমিনে RENEW চাপুন।`, AGENT_VOICE.naira);
    }, 1500);
    return () => window.clearTimeout(t);
  }, [show, text]);

  // the phone's back closes the plan chooser and returns to the admin
  useEffect(() => {
    if (!open) return;
    try { window.history.pushState({ planBar: 1 }, ''); } catch { /* ignore */ }
    const onPop = () => setOpen(false);
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, [open]);
  const close = () => { try { if (window.history.state?.planBar) window.history.back(); else setOpen(false); } catch { setOpen(false); } };

  if (!show) return null;
  return (
    <>
      <div className={`flex items-center gap-2 px-3 py-2 text-[12.5px] font-bold ${ended ? 'bg-rose-100 text-rose-900' : 'bg-amber-100 text-amber-900'}`} data-testid="shop-plan-bar">
        <span>{ended ? '⚠️' : '⏳'}</span>
        <span className="min-w-0 flex-1">{text}</span>
        <button type="button" onClick={() => setOpen(true)} className={`h-8 shrink-0 px-3 text-[11px] font-extrabold tracking-[0.12em] text-white ${ended ? 'bg-rose-700' : 'bg-amber-700'}`}>RENEW</button>
      </div>
      {open && (
        <div className="fixed inset-0 z-[80] overflow-y-auto bg-[#05070B]/95 p-3">
          <div className="mx-auto max-w-[640px]">
            <button type="button" onClick={close} className="mb-2 h-9 border border-white/20 px-3 text-[11.5px] font-bold text-white">‹ BACK</button>
            {life && realEnd ? <HostingRenew hostingUntil={realEnd} onPaid={() => { close(); onPaid(); }} /> : <ShopPlanPage onPaid={() => { close(); onPaid(); }} />}
          </div>
        </div>
      )}
    </>
  );
};
