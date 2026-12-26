s=open('film.js').read()
a=s.index('const CAP=');b=s.index('function words(');s=s[:a]+s[b:]
a=s.index('// ---------- list of pages');b=s.index('function stamp(');s=s[:a]+s[b:]
s=s.replace('PX=140,PY=470,S=800/390,VH=1450/S;','PX=140,PY=452,S=800/390,VH=1400/S;')
v=open('v1.js').read();lib=v[:v.index('const N0=')]
lib='\n'.join(l for l in lib.split('\n') if not l.startswith(('const CAP=','const STEP=')))
lib=lib.replace('x.globalAlpha=.09*q*f','x.globalAlpha=.06*q*f').replace('END=138.6','END=103.5').replace("if(t<5.6||t>129.1)return;","if(t<STEP[0][0]||t>STEP[STEP.length-1][3])return;")
lib=lib.replace(" if(o.nav){"," if(o.form){VW.y0+=56/c.z;VW.y1-=50/c.z}\n if(o.nav){")
i=v.index('function screen(t)');j=v.index('function hook(t)');scr=v[i:j]
i=v.index('function end(t)');j=v.index('function draw(t)');end=v[i:j]
for x,y in(('a=132.05','a=98.0'),('132.4','98.25'),('133.7,','99.33,'),('133.85','99.48'),('135.0,','100.15,'),('135.4,','100.6,'),('tap:136.4','tap:101.6'),('135.2,','100.35,')):
    assert x in end,x;end=end.replace(x,y)
open('film_v5.js','w').write(s+lib+scr+end+open('v5.js').read())
