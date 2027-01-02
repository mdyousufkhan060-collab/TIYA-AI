# Database stuck, Jan 2 2027 06:53-08:35 (Dhaka)
Every shop and ROSE: "Loading", demo bar on real shops (the page's fallback when the database gives no answer). Supabase "Unhealthy", Data API 94% errors, simple selects timed out, timers "job startup timeout", no query running = the small free (NANO) machine itself was starved. No rise in visitors before it. Real cause NOT proven.
Fix: the owner pressed Settings > General > Restart project (RESTARTING 08:31, up 08:34:46). After: 8 shop addresses 200, 18 shops, 381 products, walls [], new shop ok.
Seen: cron.job_run_details 338,532 rows = 166 of 261 MB (old timer diary, never cleaned); 64 timers, 8 every minute. Supabase says "No backups" (free plan).
TO DO (wait for his word): 1) clean the timer diary older than 3 days + a daily cleaning timer (a delete: his yes) 2) a real shop must never show the demo bar when the database is away: show its last good copy or "back in a few minutes" 3) own backup of the database 4) alarm to him when the database is away.
Between 06:53 and 08:34 no order or Messenger message could be stored (business_messages: 0).
