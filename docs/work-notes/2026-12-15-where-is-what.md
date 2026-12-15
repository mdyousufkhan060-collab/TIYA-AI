# ROSE knows where each button is — per user type (Dec 15 2026, owner)

- New `src/utils/roseFiles/whereIsWhat.ts`: WHERE_PERSONAL, WHERE_STUDENT (study help: sums → Scan & learn; handwriting →
  photo with Scan & learn, then size / spacing / slant / joining tips and daily practice), WHERE_BUSINESS (menu + the 5
  agents and their jobs), WHERE_ADMIN (admin panel + what every user type sees). `whereIsWhat(mode, isAdmin)` returns
  only that user's own map — Personal / Student / Business never get admin or other modes' bars.
- `roseGuides.ts`: WHERE_ASK words add the user's own map to ROSE's guide; admin gets WHERE_ADMIN; new guide topic
  `where_is_what` (guideOnDemand picks it up by itself).
- `scanLearn.ts`: where Scan & learn is now (Student menu; others by voice).
- Keep in step with docs/button-map.md after every menu change.

Test: Personal "অঙ্ক বুঝি না" → Scan & learn by voice; Student "হাতের লেখা সুন্দর করব কীভাবে" → photo with Study › Scan & learn;
Business "MIRA কী করে" → the agent lanes; Personal "admin panel কোথায়" → not told.
Undo: revert the commit.
