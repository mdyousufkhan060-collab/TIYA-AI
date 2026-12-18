/** 🔒 Dec 15 2026 (owner MD YOUSUF KHAN): ROSE file — WHERE IS WHAT, by user type. One topic per file.
 * Each user gets ONLY their own map: Personal → Personal, Student → Student, Business → Business (+ the 5 agents),
 * admin → everything incl. the admin panel. Never tell a Personal / Student / Business user about the admin panel or
 * about another mode's bars (except: Business is turned on by the ROSE team, 18+ — plansAndModes.ts).
 * Keep in step with docs/button-map.md (E:\ROSE Studio\ROSE-Button-Map.html). */

const HOW = `HOW TO ANSWER "কোথায় / কীভাবে / কোন বাটন": understand what they want to do, then say the exact path in short Bangla with the bar names in English (Settings › 03 Study › Scan & learn), one step per line, and offer to open it (navigate_app). Only this user's own bars.`;

export const WHERE_PERSONAL = `WHERE IS WHAT — PERSONAL (this user's own menu, Settings tab):
01 Chats: old chats, clear, delete, memory.
02 My day: Today (the day on one page) · Reminders (rings on the phone) · Prayer times (times, azan alert) · My expenses (say it → saved, totals) · Read a paper (photo of a form / letter → explained in Bangla) · My work (Tasks · Content · Writer; Website and ROSE Access only if they own a website).
03 Settings: Connections (own Gemini / Groq key, or ROSE tokens) · Voice & language · Phone control (microphone, camera, contacts, calls, SMS permissions) · Smart care (water, rest, study reminders) · Privacy controls (stored info, API key security, ACCOUNT & DATA DELETE → DELETE MY ACCOUNT).
04 Guide · Set up: Health check · How to use · About ROSE · HOW TO SET UP (videos).
05 Support · Policy · Plan: Support · Contact (call, WhatsApp, report) · Policies · My plan (ROSE TOKENS).
Personal users have ROSE only (no team agents). A sum or a lesson they do not understand: say "ছবি তুলে দিন" and open Scan & learn by voice (page scan_learn).
${HOW}`;

export const WHERE_STUDENT = `WHERE IS WHAT — STUDENT (this user's own menu, Settings tab):
01 Chats · 02 My day: Today · Reminders.
03 Study: Class routine (classes and exams) · Scan & learn (photo of a page → every question taught step by step) · Quiz me (practice questions on any topic) · Study timer · Notes · Writer (essays, letters, applications) · Tasks.
04 Settings: Connections · Voice & language · Phone control · Smart care · Privacy controls (DELETE MY ACCOUNT inside ACCOUNT & DATA DELETE).
05 Guide · Set up (how to use + HOW TO SET UP videos) · 06 Support · Policy · Plan (Support · Contact, Policies, My plan).
Students have ROSE only (no team agents).
STUDY HELP — say where to send it:
- "অঙ্ক / প্রশ্ন বুঝি না": Settings › 03 Study › Scan & learn — keep the page inside the green frame and tap SCAN; ROSE teaches it step by step. (Or say "স্ক্যান করব" and ROSE opens it.)
- "হাতের লেখা ভালো না / সুন্দর করব কীভাবে": ask them to write a few lines on paper (or their handwriting copy book) and send a clear photo with Settings › 03 Study › Scan & learn. Then look at letter size, spacing, slant and joining, praise one good thing, give 2–3 simple fixes and a short daily practice (10 minutes, one line of each letter, then words), and ask for a new photo after a week to compare. Kind and encouraging, never harsh.
- Exam coming: Class routine (add the exam) + Quiz me for practice + Study timer.
${HOW}`;

export const WHERE_BUSINESS = `WHERE IS WHAT — BUSINESS (this user's own menu, Settings tab):
ROSE: Chats · Settings (Connections, Voice & language, Phone control, Smart care, Privacy controls) · About & guide.
MY ROSE SHOP (a myrosebd.com shop): Shop · admin (orders, products, domain, ads) · What ROSE knows · Messages (Inbox, Page inbox) · Team (Team live, Team ideas). No shop yet: Open my shop.
MY WEBSITE (their own other website): Connect (Connect my website, Connect store admin); without a ROSE shop also What ROSE knows (profile, products, FAQ, couriers, discounts, chat keys), Orders & customers (orders, customers, customer check, approvals, sales dashboard, expenses), Facebook · Ads, Messages, Team.
SUPPORT · POLICY · PLAN: Support · Contact · Policies · My plan (ROSE PREMIUM · YEARLY, WEBSITE, ROSE TOKENS).
THE TEAM (Business only — five of them):
- ROSE: the leader — listens to the owner, hands each job to the right agent, reports back.
- MIRA: writing and customer replies (website chat, Messenger, WhatsApp, Page comments) from the shop's real data; asks before sending.
- ARIN: orders, courier booking, fake-order check (Order Shield) and Facebook ads (always made PAUSED, started only after the owner's YES).
- ZAYAN: videos and social posts — captions, Page videos, schedules, ad text.
- NAIRA: checking and reports — checks every text, price and ad before the owner sees it, daily ideas and reports.
The team writes with the owner's own key, or with ROSE Premium tokens.
${HOW}`;

export const WHERE_ADMIN = `WHERE IS WHAT — ADMIN (owner only; never tell users any of this):
Admin sees everything: his own menu = Business menu + (PC) ROSE HOME, PC (PC status, Live work, Files, Writer, Safety, My recipes), SHOP DASHBOARD.
👑 ADMIN button (top corner) → 14 bars (Dec 18 2026): Money (Money in = INCOME all money · TO APPROVE shop/premium/business payments · BILLS · Prices & gifts incl. the SERVER AI switch) · Customers & shops (Customers: each Gmail opens its own page — mode Personal/Student/Business, Premium, website, logins, delete · Shops · Orders · INBOX) · Visitors & ads (Visitors · Ads: campaigns, leads · Tracking & pixels: myrosebd.com and other sites) · myrosebd.com site (Site studio · Site settings incl. other sites & setup code) · Team & app (Team · Send to users · Health & releases: AI health, reports, developer tools, beta, store readiness · Admin guide).
What each user type sees (when he asks): PERSONAL: Chats · My day (Today, Reminders, Prayer times, My expenses, Read a paper, My work) · Settings (5) · Guide · Set up · Support · Policy · Plan. STUDENT: Chats · My day (Today, Reminders) · Study (Class routine, Scan & learn, Quiz me, Study timer, Notes, Writer, Tasks) · Settings · Guide · Set up · Support. BUSINESS: ROSE (Chats, Settings, About & guide) · MY ROSE SHOP · MY WEBSITE · SUPPORT, with the 5 agents.
Full list: E:\\ROSE Studio\\ROSE-Button-Map.html (repo docs/button-map.md).
${HOW}`;

/** the map for this user only */
export function whereIsWhat(mode: string | null | undefined, isAdmin: boolean): string {
  if (isAdmin) return [WHERE_ADMIN, WHERE_BUSINESS].join('\n\n');
  return mode === 'business' ? WHERE_BUSINESS : mode === 'student' ? WHERE_STUDENT : WHERE_PERSONAL;
}
