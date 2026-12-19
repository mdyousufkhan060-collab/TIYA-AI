# 3.6 About & guide on one page (Dec 19 2026)
Owner OK on about_mockup.png.
- New `src/components/settings/AboutGuideList.tsx`: A Health check (n of 5 OK, FIX on yellow rows, RE-CHECK) ·
  B How to use (5 steps + How to set up videos) · C About ROSE (version, one line, developers in CAPITALS).
- `AboutLookPhonePages.tsx` AboutGuidePage: health check also runs on the main page; rows built by buildHealth();
  main return → AboutGuideList. Old texts fixed: "mobile-only" → phone and PC; tiya-ai.vercel.app → myrosebd.com.
Security: UI only (same key tests as before).
Undo: git revert.
