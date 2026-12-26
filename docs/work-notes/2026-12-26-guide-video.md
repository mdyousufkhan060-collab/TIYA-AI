# MIRA gives our YouTube guide when someone asks "how is it done" (Dec 26 2026 10:32)
_shared/guideVideo.ts (joined in _shared/ourMira.ts): short answer first, then https://youtu.be/HijXMSiW4EA, opened at the right minute for one topic (chapters in the file). Not for price / design questions, not twice in one chat.
New video: change V and PARTS. Test: _mira_test. Undo: remove GUIDE_VIDEO from ourMira.ts, deploy fb-webhook and mira-draft.

## 16:54: seven short videos (owner)
- SHORT_GUIDES in guideVideo.ts: video id, the time from which MIRA may give it (15 min after YouTube makes it public), what people ask, what it shows. guideVideo(now) is asked on every message, so each video starts by itself on its day; before that the 10-minute video answers.
- Test with a made-up day: _mira_test('[{"k":"x","now":"2027-01-03T12:00:00+06:00","user":"CUSTOMER Customer WROTE NOW: ..."}]').
- Undo: empty SHORT_GUIDES, deploy fb-webhook.
