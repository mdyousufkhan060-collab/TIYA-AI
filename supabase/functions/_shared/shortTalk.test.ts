import { expect, it } from "vitest";
import { ASK_WHERE, shortStep, writesShort } from "./shortTalk";
const now = Date.parse("2027-01-01T19:30:00+06:00");
const P = (...a: string[]) => a.map((x) => ({ me: x.startsWith("M:"), body: x.replace(/^M:/, "") }));
const V = "M:এই ভিডিওটা একবার দেখুন\nhttps://youtu.be/HijXMSiW4EA";
it("two words after the video: one question that a number answers", () => {
  expect(shortStep("Vediio dekheci", P(V, "Parci na", "Na to"), true, now)?.reply).toBe(ASK_WHERE);
  expect(shortStep("পারছি না", P(V), true, now)?.reply).toBe(ASK_WHERE);
  expect(shortStep("Parci na\nNa to\nVediio dekheci", P(V), true, now)?.reply).toBe(ASK_WHERE);
});
it("stays out of everything else", () => {
  expect(shortStep("Parci na", P("M:কী বিক্রি করেন?"), true, now)).toBeNull(); // no video yet
  expect(shortStep("ok", P(V), true, now)).toBeNull();
  expect(shortStep("দাম কত", P(V), true, now)).toBeNull();
  expect(shortStep("01711111111", P(V, "parci na"), true, now)).toBeNull();
  expect(shortStep("Parci na", P(V, "M:" + ASK_WHERE, "ok", "M:x"), true, now)).toBeNull(); // asked once only
  expect(shortStep("আমি ভিডিওটা দেখেছি কিন্তু ছবি দিতে গেলে বারবার আটকে যাচ্ছে পারছি না", P(V), true, now)).toBeNull(); // she said where: the normal answer
});
it("the number she picks", () => {
  const p = P(V, "parci na", "M:" + ASK_WHERE);
  expect(shortStep("1", p, true, now)?.reply).toContain("/start");
  expect(shortStep("২", p, true, now)?.reply).toContain("SAVE");
  expect(shortStep("3.", p, true, now)?.reply).toContain("E82kwQMvt-o");
  const four = shortStep("৪", p, true, now); expect(four?.person).toBe(true); expect(four?.reply).toContain("মোবাইল নম্বরটা");
  expect(shortStep("4", P("01711111111", V, "parci na", "M:" + ASK_WHERE), true, now)?.reply).toContain("আপনার দেওয়া নম্বরে");
  expect(shortStep("12", p, true, now)).toBeNull();
  expect(shortStep("দাম কত", p, true, now)).toBeNull();
});
it("who writes short", () => { expect(writesShort("Parci na", [])).toBe(true); expect(writesShort("আমি একটা অনলাইন দোকান খুলতে চাই আপা", [])).toBe(false); });
