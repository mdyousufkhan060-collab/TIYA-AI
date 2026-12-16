# Home top: text + phone/desktop window (Dec 16 2026)
Owner OK'd mockup /mock/home-frame.html (v3).
- New files: public/home-new/hero-window.css, public/home-new/hero-window.js (rotates 6 demo shops every 7 s; phone iframe 390px wide scaled to fit, desktop 1280px scaled to fit; mobile shows only the phone).
- index.html: `.nh-in hw-on`, steps list + tip added under the lead, `<div id="hw">` replaces the photo hero (photo hero kept in a comment for undo), css link in head, script before </body>.
- Fix: light mode made OPEN SHOP (white on white) and ADMIN CONNECTED label invisible; added colour overrides next to `html.lt .plk a`.
Undo: remove the two hero-window tags, drop `hw-on`, uncomment the PHOTO HERO block, remove the steps/tip lines.
Test: myrosebd.com on PC (window) and phone (phone only); scroll to shop cards, OPEN SHOP / ADMIN both readable.
