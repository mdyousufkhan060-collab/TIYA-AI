# Size buttons (Jan 2 2027, owner 11:07-11:18, demo shown first)
- public/demos/sizebtn.js (own file; in scripts/shop-pack.mjs list B and scripts/fashion-pack.mjs, before cartbtn). Same in every shop and SILKZO.
- Equal boxes, only S M L; no black line; a press fills with pink. The chart, quantity and the rest are untouched (owner: "চার্ট কিছুই পরিবর্তন হবে না").
- Weight (kg) is hidden only when the size chart below has the weight column (pdp2.js reads it from the same button, so it stays in the page).
- Label Size + 2 or more: nothing chosen at the start; Add/Buy without a size is stopped (window capture) and asks. Others (500 g, colour…) keep the first.
- Test: /tmp/shot/size.cjs (real shop with played rows + SILKZO), sd.cjs (all demos). Undo: take 'demos/sizebtn' out of both pack lists.
- 11:36 (owner): more than 5 sizes = pulled left/right (class pull), pressed one to the middle, place kept (SILKZO redraws). Quantity in every shop as in SILKZO (class szq). Test: size3.cjs.
