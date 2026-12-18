# Meta wait voice + free-time-ending alerts (Dec 18 2026, 23:00)

1. lib/metaWaitVoice.ts → ConnectChannels.tsx: a shop owner taps the Messenger or Instagram card (not on yet) → ROSE says
   in her own words (think + ROSE_BRAIN, facts only) that it turns on by itself after Meta approval. Once per card per visit.
   WhatsApp is not included: shops' WhatsApp already works through the ROSE phone app (notification access), no Meta needed.
2. RPC admin_trials_ending(p_days) — admin only (is_admin(), revoked from anon/public): website trials + ROSE Business
   free months ending within p_days. hooks/useTrialEndAlerts.ts (wired in App.tsx next to useInboxVoice): once a day,
   20 s after opening, when ROSE is quiet, ROSE tells the owner whose free time ends and that he can extend it
   (Admin › Customers › Gmail › menu › GIVE). Non-admins get an error from the RPC → nothing happens.
Undo: revert the commit; drop function admin_trials_ending.
