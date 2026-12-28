-- Dec 29 2026 00:40 (owner: "সবগুলো লক চেক করো"): tables that hold keys had no open rule (nobody could read a row), now the door itself is taken away too.
revoke all on public.store_sms, public.store_tracking_secrets, public.site_tracking_secrets, public.fb_ads, public.fb_pages, public.user_domain_tokens, public._img_check from anon, authenticated;
