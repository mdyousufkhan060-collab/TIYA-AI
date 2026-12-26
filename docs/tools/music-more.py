# Dec 26 2026 (owner's list: horror, sad, documentary, action, intro, cinema in Top / Standard / Extra). FreePD, CC0, from the GitHub collection
# SoundSafari/CC0-1.0-Music (folder freepd.com). Cuts up to 60 s, evens the loudness (-14), writes public/edit/music/<key>.mp3,
# js/musictier.js, music/SOURCES.json, and prints the tvmusic.js lines.   SRC=/folder/freepd.com python3 music-more.py
import os,re,json,subprocess,sys,numpy as np,librosa
from concurrent.futures import ProcessPoolExecutor
H='/home/claude/tiya-ai/public/edit/'; SRC=os.environ['SRC']; O=H+'music/'
NEW={1:{'Cinema':'Kings Trailer=Film trailer;Strength of the Titans=War drums;Honor Bound=Hero film;The Vikings=History film;The Britons=History film;Video Game Blockbuster=Adventure film;The Story=Film story;Blood Eagle=Battle film',
 'Horror':'Horror Suspense=Suspense;Dark Hallway=Scary house;Night Vigil=Dark night;Evil Incoming=Danger comes;Night in the Castle=Old castle;The Abyss=Deep and dark;Attic Secrets=Mystery',
 'Sad':'Relaxing Ballad=Soft and slow;Lonely Mountain=Lonely;Go On Without Me=Goodbye;Cold Journey=Long road;Isolation Waltz=Alone',
 'Documentary':'Inventing Flight=Discovery;Infinite Wonder=Nature;Asking Questions=Thinking;Space Ambience=Space;Aquarium=Under water',
 'Action':'Night Attack=Attack;Behind Enemy Lines=Spy;Guerilla Tactics=Chase;Desert Conflict=War;Alien Invasion=Big danger',
 'Intro':'Fanfare X=Grand opening;Magical Transition=Magic opening;Sciencenet Theme=Show opening'},
2:{'Cinema':'Epic Boss Battle=Game battle;Battle Ready=Getting ready;Ancient Rite=Old world;The Ice Giants=Fantasy',
 'Horror':'Horror Mytery=Mystery;Creepy Hallow=Creepy;Ghost Town=Empty town;Murder On The Bayou=Crime;Hidden Truth=Secret',
 'Sad':'Hopeful=Hope;The Drama=Drama;Eye of Forgiveness=Forgive;After the End=The end;Nostalgic Piano=Old memories;Winter=Winter',
 'Documentary':'Adding the Sun=Morning;Meditating Beat=Slow beat;Painting Room=Harp;Rural Industry=Village work;Construction=Building',
 'Action':'Drop Point=Mission;Jungle Mission=Jungle;Rush=Fast;Beginning of Conflict=Trouble starts','Intro':'Final Step=Outro;One Step Closer=Outro'},
3:{'Horror':'Goodnightmare=1980s;Horroriffic=Broken piano','Intro':'Silly Intro=Funny opening;Opener Comedy=Comedy opening;Quick Metal Riff 1=Metal sting;And Here We Go=Piano opening','Documentary':'Stereotype News=News','Cinema':'Planeteer Reaction=Space film','Action':'Driving Concern=Night drive'}}
FIX={'Horror Mytery':'Horror Mystery','Quick Metal Riff 1':'Quick Metal Riff'}
BY=json.load(open('/home/claude/mus/an.json')); ART={x[1]:x[4]['tags'].get('artist','').split(',')[0] for x in BY['new']}
def beats(y,sr): # tempo by autocorrelation of the onsets, then the grid that hits most onsets (librosa's own beat tracker crashes here)
    o=librosa.onset.onset_strength(y=y,sr=sr,hop_length=256); fr=sr/256; oo=o-o.mean(); L=len(oo); F=np.fft.rfft(oo,2*L); ac=np.fft.irfft(F*np.conj(F))[:L]
    lag=np.arange(int(fr*60/170),int(fr*60/70)); g=(ac[lag]+.5*ac[np.minimum(2*lag,L-1)])*np.exp(-.5*(np.log2(60*fr/lag/115)/.7)**2); p=float(lag[int(np.argmax(g))])
    ph=max(np.arange(0,p,2),key=lambda q:o[np.arange(q,L-1,p).astype(int)].mean()); return 60*fr/p,[(ph+i*p)/fr for i in range(int((L-ph)//p))]
key=lambda n:re.sub(r'[^a-z0-9]+','_',n.lower()).strip('_')
def one(a):
    tier,cat,n,fl=a; src=f'{SRC}/{n}.mp3'; name=FIX.get(n,n); k=key(name)
    y,sr=librosa.load(src,sr=22050,duration=240); T=len(y)/sr; r=librosa.feature.rms(y=y,frame_length=4096,hop_length=1024)[0]; q=sr/1024
    s0=float(np.argmax(r>r.max()*.04))/q; e0=T-float(np.argmax(r[::-1]>r.max()*.02))/q
    bpm,bts=beats(y,sr); t=s0; whole=e0-s0<=66
    if not whole:
        m=lambda a,z:float(r[int(a*q):max(int(a*q)+1,int(z*q))].mean())
        # quiet kinds begin where the piece begins (a long soft start is passed by); loud kinds begin at a strong part, on a beat
        if cat in('Cinema','Action'):
            bt=[b for b in bts[::4] if b+60<=e0] or [s0]
            t=float(max([s0]+list(bt),key=lambda b:m(b,b+20)+.6*m(b+20,b+60)+(.5*max(0,m(b,b+3)-m(max(0,b-3),b+.01)))))
        else:
            avg=m(s0,e0)
            while t+61<e0 and m(t,t+3)<avg*.18: t+=.5
    ln=(e0-t if whole else 60); fo=.6 if whole else 3; fi=.02 if t==s0 else .06
    pr=lambda af,*o:subprocess.run(['ffmpeg','-hide_banner','-y','-ss',f'{max(0,t-.02):.3f}','-t',f'{ln:.3f}','-i',src,'-map_metadata','-1','-map','0:a','-af',af,*o],capture_output=True,text=True).stderr
    I=float(re.search(r'"input_i" : "([-\d.]+)"',pr('loudnorm=print_format=json','-f','null','-'))[1]); g=min(-14-I,11)
    pr(f'volume={g:.2f}dB,alimiter=limit=0.87:level=0,afade=t=in:d={fi},afade=t=out:st={ln-fo:.3f}:d={fo}','-ar','44100','-ac','2','-b:a','128k',O+k+'.mp3')
    return dict(key=k,name=name,file=n,kind=cat,flavour=fl,tier=tier,artist=ART.get(n) or 'not named on FreePD',bpm=round(bpm,1),start=round(t,1),sec=round(ln,1),gain=round(g,1))
if __name__=='__main__':
    J=[(t,c,*x.split('=')) for t,D in NEW.items() for c,s in D.items() for x in s.split(';')]
    with ProcessPoolExecutor(2) as ex: R=list(ex.map(one,J))
    json.dump(R,open('/home/claude/mus/new.json','w'),indent=1)
    for r in R: print(f"  {r['key']}: {{ n: {json.dumps(r['name'])}, c: '{r['kind']}', f: {json.dumps(r['flavour'])}, bpm: {r['bpm']:g}, s: 0 }},")
