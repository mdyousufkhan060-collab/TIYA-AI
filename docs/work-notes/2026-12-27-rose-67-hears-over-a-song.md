# ROSE 67: hears "রোজ" while a song plays (Dec 27 2026 00:10, owner Dec 26 21:58 + 22:13)
**Not locked yet: he has not tested it on his phone. For him only; the website still gives the old one.**
**Changed (repo `rose`, commit 0bb6efd):** SongLower.kt (every 1.5 s: she is listening, something plays, the lowering was lost → ask again), WakeMic.kt (call microphone
with echo cancelling; a phone that gives only zeros for 3 s goes back to the old microphone), assets/wake/rose.onnx = new model v2, small lines in MediaDuck, WakeWord, VoiceService. Threshold stays 0.7.
**Model v2:** two small networks averaged in one file, same input/output as before. Trained with his 21 calls + 2,355 computer voices + 2,844 look-alike words + our own songs. Scripts: tools/wakeword/v2.
His recording is NOT in the repo.
**Measured (7 of his calls and 110 songs kept out of training, threshold 0.7; a computer mix, not the phone):**
| his voice over the song | old | new |
|---|---|---|
| clearly louder (10–20 dB) | 0 of 100 | 95 |
| a little louder (5 dB) | 0 | 73 |
| the same (0 dB) | 0 | 36 |
| song louder (-3 dB) | 0 | 25 |
False wakes on songs with nobody calling: 1.7 an hour, the same as before. Other (computer) voices, no song: 82 %. Look-alike words: 2.3 % (old 0 %).
Not measured: his real phone, real people other than him, hours of ordinary Bangla talk.
**PC / web still has the old model** (public/models/rose.onnx): there it listens all the time, and 2.3 % on look-alike words could make her start by herself again. First the phone test.
**Test:** open-voice ROSE, play a YouTube song, say "রোজ" → the song stops and she listens. **Undo:** install ROSE-66.apk after removing 67, or `git revert 0bb6efd` in `rose`.
