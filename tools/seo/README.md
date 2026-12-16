# Bangla blog builder (MY ROSE BD)
`python3 tools/seo/mkblog.py posts.json` — builds public/seo/blog-<slug>.html in the same design as the other guides
(Article + FAQPage schema, author MD YOUSUF KHAN), adds it to the top of blog.html and to public/sitemap.xml.
posts.json = list of {slug,title,h1,desc,lead,card,rel[],body(html),faq[[q,a]]}. See example-posts.json.
Rules: simple Bangla, Bangla digits, no invented prices/numbers, no owner's private stories, related links only to slugs that exist.
After pushing: ping IndexNow via Supabase net.http_post (key 33d6a7f656a7e2c3f9595af9817c0cf6).

Checks built in: title <= 60 characters (keep " | MY ROSE BD" at the end), description 70-160 characters, one H1. Every <img> needs alt text.
