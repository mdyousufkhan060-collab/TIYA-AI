# Gmail "OPEN ADMIN" link slow (Dec 24 2026)
Measured on the owner's laptop (built-in browser, /app?open=store): website files 38 JS done in 0.8 s; database answers in ~40 ms
once connected; but the first 8 startup requests (prices, plans, knowledge, stores) took ~2 s because the line to Supabase
was opened only when the first request went out, and on a slow phone the admin cover gave up after 8 s and showed ROSE home.
Fix: index.html preconnect to the Supabase host (line opens while the page loads); App.tsx admin cover waits up to 20 s
(it still closes 1.2 s after the admin opens). Not tested signed-in (no login in that browser). Next idea if still slow:
skip ROSE-only startup requests (prices/knowledge) while opening the admin.
