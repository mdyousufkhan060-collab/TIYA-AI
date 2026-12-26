import subprocess,re
s=open('mix.py').read()
j=open('v4.js').read();taps=sorted({float(x) for x in re.findall(r'tap:([\d.]+)',j)}|{19.8,41.75,87.65,100.4})
sw=[1.35,3.35,5.8,12.5,13.3,16.25,20.4,27.5,36.95,40.85,52.45,54.05,56.2,63.5,73.8,76.08,79.2,81.7,87.75,88.92,90.42,91.55,96.7]
ty=[52.95,76.5]
E=[(t,'click',.9) for t in taps]+[(max(0,t-.05),'whoosh_soft' if i%2 else 'swish',.3) for i,t in enumerate(sw)]+[(t,'typing',.33) for t in ty]
E+=[(.05,'notify',.6),(.5,'notify',.45),(1.5,'right',.45),(2.05,'suspense',.35),(4.2,'pop',.7),(8.95,'pop',.4),(10.2,'pop',.4),(21.7,'pop',.35),(22.45,'pop',.35),(22.88,'pop',.35),(23.45,'pop',.35),(24.4,'coin',.4),(25.35,'pop',.35),(28.15,'bubble',.4),(33.0,'right',.4),(34.4,'success',.45),(37.3,'suspense',.35),(39.7,'pop',.5),(42.0,'bubble',.4),(49.3,'pop',.4),(50.3,'pop',.4),(54.12,'level_up',.4),(57.6,'pop',.4),(59.15,'pop',.45),(60.95,'pop',.45),(62.15,'pop',.45),(65.2,'bubble',.4),(66.25,'suspense',.3),(67.5,'pop',.45),(69.4,'coin',.4),(72.98,'success',.45),(75.4,'right',.45),(77.95,'ta_da',.3),(82.0,'pop',.4),(83.15,'pop',.4),(85.3,'pop',.45),(85.85,'bubble',.45),(90.8,'success',.45),(91.7,'right',.4),(93.8,'pop',.5),(95.3,'pop',.5),(95.95,'pop',.5),(98.05,'sparkle',.4),(98.95,'pop',.5)]
E+=[(30.7+i*.18,'pop',.25) for i in range(8)]
a=s.index("names=sorted");s="import subprocess\nS='/home/claude/tiya-ai/public/edit/sfx/';M='/home/claude/tiya-ai/public/edit/music/'\nE="+repr(E)+"\n"+s[a:]
s=re.sub(r"'/mnt/user-data/uploads/[^']+'","'voice.mp3'",s).replace("'-stream_loop','2'","'-stream_loop','5'").replace('63.4','102.3').replace('st=61.6','st=100.3')
exec(s)
