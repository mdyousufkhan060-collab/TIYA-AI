import subprocess,re
s=open('mix.py').read()
j=open('v5.js').read();taps=sorted({float(x) for x in re.findall(r'tap:([\d.]+)',j)}|{46.3,46.95,47.8,63.95,64.35,28.35,101.6})
sw=[3.35,5.25,7.75,17.25,22.45,31.35,43.0,45.5,48.1,56.15,59.4,63.5,68.0,71.95,75.25,79.65,81.8,85.35,89.3,93.0,95.45,97.95]
ty=[9.7,10.6,12.55,13.1,29.2,30.45,56.3,56.95,57.65,.2,.8,1.4,2.0]
E=[(t,'click',.9) for t in taps]+[(max(0,t-.05),'whoosh_soft' if i%2 else 'swish',.3) for i,t in enumerate(sw)]+[(t,'typing',.33) for t in ty]
E+=[(2.35,'pop',.55),(4.02,'success',.5),(14.0,'pop',.45),(15.55,'bubble',.4),(17.75,'pop',.4),(22.05,'right',.45),(23.5,'pop',.35),(24.3,'pop',.35),(24.95,'pop',.35),(27.7,'bubble',.45),(28.45,'sparkle',.4),(31.65,'bubble',.4),(34.0,'suspense',.4),(39.85,'success',.5),(41.62,'pop',.7),(43.2,'level_up',.4),(51.7,'success',.5),(52.2,'pop',.5),(53.1,'pop',.5),(54.0,'pop',.5),(54.6,'right',.45),(58.2,'pop',.45),(59.55,'pop',.45),(59.95,'pop',.45),(60.5,'notify',.4),(68.45,'typing',.4),(69.2,'typing',.35),(69.75,'swish',.45),(70.2,'swish',.4),(70.55,'swish',.4),(70.9,'swish',.4),(71.2,'swish',.4),(78.6,'pop',.4),(80.1,'bubble',.4),(82.1,'pop',.4),(82.95,'pop',.4),(83.45,'pop',.4),(86.05,'pop',.6),(87.4,'swish',.45),(88.44,'ta_da',.4),(92.12,'notify',.5),(94.25,'coin',.5),(94.8,'coin',.45),(95.9,'pop',.4),(96.2,'pop',.4),(96.5,'pop',.4),(99.33,'sparkle',.4),(100.15,'pop',.5)]
a=s.index("names=sorted");s="import subprocess\nS='/home/claude/tiya-ai/public/edit/sfx/';M='/home/claude/tiya-ai/public/edit/music/'\nE="+repr(E)+"\n"+s[a:]
s=re.sub(r"'/mnt/user-data/uploads/[^']+'","'voice.mp3'",s).replace("'-stream_loop','2'","'-stream_loop','5'").replace('63.4','103.5').replace('st=61.6','st=101.5')
exec(s)
