# OPEN ROSE button uses the MY ROSE BD logo (Dec 19 2026)
The owner asked for one logo everywhere, and approved one_logo_mockup.

**What changed:** `StoreOwnerTop.tsx`. The OPEN ROSE image changed from `/agents/rose.png` (ROSE's face in a green ring) to `/icons/shop-admin-192.png`. That is the black rose on white, the same icon as 00 INSTALL ADMIN APP. The OPEN ROSE text and the click both stay the same.

**Where:** store admin home in every admin (demo, shop, inside ROSE).

**Not changed:** ROSE's face elsewhere (the ROSE app top bar, chat). The owner was asked about these and has not answered yet.

**Test:** open /demo-admin. OPEN ROSE now shows the black rose.

**Undo:** put back `/agents/rose.png?v=4` with `rounded-full border-2 border-emerald-400/70 object-cover`.
