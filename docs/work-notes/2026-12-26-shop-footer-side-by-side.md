# Shop footer: numbers side by side, Gmails side by side (Dec 26 2026 17:32, 17:45, 17:46)
- public/demos/shopfoot.js (v6): WhatsApp left (official logo), call right; first Gmail left, second right, official Gmail logo (public/brand/social/gmail.svg; an address that is not Gmail gets a plain envelope). Small, no boxes. Only one number or one Gmail = it stands alone in the middle.
- Every demo and customer shop uses this one file. Test: 320, 386, 1366 px, no sideways overflow. Undo: revert the commit.
- 17:50 (v7): a Gmail never goes to a second line; fit() makes the letters of both smaller by themselves (down to 7 px; longer than that on a very small phone ends with …, the tap still opens the whole address).
