# Dec 31 2026 15:25 · HOW TO FIND THE RIGHT PEOPLE FOR AN AD, in the team's brain
Owner: the way I choose people for an ad must be in ROSE's team, so that every shop owner can do the same for his own product.
- Knowledge: src/utils/roseFiles/adsTarget.ts (guide topic ads_target): who pays, at which moment, warm people, groups before interests, OR not AND, what Meta cannot know, first line and buttons, three examples. ARIN's brain reads it before every new ad.
- Hands: manage_ads new_ad + audience {groups, interests, cities, gender}; server _shared/adAudience.ts looks every name up in Meta's own list (never an invented id), tells what was not found and about how many people; fb-ad-create puts it into the plan and the PAUSED ad set, NAIRA compares it. Still two yeses: build, start.
- Our numbers: Dokaner Golpo (groups only) 920.61 Tk, 95 chats (9.7), 10 of 95 numbers; Page malik (groups AND interests) 1,096.16 Tk, 40 chats (27.4), 4 of 51 numbers, ends Jan 1 20:00.
- Test: npx vitest run src/lib/adAudience.test.ts. Not done: a real ad with an audience (needs his yes). Undo: take audience out of manageAds.ts; without it everything is as before.
- Next ad (his yes): Dokaner Golpo video, business_owners + retail_pages + page_admins + food_pages + beauty_pages, 25–50, first button "আমার দোকান আছে, ওয়েবসাইট চাই", no "নতুন শুরু করব".
