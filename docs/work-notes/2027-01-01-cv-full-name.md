# The CV had his name in Bangla (owner 23:12)
Cause: the writer got only the name ROSE calls him by; his full name was in his profile but never sent. Same paper: a made-up GitHub link, his favourite colour, the licence date, no Education part, and the first page's facts came from notes about the app.
Mended: src/lib/office/owner.ts (new): his own profile row (RLS: only his) gives full name + email; an English CV about him always carries that name, labels Name too; colour / licence lines and links he never gave are taken out; Bangla in an English CV or a missing Education part = written once more (docFaults). docRules.ts: the same in words. officeJob.ts: wired.
Also (same log, 23:11): "ওটা স্ক্রল করো" with the CV open in WPS went to Chrome. pcTour.ts runScroll: a paper in front (Word, WPS, Excel, PDF, Notepad) is scrolled itself; else Chrome as before.
Tests: src/lib/office/owner.test.ts. Not yet seen on his PC. Undo: revert the commit.
