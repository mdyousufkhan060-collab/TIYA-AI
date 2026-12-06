import React from 'react';
import { CrudConfig, CrudSection } from '../workspace/CrudSection';
import { youtubeId } from '../TutorialVideos';

const VIDEOS: CrudConfig = {
  table: 'tutorial_videos',
  title: 'TUTORIAL VIDEOS',
  titleKey: 'title',
  subKey: 'youtube_url',
  badgeKey: 'audience',
  orderBy: { column: 'sort', ascending: true },
  emptyText: 'No videos yet. Upload a video on the ROSE YouTube channel, then paste the link here.',
  renderLead: (r) => {
    const id = youtubeId(r.youtube_url);
    return id ? <img src={`https://i.ytimg.com/vi/${id}/default.jpg`} alt="" className="h-9 w-14 shrink-0 rounded-[3px] object-cover" /> : null;
  },
  fields: [
    {
      key: 'audience',
      label: 'SHOW TO',
      type: 'select',
      required: true,
      defaultValue: 'all',
      options: [
        { value: 'all', label: 'EVERYONE (WEBSITE + APP)' },
        { value: 'personal', label: 'PERSONAL USERS' },
        { value: 'student', label: 'STUDENTS' },
        { value: 'business', label: 'BUSINESS USERS' },
      ],
    },
    { key: 'title', label: 'TITLE', type: 'text', required: true, placeholder: 'How to use ROSE for business' },
    { key: 'youtube_url', label: 'YOUTUBE LINK', type: 'text', required: true, placeholder: 'https://youtu.be/...' },
    { key: 'description', label: 'SHORT DESCRIPTION', type: 'textarea' },
    { key: 'sort', label: 'ORDER (1 = FIRST)', type: 'number', defaultValue: 1 },
    { key: 'is_active', label: 'SHOW', type: 'bool', defaultValue: true },
  ],
};

/** Admin > 19 TUTORIAL VIDEOS: YouTube links shown in the app (by mode) and on the website. */
export const AdminVideosPage: React.FC = () => (
  <div className="space-y-3">
    <div className="rounded-[4px] border border-red-500/30 bg-red-500/[0.06] p-3 text-[11px] leading-relaxed text-slate-300">
      <p className="mb-1 text-[11.5px] font-extrabold tracking-wider text-red-200">ROSE YOUTUBE CHANNEL · 3 VIDEOS</p>
      <b className="text-white">PERSONAL:</b> install ROSE, sign in, talk by voice, type, search, YouTube, songs, maps, WhatsApp, Writer, Tasks.
      <br />
      <b className="text-white">STUDENT:</b> notes, routine, practice tests, step-by-step answers, essays and applications.
      <br />
      <b className="text-white">BUSINESS:</b> Start Here guide, profile, products, FAQ, couriers, orders, customer check, approvals by email, dashboard, profit.
      <br />
      Choose <b className="text-white">SHOW TO</b> so each user sees only their own video at the top of WORKSPACE. EVERYONE videos also show on the website.
    </div>
    <CrudSection config={VIDEOS} scope={{}} />
  </div>
);

