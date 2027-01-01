# CLAUDE.md — ROSE web (TIYA-AI · myrosebd.com)

Rules from the owner, MD YOUSUF KHAN. Read this and `LOCKED.md` before any change.

## 1. Never break what works
- Read `LOCKED.md` first. A locked part changes only when the owner asks for that exact part.
- Change only what was asked. No "while I'm here" refactors, renames, reformatting or layout changes.
- Every new feature goes in its own file. Wire it in with the smallest possible edit to the existing file.
- ROSE knowledge: one file per topic/job under `src/utils/roseFiles/`.
- When a part is finished and the owner is happy, add a line to `LOCKED.md` (date, what, files) and a short code note.

## 2. Think before coding
- Say what will change and which files are touched before editing.
- If the request is unclear or two readings are possible, ask. Do not guess on anything hard to undo.
- Prefer the simplest change that does the job. No speculative abstractions or extra options nobody asked for.

- (Owner, Dec 28 2026) Every section has its own notebook in `docs/work-notes/sections/`. Before working on a section, open its file and tell him first what is left there; after the work, tick and add.

## 3. UI rules
- Show a mockup first for any UI change; build only after the owner says OK.
- All UI labels in English, compact, the same bar design everywhere (numbered bars, logo tile, name, tag, ›).
- Before adding a button, check that one doesn't already exist (ROSE settings, shop admin, main admin). No duplicates.
- Fewest buttons and steps possible; automatic where it can be.
- Every page that opens another page has a back that returns to the exact page it came from (on-screen and phone back).
- Developer names are always written in capitals: MD YOUSUF KHAN, MD IMTIAZ KHAN.
- Header: ☰ far left, then logo, then company name, extra buttons on the right.

## 4. ROSE behaviour
- ROSE replies to users in Bangla; she acts by understanding, not by fixed keyword scripts.
- Free Gemini key users get the same abilities as paid users.
- Business mode (automatic replies to customers) is a separate system and never mixes with Personal / Student (voice only).
- Business jobs are split by lane, never all on ROSE: MIRA = writing and customer replies, ARIN = orders, courier, ads, ZAYAN = video and social, NAIRA = checking and reports, ROSE = leader who hands work out (`src/lib/agentBrains/`).
- Answers about a shop come only from that shop's real data (products, prices, stock, policies). Never invent prices.

## 5. Safety
- Never print, commit or store API keys, passwords, OTPs or tokens. Owner-only secrets are set by the owner in Supabase.
- ROSE never types passwords and never logs into accounts with passwords.
- Messages, posts and comments are sent only after the user's yes to the exact text. No mass commenting.
- No spending without the owner's YES; ads are created PAUSED.
- Supabase deletes need the owner's confirmation. Never delete old projects, DNS records or files.
- Every new feature is safe from the start (owner, Dec 13 2026): before saying done, check who can read and change it (RLS, function grants, owner-only fields guarded, public functions keyed or limited) and log the job in ROSE-Work-List.

## 6. Verify before saying done
- (owner, Dec 29 2026 22:34) Vercel allows 100 website builds a day and every push to `main` is one. When only functions, notes or lists changed: `git push origin HEAD:server` (no website build; functions deploy from there too). They go to `main` together with the next website change.
- **TWO PLACES (owner, Jan 2 2027 00:20):** the website runs on Vercel AND on Hostinger (three customer shops). Every website change goes to both, else it is not done. Steps: `docs/work-notes/sections/13-hostinger.md`.
- Run the build (`npm run build`) and fix every error before pushing.
- After push, check the Vercel deploy state and the live file/page.
- Report exactly what changed, in Bangla, short (the owner reads on a phone).
