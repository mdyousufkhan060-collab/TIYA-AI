# Dec 31 2026 20:41 · /start: every demo shop inside a phone, Google under each
Owner 20:36 (photo of /start): show the designs as a phone, the way a customer sees the shop; 20:39: under each one Google and small "১৫ দিন ফ্রি"; 20:40: be sure the tap logs in; 20:41: OK, and tapping Categories / Offer / Account must show them.
- src/components/site/StartPhones.tsx (new): grid of phones (public/start-shots/<shop>.webp, 584 KB for 16, loaded only when seen), five tap places on the picture's bottom bar, live demo shop in a big phone over the page (iframe of /demos/store.html, demo line hidden, links to other pages of ours do not open inside it), Google button there too, "দাম দেখুন" = the old login card with prices.
- StartStorePage.tsx: google(design) gets the design from the tapped button (before: from the chosen one, would have been the wrong shop); signed in already → the shop is made with that design; login card only when a design is chosen. Category icons went away.
- New demo shop later: add a 390x844 picture with its key to public/start-shots; without it the product photo is shown.
- Test: /tmp/shot/stt.py pattern (fake Google page): 16 of 16 buttons carry their own design; five places open right; phone back and "ফিরে যান" close; prices; no page error. Not tested: a real Google login (his own hand).
- Security: no new data, no new door; stores rules unchanged (one trial shop per Gmail).
- Undo: git revert of this commit. Store update: none (website only).

## 20:56 banners that change (owner: 2-3 for each, Poshakmela must look like clothes)
- PhoneBanner.tsx lies over the banner in the picture; 3 a shop from startBanners.json, written by scripts/start-banners.mjs in every build from humanlook.js. Moves only while the phone is on the screen; a picture not loaded never leaves an empty banner.
- humanlook.js Poshakmela: saree, kurti and three piece, kids clothes, men's shirts, ladies bags. No people in the pictures (looked at). Prices = the lowest true price of that category.

**21:34 repair (owner: "Gmail সিলেক্ট করতে হবে"):** a phone already signed in got its shop at once with that Gmail. Now the Google button always opens the list of Gmails; back from Google without choosing makes no shop (rose_start_before = last_sign_in_at). Tested with a mocked login: new, signed in, back, other Gmail. Files StartStorePage.tsx, StartPhones.tsx.
