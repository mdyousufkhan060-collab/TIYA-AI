# The small round ball moves on every pull (owner, Dec 27 2026 19:40)
He: "গোল বলটা জোরে টানলে ডানে বামে সরে না". Fixed on the phone and on the PC.
- **Phone** (rose repo, BallTouch.kt, RingsService attaches it): the ball rests at the screen edge, so a left / right pull was taken as the phone's BACK swipe. Its spot is now excluded from that swipe (Android 10+), and it cannot leave the screen. Goes out with ROSE 68 (not built yet, his signing in Android Studio).
- **PC** (public/pc-bubble.html): Windows' own dragging starts a moment late, so a hard, short pull was over before it began. The ball now follows the mouse by itself. That needs one new permission in ROSE.exe (capabilities/rose.json core:window:allow-set-position) = **ROSE for Windows 1.8.9**. Until then the old way stays, only started sooner.
- Tested with a stand-in for the Windows app: slow, hard left / right / up, tap, shaky tap; quick and slow PC; new and old app. Not yet tried on his real laptop or phone.
- Safe: the page may only move ROSE's own windows; no database change.
- 1.8.9 release: bump Cargo.toml, tauri.conf.json, msix/next-version.txt → push release-windows (only on his word) → Partner Center.
- Undo: revert the commit.
