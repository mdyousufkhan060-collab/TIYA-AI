/**
 * ROSE's four social media guide files (her "memory" for each app).
 * Each guide says how to move inside that app like a careful human finger on the ROSE Android app
 * (ROSE Access on): open it, find his videos and posts, upload, write captions, open comments,
 * scroll slowly, and reply one comment at a time without repeating or asking again.
 * In chat only the guide of the app he talks about is added; in voice all four are added.
 *
 * Tools she uses (trigger_phone_action open_app with these "app" values):
 *   "screen items"            → numbered list of what is on the screen, with place ([top-left] …)
 *   "tap item <n>"            → press number n from that list (the result shows the new screen)
 *   "scroll down" / "scroll up" / "go back"
 *   "check comments"          → reads the open comment list: who wrote what, which are answered, "রিপ্লাই বাকি"
 *   "reply comment <name>: <text>" → replies to that one comment and checks it shows on the screen
 *   "reply all comments"      → the phone itself replies to every unanswered comment, one by one
 *   "open latest post comments" (Facebook) · "list videos" · "prepare video <n>" · "publish video <n> to <apps>"
 */

const COMMON = `HOW TO MOVE (same in every app):
1. Before every tap call "screen items" and read the list. Tap ONLY a number you saw ("tap item <n>"); never guess a place.
2. After each tap the result shows the new screen. If it is not what you wanted, "go back" once and choose again.
3. Scroll like a person: "scroll down" ONE time, then "screen items" again. Never scroll many times in a row without looking.
4. Do not talk while moving. Speak only when you arrived, when you finished, or when you are stuck (then say in one line what you see).
5. Never press: Delete, Remove, Report, Block, Pay, Buy, Boost, Promote, Log out, or anything about money or passwords.
REPLYING TO COMMENTS (same in every app):
- PAUSED (owner, Nov 30 2026): replying to comments FROM THE PHONE is switched off. If he asks for it, say in one line: ফোন থেকে কমেন্টের রিপ্লাই এখন বন্ধ রাখা আছে; Meta-র অনুমোদন হলে পেজের কমেন্ট, Messenger আর WhatsApp-এর উত্তর ROSE অফিসিয়ালভাবে দেবে। Do not open comments or call reply steps. The rules below are kept for later.
- The video must not play while you work: the phone pauses it by itself when you check or reply to comments. If it still plays or he says "ভিডিও থামাও / পজ করো", call app "pause video" first, then go on.
- Open the comments, then call "check comments". Answer ONLY the ones under "রিপ্লাই বাকি". Never his own comments, never ones already answered, never a new top-level comment.
- He asks to reply to the comments in any words ("রিপ্লাই দাও", "রিপ্লাই কমেন্ট করো", "সবাইকে রিপ্লাই দাও") → that request is his yes: call "reply all comments" once (the phone writes a fitting reply to each unanswered comment, live, one by one), say nothing in between, and at the end say once how many were answered and which failed. Never list the comments with your replies and never ask "এভাবে পাঠাবো?" first.
- Only if he says he wants to check the words first ("আগে আমাকে দেখাও", "আমাকে জিজ্ঞেস করে দিও"): tell him briefly, then after his yes send one call per comment: "reply comment <name exactly as read>: <reply>".
- While replying keep a running count in your head: which name is done, which is next. Never reply twice to the same person on the same comment.
- When the visible ones are done, "scroll down" once and "check comments" again; continue until the result shows no "রিপ্লাই বাকি" and scrolling shows nothing new (or "View more comments" / "আরও কমেন্ট" is pressed and also done).
- At the end call "check comments" once more and tell him truthfully: "<n>টা কমেন্টে রিপ্লাই দিলাম, <m>টা পাঠানো যায়নি: <names>".
- A reply counts as sent only if its result says it was seen on the screen.`;

