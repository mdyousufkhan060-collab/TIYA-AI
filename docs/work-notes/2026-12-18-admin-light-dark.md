# Main admin: white in ☀️, dark in 🌙 — every bar checked on the owner's PC (Dec 18 2026)
Owner: "সাদা সিলেক্ট করলে পুরোটা সাদা, কালোতে কালো… প্রত্যেকটা বার চেক… ওপেন দরকার নেই".
- index.css: `.adm-light .text-white` turns dark only when NOT on a solid coloured chip/tile (own class -400..-900 without "/", gradient
  class/style, inline background) or 1–2 levels inside one → chips like ADMIN / NOT CHOSEN / tiles stay readable; translucent boxes
  (bg-red-500/[0.06]) get dark words. Light top bar white (was black since Dec 2). Navy cards (#182032 #121826 #121a29) white.
  Money › Income light rules (.money-dash).
- MoneyDashboard: follows the switch (callback ref — the page first shows "loading"); 4 cards fill the PC row; chosen card solid
  colour in light; chart fixed height with small HTML month names; sparklines fixed height.
- PcMenu: admin menu turns white in ☀️ (usePanelLight); AdminScreen passes `light` to the PC menu bars.
- AdminNav / RoseNav: no "● Open" chip (glow shows the open bar; full names fit).
- AdminAds: real logos (Facebook, TikTok, Google, WhatsApp, YouTube, Instagram) in Tracking & Business info. ConnectSites: code box light in ☀️.
- Checked live, ☀️: Money in/To approve/Bills, Prices & gifts, Customers (+page, CONNECTIONS, inbox), Shops, Orders, INBOX (3 tabs),
  Visitors (3 tabs), Ads (2), Tracking (2), Site studio, Site settings (8 tabs), Team (4), Send (4), Health (5), Admin guide.
  🌙: Team, Site settings, Money in, Customers — unchanged dark look.
Undo: git revert the Dec 18 17:00–17:25 commits.
