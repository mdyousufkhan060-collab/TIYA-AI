/**
 * BUSINESS MENU (4 bars and their sub-bars) — LOCKED (owner MD YOUSUF KHAN, Dec 2 2026).
 * Used by the phone WORKSPACE (BizAccordion) and the PC left menu (Business unfolds under itself; a sub-bar's page
 * shows big on the right). A sub-bar with several views opens them one under another ("multi:a,b,c").
 */
export type BizSub = { key: string; title: string; value?: string; views: string[]; labels?: string[] };
export type BizGroup = { key: string; title: string; value?: string; subs?: BizSub[]; views?: string[] };

export const BIZ_MENU: BizGroup[] = [
  {
    key: 'my_business',
    title: 'MY BUSINESS',
    value: 'PROFILE · PRODUCTS · ORDERS',
    subs: [
      { key: 'profile', title: 'PROFILE & WHAT ROSE KNOWS', value: 'FAQ INSIDE', views: ['biz_profile', 'faqs', 'rose_info'], labels: ['BUSINESS PROFILE', 'FAQ', 'WHAT ROSE KNOWS'] },
      { key: 'products', title: 'PRODUCTS', value: 'OFFERS INSIDE', views: ['products', 'discounts'], labels: ['PRODUCTS', 'OFFERS · DISCOUNTS'] },
      { key: 'orders', title: 'ORDERS & DELIVERY', value: 'COURIERS INSIDE', views: ['orders', 'couriers'], labels: ['ORDERS', 'COURIERS'] },
      { key: 'customers', title: 'CUSTOMERS', value: 'COURIER HISTORY', views: ['customers', 'customer_check'], labels: ['CUSTOMERS', 'COURIER HISTORY'] },
      { key: 'website', title: 'WEBSITE', value: 'DOMAIN · OTHER SITE', views: ['store', 'domain', 'ext_site'], labels: ['MY WEBSITE', 'DOMAIN', 'CONNECT MY OTHER WEBSITE'] },
    ],
  },
  {
    key: 'rose_auto',
    title: 'ROSE AUTO',
    value: 'REPLIES · YES/NO · TEAM',
    subs: [
      { key: 'connect', title: 'CONNECTIONS', value: 'FACEBOOK · WHATSAPP', views: ['channels'] },
      { key: 'rules', title: 'REPLY RULES', value: 'AI REPLY CONTROL', views: ['biz_ai'] },
      { key: 'needs', title: 'NEEDS YOU', value: 'YES / NO', views: ['approvals'] },
      { key: 'inbox', title: 'PAGE INBOX', value: 'COMMENTS · POST CHECK', views: ['page_inbox'] },
      { key: 'fbads', title: 'FACEBOOK · ADS', value: 'PAGES · AD REPORT', views: ['fb_ads'] },
      { key: 'team', title: 'TEAM & IDEAS', value: 'MIRA · ZAYAN · ARIN · NAIRA', views: ['team', 'team_ideas', 'needs_you', 'team_scores'], labels: ['TEAM LIVE', 'TEAM IDEAS', 'NEEDS YOU', 'SCORES'] },
    ],
  },
  {
    key: 'reports',
    title: 'REPORTS',
    value: 'SALES · VISITORS · COSTS',
    subs: [
      { key: 'dash', title: 'DASHBOARD', value: 'SALES', views: ['biz_dashboard'] },
      { key: 'visitors', title: 'VISITORS', value: 'WEBSITE · PIXEL', views: ['visitors'] },
      { key: 'expenses', title: 'EXPENSES', value: 'COSTS', views: ['expenses'] },
    ],
  },
  { key: 'writer', title: 'WRITER', views: ['writer'] },
];

/** the WORKSPACE subpage string for a sub-bar: one view, or "multi:a,b,c" */
export const bizSubpage = (views: string[]) => (views.length > 1 ? `multi:${views.join(',')}` : views[0]);
