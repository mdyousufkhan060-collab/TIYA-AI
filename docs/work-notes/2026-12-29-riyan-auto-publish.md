# RIYAN: films go out by themselves (Dec 29 2026, his words 15:03, 15:15, 15:32)
RIYAN is separate from ROSE (private repo islambolche/RIYAN-Video-Agent, Cloudflare worker riyan-guard). Only the note stands here.
Why: GitHub's own clock is 3 to 8 hours late (daily 5:41 ran at 10:57), so nothing could go out at a fixed hour and the second try never came. Today's Golper Gram film was refused 3 times by its own editor.
## Built
- riyan/autopost.py (new): hour under each film, goes out alone on Facebook + YouTube, ✅ now, ❌ never, never twice (also looks for what he posted by hand). state/due/<message>.json.
- .github/workflows/due.yml (new), seen.py (new, from Dec 27), publish.py (one file per film: two ✅ at once had wiped one), fbpost.py, adda.py.
- riyan-guard: scheduled(): 23:41 UTC daily, 02:30+08:30 video again (only what is missing), 6,12,13,14,15 UTC due, 16:01 report, 16:24 learn.
## Left (check the live repo first)
- [x] dadu.py (checked in the live repo 16:11)
- [ ] salish.py (5 tries, else best clean story), chat.yml, video.yml, daily.yml, report.yml, learn.yml, clone.yml (no more automatic voice, 20-40 min a day unused)
- [ ] five cron triggers in Cloudflare > riyan-guard > Settings > Trigger events
- [ ] run "YT token check" (loads all code), then "RIYAN video" for today's missing film
Undo: git history of the RIYAN repo; worker version 788082fd was the one before.
