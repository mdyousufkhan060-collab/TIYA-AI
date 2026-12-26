import subprocess,re
s=open('mix.py').read()
j=open('v3.js').read();taps=sorted({float(x) for x in re.findall(r'tap:([\d.]+)',j)}|{22.2,55.3,98.3})
sw=[.05,2.25,5.5,7.0,9.06,12.55,20.85,32.9,36.12,43.95,54.85,59.2,71.62,73.1,81.5,85.85,87.2,89.75,94.3]
ty=[13.95,18.4,46.35,48.15,53.7,82.5,82.95,83.35]
E=[(t,'click',.9) for t in taps]+[(max(0,t-.05),'whoosh_soft' if i%2 else 'swish',.3) for i,t in enumerate(sw)]+[(t,'typing',.33) for t in ty]
E+=[(.35+i*.14,'pop',.35) for i in range(7)]+[(2.6+i*.32,'click',.35) for i in range(6)]+[(4.75,'swish',.6),(4.92,'swish',.6),(5.65,'pop',.6),(16.4,'pop',.4),(16.7,'pop',.35),(17.0,'pop',.3),(19.0,'pop',.45),(23.7,'right',.4),(25.4,'right',.4),(27.75,'right',.4),(30.1,'pop',.6),(31.6,'notify',.4),(34.4,'bubble',.4),(35.1,'bubble',.35),(36.35,'success',.45),(41.5,'notify',.35),(49.3,'coin',.5),(62.12,'ta_da',.4),(62.12,'right',.45),(65.3,'bubble',.4),(71.2,'sparkle',.45),(72.0,'success',.4),(73.3,'notify',.4),(78.18,'pop',.5),(78.92,'pop',.5),(79.55,'pop',.5),(84.09,'pop',.45),(84.74,'pop',.45),(85.15,'pop',.45),(87.7,'level_up',.35),(88.72,'notify',.45),(88.95,'notify',.4),(89.2,'notify',.4),(89.95,'pop',.5),(92.72,'pop',.6),(93.45,'right',.4),(95.75,'sparkle',.4),(96.75,'pop',.5)]
E+=[(59.7+i*.3,'pop',.28) for i in range(7)]
a=s.index("names=sorted");s="import subprocess\nS='/home/claude/tiya-ai/public/edit/sfx/';M='/home/claude/tiya-ai/public/edit/music/'\nE="+repr(E)+"\n"+s[a:]
s=re.sub(r"'/mnt/user-data/uploads/[^']+'","'voice.mp3'",s).replace("'-stream_loop','2'","'-stream_loop','5'").replace('63.4','100.4').replace('st=61.6','st=98.4')
exec(s)
