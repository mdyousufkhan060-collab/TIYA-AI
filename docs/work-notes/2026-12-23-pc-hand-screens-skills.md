# PC powers 1, 4, 5 (+2 already there) — Dec 23 2026 (owner OK on rose-pc-5-powers-mockup)

Power 2 SEE THE SCREEN already exists (pcVision.ts readByLooking / clickByLooking, vision.rs peek, py.read_screen) — not rebuilt.
Power 4 MEMORY already exists (RoseBrainPanel). New: SKILLS list under it, PC app only.

Web (live at once)
- NEW src/components/settings/PcSkills.tsx — rows: PC work · See the screen (READY / PC APP OFF) · Hand control (switch) · Two screens (switch, only with 2+ monitors). ChatsList.tsx: 1 import + 1 line in the MEMORY tab.
- NEW src/lib/pcHand.ts — camera + MediaPipe HandLandmarker (tasks-vision 0.10.14 from jsDelivr, model from Google storage), index finger → hand_move, pinch → hand_click; green "✋ HAND ON · camera" chip while on, tap = off. Never starts by itself.
- NEW src/lib/pcScreens.ts — with 2+ monitors moves ROSE's window to the non-main monitor (rose_other_screen); check at start + every 30 s (count only); switch off = back to main. App.tsx: 1 line.

Windows app (needs ROSE for Windows 1.8.7.0 — Microsoft Store update)
- NEW desktop/src-tauri/src/hand.rs (hand_move, hand_click — mouse only, click max every 400 ms)
- NEW desktop/src-tauri/src/screens.rs (screen_count, rose_other_screen, rose_main_screen)
- main.rs: 2 mod lines + 5 names in generate_handler; build.rs + capabilities/rose.json: the 5 commands allowed for myrosebd.com only; msix: webcam capability; version 1.8.7.

Limits: hand control needs the ROSE window open (minimised = slow camera). Old app versions skip hand/two-screens quietly.
Test (after 1.8.7): MEMORY › SKILLS › Hand control ON → chip shows, finger moves pointer, pinch clicks; plug a 2nd monitor → ROSE moves there.
Undo: remove the new files and the wiring lines.
