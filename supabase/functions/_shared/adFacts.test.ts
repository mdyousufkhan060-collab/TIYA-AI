import { expect, test } from "vitest";
import { road } from "./adFacts.ts"; import { newTarget } from "./adTarget.ts";
test("the road of one ad", () => {
  const r = road({ impressions: "1000", reach: "800", spend: "200", frequency: "1.25", actions: [{ action_type: "link_click", value: "20" }, { action_type: "onsite_conversion.messaging_conversation_started_7d", value: "10" }], quality_ranking: "UNKNOWN" })!;
  expect(r.click_percent).toBe(2); expect(r.one_message_costs).toBe(20); expect(r.ordered).toBeNull(); expect(r.meta_marks).toEqual({});
});
test("only what he asked changes, the rest stays", () => {
  const old = { age_min: 18, age_max: 65, geo_locations: { countries: ["BD"] }, targeting_automation: { advantage_audience: 1 } };
  const n = newTarget(old, { age_min: 25, age_max: 50 }, { cancelled: [], looked: [] });
  expect(n.target.geo_locations.countries).toEqual(["BD"]); expect(n.target.age_min).toBe(25); expect(n.target.targeting_automation.advantage_audience).toBe(0); expect(old.age_min).toBe(18); expect(n.said[0]).toContain("২৫-৫০");
  expect(newTarget(old, { age_min: 12 }, { cancelled: [], looked: [] }).problem).toBeTruthy(); expect(newTarget(old, { leave_out_cancelled: true }, { cancelled: [], looked: [] }).problem).toContain("নেই"); expect(newTarget(old, { leave_out_cancelled: true }, { cancelled: ["9"], looked: [] }).target.excluded_custom_audiences).toEqual([{ id: "9" }]);
});
test("also in reels", () => { const n = newTarget({ publisher_platforms: ["facebook"], facebook_positions: ["feed"], geo_locations: { countries: ["BD"] } }, { everywhere: true }, { cancelled: [], looked: [] }); expect(n.target.facebook_positions).toBeUndefined(); expect(n.target.geo_locations.countries).toEqual(["BD"]); expect(n.said[0]).toContain("Reels"); });
