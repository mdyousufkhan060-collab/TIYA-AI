# Editor: 21 quick tools, long video → shorts, Trash, project file (Dec 26 2026 16:50)
Owner: check the whole tool list of the big editors against ours, say what is missing, make it.
- Where: Edit page › All tools › Quick video tools (9) · Quick sound tools (4) · Quick photo tools (8). Library: search, Open file, Trash; a project's ⋯: Duplicate, Save as a file.
- Files: js/quick.js (page), quickvideo.js (uses export.js on a small made-up project), quicksound.js, quickimage.js, shorts.js (finds lively parts by the sound), projectbox.js, css/quick.css. Wired in app.js (3 places), store.js (Trash: record.trash; listProjects(true) = all), audiomix.js forgetSound. Loaded only when a tool is opened.
- Back from a tool → All tools (history state qk). Project file .mrbd = "MRBDPROJ1", list, media; fromFile() trusts nothing (new ids, no page code, media types checked).
- Limits: shorts up to 15 minutes on a phone, 40 on a computer (memory). GIF to MP4 needs Chrome / Edge. HEIC photos only where the browser can open them.
- Still missing because it needs a paid service or storage: AI video / image / avatar / lip sync / eye contact, stock library, cloud sync, team work.
- Test: every tool run with sample files, results read with ffprobe; Library moved from a phone to a PC window. Undo: remove QUICK from ALL in app.js; for Trash put deleteProject back in projectMenu.
