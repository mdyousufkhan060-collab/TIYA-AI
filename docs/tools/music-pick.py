# Free music from outside (Dec 25 2026 18:57): FreePD tracks, CC0 public domain (no permission, no credit needed), taken from the
# GitHub collection SoundSafari/CC0-1.0-Music, folder freepd.com. Cuts the best ~42 s on a bar line, evens the loudness, writes public/edit/music/<key>.mp3
# and prints the lines for tvmusic.js.   SRC=/folder/with/mp3 python3 music-pick.py an0.txt an1.txt      (an*.txt = tempo lines made by an.py)
import sys,os,re,json,subprocess,numpy as np,librosa
SRC=os.environ.get('SRC','/tmp/cc0/m'); OUT='/home/claude/tiya-ai/public/edit/music'
A={}
for f in sys.argv[1:]:
    for l in open(f):
        if l.startswith('{'): r=json.loads(l); A[r['n']]=r
# name | kind | flavour shown under it | divide the tempo by
L='''Bollywood Groove|World|India|2
Breaking Bollywood|World|India|1
Shenzhen Nightlife|World|China|1
Coy Koi|World|East Asia|2
Cumbish|World|Latin America|1
Del Rio Bravo|World|Mexico|1
Night in Venice|World|Italy|1
Village Tarantella|World|Italy|1
Baltic Levity|World|Balkan|1
USSR|World|Russia|1
Ambient Bongos|World|Africa|1
Nomadic Sunset|World|Desert|1
Dancing at the Inn|World|Old Europe|1
Hillbilly Swing|World|USA country|1
Still Pickin|World|USA banjo|1
Sunny Rasta|Reggae|Jamaica|1
Horns|Reggae|Jamaica|1
Sunday Dub|Reggae|Jamaica|1
Pina Colada|Reggae|Beach|1
Funkeriffic|Funk||1
Funky Energy Loop|Funk||1
Funshine|Funk||1
Wakka Wakka|Funk||1
Hold on a Sec|Funk||1
Downtown Boogie|Funk||1
City Sunshine|Hip hop||1
Beat One|Hip hop||1
Beat Thee|Hip hop||1
Patron Saint of Heists|Hip hop||1
3 am West End|Hip hop|Night city|1
Backbeat|Hip hop||1
Blippy Trance|Dance||1
Limit 70|Dance||1
Energizing|Dance||1
Pump up your Graduation|Dance||1
Fireworks|Dance||1
Arpent|Dance||1
Take the Ride|Dance||1
Soundtrack From the Starcourt Mall|Dance|1980s|1
City Run|Dance||1
Favorite|Dance||1
Advertime|Business|Advert|1
Inspiration|Business||1
Elevate Inspirate|Business||1
Happy Whistling Ukulele|Happy|Whistle|1
Celebration|Happy||1
Pickled Pink|Happy||1
Bit Bit Loop|Happy|Old video games|1
Martini Sunset|Jazz|Lounge|1
Compy Jazz|Jazz||1
Flutey Jazz|Jazz|Flute|1
Lovely Piano Song|Love|Piano|1
Romantic Inspiration|Love||1
Shining Stars|Calm||1
Study and Relax|Calm||2
Screen Saver|Calm||1
Epic Blockbuster 2|Cinema|Film trailer|1
Emotional Blockbuster 2|Cinema|Film|2
Heroic Adventure|Cinema|Hero film|1
Rulers of Our Lands|Cinema|History film|1
Action Strike|Cinema|Action film|1
Hit n Smash|Strong||1
Uberpunch|Strong||1
New Hero in Town|Strong||1
We Wish You a Merry Christmas|Season|Christmas|1
Deck the Halls|Season|Christmas|1'''.split('\n')
for row in L:
    n,kind,fl,dv=row.split('|'); r=A[n]; bpm=r['bpm']/int(dv); rb=round(bpm*2)/2; bpm=rb if abs(bpm-rb)<.045 else bpm; b=60/bpm; src=f'{SRC}/{n}.mp3'
    y,sr=librosa.load(src,sr=22050,duration=170); o=librosa.onset.onset_strength(y=y,sr=sr,hop_length=256,fmax=200,n_mels=16); fr=sr/256
    off=r['off']%b; ph=[]
    for k in range(4): t=np.arange(off+k*b,len(o)/fr-1,4*b); ph.append(o[(t*fr+.5).astype(int)].mean())
    off+=int(np.argmax(ph))*b; T=len(y)/sr; rms=librosa.feature.rms(y=y,frame_length=4096,hop_length=1024)[0]; q=sr/1024; m=lambda a,z:float(rms[int(max(0,a)*q):max(int(max(0,a)*q)+1,int(z*q))].mean())
    bars=max(4,int(min(42,T-off-1)//(4*b))); ln=bars*4*b; best=(-9,off); t=off
    while t+min(ln,30)<=T-1:
        g=m(t,t+14)+.4*m(t+14,t+28); jump=min(1,max(0,m(t,t+3)-m(t-3,t))/(m(t,t+3)+1e-6)) if t>3 else .25; s=g*(1+.45*jump)-(.02*t/60)*g
        if s>best[0]: best=(s,t)
        t+=4*4*b if 4*4*b<9 else 2*4*b
    t=best[1]; ln=min(ln,T-t-.05); key=re.sub(r'[^a-z0-9]+','_',n.lower()).strip('_'); key={'soundtrack_from_the_starcourt_mall':'starcourt_mall','we_wish_you_a_merry_christmas':'merry_christmas','3_am_west_end':'west_end_3am'}.get(key,key)
    v=subprocess.run(['ffmpeg','-hide_banner','-ss',f'{t:.4f}','-t',f'{ln:.3f}','-i',src,'-af','loudnorm=I=-14:TP=-1.5:print_format=json','-f','null','-'],capture_output=True,text=True).stderr; I=float(re.search(r'"input_i" : "([-\d.]+)"',v)[1]); tp=float(re.search(r'"input_tp" : "([-\d.]+)"',v)[1]); gain=min(-14-I,8)
    subprocess.run(['ffmpeg','-v','error','-y','-ss',f'{t:.4f}','-t',f'{ln:.3f}','-i',src,'-map_metadata','-1','-map','0:a','-af',f'volume={gain:.2f}dB,alimiter=limit=0.89:level=0,afade=t=in:d=0.012,afade=t=out:st={ln-1.4:.3f}:d=1.4','-ar','44100','-ac','2','-b:a','128k',f'{OUT}/{key}.mp3'],check=True)
    print(f"  {key}: {{ n: {json.dumps(n)}, c: '{kind}',{f' f: {json.dumps(fl)},' if fl else ''} bpm: {round(bpm,2):g}, s: 0 }},",f'// from {t:.1f}s {ln:.0f}s gain {gain:.1f} tp {tp}',flush=True)