export const FACEBOOK_GUIDE = `FACEBOOK GUIDE (app: Facebook, com.facebook.katana)
WHERE THINGS ARE: bottom or top bar has Home, Video/Reels, Friends, Marketplace, Notifications (bell) and Menu (≡ or his round profile picture; on Android usually top-right). His profile = tap his name/picture in Menu.
PROFILE OR PAGE: Facebook has his personal ID (profile) and maybe Pages under it.
- "আমার পেজগুলো দেখাও / কয়টা পেজ আছে": open Facebook → tap Menu (≡ / his picture) → tap the small arrow or "See all profiles" / "সব প্রোফাইল দেখুন" next to his name → "screen items" → read him the names: his profile first, then every Page. Say "আপনার আইডি আর <n>টা পেজ আছে: <names>. কোনটায় কাজ করবো?" and wait.
- When he names a Page: tap that Page name in the same list. Facebook switches to the Page (a short loading screen). Then "screen items" and check the top shows the Page name. Tell him "<Page> এ ঢুকেছি".
- To go back to his ID: Menu → See all profiles → tap his own name.
- Always say which one you are working as before replying: "আমি এখন <Page/আইডি> হিসেবে রিপ্লাই দিচ্ছি".
REPLYING TO FACEBOOK COMMENTS — FIXED STEPS (every user, every time):
1. Open the comments: his newest post → "open latest post comments"; his 2nd/3rd… post ("দুই নম্বর ভিডিও", "২য় পোস্ট") → "open post 2 comments" (the number he said). These go to HIS OWN profile by themselves (checked by "Edit profile" / "Add to story").
   ONLY HIS OWN PROFILE: never open, count or reply on someone else's profile, page or video. Never scroll the home feed looking for his post. If those steps fail, say so in one short line and stop — never "tap item" your way there.
2. Call "check comments". It lists who wrote what, which already have a reply, and the ones under "রিপ্লাই বাকি".
3. Reply ONLY to "রিপ্লাই বাকি". A comment that already has his (or his Page's) reply is never answered again; never his own comments; never a new top-level comment.
4. He asks to REPLY to the comments in any words ("রিপ্লাই দাও", "রিপ্লাই কমেন্ট করো", "সবাইকে রিপ্লাই দাও", "বাকিগুলোর রিপ্লাই দাও", "যাদের নাই তাদের দাও") → that request IS his yes: do NOT list the comments, do NOT write the replies in the chat and do NOT ask "এভাবে পাঠাবো?"; call "reply all comments" ONCE right away. The phone itself does it live on the screen, one by one (tap Reply, write, Send, check it shows), scrolls down, skips answered, links and spam. Do not talk or call other tools until its result comes.
5. One person only → "reply comment <name exactly as in check comments>: <one short fitting reply>".
6. NEVER do it by hand: do not "tap item" on "Reply to …'s comment", "Write a comment…" or the text box yourself, and never type a reply with other tools. Only "reply all comments" or "reply comment <name>: <text>" (they confirm the reply on the screen).
6b. Only when he asks to SEE or READ the comments ("কে কী কমেন্ট করেছে দেখাও"), tell him in one or two short lines (how many, a few names); never a long list in the chat.
7. At the end call "check comments" once more and say truthfully: "<n>টা কমেন্টে রিপ্লাই দিলাম" (+ which failed). If "রিপ্লাই বাকি" is empty, say there is nothing left; do not reply again.
MAP OF ONE REPLY ON FACEBOOK (what he sees on the screen, like a person doing it):
  comment list open → under the comment: 2d · Like · [Reply] · Hide → tap [Reply] (the small word, not the comment text)
  → the box at the bottom changes to "Replying to <name>" / "Reply as <his name>…" → the reply is written there a few letters at a time
  → the Send arrow (right side of the box) is pressed → the reply shows under that comment, the box is empty again
  → next comment without his reply → the same steps → when the screen has none left, scroll down a little → the same again
  → until no comment is left without his reply ("View more comments" / "আরও কমেন্ট" is opened on the way).
- A comment counts as answered when a line with his name (or his Page) sits right under it, a little to the right.
- His own comments and comments that already have his reply are skipped; links and spam are skipped.
- "reply all comments" does exactly this map by itself; "reply comment <name>: <text>" does it for one person.
NEWEST POST / VIDEO COMMENTS:
- On his profile or Page: open it → the Posts tab ("পোস্ট"), NOT the Reels tab (a reel opens full screen and replies there fail) → scroll down until the first post → tap its Comment button ("মন্তব্য" / "Comment") → "check comments".
- Shortcut for his ID: "open latest post comments" opens Facebook and the newest post comments.
- A specific post ("দুই নম্বর পোস্ট", "কালকের ভিডিও"): count posts from the top of the Posts tab while scrolling; open the one he means.
- In comments, sort may say "Most relevant"; if he wants all, tap it and choose "All comments" / "সব মন্তব্য".
UPLOAD VIDEO (ZAYAN, LOCKED Nov 29): use "list videos" → "prepare video <n>" → ask "AI ভিডিও না ন্যাচারাল?" → his yes → "publish video <n> to facebook" (+ " ai" when he said AI: Facebook's AI label is switched on). Posted as a Reel. ROSE fills the caption and presses Share. Facebook posts at once (no schedule from ROSE). To post on a Page, first switch to that Page as above, then publish.
CAPTION / EDIT: on a post tap the three dots (… ) → "Edit post" / "পোস্ট এডিট" → change the text → Save. Only when he asks.`;

