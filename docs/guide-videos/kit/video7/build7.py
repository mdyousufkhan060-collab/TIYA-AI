s=open('film.js').read()
a=s.index('const CAP=');b=s.index('function words(');s=s[:a]+s[b:]
a=s.index('// ---------- list of pages');b=s.index('function stamp(');s=s[:a]+s[b:]
s=s.replace('PX=140,PY=470,S=800/390,VH=1450/S;','PX=140,PY=452,S=800/390,VH=1400/S;')
v=open('v1.js').read();lib=v[:v.index('const N0=')]
lib='\n'.join(l for l in lib.split('\n') if not l.startswith(('const CAP=','const STEP=')))
lib=lib.replace('x.globalAlpha=.09*q*f','x.globalAlpha=.06*q*f').replace('END=138.6','END=112.2').replace("if(t<5.6||t>129.1)return;","if(t<STEP[0][0]||t>STEP[STEP.length-1][3])return;")
lib=lib.replace(" if(o.nav){"," if(o.form){VW.y0+=56/c.z;VW.y1-=50/c.z}\n if(o.nav){")
i=v.index('function screen(t)');j=v.index('function hook(t)');scr=v[i:j]
i=v.index('function end(t)');j=v.index('function draw(t)');end=v[i:j]
for x,y in(('a=132.05','a=106.65'),('132.4','106.90'),('133.7,','107.98,'),('133.85','108.13'),('135.0,','108.80,'),('135.4,','109.25,'),('tap:136.4','tap:110.25'),('135.2,','109.00,')):
    assert x in end,x;end=end.replace(x,y)
open('film_v7.js','w').write(s+lib+scr+end+open('v7.js').read())
