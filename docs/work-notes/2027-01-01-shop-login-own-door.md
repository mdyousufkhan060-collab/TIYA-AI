# A shop's Gmail login comes back to the shop (owner Jan 1 20:51)
Seen: shop admin logged out, ROSE app on the phone signed in; entering the shop admin ended in ROSE. Cause: after Google the way back was /app?open=store, and the ROSE Android app takes over every /app link.
Now: LoginScreen.tsx webReturn() → /shop-app/<id> (or /shop-door?open=store); ROSE itself still /app. Both addresses are allowed in Supabase (checked with flow_state.referrer).
LOG OUT in a shop's admin: only this shop's window (scope local), ROSE stays signed in (App.tsx, StorePanel.tsx, OwnerTeamCard.tsx).
SILKZO: MINIMUM ORDER like all shops (fashion-pack.mjs takes demos/minorder.js; cart.js, order.js, product.js).
Tested: 5 addresses, return address right. Not seen on a real phone. Undo: revert the commit. Store update: none (web).
