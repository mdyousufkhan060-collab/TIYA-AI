# An own Gemini / Groq key belongs to one Gmail (owner Dec 29 2026 17:19)
His words: nobody's key works until each puts his own in under his own Gmail; managers and moderators see nothing (zero) of the owner's; "তুমি কোন কানেক্ট করবা না যদি মানুষ কানেক্ট না করে".
Found: the key stood in the browser's settings (tiya_settings_v1), not under a Gmail. Another Gmail on the same device saw READY and used it, and useShopKeySync could copy it to that Gmail.
Now: src/hooks/useKeyOwner.ts. localStorage rose_key_owner (who), rose_own_keys_<uid> (each person's own, back when he signs in again).
SILKZO: the stand-in (main owner's free key) taken out of shop-talk. SILKZO has no key: voice is off there until its own owner Gmail gets one.
Looked at: owner_ai_keys has 2 rows, no key stands twice; premium_share (SHARE ROSE PREMIUM, Dec 13) is OFF for everybody; the 3 people of SILKZO and IYABD's manager draw nothing from anybody.
Test: /home/claude/kotest/t.py. Undo: take the useKeyOwner line out of App.tsx. Store update: none (the apps show the web page).
