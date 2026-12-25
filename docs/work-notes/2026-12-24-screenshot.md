# Screenshot by voice (owner Dec 24 2026 23:13)
- Web: src/lib/shotTool.ts (take_screenshot), wired in clientApi.ts, usePremiumVoice.ts, ackFirst.ts, agentTalk.ts.
- Android ROSE 65: ScreenShot.kt, rose_access.xml canTakeScreenshot, RoseBridge screenshot / shot_keep / shot_send. Windows 1.8.8: desktop/src-tauri/src/shot.rs.
- He presses Send himself. Bank / password screens refused. NOT tested on a real phone or PC yet.
- Dec 25 2026 08:35 (owner: "বলছে পাঠাবে, পাঠাচ্ছে না"): voice log showed the live voice only SAID it, no tool call. shotRescue.ts: after such a turn she is told to call the tool; after 6 s the app takes the picture itself. shotTool.ts: a name is tried as said / in English / without MD; not found → WhatsApp opens with the picture anyway; a failure is written in the chat with the reason (e.g. needs ROSE 65). system_logs voice_trace now shows `shot`, `shot_only_said`, `shot_rescue`. ackFirst.ts: line and tool call in the same turn. Checked with a fake phone only.
