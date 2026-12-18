# WhatsApp test number → ROSE (Dec 18 2026)

- Meta app MY ROSE BD › Use cases › Connect on WhatsApp: test number +1 555 631 3170 (phone number id 1510704892126348,
  WABA 1201420825666865). Verified test recipients: +880 1533 975029, +880 1676 828605 (max 5).
- Webhook (WhatsApp › Configuration): https://ukgwipazzjstjkdfaozg.supabase.co/functions/v1/wa-webhook, verify word = same as
  the Page webhook; field `messages` subscribed.
- New edge function `wa-webhook` (own file, fb-webhook untouched) → `_shared/waInbox.ts`: saves the message in
  business_messages (channel whatsapp), then free answers for MY ROSE BD: matching demo designs as a carousel, or
  ourAnswer() (price / want a website / start a business) from its PRODUCTS. Anything else → needs_human (owner answers).
- Secrets set by the owner in Supabase: WA_PHONE_ID, WA_TOKEN (Meta "Generate token" = 24 h; a permanent System User token later).
- Not yet: MIRA AI answers on WhatsApp for other questions; customers' own WhatsApp numbers (after Business Verification).
- Test: from a verified number send "ওয়েবসাইটের দাম কত?" and "আমি কাপড়ের ব্যবসা করি" to +1 555 631 3170.
- Undo: delete the webhook URL in Meta and the wa-webhook function.
