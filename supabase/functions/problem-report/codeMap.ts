// 🔒 Dec 13 2026 (owner MD YOUSUF KHAN): WHERE THINGS LIVE — the senior agent uses this to say on which page / button a
// problem shows and in which code file it can be fixed. Own file (one topic). Update it when big parts move.
export const CODE_MAP = `WHERE THINGS LIVE (page / button → code file):
- ROSE voice (phone + web /app): useTiyaLiveVoice.ts (src/hooks), voice rules lib/voiceRules.ts, mic lib/micTap.ts, lib/quietMic.ts, captions lib/voiceCaptions.ts, voice log lib/voiceDiag.ts + voiceTrace.ts
- ROSE PC app (Windows, Tauri shell desktop/ that opens myrosebd.com/app): wake word lib/roseWake.ts + roseWakeBridge.ts + pcWake.ts, PC jobs lib/pcTool.ts + pcAgent.ts + pcBrain.ts + pcPy.ts (Python helper), small bubble lib/pcBubble.ts
- ROSE text chat: components/ChatScreen.tsx, thumbs up/down lib/feedback.ts, report button components/ReportSheet.tsx (user_reports)
- ROSE knowledge files: src/utils/roseFiles/ (one file per topic), self-test supabase/functions/rose-selftest
- AI keys and models: Admin › AI KEY & BILLING (components/admin/AdminAiKeyPage.tsx), AI health components/admin/AdminAiHealth.tsx, key pool lib/aiPool.ts, own-key errors lib/ownKeyErrors.ts
- Team agents (MIRA ARIN ZAYAN NAIRA): lib/agentBrains/, lib/agents.ts, lib/agentTalk.ts, components/team
- Shop website (customer side, name.myrosebd.com and own domains): public/demos/store.html + store-app.js, shop HTML api/_store.js + api/shop.js, SEO api/_product_seo.js + sitemap.js
- Shop chat answers (website chat): supabase/functions/rose-chat (+ _shared/salesTalk.ts, priceGuard.ts, noRepeat.ts, shopManager.ts), Messenger supabase/functions/fb-webhook, shop learning shop-brain, NAIRA answer check naira-check
- Shop admin (WEBSITE ADMIN): orders components/workspace/OrdersBoard.tsx, courier CourierTabs.tsx + CourierModeBox.tsx (functions store-courier, courier-arin), Order Shield OrderShieldTab.tsx (store-shield), later buyers LaterBuyers.tsx, products in StorePanel ProductsTab (photo fix lib/productPhoto.ts), chat inbox RoseChatInbox.tsx, dashboard ShopDashboard.tsx
- Start a shop: components/site/StartStorePage.tsx (+ OneLineShop.tsx, function shop-oneline, shop-signup)
- Landing / home: components/site/Landing.tsx, HomeV2.tsx; support page RoseSupportPage.tsx
- Main admin: components/admin/AdminScreen.tsx (customers AdminCustomers.tsx, payments AdminBills.tsx, reports AdminReportsPage.tsx)
- E-mails: supabase/functions/rose-alerts (+ _shared/roseMail.ts); payments: payment_requests / store_payment_requests
- Android app: repo ROSE (Kotlin) — phone control, notifications, APK updates`;
