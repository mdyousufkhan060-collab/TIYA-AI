import subprocess
S='/home/claude/tiya-ai/public/edit/sfx/';M='/home/claude/tiya-ai/public/edit/music/'
taps=[8.92,10.2,15.22,17.0,19.85,21.42,24.25,25.6,29.05,32.1,33.9,34.92,43.9,45.5,46.02,49.1,60.2]
sw=[1.75,9.05,11.02,14.3,15.34,17.2,22.12,25.78,32.92,35.92,42.5,44.06,46.14,49.22,49.86,55.55]
E=[(t,'click',.9) for t in taps]+[(t-.05,'whoosh_soft' if i%2 else 'swish',.33) for i,t in enumerate(sw)]+[(.05,'boing',.35),(.35,'sparkle',.4),(2.65,'sparkle',.35),(11.55,'pop',.7),(11.85,'success',.45),(17.86,'typing',.4),(20.0,'pop',.6),(21.52,'right',.45),(22.2,'whoosh_deep',.45),(25.95,'pop',.7),(26.92,'pop',.7),(27.62,'pop',.7),(30.15,'typing',.4),(32.28,'success',.4),(35.05,'whoosh_fast',.45),(36.3,'bubble',.4),(37.6,'pop',.7),(41.35,'swish',.5),(41.5,'wrong',.3),(44.62,'typing',.4),(46.45,'pop',.5),(47.25,'pop',.5),(47.95,'pop',.5),(49.24,'level_up',.38),(51.62,'right',.4),(53.42,'right',.4),(55.75,'sparkle',.4),(57.2,'ta_da',.32),(58.75,'pop',.6)]
names=sorted({e[1] for e in E});ix={n:i+2 for i,n in enumerate(names)}
cmd=['ffmpeg','-y','-v','error','-i','/mnt/user-data/uploads/4a688c24-inworld-tts-2_md-yousuf-khan.mp3','-stream_loop','2','-i',M+'elevate_inspirate.mp3']
for n in names: cmd+=['-i',S+n+'.mp3']
f=[];cnt={n:sum(e[1]==n for e in E) for n in names}
for n in names: f.append(f"[{ix[n]}:a]aresample=48000,aformat=channel_layouts=stereo,atrim=0:1.6,afade=t=out:st=1.25:d=0.35,asplit={cnt[n]}"+''.join(f'[{n}{i}]' for i in range(cnt[n])))
k={n:0 for n in names};L=''
for j,(t,n,v) in enumerate(E): f.append(f"[{n}{k[n]}]volume={v},adelay={int(max(0,t)*1000)}:all=1[e{j}]");k[n]+=1;L+=f'[e{j}]'
f.append(f"{L}amix=inputs={len(E)}:normalize=0:duration=longest[fx]")
f.append("[0:a]aresample=48000,aformat=channel_layouts=stereo,highpass=f=70,apad=whole_dur=63.4,asplit[v][k]")
f.append("[1:a]aresample=48000,aformat=channel_layouts=stereo,atrim=0:63.4,volume=.30,afade=t=in:d=0.4,afade=t=out:st=61.6:d=1.8[m0];[m0][k]sidechaincompress=threshold=.03:ratio=5:attack=20:release=320[m]")
f.append("[v][m][fx]amix=inputs=3:normalize=0:duration=longest,atrim=0:63.4,loudnorm=I=-14:TP=-1.2:LRA=9,aresample=48000[o]")
subprocess.run(cmd+['-filter_complex',';'.join(f),'-map','[o]','-c:a','aac','-b:a','192k','mix.m4a'],check=True)
