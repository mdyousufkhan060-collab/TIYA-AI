# ছোট রোজ, বড় রোজকে ফোন দাও (owner 07:33, table OK 07:35)
- Table `rose_calls` (migration 20261226): own rows only, may write only ask / status / answer, 12 calls a minute, kept 3 days. RLS tested: another user sees 0, changes 0; anon blocked.
- Phone: `src/lib/roseCall.ts`: tool `call_big_rose` in live voice, free chat and premium voice; typed "বড় রোজকে …" goes straight (App.tsx). pcRoute.ts leaves these sentences alone, so nothing runs twice.
- PC: `src/components/RoseCallIn.tsx`: rings 2.5 s, picks up by itself, gives the sentence to ROSE like a typed one (all yes rules stay), sends her answer back. One button: END CALL.
- PC off / ROSE closed / other Gmail → the phone says so after 12 s and the call becomes "missed".
- Undo: revert the commit; the table may stay. **Store update:** none (the apps load the website).

## 08:27 owner: "কল দিলে বড় রোজ আমার মোবাইলে চলে আসবে, একটা লেখা"
- Seen: "একটা কল দাও" went to the PC as the sentence "Make a call"; the answer took 20-35 s and he saw nothing on the phone.
- `RoseCallOut.tsx` (phone only): the same card, RINGING -> ON CALL -> her words in writing; END CALL / CLOSE. Events from roseCall.ts (CALL_EV).
- isHello(): a call without a job → the PC ROSE is on the line at once (RoseCallIn HI lines, no AI). The tool never asks "what shall I tell her".
- Both cards follow the app's ☀/🌙 (usePanelLight).
- Tested with a fake database in a phone-size page (hello, END CALL, nobody home). Not tested on his real phone.
