# Night report: true alarms only (owner Dec 29 22:31 / 22:34)
- Memory test: rose-brain asks for a sign-in since Dec 27, the test has none, so it said "broken". "Sign in first" now counts as awake and locked; one more try after 5 s. `rose-selftest`.
- Report rules in `problem-report`: a page open during an upload (under 5 a day), one wrong listening line once, a shop without a logo, one person pressing once = "watch", not a problem.
- Why files failed to load: 97 pushes in a day. Now branch `server` (vercel.json git.deploymentEnabled server:false; deploy-functions.yml listens to it) for functions and notes.
- Looked at RAFI's 11 functions open without login: only public or own data. Still in his list until the owner says they may be marked as known (table security_baseline).
- Not run by hand (would use AI keys): tonight 03:41 and tomorrow 22:30 show it.
- Undo: revert the commit, deploy both functions.
