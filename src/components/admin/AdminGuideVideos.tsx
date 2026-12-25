import React from 'react';
import { CrudConfig, CrudSection } from '../workspace/CrudSection';
import { youtubeId } from '../TutorialVideos';
import { adminGroups } from './AdminNav';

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
        // 🔒 Dec 12 2026 22:09 (owner OK): the HOW TO SET UP page of Personal / Student users
        { value: 'setup', label: 'PERSONAL + STUDENT (HOW TO SET UP)' },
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

// Dec 6 2026 (owner's admin check): the guide follows the SAME 7 parts and numbers as the admin menu (AdminNav.tsx),
// built from it, so a number here is always the number on the bar (01 Money → 1.1 Income …). Only the one-line notes live here.
const GUIDE_NOTE: Record<string, string> = {
  dashboard: 'Total users, premium, blocked, new and active today, ages, users by mode.',
  guide: 'This page: what every bar is for.',
  logins: 'Who signed in or out, when and on which device.',
  dev_profile: 'Public developer profiles and photos on the website.',
  deletions: 'Users who asked to delete their account (store rule).',
  developer_tools: 'Error log and technical checks.',
  customers: 'One Gmail = one bar. Tap it: ROSE (mode PERSONAL / STUDENT / BUSINESS, login, ROSE BUSINESS 1 year), WEBSITE (plan, days left, paid, ADD MONTHS / LIFETIME), AI · API KEY (free key or PREMIUM, give credits). ☰: give or DELETE GMAIL.',
  income: 'Money received: today, month, total, recent payments.',
  payments: 'bKash / Nagad / Rocket requests. APPROVE adds the package credits, REJECT tells the user.',
  app_yearly: 'Price, free-trial days, what Premium gives; yearly payments to APPROVE / REJECT; who has it.',
  wb_payments: 'Website plan payments.',
  plans: 'Payment numbers, free daily limit, AI models and cost per reply, every package with price and credits.',
  website_access: 'Website plan prices, payments to approve, every Gmail with a website plan.',
  lifetime_gifts: 'How many free ROSE PREMIUM months a LIFETIME website gives by itself.',
  gifts: 'Make codes that give months and credits (giveaways, partners).',
  ai_key: 'Paste the paid Gemini and Groq keys for ROSE PREMIUM customers (nobody can see them), TEST, GET KEY.',
  wb_stores: 'Every shop on ROSE.',
  wb_orders: 'Orders of every shop.',
  wb_signups: 'Who took a website: trial, paid or given.',
  wb_demos: 'The 13 demo shops.',
  ext_sites: 'Outside websites joined with ROSE\'s one-line code.',
  ext_code: 'The code and how to put it on WordPress, Shopify, Wix or any site.',
  wb_live: 'Shops and sales right now.',
  site_visitors: 'Every shop: visitors now, today, 7 days and orders.',
  ext_pixel: 'Sites whose Facebook Pixel / Google Analytics ROSE adds.',
  autopilot: 'Every shop on the 3 SHOPS plan: discount rules, discount asks waiting, open the shop admin.',
  wb_chats: 'Website live chats.',
  all_inbox: 'Every business: new WhatsApp, Facebook Page and website e-mail messages; tap a business to open its INBOX.',
  wb_alerts: 'Alerts from the shops.',
  site_switches: 'Made with ROSE master switch, ROSE support cards, download links.',
  support_id: 'Open a shop by its support ID.',
  site_studio: 'ADMIN ONLY: big design changes to one shop, preview, SAVE or REVERT.',
  shop_banners: 'Thin banners on every shop admin home.',
  site_reviews: 'Reviews on myrosebd.com.',
  team_activity: 'Tasks done by the ROSE team agents (ROSE, MIRA, ARIN, ZAYAN, NAIRA).',
  team_ideas: 'Ideas 2–3 times a day from business and site data, plus app updates.',
  team_list: 'PC install list and app work for Imtiaz.',
  notify_all: 'Send one notification to every user.',
  admin_sms: 'Your own SMS account.',
  videos: 'YouTube links for Personal, Student and Business how-to videos.',
  beta: 'Newest APK version, link, what\'s new, tester group.',
  store: 'ROSE app checklist for Google Play and Microsoft Store.',
  ai_health: 'Self-tests, AI calls and syllabus check.',
  reports: 'Problems users sent (reply, seen, fixed, close) and 👍 / 👎 totals.',
  motivation: 'Post today\'s motivation. ROSE reads it when users ask.',
  m_plans: 'Who took a website (trial, paid or given), website plan prices, payments to approve, every Gmail with a plan.',
  m_visitors: 'Shops and sales right now, and every shop\'s visitors now, today and 7 days.',
  m_gifts: 'Make gift codes (months and credits) and set how many free Premium months a LIFETIME website gives.',
  m_other: 'Outside websites joined with ROSE\'s code, the setup code and guide, and their Pixel / Analytics.',
  ads_info: 'myrosebd.com business name, Gmail, WhatsApp, address and social links shown on the website.',
  ads_tracking: 'Facebook, TikTok and Google pixel IDs and tokens for myrosebd.com.',
  ads_analysis: 'Visitors, shops opened and paid plans for 7 / 30 / 90 days.',
  ads_campaigns: 'Ad account, spend and results, new video ad (runs only after your YES).',
  ads_leads: 'Shops opened but not paid yet: tap WhatsApp to talk to them.',
};
const GUIDE: Array<[string, string, string, string]> = adminGroups({ pay: 0, yearly: 0, reports: 0 }).flatMap((g, gi) =>
  g.go ? [[String(gi + 1).padStart(2, '0'), g.go, g.t.toUpperCase(), g.s || '']] as Array<[string, string, string, string]>
    : g.items.map((i, ii) => [`${gi + 1}.${ii + 1}`, i.v === 'motivation' ? '' : i.v, i.t.toUpperCase(), GUIDE_NOTE[i.v] || i.s || ''] as [string, string, string, string]));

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
