# 02 Chats — new look (Dec 19 2026)
Owner OK on chats_mockup.png.
- New `src/components/settings/ChatsList.tsx`: tiles (chats · messages · memories = phone + ROSE Brain count), Search chats
  (title + message text), CHATS · MEMORY · HABITS, groups Pinned / Today / Earlier, ⋯ menu Pin · Rename · Delete
  (pin + custom name in localStorage `rose_chat_meta`), Delete all with YES/CANCEL.
- MEMORY tab = RoseBrainPanel (unchanged) + memories on this phone. HABITS = WorkHabitsPanel.
- `ChatsMemoryPage.tsx` returns ChatsList.
Not yet: tap a chat to open and continue it (needs chat screen work) — next step.
Security: pins/names only on this device; deletes use the old handlers. Undo: git revert.
