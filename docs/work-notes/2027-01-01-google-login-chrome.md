# Google login: phone makers' browsers go to Chrome (owner Jan 1 19:55 / 19:59)
Why: HeyTapBrowser (OPPO), Vivo, Mi, Samsung … do not hold the phone's Gmail; Google asks address + password, people stop. 
What: src/lib/phoneBrowser.ts (+ test), called in StartStorePage.google() and LoginScreen Google button. No Chrome / link not understood → after 2.5 s the login goes on here; nc=1 in the address = no second try.
Facebook sign-in button away (FacebookSignIn.tsx FACEBOOK_WORKS, store-app.js FBWORKS): 17 tries since Dec 20, 0 came in. Cause not found yet; look in the Meta app (Live, email permission, redirect address) with the owner, test with his own account, then both to true.
Not touched: buyers' login in shops (orders need no login), SILKZO.
Tested: 2 unit tests, page with OPPO and Chrome browser names. Not seen on a real OPPO phone. Undo: revert the commit. Store update: none.
