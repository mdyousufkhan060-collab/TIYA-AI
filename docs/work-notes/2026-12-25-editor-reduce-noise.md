# Editor: Reduce noise = one switch, only the voice stays
Owner, Dec 25 2026 16:52 (two pictures): the button showed many things; now it opens one switch and nothing else. On = every video of the project keeps only the person's voice.
- `js/noisepanel.js` the panel (all video clips and layers; a chosen sound: only that sound; one Undo step). `js/purevoice.js` + `js/purevoice-worker.js` the work: DeepFilterNet3 (MIT / Apache-2.0) in `vendor/voice` (npm @lofcz/deepfilternet-web 0.1.0, name section removed), on the device, nothing uploaded, no key. 30 ms delay put back; short lonely sounds far under the voice are silenced. `denoise.js` mode 'noise' uses it; the old maths only when a device cannot run it.
- Changed wasm = new file name (voice1 → voice2), the browser keeps it for a year (vercel.json).
- Tested with the owner's own voice samples + made traffic / train / fan / music only 3 dB under the voice: voice over noise 3 → 8.9 to 12.2 dB (old way 3.1 to 8.3), words lost 0-3 %. 90 s video in 9.5 s here. A loud horn or music note can leave a short soft trace. Real street recording and a real phone: not tested here.
- Clips switched on before today keep the old sound until switched off and on.
- Undo: git revert.
