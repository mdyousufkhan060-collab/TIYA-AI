# 3.5 Privacy controls on one page (Dec 19 2026)
Owner OK on privacy_mockup.png (the two NEW ideas not built).
- New `src/components/settings/PrivacyList.tsx`: A What ROSE keeps (name, messages, memories, key) · B Key safety text ·
  C ROSE community switch (same RPCs community_me / community_set) · D Delete (clear this phone with a confirm + DeleteMyAccount).
- `DeveloperPrivacyPages.tsx`: PrivacyControlsPage main return → PrivacyList. Old subpages (stored_info, api_key_security,
  account_delete …) kept for voice commands.
Security: no new server code; community switch + account delete use the same existing RPC / edge function.
Undo: git revert.
