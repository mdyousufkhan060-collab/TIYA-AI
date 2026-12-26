# Editor: music in Top Picks / Standard / Extra, 68 new songs (Dec 26 2026, owner's list 12:16)
- 68 new FreePD songs (CC0) for film, horror, sad, documentary, action, intro: `docs/tools/music-more.py` cuts up to 60 s and evens the loudness. All 158: `public/edit/music/SOURCES.json` (title, artist, source, licence, credit, pick).
- `js/musictier.js` = which song is in which group. Shown as headings in Sounds (phone), Music (computer) and the template music list. No old song was deleted.
- New kinds in `tvmusic.js`: Horror, Sad, Documentary, Action, Intro. bpm of the new ones is only near.
- Quality was MEASURED (loudness, clipping, frequency range, silence, decode, duplicates by waveform), nobody listened to them: the owner decides by ear, then move a name in musictier.js.
## Which sites may be used INSIDE the editor (it hands the file to other people)
- FreePD: yes, its FAQ allows software and apps that make movies. Free Music Archive: only tracks whose own page says CC0 (or CC BY with credit).
- Pixabay (no standalone distribution, no bulk copying), Mixkit (no redistribution or similar service), Uppbeat (no redistribution, no music library): no. Bensound: free licence covers one video with credit: no. YouTube Audio Library: no standalone distribution; standard-licence songs are for YouTube videos: no. In his own videos he may use them by each site's rules.
- Left out: Komiku (a YouTube claim is reported on its FMA page), John Bartmann "Interstellar Space" (page says CC0, file says BY-NC-ND).
Undo: revert the commit. Store update: none.
