# GitHub deploy for Supabase edge functions (Dec 20 2026)
- What: `.github/workflows/deploy-functions.yml` deploys every name in `supabase/deploy-list.txt` when that file changes on main (`--use-api --yes`).
- Secret: SUPABASE_ACCESS_TOKEN in TIYA-AI repo (owner set it; legacy token "github-deploy-2", 90 days, expires ~Mar 20 2027). The scoped token "github-deploy" failed with "Missing edge_functions_write".
- First real deploy 13:28 UTC: fb-webhook v31→v32, rose-chat v49→v50 (Messenger one-reply fix + 16-line memory; website chat duplicate guard).
- How to deploy again: edit deploy-list.txt (add a comment line or a function name) and push; check Actions › deploy-functions.
- Undo: redeploy the previous commit of the function the same way.
- Renew the token before it expires (owner makes a new one, updates the secret).
