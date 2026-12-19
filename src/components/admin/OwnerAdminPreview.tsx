/**
 * 🔒 Dec 19 2026 20:40 (owner OK, site_studio_mockup): Admin › 4.1 Site studio › ADMIN PANEL — the shop owner's own
 * admin as they see it (same bars as the shop admin, StorePanel SHOP_GROUPS: 01 Dashboard … 09 Support).
 * Tapping a bar opens the real full admin at that bar (the caller opens StorePanel). Read only here.
 */
import React from 'react';
import { ChevronRight, ExternalLink } from 'lucide-react';

const BARS: Array<{ no: string; t: string; s: string; ic: string; open: string }> = [
  { no: '01', t: 'Dashboard', s: 'today', ic: '📊', open: 'home' },
  { no: '02', t: 'Products', s: 'upload · category · offer · review', ic: '📦', open: 'products' },
  { no: '03', t: 'Orders', s: 'orders · shield · print · courier', ic: '🧾', open: 'orders' },
  { no: '04', t: 'Messages', s: 'live chat · inbox', ic: '💬', open: 'chat' },
  { no: '05', t: 'Website', s: 'design · domain · SEO · landing', ic: '🌐', open: 'design' },
  { no: '06', t: 'Reports & visitors', s: 'reports · visitors · pixels', ic: '📈', open: 'reports' },
  { no: '07', t: 'ROSE', s: 'auto-pilot · ask ROSE', ic: '🤖', open: 'autopilot' },
  { no: '08', t: 'Staff', s: 'team · roles', ic: '👥', open: 'staff' },
  { no: '09', t: 'Support', s: 'help · plans', ic: '🎧', open: 'support' },
];

export const OwnerAdminPreview: React.FC<{ name: string; url: string; live: string; logo?: React.ReactNode; onOpen: (bar: string) => void }> = ({ name, url, live, logo, onOpen }) => (
  <div className="border border-[#E3E3E8] bg-white dark:border-[#2A2A2F] dark:bg-[#0B0B0D]" data-testid="owner-admin-preview">
    <div className="flex items-center gap-1.5 border-b border-[#E3E3E8] px-2.5 py-1.5 dark:border-[#2A2A2F]">
      <span className="h-2 w-2 rounded-full bg-[#ef4444]" /><span className="h-2 w-2 rounded-full bg-[#f59e0b]" /><span className="h-2 w-2 rounded-full bg-[#22c55e]" />
      <span className="ml-1.5 truncate text-[11.5px] text-slate-500 dark:text-slate-400">{url.replace('https://', '')}/admin · owner view</span>
    </div>
    <div className="grid grid-cols-1 sm:grid-cols-[260px_minmax(0,1fr)]">
      <div className="border-b border-[#E3E3E8] sm:border-b-0 sm:border-r dark:border-[#2A2A2F]">
        <div className="flex items-center gap-2.5 border-b border-[#E3E3E8] p-3 dark:border-[#2A2A2F]">
          <span className="grid h-9 w-9 shrink-0 place-items-center overflow-hidden bg-slate-100 text-lg dark:bg-white/10">{logo}</span>
          <span className="min-w-0"><b className="block truncate text-[14px] text-slate-900 dark:text-slate-100">{name}</b><span className="text-[11px] font-semibold text-emerald-600">{live}</span></span>
        </div>
        {BARS.map((b) => (
          <button key={b.no} type="button" onClick={() => onOpen(b.open)} data-testid={`owner-bar-${b.open}`}
            className="flex w-full items-center gap-2.5 border-b border-[#E3E3E8] px-3 py-2.5 text-left last:border-b-0 hover:bg-[#F4F4F6] dark:border-[#2A2A2F] dark:hover:bg-[#1C1C1F]">
            <span className="text-[17px]">{b.ic}</span>
            <span className="w-5 text-[11px] font-semibold text-slate-400">{b.no}</span>
            <span className="min-w-0 flex-1"><b className="block truncate text-[14px] font-semibold text-slate-900 dark:text-slate-100">{b.t}</b><small className="block truncate text-[11.5px] text-slate-500 dark:text-slate-400">{b.s}</small></span>
            <ChevronRight className="h-4 w-4 shrink-0 text-slate-400" />
          </button>
        ))}
      </div>
      <div className="space-y-3 bg-[#F4F4F6] p-4 dark:bg-[#141416]">
        <p className="text-[12.5px] text-slate-500 dark:text-slate-400">Good day,</p>
        <b className="block text-[20px] text-slate-900 dark:text-slate-100">{name}</b>
        <div className="flex items-center gap-2 border border-[#E3E3E8] bg-white px-3 py-2.5 text-[13px] text-slate-900 dark:border-[#2A2A2F] dark:bg-[#1C1C1F] dark:text-slate-100">
          <span className="min-w-0 flex-1 truncate">{url.replace('https://', '')}</span>
          <a href={url} target="_blank" rel="noreferrer" className="flex items-center gap-1 text-[12px] font-bold text-[#E11D48]">OPEN <ExternalLink className="h-3.5 w-3.5" /></a>
        </div>
        <div className="grid grid-cols-2 gap-2">
          {BARS.slice(1, 5).map((b) => (
            <button key={b.no} type="button" onClick={() => onOpen(b.open)} className="border border-[#E3E3E8] bg-white p-3 text-left dark:border-[#2A2A2F] dark:bg-[#1C1C1F]">
              <span className="text-[18px]">{b.ic}</span><b className="mt-1 block text-[13.5px] text-slate-900 dark:text-slate-100">{b.t}</b><small className="text-[11.5px] text-slate-500 dark:text-slate-400">{b.s}</small>
            </button>
          ))}
        </div>
        <p className="text-[12px] leading-relaxed text-slate-500 dark:text-slate-400">Tap any bar: the owner&apos;s real admin opens there — products, orders, domain, design, everything. Exit admin brings you back here.</p>
      </div>
    </div>
  </div>
);
