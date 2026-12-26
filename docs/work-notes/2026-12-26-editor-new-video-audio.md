# Editor: New video page and the Audio pages (Dec 26 2026, owner 08:40, recordings 08:30-08:34)
- New video: `js/newpick.js` (Videos | Photos, ticks with numbers, look big, Add). The browser may not read the gallery by itself, so the phone's chooser opens first and what he picks comes here ticked. Shares the photos with Templates (`tvpick.js` pool, small).
- Audio on the phone: own bar (`tools.js` AUDIO_GROUP): Extract, Sounds, Sound FX, Record, Text to audio, Copyright → `js/audiopage.js`, `css/audio.css`. The computer keeps its list, with the new effects.
- 61 sound effects of our own: `docs/tools/sfx-maker.py` → `public/edit/sfx`, `js/sfxlist.js`. Music lengths and sound pictures: `js/musicinfo.js` (made from public/edit/music; run again when a song is added).
- Not made: AI sound generator (needs paid credits), TikTok tab, AI avatars. Copyright page does not claim to check his own files.
- Phone back closes only the open page. Tested with a phone-size and a computer-size browser with a fake microphone; not on his phone.
- Store update: none. Undo: revert the commit.
- Templates (recording 08:30): `js/tvlooks3.js`: looks cine, softrows, smoke and 10 templates t314-t323 with samples in `tv/`; lengths in tvsecs.js. Everything drawn by our own code.
