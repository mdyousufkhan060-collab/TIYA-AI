# Dec 20 2026 — ROSE NEWS LIVE VIEW (owner OK on news_live_view_demo.png, 13:13)

What it does: "বিশ্বের খবর বলো" / "আন্তর্জাতিক খবর" / "<topic>-এর খবর বলো" (chat or voice) opens the LIVE VIEW inside ROSE.
Phone: full screen. PC: the right 62% of the screen (grows with any screen), ROSE stays on the left.
ROSE opens 5 stories one by one; the page scrolls by itself, the line she is on is marked; she tells each one in
Bangla ONLY from the page text with source + time; STOP / ✕ / "থামো" ends it.

Files
- supabase/functions/rose-news/index.ts (verify_jwt on): world → BBC World + Al Jazeera RSS, each story's own <p> text
  (only bbc.co.uk / bbc.com / aljazeera.com pages are ever fetched); {q} → Google News search (Bangla topics in
  Bangla), headline + source + time only. Deployed v4.
- src/lib/newsLive.ts: newsAsk() (what counts as a news ask; shop/order/agent words never), openNewsView(),
  fetchNews(), tellStory() (AI writes 3-4 Bangla lines from the given text only; headline-only stories are said as is),
  newsFromVoice() (opens once per spoken ask, "থামো" stops).
- src/utils/roseFiles/newsRule.ts: NEWS_RULE in every talk — she never tells news from memory, only what the app sends.
- src/components/news/NewsLiveView.tsx: the panel.
- App.tsx: newsAsk in handleSendChat (before agent commands), newsFromVoice in the voice append/update, panel mounted
  (onVoice sends each story into the open live talk, otherwise it goes to the chat).
- prompts.ts: NEWS_RULE line after the time line.

Not yet: Google's own page inside ROSE (Google blocks being shown inside apps) — needs a new Android build (WebView)
and the PC helper screen view (Windows update). Saved for later.

Test: chat "বিশ্বের খবর বলো" → panel opens, 5 stories, each told with source. Voice: the same by talking.
Undo: remove the newsAsk block in handleSendChat, the two newsFromVoice lines and the <NewsLiveView> mount.
