import subprocess,re
s=open('mix.py').read()
j=open('v2.js').read();
taps=sorted({float(x) for x in re.findall(r'tap:([\d.]+)',j)}|{86.97,115.6})
sw=[.05,3.2,5.95,9.05,10.68,11.6,18.42,28.1,32.2,35.17,53.2,57.87,61.58,68.36,73.7,77.78,82.65,88.65,91.95,101.35,105.65,108.55,111.65]
ty=[26.35,28.6,40.35,43.9,47.4,54.95,63.3,64.5,65.55,74.05,75.2,80.95]
E=[(t,'click',.9) for t in taps]+[(max(0,t-.05),'whoosh_soft' if i%2 else 'swish',.3) for i,t in enumerate(sw)]+[(t,'typing',.33) for t in ty]
E+=[(.3+i*.28,'pop',.45) for i in range(7)]+[(t,'pop',.55) for t in (3.7,4.25,4.8,5.25,102.15,102.95,103.4,104.05)]+[(6.25+i*.2,'pop',.35) for i in range(5)]+[(109.9+i*.17,'pop',.4) for i in range(6)]
E+=[(t,'bubble',.4) for t in (15.45,24.05,45.05,71.8,75.15,78.05)]+[(7.4,'level_up',.35),(22.2,'camera',.5),(49.4,'coin',.45),(56.75,'notify',.4),(57.25,'notify',.35),(60.32,'success',.4),(81.3,'sparkle',.4),(88.22,'right',.5),(89.3,'ta_da',.32),(95.05,'suspense',.0),(111.0,'right',.45),(113.0,'sparkle',.4),(114.25,'pop',.5)]
E=[e for e in E if e[2]>0]
a=s.index("names=sorted");s="import subprocess\nS='/home/claude/tiya-ai/public/edit/sfx/';M='/home/claude/tiya-ai/public/edit/music/'\nE="+repr(E)+"\n"+s[a:]
s=re.sub(r"'/mnt/user-data/uploads/[^']+'","'voice.mp3'",s).replace("'-stream_loop','2'","'-stream_loop','5'").replace('63.4','117.6').replace('st=61.6','st=115.6')
exec(s)
