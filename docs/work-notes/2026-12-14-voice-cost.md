# Voice (fast voice / Gemini Live) cost — measure right, then cut (Dec 14 2026)

## Asked
"আগে ভয়েসের খরচটা কমাও, কমানোর পরে ৪০ শতাংশ লাভ ধরো" (40% margin on token prices, after cost is cut).

## Facts found
- Our log (api_usage_logs, 30 days): voice_live $38.9 for 133 minutes = $0.29/min (≈৳36). All from the admin.
- Google AI Studio › Spend (Gemini Project, 28 days, ALL models): **$19.52** real. So our log was ~2x too high.
  Reason: we billed every input token at the audio price ($3/1M); most input per turn is TEXT (system prompt, tools,
  transcripts) at $0.75/1M (Gemini 3.8 Live price list, Vertex pricing page Dec 2026).
- Live bills the whole context window again on every turn → keeping that window small is the main saving.
- Token price today: voice 80 tokens/min ≈ ৳9.3–9.6; text 3 tokens/msg ≈ ৳0.35 (real ≈ ৳0.09 → text is profitable).

## Changes
- src/lib/clientApi.ts: contextWindowCompression trigger 48k → 24k, target 30k → 16k (both Live paths).
  Counts the AUDIO part of the input (usageMetadata.promptTokensDetails modality AUDIO) → usageInAudio.
- src/lib/liveToken.ts: reportLiveUsage(..., ta) sends the audio part.
- supabase/functions/rose-live-token (v11): cost = text×0.75 + audio×3 + out×12 per 1M; old apps (no ta) → all as audio.

## Next
1. Owner switches SERVER AI ON for a short test, talks 5–10 minutes, OFF again.
2. Read the new cost per minute: api_usage_logs kind voice_live (last rows), compare with AI Studio › Spend next day.
3. Price = real cost per minute ÷ 0.6 (40% margin), plus bKash ~2% and dollar-rate buffer. Change premium_plans tokens
   (or tokens per minute) to match; text stays as it is if still ≥40%.
4. If still too high: smaller voice system prompt (promptForLive), fewer tool declarations in voice.
