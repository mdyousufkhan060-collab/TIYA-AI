// 🔒 Dec 30 2026 (owner 17:46: "আমাদের টিম যেন নিজের থেকে করতে পারে"). ARIN'S TWO LISTS in Meta, made from what the shop's own Pixel already tells it. Own file; adListsRun.ts uses it.
//  · looked    = saw a product, filled the cart or began an order in the last 30 days and did not buy → can be shown an ad again
//  · cancelled = cancelled or sent back an order in the last 180 days (events of real-sales) → can be left out of ads
// No name, phone or order leaves our server for this: Meta builds the lists itself from the Pixel's events. Making a list costs nothing and touches no ad.
export type Kind = "looked" | "cancelled";
export const KINDS: Kind[] = ["looked", "cancelled"];
const DAY = 86400;
const on = (pixel: string, event: string, days: number) => ({ event_sources: [{ id: pixel, type: "pixel" }], retention_seconds: days * DAY, filter: { operator: "and", filters: [{ field: "event", operator: "eq", value: event }] } });
export const listName = (shop: string, k: Kind) => `ARIN · ${shop.slice(0, 40)} · ${k === "looked" ? "Looked, did not buy (30 days)" : "Cancelled or returned (180 days)"}`;
export function listRule(pixel: string, k: Kind) {
  return k === "looked"
    ? { inclusions: { operator: "or", rules: ["ViewContent", "AddToCart", "InitiateCheckout"].map((e) => on(pixel, e, 30)) }, exclusions: { operator: "or", rules: [on(pixel, "Purchase", 30), on(pixel, "ConfirmedPurchase", 30)] } }
    : { inclusions: { operator: "or", rules: ["CancelledOrder", "ReturnedOrder"].map((e) => on(pixel, e, 180)) } };
}
/** Meta shows about how many people; under 1000 it only says "below 1000" (as 1000) or -1 */
export function sizeOf(d: { approximate_count_lower_bound?: number; approximate_count_upper_bound?: number }): number | null {
  const lo = Number(d?.approximate_count_lower_bound); return Number.isFinite(lo) && lo > 0 ? lo : null;
}
export const needsTerms = (msg: string) => /terms|tos\b|accept/i.test(msg);
/** the page Meta itself named in its answer (seen Dec 30 2026, error 2663), only for this very account */
export const termsUrl = (act: string) => `https://www.facebook.com/customaudiences/app/tos/?act=${act.replace(/\D/g, "")}`;
