# ROSE "রোজ" wake word (openWakeWord, free)

What runs in the app: `src/lib/roseWake.ts` (mic → melspectrogram → embedding → rose.onnx, all on the device,
PC app WebView2 + Android WebView) and `src/lib/roseWakeBridge.ts` (PC: while ROSE's video plays). Models: `public/models/` (Android: ROSE repo `app/src/main/assets/wake/`).

## Models
- `public/models/rose.onnx` — **model v1** (Dec 3 2026, 2:50 PM), Piper voices only + 2 rounds of hard negatives
  (Hugging Face is blocked in Claude's workspace). Held-out test with music/crowd/noise 0–20 dB + room echo, threshold 0.6:
  catches ~44 % of calls (more in a quiet room), ~4 false wakes/hour on normal talk, ~160/hour on sound-alike words
  (রোজা, Rows…). ON for testing (`WAKE_DEFAULT_ON = true`); one device off: `localStorage.rose_wake_on = '0'`.
  v0 (first try) was worse: ~50 false wakes/hour on talk.
- Strong model: run `rose_wakeword_colab.ipynb` on Google Colab (free T4 GPU, ~2 h). It adds openWakeWord's
  2,000 hours of real non-ROSE sound (ACAV100M features) and 60,000 clips. Replace `public/models/rose.onnx`.

## Files
- `texts.py` — what is said: "Rose / Hey Rose / Oh Rose" + Bangla-style sounds of রোজ / ও রোজ; sound-alike words
  (Rows, Road, রোদ, রোগ, রোজা, রোজগার …) and everyday Bangla + English sentences as NOT ROSE.
- `gen_clips.py` — makes the clips with Piper (904 LibriTTS-R voices), 16 kHz, in openWakeWord's folders.
- `make_background.py` — room echoes + music / crowd / fan / noise, made locally (no download).
- `run_train.py` — runs openWakeWord's own `train.py` (soundfile audio loading, classic ONNX export).
  The final "onnx_tf / tflite" error is normal; `out/rose.onnx` is already saved.

Tested end to end on a small set (Dec 3 2026): clips → augment → train → rose.onnx. The web code gives the same
scores as Python openWakeWord (correlation 1.0000, max difference 0.000004).

Limits: "Rose" is one short syllable, so sound-alike words (rows, রোজা, রোজ সকালে = "every day") can still wake it;
the words check in `pcWake.ts` stays as the second check.
