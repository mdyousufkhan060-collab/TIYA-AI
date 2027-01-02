# SILKZO's icon opened MODEST STYLEO / ROSE (owner Jan 2 08:37, photo)
Causes: 1) one browser = one login. With the MODEST Gmail signed in, StorePanel did not find SILKZO in its list and opened the first shop of that Gmail. 2) OPEN ROSE inside the installed app put ROSE in the app's own window, so the icon later brought ROSE. 3) found beside it: chat / settings with the API key / memories on the phone were not tied to a Gmail; the next Gmail took them over, chat also into its cloud (3 accounts, 338 messages older than the account itself; MODEST STYLEO's account 69).
Now: src/lib/shopLogin.ts (each shop its own login place, made by USE ANOTHER GMAIL; default = the common login while that Gmail is of the shop), WrongGmail.tsx (shop's name, asks once), openRose.ts (installed app: ROSE opens outside), src/lib/dataOwner.ts (each Gmail's own chat, settings, memories on the phone; put aside and given back).
No answer from the database is not taken for a wrong Gmail.
Tests: /home/claude/fashtest/adm/own.cjs, 17 ways, all good (both old /app apps and new ones); dataOwner.test.ts. NOT seen on a real phone.
Left: [ ] he tests SILKZO + MODEST icons [ ] his yes: remove the strange messages from the 3 accounts' cloud (MODEST STYLEO 69).
Store update: none (web). Undo: revert the commit.
