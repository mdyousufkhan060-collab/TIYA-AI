# A clothes shop sells medicine too (owner Jan 1 21:17)
Already there: ADD PRODUCT › "What are you adding?" › 💊 Medicine in every design (stores.js). Tested in the fashion demo: generic, strength, company, expiry, Rx switch come.
Added: the Rx sign on the card and "Prescription required" on the product page show in every shop for a product added as Medicine (store-app.js rxOf); before only in the pharmacy design.
Found, NOT mended: at checkout the picture of the prescription is chosen but sent nowhere (store-app.js ~1157). Needs a private place to keep it; asked the owner.
Undo: revert. Store update: none.
