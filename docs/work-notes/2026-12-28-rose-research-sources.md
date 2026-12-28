# ROSE looks in real sources (owner Dec 28 2026 14:53)

Asked: which apps does ROSE need for research; connect them; a place like Claude's connectors in the main admin.

## Live
- Function rose-research (signed-in only, 40 a day each, owner 200, 30 a minute per address). Sources in _shared/researchSources.ts: web (Parallel free search MCP, then Exa; ONLY for admins, their free line is for personal use), wikipedia bn+en, papers (arXiv, Crossref), health (Europe PMC), code (GitHub, Stack Overflow, Context7), trends (Google Trends BD), money (ExchangeRate-API, World Bank), books (Open Library). Fixed addresses, no key, no cost.
- Tables rose_connectors (is_on, uses, last_ok, last_error; server only) and research_days (server only).
- src/lib/roseResearch.ts: tool look_in_sources (live voice, step voice, typed chat), researchIfAsked for typed "রিসার্চ / গবেষণা / উইকিপিডিয়া". The answer is written by Google's free model on the person's own key, only from the sources; up to three links in the chat.
- shopIntent.ts: a question with নিয়ম / আইন / ভ্যাট / গবেষণা / বাংলাদেশে is not taken for his shop (it answered only "ঠিক আছে।").

## Tested on his PC (typed) Dec 28 15:33
VAT rules (NBR June 2026 order, 3 links), dollar rate + Google Trends, tea studies. Health gave HTTP 503 once → now tried once more. Wikipedia, papers, code, books: addresses answered from the server, not yet asked through ROSE. Voice: not yet tried.

## Waiting for his OK
CONNECTORS page: ADMIN › Team & app (mockup ROSE-Connectors-Design.jpg): switches for the sources; MY APPS with CONNECT: Gmail, Calendar, Drive, YouTube (one Google sign-in; Google shows a warning until the app is verified), Notion (its own MCP sign-in); ADD CONNECTOR (any MCP link).

## Undo
Take buildResearchTool() out of the tool lists and the two researchIfAsked lines.
