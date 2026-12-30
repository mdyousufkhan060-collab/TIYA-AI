import test from "node:test";
import assert from "node:assert/strict";
import { nextStep } from "./nextStep.ts";
import { audioOf, dueNow } from "./hearLater.ts";
const me = (body: string) => ({ me: true, body }), c = (body: string) => ({ me: false, body });
const PH = /মোবাইল নম্বরটা এখানে লিখে দিন/;
test("help wanted, number asked one line before", () => {
  const r = nextStep("জি, আমরা অবশ্যই সাহায্য করব।", "বুজিয়ে দিলে ভালো হবে", [me("আপনার একটা মোবাইল নম্বর দিন, আমাদের টিম থেকে কল করবে। কোনটা ভালো হবে?")], true, true);
  assert.match(r, PH);
});
test("a warm person who told her story, asked long ago", () => {
  const past = [me("আপনার মোবাইল নম্বরটি একটু দিন, আমাদের টিম ফোন করবে।"), c("চলল না তখন?"), me("কোনো টাকা দিতে হবে না।"), c("নেটে আমি নতুন"), me("এটা স্বাভাবিক।")];
  assert.match(nextStep("আগ্রহটাই সবচেয়ে বড় কথা।", "আমাদের গ্রাম তো, ভালো পরামর্শ দেয়ার মতো কেউ নাই", past, true, true), PH);
});
test("asked twice already = not again", () => {
  const a = me("আপনার নম্বরটা দিন।");
  assert.equal(nextStep("ঠিক বলেছেন।", "একটু সাহায্য লাগত", [a, me("x"), a, me("y"), me("z")], true, true), "ঠিক বলেছেন।");
});
test("goods known, no question", () => assert.match(nextStep("আমাদের Poshakmela দোকানটি মানাবে।", "ফ্যাশনেবল আইটেম", [me("কী ধরনের পণ্য নিয়ে ভাবছেন?")], true, true), /নিজে শুরু করবেন, নাকি আমরা দেখিয়ে দেব\?/));
test("left alone", () => {
  for (const [r, t, p] of [["আপনি কী বিক্রি করেন?", "হাই", []], ["ভালো থাকবেন!", "ধন্যবাদ", []], ["ঠিক আছে।", "ok", []], ["https://www.myrosebd.com/start এ ঢুকুন।", "নিজে শুরু করব", []], ["নম্বরটা পেয়েছি।", "দেখিয়ে দিন", [c("01700000000")]], ["জি।", "নম্বর দিব না, সাহায্য করেন", [me("কী বিক্রি করেন"), me("নিজে করবেন, নাকি আমরা?")]], ["কোনো সমস্যা নেই।", "আমি দুঃখিত, আপনাদের সেবা নিতে পারছি না", []]] as Array<[string, string, Array<{ me: boolean; body: string }>]>) assert.equal(nextStep(r, t, p, true, true), r, `${t} → ${r}`);
  assert.equal(nextStep("We can help.", "help", [], false, true), "We can help.");
});
test("the voice is tried again at its minutes", () => {
  const now = 1e12, at = (m: number) => new Date(now - m * 60000 - 5000).toISOString();
  assert.deepEqual([1, 3, 4, 10, 25, 55, 56].filter((m) => dueNow(at(m), now)), [3, 10, 25, 55]);
  assert.equal(audioOf({ attachments: { data: [{ mime_type: "audio/mp4", file_url: "https://x" }, { mime_type: "image/jpeg", image_data: {} }] } }).length, 1);
});
import { realMime } from "./miraVoice.ts";
test("a sound is called what it is", () => {
  const u = (h: string) => Uint8Array.from(h.match(/../g)!.map((x) => parseInt(x, 16)));
  assert.equal(realMime(u("0000001c667479706d703432"), "audio/aac"), "audio/mp4");
  assert.equal(realMime(u("fff15c8001bffc2100000000"), "audio/mp4"), "audio/aac");
  assert.equal(realMime(u("fffb90000000000000000000"), "audio/mp4"), "audio/mpeg");
});
