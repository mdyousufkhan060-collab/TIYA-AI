# Editor on the phone: Adjust with one slider (Dec 31 2026 14:50)
Asked with two recordings and two pictures (our Adjust page crossed out).
- `public/edit/js/looksheet.js` + `css/looksheet.css` (new, phone only): tabs Filters · Adjust · Video quality always together; Smart | Customize; one icon row; one slider; Reset, Apply to all. The sheet begins under the play bar.
- Wired in `filterpanel.js`; `filteradjust.js` and `paneladjust.js` only export what it needs. The computer is unchanged.
- A filter and an adjustment are two pieces on the timeline. Auto adjust, Color match, Color correction and Video quality work on the main clip under the white line. Apply to all on a piece = over the whole video.
- LUT, HSL, Curves, Color wheel stand at the end of the row. Save as preset is only on the computer now.
Tested in a phone-size browser. Undo: remove the phone() branches in filterpanel.js.
# Mind, exams 21-23
- Strong free minds needed 36-40 s at 14:15: `master` waits 7 s at most, and after one late answer all rest 15 minutes.
- "Who stays away": website sign-ins count too (admin_customers), and the number and names are counted in agentRead (`stayed_away_counted`). Exam 23: 21, equal to the database.
# Pulling the edge of a video (Dec 31 2026 14:55)
- `stripanchor.js`: the little pictures belong to the video, not to its left edge; they stand still while a handle is pulled (timeline.js, desktl.js). Reversed clips and speed curves keep the old way.
- While pulling, the big picture shows the place of the cut (phone). On the computer the video stays where it is too (`shiftL`), and afterwards the line stands on the cut.
- The white line lies over the chosen video (`looksheet.css`), handles 20 px.
- `freshedit.js` + `scripts/edit-version.mjs` (writes dist/edit/v.txt): an editor page that was open since before a change loads the new version (home page) or offers UPDATE (open project).
- Computer (looked at the other app on his laptop, Dec 31 14:40, with his yes): while an edge is pulled the big picture shows the cut and the line waits; square little pictures; Adjust pieces amber, effects plum. There a filter is only 3 s long; ours covers the clip, as he asked.
