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

## Second round (owner 12:45: "as many as you can", 450 songs)
- 148 more FreePD songs and 144 by HoliznaCC0 (Free Music Archive). Holizna writes on his page that the HoliznaCC0 account holds public domain music only, and every track page seen says CC0 1.0. Only songs where a voice detector found no singing were taken (a detector can be wrong; loud rock was left out by hand). All of his are Standard: nobody listened yet.
- Tools: docs/tools/music-more-2.py + music_list_2.py, music-more-holizna.py + music_list_3.py (they read lists from /home/claude/mus). Left out and why: LEFT in music_list_2.py.
- Real duplicates found by waveform and left out: Halloween Theme 1 = Creepy Hallow, Take the Sting Out = Study and Relax.
- The lists draw 40 songs at a time (audiopage.js, musicpanel.js), so 450 songs do not slow a phone. New kinds: Lo-Fi, Game, Classical.
- Next to look at: John Bartmann (130, pages say CC0, one file says NC-ND), other CC0 artists on Free Music Archive: check each page first.

## Third round (owner 13:32, list of 29 new sites): 839 more, 1,289 songs in all
Nothing old was removed or changed.
- **Mutopia Project** (453): the scores are on GitHub; only files with `license = "CC0-1.0"`. LilyPond makes the notes, docs/tools/mutopia/ren.py plays them with FluidR3 (MIT). Church music, single-instrument parts and songs with words left out.
- **Free Music Archive, new artists** (386): TRG Banks, Loyalty Freak Music, John Bartmann, Kimiko Ishizaka, Alpha Hydrae, Monplaisir, Kosta T, Soft and Furious, Daniel Veesey, Lloyd Rodgers. The licence written inside each mp3 was read: every file that said NC or ND was left out even when the collection calls it CC0 (19 of John Bartmann, 24 of Daniel Veesey, 18 of Lloyd Rodgers). Soft and Furious: only files with a CC0 or public domain mark. SOURCES.json `proof` tells which.
- Nobody has listened yet; groups were chosen from titles and measurements.
- Other sites: with credit (CC BY) Silverman Sound, Josh Woodward, some Broke For Free: need a "credit needed" sign in the editor first. Not allowed for a library: Blue Dot Sessions, Podington Bear (NC), mobygratis (NC), ZapSplat, Sonniss (no redistribution), BBC (NC), Purple Planet (reported as no redistribution), free-stock-music (says ask each artist for apps).
- Storage: music is about 870 MB inside the site. Next songs should go to separate storage (Cloudflare R2: 10 GB free, then $0.015 per GB a month, download free).

## Kept light (owner 15:25: "do what you think best, not heavy")
- First opening of the editor: 1,523 KB → 1,195 KB. musicinfo.js (lengths, waves) loads only when the Sounds page opens; fonts also as .woff2; logo and icon pictures saved smaller. A song itself is fetched only when it is played or added.
- Decision: no more songs inside the site. New ones only when separate storage exists. Songs that need a credit line are not added (one more step for users, and a forgotten credit brings a claim).
