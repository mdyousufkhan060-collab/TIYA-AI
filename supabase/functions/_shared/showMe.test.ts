import { expect, test } from "vitest";
import { teachStart, wantsShown } from "./showMe.ts";
const now = Date.parse("2027-01-02T06:00:00Z");
test("asked to be shown = the video and the steps, once", () => {
  for (const t of ["আমাকে দেখিয়ে দিন", "দেখিয়ে দেন", "দেখান", "ওয়েবসাইট কিভাবে বানাব", "কিভাবে শুরু করব", "dekhiye den", "kivabe suru korbo", "একটু বুঝিয়ে দিন"]) expect(wantsShown(t), t).toBe(true);
  for (const t of ["দাম কত", "কুরিয়ারে কিভাবে দেব", "একটা ডিজাইন দেখান", "কাপড়", "হ্যাঁ", "টাকা কিভাবে দেব"]) expect(wantsShown(t), t).toBe(false);
  const r = teachStart("নম্বর দিন", "আমাকে দেখিয়ে দিন", [], true, now);
  expect(r).toContain("ijRNfe5L2NE"); expect(r).toContain("মোবাইল নম্বরটা দিন");
  expect(teachStart("নম্বর দিন", "দেখিয়ে দিন", [{ me: true, body: r }], true, now)).toBe("নম্বর দিন");
  expect(teachStart("নম্বর দিন", "আমাকে দেখিয়ে দিন", [{ me: true, body: "এই ভিডিওতে: https://youtube.com/shorts/ijRNfe5L2NE" }], true, now)).toContain("৩টা কাজ"); // Jan 2 11:37
  expect(teachStart("x", "দেখিয়ে দিন", [{ me: false, body: "01700 000000" }], true, now)).toContain("দেওয়া নম্বরে");
});
