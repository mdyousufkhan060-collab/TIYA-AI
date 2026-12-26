# ছোট রোজ, বড় রোজকে ফোন দাও (owner 07:33, table OK 07:35)
- Table `rose_calls` (migration 20261226): own rows only, may write only ask / status / answer, 12 calls a minute, kept 3 days. RLS tested: another user sees 0, changes 0; anon blocked.
- Phone: `src/lib/roseCall.ts`: tool `call_big_rose` in live voice, free chat and premium voice; typed "বড় রোজকে …" goes straight (App.tsx). pcRoute.ts leaves these sentences alone, so nothing runs twice.
- PC: `src/components/RoseCallIn.tsx`: rings 2.5 s, picks up by itself, gives the sentence to ROSE like a typed one (all yes rules stay), sends her answer back. One button: END CALL.
- PC off / ROSE closed / other Gmail → the phone says so after 12 s and the call becomes "missed".
- Undo: revert the commit; the table may stay. **Store update:** none (the apps load the website).
