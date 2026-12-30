# ROSE said the same line three times; "not logged in" about his own ID (owner Dec 30 14:29, picture from his phone)
- **Three times "তোমার কথা মাঝপথে কেটে গিয়েছিল"**: after the Facebook job the phone's mic gave zeros, useTiyaLiveVoice.ts opened it again three times and each time told ROSE that his voice was cut. Now src/lib/micBack.ts: only when he was really speaking just before, once a talk at most.
- **"Md Yousuf Khan-এ ঢুকতে পারিনি"**: rose_phone_trace 14:15: Facebook's list ends now with "Meta logo / Open Accounts Centre" (before: Create Facebook Page / Other accounts), the phone's code did not see that the list was open. src/lib/fbSheet.ts (asked by phoneActions.ts only after the phone failed) reads the open list and presses the right line; works with the app he has. commentPrep.ts looks once more before it says anything about logging in, and says the truth when the ID is there.
- rose repo: PageSwitch.kt knows the new end too (goes out with the next APK, 71).
- Tests: micBack.test.ts, fbSheet.test.ts. Not on his phone.
- Undo: git revert.
