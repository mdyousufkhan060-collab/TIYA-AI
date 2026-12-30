import { expect, test } from "vitest";
import { type Signal, signalLine, signalTroubles } from "./signalRules";
const now = Date.parse("2026-12-30T14:00:00Z"), H = 36e5;
const ok: Signal = { pixel: "2303456490511135", connected: true, account_pixels: [], in_account: true, readable: true, unavailable: false, last_fired: now - 3 * H, got: { PageView: 40, ViewContent: 5, Purchase: 2 }, last_view: now - 3 * H, views_since: 0, views7: 39, products7: 4, orders7: 2, server: true, token: true, token_ok: true, send_error: "", tiktok_error: "", terms: "", now };
const codes = (x: Partial<Signal>) => signalTroubles({ ...ok, ...x }).map((t) => `${t.code}:${t.who}`);
test("fine is fine", () => { expect(codes({})).toEqual([]); expect(signalLine(ok)).toContain("৩ ঘণ্টা আগে"); expect(codes({ last_view: now, last_fired: now - 24.5 * H, views_since: 2 })).toEqual([]); });
test("each trouble and whose it is", () => {
  expect(codes({ pixel: "", account_pixels: [{ id: "1234567", name: "A" }] })).toEqual(["no_pixel:arin"]); expect(codes({ pixel: "", account_pixels: [] })).toEqual(["no_pixel:owner"]);
  expect(codes({ in_account: false })).toEqual(["not_in_account:owner"]); expect(codes({ server: false })).toEqual(["server_off:arin"]); expect(codes({ token_ok: false, got: {} })).toContain("token_bad:owner");
  expect(codes({ last_view: now, last_fired: now - 60 * H, views_since: 20 })).toEqual(["silent:owner"]); expect(codes({ last_view: now, last_fired: null, views_since: 20, got: {} })).toEqual(["silent:owner"]);
  expect(codes({ got: { PageView: 9, ViewContent: 3 } })).toEqual(["no_orders:us"]); expect(codes({ readable: false, got: {} })).toEqual([]); expect(codes({ terms: "https://x" })).toEqual(["terms:owner"]);
});
test("a token that may only send is fine; a dead one is not", () => { expect(codes({ token_ok: null })).toEqual([]); expect(codes({ token_ok: null, readable: false, got: {}, send_error: "Error validating access token" })).toEqual(["token_bad:owner"]); expect(codes({ readable: false, got: {}, send_error: "Invalid parameter" })).toEqual(["send_fail:us"]); });
