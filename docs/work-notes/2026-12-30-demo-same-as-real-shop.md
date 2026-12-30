# Dec 30 2026 · demo shops = the same front page as a real shop
Owner 22:26 "ডেমো আর জেনুইন দোকান দুইটা দুইরকম … জেনুইনের মতন তৈরি করো", 22:27 "লেখা থাকে … আপনি তৈরি করলে এরকম দেখা যাবে".
- public/demos/demoreal.js (new, demo only): banner photos and best products first; store-app home() draws demo and real alike.
- store.html: strip on top "এটা নমুনা দোকান। আপনি ওয়েবসাইট বানালে…", two lines, scrolls away with the page.
- Gone from the demo front page: round cards, "যা যা তুলে বিক্রি করতে পারবেন", lower banners, story box (all still in humanlook.js).
- Test: all 16 shops at 412 px, no errors. Undo: take the demoreal.js script out of store.html.
