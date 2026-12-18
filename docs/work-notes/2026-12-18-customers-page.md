# Admin › Customers — one Gmail = its own page (Dec 18 2026, owner OK)

**What:** the Customers list no longer opens bars under a Gmail. Each row shows the Gmail photo (letter if none), shop name + link or NO SHOP, tags MODE · ROSE PREMIUM/ROSE FREE · WEBSITE · stage. Tap opens the Gmail's own page.

**Files**
- `src/components/admin/CustomerPageTop.tsx` (new): back, big photo, Gmail, name · place · last seen (Bangla), shop links, WHATSAPP / EMAIL / CALL / OPEN ROSE (number from `admin_customer_contact`, admin-only RPC), MODE buttons.
- `src/components/admin/AdminCustomers.tsx`: row redesign; page view (`open` id → only that customer is rendered, search/filters hidden); `useBackHandler` (phone back); `last` id → scroll to and light up the row 2.6 s; PlanBar got an optional number `n`; MODE buttons moved out of the ROSE bar; WEBSITE bar only when `showWeb` (mode business, biz_access, a shop, or a website plan); yellow note after switching to BUSINESS.
- ROSE PREMIUM = tokens/paid days/server key (aiPaid) or a live ROSE Business year; else ROSE FREE.

**Server:** nothing new. Mode change still `admin_set_account_mode` (admin-only); their ROSE gets the Business bars by itself as before.

**Test:** local harness /home/claude/ctest (esbuild + shims): personal → no WEBSITE bar; business → WEBSITE bar; on-screen back and browser back both return to the list with the row lit.

**Undo:** revert the commit; delete CustomerPageTop.tsx.
