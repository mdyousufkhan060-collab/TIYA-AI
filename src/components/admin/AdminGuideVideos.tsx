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

/** Admin > 21 TUTORIAL VIDEOS: YouTube links shown in the app (by mode) and on the website. */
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

const GUIDE: Array<[string, string, string, string]> = [
  ['01', 'dashboard', 'DASHBOARD', 'Total users, premium, blocked, new and active today, ages, users by mode.'],
  ['02', 'income', 'INCOME', 'Money received: today, month, total, recent payments.'],
  ['03', 'users', 'USERS', 'Search any user. Tap a Gmail and everything opens right under it: plan, GIVE PREMIUM & CREDITS, AI ACCESS (Gemini / Groq ON/OFF, PAUSE AI, REMOVE PREMIUM), block, note, FORCE LOGOUT.'],
  ['04', 'ai_key', 'AI KEY & BILLING', 'Paste the paid Gemini and Groq keys for ROSE PREMIUM customers (nobody can see them), TEST, GET KEY and BUY PAID PLAN.'],
  ['05', 'payments', 'PAYMENTS', 'bKash / Nagad / Rocket requests. APPROVE adds the package credits, REJECT tells the user.'],
  ['06', 'plans', 'PLANS & PRICES', 'Payment numbers, free daily limit, AI models and cost per reply, every package with price, credits, max AI cost and profit.'],
  ['07', 'gifts', 'GIFT CODES', 'Make codes that give months and credits (giveaways, partners).'],
  ['08', 'logins', 'LOGIN ACTIVITY', 'Who signed in or out, when and on which device.'],
  ['09', 'website_builder', 'WEBSITE BUILDER', 'Full website history: all stores, all orders, sign-ups & plans, payments, live chats, store alerts, demo stores.'],
  ['10', 'website_access', 'WEBSITE ACCESS', 'Every Gmail in one list: tap one to see its plan, give or extend a plan, Made with ROSE switch, its stores and payments.'],
  ['11', 'site_switches', 'SITE SWITCHES', 'Made with ROSE master switch, ROSE support cards, APK / Play / Microsoft Store download links.'],
  ['14', 'businesses', 'BUSINESSES', 'Every business: owner, call / email, turn business access ON / OFF, notify.'],
  ['15', 'site_studio', 'SITE STUDIO', 'ADMIN ONLY: open a shop by its SUPPORT ID, see its site (LIVE / ROSE DRAFT / SIDE BY SIDE, PC / MOBILE), tell ROSE big design changes by mic or typing; SAVE TO SHOP changes only that shop, REVERT goes back one version, DISCARD drops the draft, HISTORY → RESTORE.'],
  ['16', 'notify_all', 'NOTIFY ALL', 'Send one notification to every user.'],
  ['18', '', 'MOTIVATION', 'Post today\'s motivation. ROSE reads it when users ask.'],
  ['19', 'reports', 'REPORTS & FEEDBACK', 'Problems users sent (reply, seen, fixed, close) and 👍 / 👎 totals.'],
  ['20', 'autopilot', 'AUTO-PILOT', 'Every BUSINESS PREMIUM shop: discount rules, discount asks waiting, OPEN the shop admin as the owner sees it, discounts ON / OFF.'],
  ['21', 'videos', 'TUTORIAL VIDEOS', 'YouTube links for Personal, Student and Business how-to videos.'],
  ['22', 'dev_profile', 'DEVELOPERS', 'Public developer profiles and photos on the website.'],
  ['23', 'team_activity', 'TEAM ACTIVITY', 'Tasks done by the ROSE team agents (ROSE, MIRA, ARIN, ZAYAN, NAIRA).'],
  ['24', 'team_list', 'IMTIAZ LIST', 'PC install list and app work for Imtiaz. He ticks items done.'],
  ['25', 'store', 'STORE READINESS', 'ROSE app checklist for Google Play and Microsoft Store: policies, data safety, rating, payments, screenshots.'],
  ['26', 'developer_tools', 'DEVELOPER TOOLS', 'Error log and technical checks.'],
  ['27', 'deletions', 'DELETE REQUESTS', 'Users who asked to delete their account (store rule).'],
  ['28', 'site_visitors', 'SITE VISITORS · ALL', 'Every shop on myrosebd.com: visitors on site now, today, 7 days and orders. Tap a shop for its full VISITORS board (sources, products, Facebook Pixel, right now).'],
  ['29', 'team_ideas', 'TEAM IDEAS', 'The team (ARIN, MIRA, ZAYAN, NAIRA) gives you ideas 2–3 times a day from your business and site data, plus APP UPDATE ideas about ROSE itself (AI errors, reports, thumbs down) with COPY FOR CLAUDE. YES / LATER / NO.'],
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
        <span className="mt-0.5 flex h-6 w-7 shrink-0 items-center justify-center rounded-[3px] bg-white/[0.06] font-mono text-[10.5px] font-bold text-teal-300">{n}</span>
        <span className="min-w-0">
          <span className="block text-[11.5px] font-bold text-white">{t}</span>
          <span className="block text-[10.5px] leading-snug text-slate-400">{d}</span>
        </span>
      </button>
    ))}
  </div>
);
