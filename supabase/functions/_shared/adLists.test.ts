import { expect, test } from "vitest";
import { listName, listRule, needsTerms, sizeOf, termsUrl } from "./adLists.ts";
const ev = (s: any) => s.rules.map((r: any) => r.filter.filters[0].value);
test("looked: buyers are left out", () => { const r: any = listRule("1", "looked"); expect(ev(r.inclusions)).toContain("ViewContent"); expect(ev(r.exclusions)).toContain("Purchase"); expect(r.inclusions.rules[0].event_sources[0].id).toBe("1"); });
test("cancelled: only cancelled and returned", () => { const r: any = listRule("1", "cancelled"); expect(ev(r.inclusions)).toEqual(["CancelledOrder", "ReturnedOrder"]); expect(r.exclusions).toBeUndefined(); });
test("names, size, terms", () => { expect(listName("IYABD", "looked")).not.toBe(listName("IYABD", "cancelled")); expect(sizeOf({ approximate_count_lower_bound: -1 })).toBeNull(); expect(needsTerms("You must accept the Custom Audience Terms of Service")).toBe(true); });
test("Meta's own words of Dec 30", () => { expect(needsTerms("(#2663) Terms of service has not been accepted. To accept, go to")).toBe(true); expect(termsUrl("act_12")).toBe("https://www.facebook.com/customaudiences/app/tos/?act=12"); });
