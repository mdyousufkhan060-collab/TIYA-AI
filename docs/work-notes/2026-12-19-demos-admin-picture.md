# /demos — "ফোন থেকেই অ্যাডমিন প্যানেল" picture (Dec 19 2026)
Owner OK on demo_admin_phone_mockup.png + "স্কোয়ার দিবে".
- public/demos/index.html scr(): `adm` now draws the real shop admin (☰ logo name LIVE, Dashboard, Orders/Revenue/Customers/
  Products from the shop's own products, 12-bar sales chart in the shop colour, 3 recent orders with status, bottom bar).
- CSS at the end of <style>: shop blocks, buttons, chips, phone screens square; .ah/.ag/.ats/.ac/.ao/.ar/.an styles.
Undo: git revert.

## 23:43 picture viewer
A tap on any of the 5 phone pictures no longer opens the website: it opens a viewer (#lbx) with the same picture big,
‹ › for the shop's other pictures, 1/5 counter, zoom − / + (100–400%), wheel, pinch, double-tap/double-click, drag when
zoomed, swipe when not, Esc/×/tap outside to close, and a small "Open this in the demo ›" link.
