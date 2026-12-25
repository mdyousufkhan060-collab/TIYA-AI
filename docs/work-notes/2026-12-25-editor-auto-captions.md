# Editor: Auto captions like the owner's recording
Owner, Dec 25 2026 17:09 (66 s recording): same rows, same places; the words sit under the voice in the chosen language; move or resize one caption and all follow; free.
- `js/capsheet.js` + `css/capsheet.css` the sheet: Generate from (Video / Voiceover) · Spoken language (Auto detect + 50 languages, `caplang.js`; Hindi added) · Templates (one moving row, › = all) · Advanced options (Translated language = second line under the first, Identify filler words = asks, then cuts them out of the video) · Generate. One row more than the recording, only when no key is saved: "Best result: free Gemini key".
- `js/capengine.js` the listening. Cuts the sound at pauses first. Way 1 the user's own free Gemini key, way 2 the user's own free Groq key (own time for every word; not for Bangla), way 3 the speech model on the device. The next way is taken by itself. New address api.groq.com in index.html.
- `capworker.js` finds the language itself (small model, up to three parts). Kurdish and Zulu need a key.
- Right-to-left and spaceless scripts: no word-by-word animation.
- Accuracy, honest: the free on-device Bangla model has 36.7 % word errors in its own test (Common Voice 13), so Bangla needs the key way for good text. Newer small Bangla models exist (Vosk 27 MB, 27 %; whisper-small-bn-ctc-lite 78 MB, 30-37 %): possible next step.
- Undo: git revert.
