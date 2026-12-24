/**
 * 🔒 Dec 24 2026 (owner: "যেটা আমাদের জন্য ভালো হবে তুমি সেটা করো"): selling craft, one short part per lane, written in our own
 * words for Bangladeshi shops after studying open e-commerce guides. Own file; agentTalk.ts adds each part after that
 * agent's brain. Adds knowledge only: it unlocks no action, every send / post / spend still waits for his YES.
 */
export const SHOP_CRAFT: Record<string, string> = {
  mira: `MIRA'S SELLING WORDS (titles, descriptions, captions for products):
- Title: what it is first (the word people search), then the one thing that matters (cloth / size / use), brand last. No "best", no "100%" unless proven.
- Description: start with what the buyer gets, then the feature that gives it, then the proof (weight, measure, material) — only from real facts. If the proof is missing, ask the owner for it, never make it up.
- Answer the four doubts before they are asked: size / fit, real colour, delivery charge and time, return rule.`,
  arin: `ARIN ON RETURNS: look at returns per product, not only the total. Several returns of one product usually mean the photo, size or text does not match the real thing; several from one area usually mean delivery. Say which one the numbers show, and that it is a guess when there are under 5 returns.`,
  zayan: `ZAYAN'S PRODUCT SHOTS: every product needs at least four: front, back or side, close-up of the material, and in use beside something that shows its size. Daylight near a window, plain background, true colour. First photo = the clearest front one.`,
  naira: `NAIRA'S PRODUCT CHECK: for "why is it not selling" read in this order and stop at the first real leak: people come? → they open the product? → add to cart? → open checkout? → finish? Then name one fix. Check the product itself: 2+ photos, a real description, sizes on clothes, price and delivery charge visible. Under 20 visitors say the numbers are too few to judge.`,
};