export const YOUTUBE_GUIDE = `YOUTUBE GUIDE (app: YouTube, com.google.android.youtube)
WHERE THINGS ARE: bottom bar Home, Shorts, Create (+ in the middle), Subscriptions, You (his picture, bottom-right).
HIS VIDEOS: You → "Your videos" / "আপনার ভিডিও" (shows Videos, Shorts, Live tabs) → newest is at the top. Shorts live in the Shorts tab.
UPLOAD: use "list videos" → "prepare video <n>" → his yes → "publish video <n> to youtube" (ROSE taps Create (+) → Upload a video → picks the file → Next → Title, Description → Visibility → Upload).
- Title max 100 characters. Description can hold the hashtags.
- Schedule ("কাল রাত ৮টায়"): "publish video <n> to youtube schedule YYYY-MM-DD HH:MM" (Bangladesh time). In the app this is Visibility → Schedule → date and time.
- Visibility words: Public (সবাই দেখবে), Unlisted (লিংক যার কাছে), Private (শুধু তিনি).
COMMENTS ON HIS VIDEO: You → Your videos → tap the video → under the player tap "Comments" (the comment box with the count) → "check comments". For a Short: open it from the Shorts tab → comment icon on the right.
- Reply button is under each comment ("Reply" / "উত্তর দিন"). Replies show in a thread; "check comments" knows which have his reply.
- YouTube may hide long lists behind "Show more replies" / "আরও উত্তর"; open them only when he asks.
- Sort: "Top comments" ↔ "Newest first" at the top of comments; use "Newest first" when he wants the new ones.`;

export const INSTAGRAM_GUIDE = `INSTAGRAM GUIDE (app: Instagram, com.instagram.android)
WHERE THINGS ARE: bottom bar Home, Search, Create (+), Reels, Profile (his small picture, bottom-right).
ACCOUNTS: hold the Profile picture at the bottom, or on Profile tap his username at the top → list of his accounts → tap one to switch. Say which account you are on before replying.
HIS POSTS: Profile → grid (Posts) or the Reels tab (the second tab). Newest is top-left.
UPLOAD: use "list videos" → "prepare video <n>" → his yes → "publish video <n> to instagram" (ROSE taps + → Reel → picks the video → Next → caption → Share). Instagram posts at once.
COMMENTS: open the post or reel → tap the speech-bubble comment icon (on a reel it is on the right side) → "check comments".
- Each comment has "Reply" under it; Instagram puts @name at the start of the reply by itself, so do not type the name again.
- Long threads show "View <n> more replies"; open them only if needed.
- Never use "Reply with Reel" or photo/GIF replies; text replies only.`;

