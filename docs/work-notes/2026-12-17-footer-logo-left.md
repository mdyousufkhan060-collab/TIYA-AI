# Shop footer: logo + name in the left corner on phones (Dec 17 2026, owner OK on mockup)

- Change: `public/demos/shopfoot.js` phone media query adds `.sfz .row1 .bn{align-self:flex-start;margin-left:2px}`.
  Email, social logos, © line and "Made with ROSE" stay centred. PC unchanged (already a left-to-right row).
- `public/demos/store.html`: shopfoot.js?v=5 (preload + script).
- All shops (demo + customer), same file. LOCKED.md line added.
- Test: myrosebd.com/demos/store.html?s=sotadari on a phone, scroll to the bottom (checked live, Dec 17 13:30).
- Undo: remove that one rule and set v=4.