// Dec 2 2026 (owner, LOCKED): the guide follows the 13 big bars and their numbers (same as the admin list)
const GUIDE: Array<[string, string, string, string]> = [
  ['1.1', 'dashboard', 'STATS', 'Total users, premium, blocked, new and active today, ages, users by mode.'],
  ['1.2', 'guide', 'ADMIN GUIDE', 'This page: what every bar is for.'],
  ['1.3', 'logins', 'LOGIN ACTIVITY', 'Who signed in or out, when and on which device.'],
  ['1.4', 'dev_profile', 'DEVELOPERS', 'Public developer profiles and photos on the website.'],
  ['1.5', 'deletions', 'DELETE REQUESTS', 'Users who asked to delete their account (store rule).'],
  ['1.6', 'developer_tools', 'DEVELOPER TOOLS', 'Error log and technical checks.'],
  ['02', 'customers', 'CUSTOMERS', 'One Gmail = one bar. Tap it: ROSE (mode PERSONAL / STUDENT / BUSINESS, login, ROSE BUSINESS 1 year), WEBSITE (plan, days left, paid, ADD MONTHS / LIFETIME), AI · API KEY (free key or PREMIUM, give credits). ☰: give or DELETE GMAIL.'],
  ['3.1', 'income', 'INCOME', 'Money received: today, month, total, recent payments.'],
  ['3.2', 'payments', 'AI CREDIT PAYMENTS', 'bKash / Nagad / Rocket requests. APPROVE adds the package credits, REJECT tells the user.'],
  ['3.3', 'app_yearly', 'ROSE PREMIUM · YEARLY', 'Price, free-trial days, what Premium gives; yearly payments to APPROVE / REJECT; who has it.'],
  ['3.4', 'wb_payments', 'WEBSITE PAYMENTS', 'Website plan payments.'],
  ['4.1', 'plans', 'AI CREDIT PACKAGES', 'Payment numbers, free daily limit, AI models and cost per reply, every package with price and credits.'],
  ['4.2', 'website_access', 'WEBSITE PLANS & ACCESS', 'Website plan prices, payments to approve, every Gmail with a website plan.'],
  ['4.3', 'lifetime_gifts', 'LIFETIME GIFT SETTING', 'How many free ROSE PREMIUM months a LIFETIME website gives by itself.'],
  ['4.4', 'gifts', 'GIFT CODES', 'Make codes that give months and credits (giveaways, partners).'],
  ['05', 'ai_key', 'AI KEY & BILLING', 'Paste the paid Gemini and Groq keys for ROSE PREMIUM customers (nobody can see them), TEST, GET KEY.'],
  ['6.1', 'wb_stores', 'ALL STORES', 'Every shop on ROSE.'],
  ['6.2', 'wb_orders', 'ALL ORDERS', 'Orders of every shop.'],
  ['6.3', 'wb_signups', 'SIGN-UPS & PLANS', 'Who took a website: trial, paid or given.'],
  ['6.4', 'wb_demos', 'DEMO STORES', 'The 13 demo shops.'],
  ['6.5', 'ext_sites', 'CONNECTED OTHER SITES', 'Outside websites joined with ROSE\'s one-line code.'],
  ['6.6', 'ext_code', 'SETUP CODE & GUIDE', 'The code and how to put it on WordPress, Shopify, Wix or any site.'],
  ['7.1', 'wb_live', 'LIVE NOW', 'Shops and sales right now.'],
  ['7.2', 'site_visitors', 'SITE VISITORS · ALL', 'Every shop: visitors now, today, 7 days and orders.'],
  ['7.3', 'ext_pixel', 'PIXEL & ANALYTICS', 'Sites whose Facebook Pixel / Google Analytics ROSE adds.'],
  ['8.1', 'autopilot', 'AUTO-PILOT', 'Every BUSINESS PREMIUM shop: discount rules, discount asks waiting, open the shop admin.'],
  ['8.2', 'wb_chats', 'LIVE CHATS', 'Website live chats.'],
  ['8.3', 'wb_alerts', 'STORE ALERTS', 'Alerts from the shops.'],
  ['9.1', 'site_switches', 'SITE SWITCHES', 'Made with ROSE master switch, ROSE support cards, download links.'],
  ['9.2', 'support_id', 'SUPPORT ID', 'Open a shop by its support ID.'],
  ['9.3', 'site_studio', 'SITE STUDIO', 'ADMIN ONLY: big design changes to one shop, preview, SAVE or REVERT.'],
  ['9.4', 'shop_banners', 'ALL SHOPS BANNER', 'Thin banners on every shop admin home.'],
  ['9.5', 'site_reviews', 'SITE REVIEWS', 'Reviews on myrosebd.com.'],
  ['10.1', 'team_activity', 'TEAM ACTIVITY', 'Tasks done by the ROSE team agents (ROSE, MIRA, ARIN, ZAYAN, NAIRA).'],
  ['10.2', 'team_ideas', 'TEAM IDEAS', 'Ideas 2–3 times a day from business and site data, plus app updates.'],
  ['10.3', 'team_list', 'IMTIAZ LIST', 'PC install list and app work for Imtiaz.'],
  ['11.1', 'notify_all', 'NOTIFY ALL', 'Send one notification to every user.'],
  ['11.2', 'admin_sms', 'ADMIN SMS', 'Your own SMS account.'],
  ['11.3', '', 'MOTIVATION', 'Post today\'s motivation. ROSE reads it when users ask.'],
  ['11.4', 'videos', 'TUTORIAL VIDEOS', 'YouTube links for Personal, Student and Business how-to videos.'],
  ['12.1', 'beta', 'BETA & UPDATE', 'Newest APK version, link, what\'s new, tester group.'],
  ['12.2', 'store', 'STORE READINESS', 'ROSE app checklist for Google Play and Microsoft Store.'],
  ['13.1', 'ai_health', 'AI HEALTH', 'Self-tests, AI calls and syllabus check.'],
  ['13.2', 'reports', 'REPORTS & FEEDBACK', 'Problems users sent (reply, seen, fixed, close) and 👍 / 👎 totals.'],
];

/** Admin > 00 ADMIN GUIDE: what every admin bar is for. */
export const AdminGuidePage: React.FC<{ onOpen: (view: string) => void }> = ({ onOpen }) => (
  <div className="space-y-1.5">
    <p className="px-1 pb-1 text-[11px] text-slate-400">Tap a row to open that bar.</p>
    {GUIDE.map(([n, v, t, d]) => (
      <button
        key={n}
        type="button"
        disabled={!v}
        onClick={() => v && onOpen(v)}
        className="flex w-full items-start gap-2.5 rounded-[4px] border border-white/[0.08] bg-[#11151E] px-3 py-2.5 text-left disabled:cursor-default"
      >
        <span className="mt-0.5 flex h-6 w-9 shrink-0 items-center justify-center rounded-[3px] bg-white/[0.06] font-mono text-[10.5px] font-bold text-teal-300">{n}</span>
        <span className="min-w-0">
          <span className="block text-[11.5px] font-bold text-white">{t}</span>
          <span className="block text-[10.5px] leading-snug text-slate-400">{d}</span>
        </span>
      </button>
    ))}
  </div>
);
