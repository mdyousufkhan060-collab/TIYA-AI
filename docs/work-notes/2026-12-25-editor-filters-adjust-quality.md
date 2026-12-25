# Editor: Filters › Adjust and Video quality (owner, Dec 25 2026 14:01)
**What:** tapping Adjust inside Filters opened the clip panel (Video · Audio · Speed · Animation · Adjust). Now Filters · Adjust · Video quality stay on top and the tool opens in the same panel.
**Adjust:** one icon row: Auto adjust, Color match, Color correction, LUT, 15 sliders, HSL, Curves, Color wheel (Presets when one is saved). Same data as the clip panel (`it.gr`). Reset · Save as preset · Apply to all.
**Video quality:** Enhance quality, Reduce image noise (Weak / Strong + strength; the old one only blurred), Stabilize with 3 levels (`stab.lv`), Optical flow (60 fps, slow parts smooth), Remove flickers.
**Files:** filteradjust.js (new), filterpanel.js, paneladjust.js (`only`, exports), panelmore.js (export job), stabilize.js + render.js (levels), css/clippanel.css. The cover page keeps its old sliders.
**Test:** /edit → clip → Filters → Adjust / Video quality. **Undo:** revert the commit.
