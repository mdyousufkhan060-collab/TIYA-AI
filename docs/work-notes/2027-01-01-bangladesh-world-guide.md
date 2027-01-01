# ROSE's guide of Bangladesh and the world (owner Jan 1 2027 15:06)
Asked: the map of Bangladesh, what is found where, which government office is where; a second file for international questions; she must not answer from memory.
## Files (src/utils/roseFiles/places/)
lookRule.ts (stands on top of every file: what may be said from the file, what must be looked up) · bdMap.ts (8 divisions, 64 districts) · bdOffices.ts (which office, websites, helplines) · bdMarkets.ts · worldGuide.ts · index.ts (which file fits a question: placeTopic, placeHint).
## Wired
Typed chat: App.tsx (next to canDoHint) and clientApi.ts (Google Search for such questions). Step voice: usePremiumVoice.ts. Live voice and mind: read_rose_guide topics bd_map, bd_offices, bd_markets, world_guide (guideOnDemand.ts). Meaning search: roseBrainFiles.ts (goes up when the admin opens ROSE). Mind: mindLessonsPlaces.ts.
## Facts
Checked that day: districts, 13 city corporations, 10+ helplines, 16135, BMET, VFS, emergency numbers abroad. Not in the files on purpose: fees, hours, road numbers, days.
Look again: every 6 months (helplines, divisions, passport rule).
## Test
npx vitest run src/utils/roseFiles/places (22 cases). One test of mindLessons.test.ts ("each kind of user") failed before this work too.
## Undo
Take the lines with "places" out of the six files.
## Left
- [ ] his own test by voice and by typing
