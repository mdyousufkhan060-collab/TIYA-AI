# ROSE knows the owner's face + camera for the step voice (Dec 23 2026, owner OK)

Owner face
- DB (migrations owner_face_check + _fix): table owner_face (128-number signatures, max 5; RLS on, no grants),
  owner_face_checks (rate limit). RPCs: face_save / face_delete / face_status = admin only (is_admin());
  face_is_owner(desc) = signed-in, yes/no only, 30/hour/account, distance < 0.45. anon has no access.
- NEW src/lib/ownerFace.ts (face-api @vladmandic 1.7.15 + models from jsDelivr, on device), NEW
  src/components/settings/OwnerFaceRow.tsx (MEMORY › MY FACE · ADMIN ONLY: SAVE MY FACE / SAVE AGAIN / DELETE→YES).
- App.tsx: one effect — while the camera is on, watchOwnerFace (up to 4 tries) → OWNER_SEEN_NOTE to ROSE (Live) or
  next step-voice turn. Only greeting/talk; never admin powers.
- ChatsList.tsx: 1 import + 1 line (admin only). privacy.html: camera face check line.

Step voice camera
- NEW src/lib/cameraLook.ts: keepFrame (every camera frame), cameraNoteFor(input) — when camera on and he asks about
  seeing (or first turn), one picture is described (own key → rose-vision) and added as an app note.
- usePremiumVoice.ts: cam added to Promise.all + one system line. App.tsx: onFrame always keepFrame + Live stream
  when Live voice is on; close camera → clearFrame.

Test: admin MEMORY › MY FACE › SAVE MY FACE → "চিনে রাখলাম"; log in as Student on any phone → 📷 + voice →
ROSE greets "ইউসুফ…". Undo: remove files/lines; drop owner_face* + face_* functions (owner's OK).

## Incident 19:27–19:40 Dec 23 2026 — black screen for everyone
- Cause: ownerFace.ts statically imported utils/roseFiles/adminHeart (also imported by prompts.ts in the main chunk) →
  the bundler made a chunk loop → lazy App resolved undefined ("Cannot read properties of undefined (reading 'default')").
- Fix: reverted, then re-applied with adminHeart loaded by dynamic import inside the face-match callback (App.tsx).
- Lesson: before pushing, run `npx vite preview` + a headless load (supabase routes stubbed) and check #root is not empty.
