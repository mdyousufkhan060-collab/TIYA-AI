# Dec 30 2026 · MIRA sends four pictures of the sample shop in one Messenger message
Owner 22:26 "ঠিক আছে ওকে তুমি এটা কমপ্লিট কর", sample shown 22:39 → "Ok".
- supabase/functions/_shared/shopGrid.ts (+test 4/4): image_grid message, three buttons; Facebook refuses → the older swipe cards; no answer in time → nothing twice.
- fb-webhook answerOurs: the one place where sample shops go out. Our own inbox only.
- public/demo-shots/<key>-1..4.jpg: front page, products, price and size, order. After a change of the demo look take them again (412x549, hide #demoBar, #chatBtn, nav.bottom, .buybar) and raise ?v= in shopGrid.ts.
- Demo shops: made-up reviews, stars and "40 sold" taken out (store-app.js DEMO_REV, sold).
- Look for "shop pictures refused" in the function log. Undo: give grid: null in fb-webhook.
