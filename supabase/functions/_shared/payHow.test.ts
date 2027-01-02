import { expect, test } from "vitest";
import { asksHowToPay, payHow } from "./payHow.ts";
test("how to pay is not how much", () => {
  for (const t of ["৬ মাসের টা নিলে কিভাবে পে করা লাগবে", "পেমেন্ট কিভাবে করব", "টাকা দিব কীভাবে", "kivabe payment korbo", "how to pay", "টাকা কোথায় দেব"]) expect(asksHowToPay(t), t).toBe(true);
  for (const t of ["দাম কত", "৬ মাসে কত টাকা", "কাস্টমার কিভাবে পেমেন্ট করবে", "কিভাবে শুরু করব", "টাকা কিভাবে পাব", "পেজে কিভাবে বিক্রি করব"]) expect(asksHowToPay(t), t).toBe(false);
  expect(payHow("৬ মাসের টা নিলে কিভাবে পে করা লাগবে", [])).toContain("৬ মাসের টাকাটা");
  expect(payHow("পেমেন্ট কিভাবে করব", [{ me: true, body: payHow("how to pay", []) }])).toBe("");
});
