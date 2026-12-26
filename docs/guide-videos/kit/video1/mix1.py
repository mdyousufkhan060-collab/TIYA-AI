import subprocess,re
s=open('mix.py').read()
j=open('v1.js').read();
taps=sorted({float(x) for x in re.findall(r'tap:([\d.]+)',j)}|{119.55})
sw=[.05,3.3,5.5,7.62,9.78,13.95,16.68,26.72,28.68,34.3,36.72,38.3,62.7,108.62,110.3,112.95,123.4,124.72,126.95,129.1,132.05]
ty=[17.55,18.75,61.65,74.1,76.2,85.0,92.0,93.0,98.45,100.15]
E=[(t,'click',.9) for t in taps]+[(max(0,t-.05),'whoosh_soft' if i%2 else 'swish',.3) for i,t in enumerate(sw)]+[(t,'typing',.33) for t in ty]
E+=[(.15+i*.21,'pop',.45) for i in range(8)]+[(3.55+i*.28,'pop',.5) for i in range(5)]
E+=[(10.55,'success',.45),(20.56,'right',.45),(94.76,'right',.45),(107.96,'right',.45),(122.92,'right',.45),(29.35,'sparkle',.4),(43.35,'pop',.5),(45.55,'pop',.5),(51.45,'pop',.5),(42.6,'bubble',.4),(44.75,'bubble',.4),(50.75,'bubble',.4),(88.6,'bubble',.4),(62.82,'notify',.4),(101.45,'notify',.5),(108.72,'pop',.6),(127.75,'ta_da',.3),(133.75,'sparkle',.4),(135.05,'pop',.5)]
a=s.index("names=sorted");s="import subprocess\nS='/home/claude/tiya-ai/public/edit/sfx/';M='/home/claude/tiya-ai/public/edit/music/'\nE="+repr(E)+"\n"+s[a:]
s=re.sub(r"'/mnt/user-data/uploads/[^']+'","'voice.mp3'",s).replace("'-stream_loop','2'","'-stream_loop','5'").replace('63.4','138.6').replace('st=61.6','st=136.6')
exec(s)
