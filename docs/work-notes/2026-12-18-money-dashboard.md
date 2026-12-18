# 01 Money › 1.1 Income — all money in one place (Dec 18 2026, owner OK)

**Where:** main admin › 01 Money › 1.1 Income (also the old `income` view). Replaces AdminIncomePage there (that export is no longer used). 1.2 Payments to approve is unchanged.

**Server (migration 20261218090000_money_in.sql)**
- Table `money_in` (kind shop | premium | business, user_id, email, amount > 0, method, months, note, ref unique, created_at). RLS on, no policies, revoked from anon/authenticated.
- Triggers (security definer, not callable from the app):
  - `premium_payments` insert (admin GIVE TOKENS and approved token requests via _tiya_grant_tokens) → premium.
  - `store_payment_requests` status → approved → shop (incl. hosting renewals).
  - `website_access` insert/update of amount/starts_at (admin GIVE WEBSITE in Customers) → shop, only the added amount; skipped when the write comes from `_approve_store_payment` (note = pending request's method + trx) so nothing is counted twice.
  - `app_yearly_payments` status → approved → business.
  - Amount 0 (gifts) is never counted.
- Backfill: old premium_payments, approved requests, website_access amounts (one row each, at its last update date — exact old months are not known).
- `admin_money()` (is_admin, anon revoked): rows newest first with profile photo/name + pending {n, amount} from the 3 request tables.

**Client:** `src/components/admin/MoneyDashboard.tsx` (own file); AdminScreen.tsx wires it for `income` and the Income tab of `g_income`; `goMoneyPending` opens g_pay. Times are Dhaka (UTC+6). Phone back: month statement → main → ALL.

**Tests:** in a rollback: admin new website 4497 then +1 month 1500 → 2 rows (4497, 1500); approving a store request → exactly 1 row; customer: admin_money "Admin only", table denied. Local harness /home/claude/ctest: totals for 12M / shop / 30 days / all match by hand.

**Undo:** revert the commit; `drop trigger money_premium on premium_payments; drop trigger money_shop_request on store_payment_requests; drop trigger money_shop_admin on website_access; drop trigger money_business on app_yearly_payments;` (keep the table unless the owner says delete).
