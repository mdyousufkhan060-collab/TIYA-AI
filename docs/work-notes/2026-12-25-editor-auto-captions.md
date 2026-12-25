# Editor: Auto captions like the owner's recording
Owner, Dec 25 2026 17:09 (66 s recording): same rows, same places; the words sit under the voice in the chosen language; move or resize one caption and all follow; free.
- `js/capsheet.js` + `css/capsheet.css` the sheet: Generate from (Video / Voiceover) · Spoken language (Auto detect + 50 languages, `caplang.js`; Hindi added) · Templates (one moving row, › = all) · Advanced options (Translated language = second line under the first, Identify filler words = asks, then cuts them out of the video) · Generate. One row more than the recording, only when no key is saved: "Best result: free Gemini key".
- `js/capengine.js` the listening. Cuts the sound at pauses first. Way 1 the user's own free Gemini key, way 2 the user's own free Groq key (own time for every word; not for Bangla), way 3 the speech model on the device. The next way is taken by itself. New address api.groq.com in index.html.
- `capworker.js` finds the language itself (small model, up to three parts). Kurdish and Zulu need a key.
- Right-to-left and spaceless scripts: no word-by-word animation.
- Accuracy, honest: the free on-device Bangla model has 36.7 % word errors in its own test (Common Voice 13), so Bangla needs the key way for good text. Newer small Bangla models exist (Vosk 27 MB, 27 %; whisper-small-bn-ctc-lite 78 MB, 30-37 %): possible next step.
- Undo: git revert.

## Update 17:31 (black start, smaller, editable, better and faster Bangla)
- Black at the start: `js/theme0.js` (runs right after `<body>`) and `js/app.js`; white only for who taps ☀/☾ (key `mrbd-edit-look`; the old key `mrbd-edit-theme` is not read any more because it was saved for everybody). Manifest colours black.
- Smaller rows, bars, tools and grids: only `css/compact.css` (last css file). To undo: take that line out of index.html.
- Edit captions is now its own file `js/capedit.js`: words in one caption 1–6 (cuts all again at the real word times), Enter = cut, Backspace at the start or ↑ = join, delete. New captions have 4 words (`cfg.n`), was 5.
- Bangla on the device: new model in `js/capbangla.js` = Bangla Zipformer by SayedShaun (CC BY-SA 4.0, unchanged, fixed revision), 71 MB, 14.4 % word errors in its own test (before: Whisper small 290 MB, 36.7 %). It gives the time of every word. Own feature code, compared with kaldi-native-fbank: largest difference 0.0005.
- Faster: the language model stays loaded and stops listening as soon as it is sure.
- Test: owner's own voice (14 s clip) on his ThinkPad on the live page; `/edit` › Captions › Generate.

## Update 17:47
- Voiceover can always be chosen: no voice yet → Record voice / Sound file (`addVoice` in capsheet.js), then the sheet comes back with Voiceover on. Music (`mus:1` on an audio) is never read as speech (`isVoice`).
- Button: CC inside corners, `Auto Captions`, right after Add text.
