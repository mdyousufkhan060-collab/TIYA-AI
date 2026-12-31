# RIYAN: daily films with the owner's own 14 characters (Dec 31 2026, his words 08:29)
RIYAN is separate from ROSE (private repo of its own). Only the note stands here.
## Why the videos got no views (looked at from outside, without any sign-in)
- Facebook: the app that posts is "Unpublished". Meta shows posts of such an app only to the app's own people. On the Golper Gram page a stranger sees nothing after Dec 26 (his hand-made post); the films of Dec 28, 29, 30 are not there. Hand posts 193 to 289 views, bot posts 0 to 7.
- Fix: app dashboard > App settings > Privacy policy URL, then Publish. Waits for his yes. After that the old ones should become visible too.
- Content: people left after about 6 of 50 seconds. New films are 28 to 42 s, trouble in the first second, big question on screen, answer at the end.
- YouTube Golper Gram gets views (1,219 / 913 hand, 145 / 117 bot); ISLAM BOLCHE on YouTube 0.
## Built (package riyan/poribar)
- family.xz (drawings + font), pari.py puppets, rig.py + bg.py places, props.py things, film.py (any story as data -> film), voice.py + male.py (two free Apache voices made into 11 people, each line listened to and repeated), sound.py (own music, none for Islamic), story.py (Gemini free key writes, an editor check, never the same twice, one ayah from the source).
- video.py: family film first, the older cartoon only when it fails. learn.py: names of the new series. video.yml: voices kept in the cache. poribar-test.yml: test to Telegram only.
- Tested here end to end with a stand-in for Gemini: 37 s and 34 s films, every line heard again in the finished sound. The man's voice made from the original file is bit for bit the tested one.
## Left
- [ ] put the files into the RIYAN repo (needs its GitHub account in Chrome), run "RIYAN family film test", then the daily run
- [x] 09:20 Facebook app published with his yes; a stranger now sees the films of Dec 28, 29, 30 on the Golper Gram page
- [ ] look at the views of the next days (app was the cause, or more?)
Undo: in video.py take the poribar try-block out.
