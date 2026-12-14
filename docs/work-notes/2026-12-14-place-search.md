# Place / viral-spot search (Dec 14 2026)
What: ROSE answers "where is X / where to get X" (e.g. "পূর্বাচলে কোথায় হাঁসের মাংস বিক্রি হয়") with a live Google Search.
Files: src/lib/placeSearch.ts (new: PLACE_Q, buildPlaceSearchTool, runPlaceSearch); src/lib/clientApi.ts (+import, find_place in both voice tool lists, handler, chat `needsSearch || PLACE_Q`).
How: Gemini generateContent with tools [{google_search:{}}], the user's own key from Settings › CONNECTIONS (free key works). Up to 4 real places, Bangla; offers Google Maps.
Test: voice or chat "পূর্বাচলে কোথায় হাঁসের মাংস বিক্রি হয়" → places named. "সেটিংস কোথায়" must NOT search.
Undo: remove the import/tool/handler lines in clientApi.ts and delete placeSearch.ts.
Security: no key leaves the phone except to Google; nothing stored.
