import re
s=open('film.js').read()
a=s.index('const CAP=');b=s.index('function words(');s=s[:a]+'/*CAP*/\n'+s[b:]
a=s.index('// ---------- list of pages');b=s.index('function stamp(');s=s[:a]+s[b:]
s=s.replace('PX=140,PY=470,S=800/390,VH=1450/S;','PX=140,PY=452,S=800/390,VH=1400/S;')
open('film_v1.js','w').write(s+open('v1.js').read())
