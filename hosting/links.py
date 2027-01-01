import os, sys
# what stays on the live site (too big for a trial package); server.mjs sends people there
AWAY = ['apk', 'models', 'ad', 'avatars', 'edit/music', 'edit/tv', 'edit/vendor', 'edit/video', 'edit/fonts']
# the demo shops know our own addresses by name: the trial address is one more. Such a file is written anew, dist/ itself is never touched
OLD, NEW = rb'\.vercel\.app$', rb'\.(?:vercel\.app|hostingersite\.com)$'
src, out = sys.argv[1:3]
for d, _, fs in os.walk(src):
    r = os.path.relpath(d, src)
    if any(r == a or r.startswith(a + '/') for a in AWAY): continue
    os.makedirs(os.path.join(out, r), exist_ok=True)
    for f in fs:
        a, b = os.path.join(d, f), os.path.join(out, r, f)
        text = open(a, 'rb').read() if f.endswith(('.js', '.html')) else b''
        if OLD in text:
            with open(b, 'wb') as w: w.write(text.replace(OLD, NEW))
        else: os.link(a, b)
