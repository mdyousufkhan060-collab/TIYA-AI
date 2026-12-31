# Jan 1 2027 01:57 · Verified sign: ROSE red everywhere, after 1 month, NID / passport / driving licence
- Why it was blue: on Dec 29 00:18 real shops were made blue (vtick.js, fashion/tick.js) while the demos stayed rose red. Now #e11d48 everywhere, also the words "Verified shop" (were green) and the link picture (og-plates).
- 1 month instead of 6 (ShopVerify.tsx and submit_shop_licence). The box opens by itself; the admin still looks and approves; the photo is deleted after that.
- Tested with rollback: 5-day shop refused, 32-day shop accepted, trade licence refused, wrong file refused, stranger refused.
- Undo: git revert; interval '6 months' in submit_shop_licence.
