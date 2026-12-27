// 🔒 Dec 27 2026 18:42 (owner): ONE bill mail for both ways: he sends it (admin-invoice) or it goes by itself after an online
// payment (bill-auto). Says which plan, taken on which day and valid until which day. Own file.
import { roseMail } from "./roseMail.ts";
const tk = (n: unknown) => `৳${(Number(n) || 0).toLocaleString("en-IN")}`;
const METHOD: Record<string, string> = { bkash: "bKash", nagad: "Nagad", cash: "Cash", bank: "Bank", card: "Card", rocket: "Rocket" };
const day = (d: unknown) => d ? new Date(String(d)).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric", timeZone: "Asia/Dhaka" }) : "";
export const validUntil = (d: unknown) => !d ? "" : String(d).slice(0, 4) >= "2099" ? "Lifetime" : day(d);

// deno-lint-ignore no-explicit-any
export async function sendBillMail(inv: any, brevo: string): Promise<{ ok: boolean; status: number; link: string }> {
  const link = `https://www.myrosebd.com/i/${inv.token}`;
  const until = validUntil(inv.period_to);
  const html = roseMail({
    tag: "INVOICE · " + inv.no,
    hello: `Hello ${inv.name || ""}`.trim(),
    title: `Thank you! Here is your bill for ${inv.account_label || "ROSE"}.`,
    intro: "আপনার পেমেন্ট পেয়েছি। বিলটা নিচের বাটনে চাপলে খুলবে, সেখান থেকে PDF নামাতে বা প্রিন্ট করতে পারবেন।",
    rows: [
      ["Invoice no.", inv.no],
      ["Plan", inv.account_label || "—"],
      ["Taken on", day(inv.paid_at || inv.created_at)],
      ...(inv.period_from && day(inv.period_from) !== day(inv.paid_at || inv.created_at) ? [["Starts", day(inv.period_from)] as [string, string]] : []),
      ...(until ? [["Valid until", until] as [string, string]] : []),
      ["Total", tk(inv.total) + (Number(inv.discount) > 0 ? ` (discount ${tk(inv.discount)}${inv.discount_pct ? ` · ${Number(inv.discount_pct)}%` : ""})` : "")],
      ["Paid by", (METHOD[inv.method] || inv.method) + (inv.trx_id ? ` · TrxID ${inv.trx_id}` : "")],
    ],
    primary: { label: "View / download invoice (PDF)", url: link },
    note: "This is a computer-generated invoice from MY ROSE BD. No signature is needed.",
  });
  const text = `Invoice ${inv.no} — ${inv.account_label || "ROSE"}${until ? ` — valid until ${until}` : ""} — Total ${tk(inv.total)}. View / download: ${link}`;
  const r = await fetch("https://api.brevo.com/v3/smtp/email", {
    method: "POST",
    headers: { "api-key": brevo, "Content-Type": "application/json", accept: "application/json" },
    body: JSON.stringify({ sender: { name: "MY ROSE BD", email: Deno.env.get("MAIL_FROM") || "info@myrosebd.com" }, to: [{ email: inv.email, name: inv.name || undefined }],
      replyTo: { email: "info@myrosebd.com" }, subject: `Your invoice ${inv.no} · MY ROSE BD`, htmlContent: html, textContent: text }),
  });
  return { ok: r.ok, status: r.status, link };
}
