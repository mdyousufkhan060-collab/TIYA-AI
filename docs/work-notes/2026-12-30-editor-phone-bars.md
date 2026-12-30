# Editor on the phone: Volume, Speed, Effects, Beats, Animations as in his pictures (Dec 30 2026 13:29, 13:37)
**Files (new):** public/edit/js/phonebars.js (which bar opens what), beatpage.js, stylefx.js (Style + AI effects), stylepanel.js, css/phonebars.css.
**Small edits:** tools.js (phoneBars, barOf), editor.js (« back), icons.js, effectpanel.js (o.only), panelspeed.js (SPEED), noisepanel.js (noiseRow), animpanel.js (head), vision.js (sty, ai), index.html.
- Volume = low sheet 0…1000, 100 in the middle (volume max 10), Reduce noise under it. Fades, loudness, channels: Audio effects › Basic.
- Speed › « Normal · Curve · Velocity effects. Effects › « Video effects · Body effects · Style · AI effects.
- Style = it.vis.sty {n,a}: 14 looks, one WebGL program, on the device. AI effects = it.vis.ai {n,a}: 15, the person is found by the same model as Remove BG. Never rename ids.
- Beats = it.bts {v,m}; marks stay in P.beats. Auto-generate Light…Intense.
- Animations: 🔍 · saved · In · Out · Combo ✓, groups, four in a row.
- The computer keeps its clip panel.
**Not built:** AI video (making a new film from words costs money for each one): still SOON.
**Tested:** phone size in Chrome (dark, light), export with Oil paint + Outline, undo, PC panel. Not on his phone.
**Undo:** take `phoneBars(ACTIONS)` and the barOf line out of tools.js.
