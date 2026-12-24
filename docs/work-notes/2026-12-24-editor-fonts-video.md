# Editor: text panel after the owner's recording, home video, grey buttons (Dec 24 2026 23:42–23:58)
- Text panel tabs: Templates · Fonts · Styles · Effects · Animations · Bubbles · Presets · Voice. White and black (css/fontpanel.css).
- Fonts: js/fontpanel.js, fontlist.js (15 sections), 21 Bangla + 685 English. Files fonts/lib2 (Google Fonts, OFL / Apache, LICENSES.txt), css fonts-lib2.css, name drawings fonts/names/*.json. Font file loads only when picked. Hold a font = Saved. My fonts (js/myfonts.js) stay on the device. CapCut's own fonts are not copied.
- Templates: js/texttplgrid.js (moving tiles), fonts per template in textfxpanel.js ttTemplate.
- Home video: js/homevideo.js + edit/video/home-1.mp4 (3.8 MB, part of the website, no Supabase storage). Plays only while seen, goes on from the same moment. Change: home-2.mp4/.jpg + FILE. homebanners.js unused; admin "Editor banners" now only changes the picture in the phone on the homepage.
- Grey buttons now work: Teleprompter (prompter.js), Color match (colormatch.js), Translate captions (translate.js, own Gemini key), Stabilize in Video quality. store.js learns the length of browser-recorded videos.
- Tested: phone white/black, PC, all sections, export with a new font, pause/continue. Not tested: real phone, a real Gemini key.
- Undo: revert the commit.
