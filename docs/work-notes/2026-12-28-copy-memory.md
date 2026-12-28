# COPY MEMORY · BRING BACK (Dec 28 2026, owner OK 10:36 on Copy-Memory-Design.jpg)
- Where: ☰ › Chats › MEMORY tab › MY COPY (every user, his own memory only).
- Files: src/lib/memoryCopy.ts (read, file, parse, add), src/components/settings/MemoryCopyCard.tsx (look), one line in ChatsList.tsx, knowledge line in roseFiles/roseBrain.ts.
- Reads rose_memories, rose_companion (not mood) and this phone's notes. Lines that look like a password, key, PIN, OTP or card number are left out, both ways (browser and server).
- Adding: `rose_memory_import(p_items)` (migration 20261228_memory_import.sql): signed-in user only, writes auth.uid() rows only, 200 a call, 1500 in total, known kinds only, no doubles. anon cannot call it.
- Tested: 5 lines sent, 3 added (password line and a 1-letter line refused), again = 0, another user's rows unchanged, no login = refused; copy → file → bring back in light and dark; a wrong file is refused.
- Undo: take the line out of ChatsList.tsx; `drop function rose_memory_import(jsonb)`.
