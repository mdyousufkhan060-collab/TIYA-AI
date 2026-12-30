/**
 * Dec 18 2026 (owner OK, Business-menu-mockup): one menu bar = one page; the pages of one kind sit as tabs on top
 * (like the INBOX tabs). Opened by subpage "tabs:TITLE|view1,view2,…" (WorkspacePage). Light / dark follow the one switch.
 * Own file.
 */
import React from 'react';

export const TAB_LABEL: Record<string, string> = {
  biz_inbox: 'INBOX', page_inbox: 'PAGE INBOX', team: 'TEAM LIVE', team_ideas: 'TEAM IDEAS', needs_you: 'NEEDS YOU', team_scores: 'SCORES',
  rose_info: 'ROSE SUMMARY', biz_profile: 'BUSINESS PROFILE', products: 'PRODUCTS', faqs: 'FAQ', couriers: 'COURIERS',
  discounts: 'DISCOUNTS', channels: 'WHATSAPP · MESSENGER', ext_site: 'WEBSITE', store_admin: 'STORE KEY',
  orders: 'ORDERS', customers: 'CUSTOMERS', customer_check: 'CUSTOMER CHECK', approvals: 'YES / NO',
  biz_dashboard: 'SALES', expenses: 'EXPENSES', fb_ads: 'FACEBOOK · ADS',
};

/** 🔒 Dec 30 2026: the team's four pages, also from the TEAM box of the home page */
export const TEAM_TABS = 'tabs:TEAM|team,team_ideas,needs_you,team_scores';

/** "tabs:MESSAGES|biz_inbox,page_inbox" → { title, views } */
export function parseTabs(sub: string | null | undefined): { title: string; views: string[] } | null {
  if (!sub || !sub.startsWith('tabs:')) return null;
  const [title, list] = sub.slice(5).split('|');
  const views = (list || '').split(',').filter(Boolean);
  return views.length ? { title: title || '', views } : null;
}

export const ViewTabs: React.FC<{ views: string[]; cur: string; onPick: (v: string) => void; label?: (v: string) => string }> = ({ views, cur, onPick, label }) => (
  <div className="mb-3 flex flex-wrap gap-1.5" data-testid="view-tabs">
    {views.map((v) => {
      const on = v === cur;
      return (
        <button key={v} type="button" onClick={() => onPick(v)} data-testid={`view-tab-${v}`}
          className={`rounded-full border px-3.5 py-1.5 text-[11.5px] font-extrabold tracking-[0.04em] transition-colors ${on
            ? 'border-violet-600 bg-violet-600 text-white shadow-[0_6px_16px_-8px_#7c3aed]'
            : 'border-slate-200 bg-white text-slate-700 hover:border-violet-400 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-200'}`}>
          {TAB_LABEL[v] || (label ? label(v) : v.toUpperCase())}
        </button>
      );
    })}
  </div>
);
