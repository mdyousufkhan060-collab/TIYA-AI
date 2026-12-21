# RAFI red + seen on the phone home (Dec 21 2026, owner: "ওরে দেখা যায় না মোবাইলে", "কালারটা একটু পরিবর্তন করো")
- Colour: RAFI violet → red everywhere he appears (RafiGlobe, IrisStage, IrisButton, IrisScreen, AgentUpgrades accents, public/iris/iris.svg, IRIS_INFO.color #EF4444). Owner did not name a number from rafi_colors.png; red (no. 1, "ভয়ঙ্কর") chosen — NAIRA kept violet so the two no longer look the same.
- NEW src/components/home/RafiHomeStage.tsx: RAFI's turning globe + name on the black home stage; LiveAvatar.tsx shows it when the stage agent is 'iris' (he has no video). Glows while his voice plays.
- NEW src/hooks/useRafiPhoneHome.ts (wired in App.tsx): on the phone a RAFI call ('iris-call') while CHATS/another page is open → HOME first, then the call again (once) so the 👁 button there runs his entrance + stage. PC untouched.
- Test: phone, open CHATS, talk by voice, "রাফিকে ডাকো" → goes HOME, entrance, red stage; "রোজকে ডেকে দাও" → ROSE video back. RAFI button / stage / report page now red.
- Undo: git revert this commit. Store: web only (no APK, no Microsoft update).
