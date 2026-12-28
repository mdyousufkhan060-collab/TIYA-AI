# ROSE SPEAKS FIRST WHILE THE CAMERA IS ON (Dec 28 2026, owner OK 10:36)
- Files: src/lib/cameraFirst.ts (rule + hook), seeNow() in src/lib/cameraLook.ts, one call in App.tsx, a line in roseFiles/voiceSystem.ts, test src/lib/cameraFirst.test.ts.
- Only when HE has the camera on and her voice is on. First line after 25 s; later 2.5 min apart and only if the picture changed (measured on the device); at most 5 (step voice 2, 5 min apart); two unanswered → quiet until he speaks; dark picture, hidden page, somebody talking → nothing.
- Said to stay out: name, age, illness, religion, money, looks, papers, cards, screens. No picture stored. Nothing new is sent to Google: the live voice already gets the camera pictures while the camera is on.
- Switch by words: "নিজে থেকে কথা বলো না" / "নিজে থেকে কথা বলো" (localStorage rose_cam_first).
- The older "5 minutes silent" line for the owner stays as it was.
- Tested with a fake camera and a fast clock: 25 s first, nothing new = quiet, new thing = second, two unanswered = quiet, answer = third, off = quiet, dark = quiet.
- Undo: take the useCameraFirst line out of App.tsx.
