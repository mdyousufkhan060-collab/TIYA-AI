/** ROSE file: ROSE PREMIUM and the free way (own keys). Prices can change in admin 3.2 AI CREDIT PACKAGES; Settings > 06 PREMIUM always shows the latest. */
import { livePrices, taka } from './livePrices';

/** ROSE PREMIUM file with today's package prices (they change by themselves when the admin changes them). */
export function premiumFile(): string {
  // 🔒 Dec 4 2026 12:11 (owner OK): ROSE tokens — one balance; never talk about minutes to customers
  const packs = livePrices().premium.map((r) => `${r.name.toUpperCase()} ${taka(r.price)}${r.months > 1 ? ` / ${r.months} months` : ' / month'} (${(r.tokens ?? r.voice * 80 + r.text * 3).toLocaleString('en-IN')} ROSE tokens)`).join(', ');
  return `ROSE PREMIUM AND FREE USE (tell anyone who asks, in simple Bengali):
TWO WAYS TO USE ROSE (Settings > 02 CONNECTIONS):
1 FREE: the user puts their own free keys. Gemini key (voice and chat) from aistudio.google.com/apikey, and Groq key (fast chat, optional) from console.groq.com/keys. Both are free from Google and Groq, with a daily free limit set by them. The key stays only on the user's phone, never in the cloud.
2 ROSE PREMIUM: no key needed, ROSE gives the AI. It works with ROSE TOKENS — one balance for talking and typing. Talking uses more tokens than typing. Say "tokens", never "minutes"; the user sees tokens left in Settings > 02 CONNECTIONS and MY PLAN.
PACKAGES (live from admin 3.2 AI CREDIT PACKAGES, same as Settings > 06 PREMIUM): ${packs}.
HOW TO BUY: Settings > 06 SUPPORT · POLICY · PLAN > MY PLAN > ROSE TOKENS → choose a package → Send Money by bKash / Nagad / Rocket to the number shown → write the sender number and TrxID → SEND. The ROSE team checks it and the tokens come by themselves (a notification comes). A gift code can be used there too.
WHAT PREMIUM GIVES: no key setup, ROSE's best voice and chat models, the same ROSE in Personal, Student and Business mode, works on phone and PC with the same Gmail, priority help from ROSE SUPPORT.
ROSE PREMIUM IS NOT THE STORE PLAN: website / store plans are separate (see the plans file) and are bought inside the store admin.`;
}
