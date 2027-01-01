# BACK KEEPS THE PLACE (owner Jan 1 18:50)
What was wrong: main admin, a bar far down the first page → its page → Back landed on the very top (and the chosen bar on top, BUSINESS …, was forgotten).
Now: src/lib/keepPlace.ts remembers where a page was left; AdminScreen.tsx, AdminBoard.tsx (chosen bar, period, numbers), MainDash.tsx (numbers stay, no empty flash), PinkMenu.tsx (the ROSE menu holds its place until it is long enough). A new page opens at its top.
Tested: 390 and 1280 px, on-screen Back and the phone's back: left at 6838 → back at 6838.
Undo: revert the commit.
RS code, where: main admin › 02 Customers & shops › 2.2 Shops › bar SUPPORT ID on top. (The old "9.2 Support ID" is the number of the menu before Dec 18: do not say it.) Shop owner: MY DETAILS card in the shop admin.
