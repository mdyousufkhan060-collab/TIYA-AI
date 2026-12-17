# IRIS called by ROSE on the PC stays on the floating stage (Dec 17 2026 23:20)
Owner's PC test: ROSE (on her big floating stage) was asked to call the 6th agent IRIS — IRIS's "হা হা হা" entrance
finished BEHIND ROSE, then the talk ended up in the chat box.
## Cause
- IrisEntrance was rendered inside the PC top bar (IrisButton in DesktopHub) → trapped under ROSE's stage
  (AgentStage is a portal on <body>, z-60).
- On arrival the talk switched to IRIS first (ROSE's stage closed) before IRIS's stage came up.
## Fix
- src/components/iris/IrisEntrance.tsx: createPortal(..., document.body) — the entrance is on top of everything.
- src/components/iris/IrisButton.tsx arrived(): on the PC, when IRIS was called by ROSE / voice (mode "stage"), his
  stage (IrisStage) opens FIRST, then setTalkAgent('iris') + 'iris-arrived' 60 ms later. Never the chat box.
  Tap on the 👁 IRIS button (mode "chat") unchanged.
## Test
PC app: talk to ROSE on her stage → "আইরিসকে ডেকে দাও" → entrance on top, laugh visible → IRIS's stage → he talks there.
## Undo
git revert this commit.
