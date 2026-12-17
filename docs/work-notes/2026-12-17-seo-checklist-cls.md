# SEO checklist pass + layout shift fix (Dec 17 2026, owner's 19-point list)

Audit (live, Chrome fetch + DOM parse) of all 35 sitemap pages + /demos + shop pages (iyabd.com: home, about,
category, products, 404). Already OK: titles/descriptions (≤60/≤160), canonical, one H1, all <img> have alt,
product/category Product+BreadcrumbList schema, 404 returns 404+noindex, no orphan pages (every sitemap page is
linked), redirects one hop (http→https→www is Vercel's), no internal links to non-www.

## Fixed
- Home (`public/home-new/index.html`): Organization + WebSite JSON-LD in the HTML (was only FAQ added by JS).
- `/demos/`: canonical + CollectionPage + BreadcrumbList; added to `public/sitemap.xml` (was missing).
- `/mall`: canonical + BreadcrumbList; the "সব ডেমো দোকান" heading is now the page H1 (same look).
- `/developers` removed from the sitemap (it is the app shell with canonical "/").
- `delete-account.html` canonical; `policies.html` real title/description.
- BreadcrumbList on about, faq, blog, 5 blog posts (`public/seo/*.html`), shops-live (`api/_shops_live.js`),
  every shop's /about (`api/_about_seo.js`); new blog posts get it from `tools/seo/mkblog.py`.
- robots.txt (`public/robots.txt`, shops: `api/robots.js`): Googlebot + AI bots (GPTBot, OAI-SearchBot, ChatGPT-User,
  ClaudeBot, Claude-User, Claude-SearchBot, PerplexityBot, Google-Extended, Applebot(-Extended), Amazonbot,
  DuckAssistBot, meta-externalagent, CCBot, Bingbot) allowed by name; /app (site) and /admin (shops) stay closed.
- Layout shift: shadsodai CLS 0.948 on phones. Cause: the quick server page had no `look2` class (search box 76→43 px,
  logo), empty bottom bar grew 48→118 px, empty footer pushed. `public/demos/store.html`: `<body class="look2">`,
  CSS `footer:has(> #foot:empty), nav.bottom:empty { display:none }`.

## Not ours to do here
Directory submissions (owner's accounts), Google Search Console (owner property; sitemaps already listed in robots).

## Undo
git revert this commit.