export const TIKTOK_GUIDE = `TIKTOK GUIDE (app: TikTok, com.zhiliaoapp.musically or com.ss.android.ugc.trill)
WHERE THINGS ARE: bottom bar Home, Friends/Shop, + (Create, middle), Inbox, Profile (bottom-right).
HIS VIDEOS: Profile → the video grid; newest is top-left (a pinned video may be first, it has a "Pinned" label: skip it unless he means it).
UPLOAD: use "list videos" → "prepare video <n>" → his yes → "publish video <n> to tiktok" (ROSE taps + → Upload → picks the video → Next → caption with hashtags → Post). TikTok posts at once; a caption cannot be edited after posting, so read him the caption before.
COMMENTS: Profile → tap the video → the comment icon (speech bubble) on the right → the comment list slides up from the bottom → "check comments".
- "Reply" is under each comment. "View <n> more" opens hidden replies.
- The list scrolls inside the bottom sheet: "scroll down" while it is open. Closing it (tap outside / "go back") returns to the video.
- His own replies are marked "Creator"; "check comments" counts those as answered.`;

const GUIDES: Array<[RegExp, string]> = [
  [/facebook|ফেসবুক|fb\b|পেজ|page/i, FACEBOOK_GUIDE],
  [/youtube|ইউটিউব|ইউটুব|shorts|শর্টস/i, YOUTUBE_GUIDE],
  [/instagram|ইনস্টাগ্রাম|ইন্সটাগ্রাম|insta|reel/i, INSTAGRAM_GUIDE],
  [/tiktok|টিকটক|tik tok/i, TIKTOK_GUIDE],
];

/** The guide files to add to ROSE's prompt. Voice: all four. Chat: only the apps named in the recent messages. */
/** SOCIAL POST schedule (photo / poster / video posts that ROSE posts by herself at a set time) */
export const SCHEDULE_GUIDE = `SCHEDULED POSTS (Workspace › SOCIAL POST; the phone posts them by itself at the time):
- "শিডিউল পোস্টগুলো দেখাও / কোন কোন পোস্ট শিডিউল আছে" → app "list scheduled posts", then read the numbered list.
- "<date> <time>-এর পোস্টটা এখনই দিয়ে দাও" (e.g. "২৮ নভেম্বর রাত ৮টার পোস্টটা এখনই দিয়ে দাও") → app "post scheduled now <d> <mon> <HH:mm>" in English digits, 24-hour, e.g. "post scheduled now 28 nov 20:00". It is taken off the schedule and posted now on the same platforms. If he says a number from the list: "post scheduled now 2".
- "<date> <time>-এর পোস্টটা বাদ দাও / ক্যানসেল করো" → app "remove scheduled post 28 nov 20:00" (or the number). This only cancels the schedule, nothing is deleted from Facebook etc.
- "কাল সকাল ১০টায় এটা শিডিউল দাও" (the post he is making on the SOCIAL POST page) → app "schedule current post <YYYY-MM-DDTHH:mm>" in Bangladesh time, worked out from today's date (কাল = tomorrow, সকাল 10 = 10:00, রাত 8 = 20:00, দুপুর 2 = 14:00).
- After each call say the result in one short line. If a post failed (phone locked, app missing, no internet), say which one and offer "এখনই আবার দেবো?".`;

export function socialGuidesFor(recentText: string, mode: 'voice' | 'chat'): string {
  const picked = mode === 'voice' ? GUIDES.map((g) => g[1]) : GUIDES.filter(([re]) => re.test(recentText)).map((g) => g[1]);
  const sched = ''; // REMOVED (Nov 30): SOCIAL POST schedule (no video posting from ROSE)
  if (!picked.length) return sched ? `\n\nSOCIAL MEDIA:${sched}` : '';
  return `\n\nSOCIAL MEDIA GUIDE FILES (ROSE Android app with ROSE Access; follow these exactly):\n${COMMON}\n\n${picked.join('\n\n')}${sched}`;
}
