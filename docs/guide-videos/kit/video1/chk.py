import re
s=open('shoot1.py').read().replace("begin(r,i,f)'","{window.LOG=[];return begin(r,i,f)}'")
s=s.split("    if sys.argv[1]=='sheet':")[0]+"    r=g.evaluate('()=>{for(let t=0;t<138;t+=.1){draw(t)};return LOG}');seen=set()\n    for e in r:\n        k=str(e[1])+e[3]\n        if k not in seen: seen.add(k);print(e)\n    print(len(r))\n"
open('chk1.py','w').write(s)
