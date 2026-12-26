# The notebook of old mistakes (owner, Dec 26 2026 08:40: "যেন ওরা এই ভুলগুলো না করে")
- What research on learning agents says: free "lessons" an agent writes for itself can also repeat or spread errors; a lesson must be narrow and
  tested before it stays, and real failures should become tests that run before every release.
- MIRA already had this (mira_golden + self-check). ROSE's voice side only had voice-check (words). New: scripts/old-mistakes.mjs, 16 real mistakes
  replayed on the real code before every build. One comes back = the build stops, nothing goes live.
- New mistake fixed: add one line there with the date. Never remove a line to make a build pass.
- Limit: it tests rules and code, not how the AI model words an answer on a real phone; that stays with the self-check and live-lab.
- Undo: take `node scripts/old-mistakes.mjs &&` out of package.json "build".
