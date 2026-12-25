import librosa,numpy as np,json,sys
from concurrent.futures import ProcessPoolExecutor
C='''Bollywood Groove;Breaking Bollywood;Shenzhen Nightlife;Coy Koi;Sunny Rasta;Horns;Sunday Dub;Cumbish;Pina Colada;Be Jammin;Be Chillin;Wakka Wakka;Night in Venice;Village Tarantella;Le Baguette;Champ de tournesol;Nomadic Sunset;The Desert;Ambient Bongos;Baltic Levity;USSR;Nordic Wist;Dancing at the Inn;Del Rio Bravo;Still Pickin;Hillbilly Swing;City Sunshine;Funkeriffic;Funky Energy Loop;Funshine;Groovin;Downtown Boogie;Hold on a Sec;Wisdom in the Sun;Backbeat;Beat One;Beat Thee;Blippy Trance;Limit 70;Energizing;Pump up your Graduation;Fireworks;Happy Whistling Ukulele;Ukulele Song;City Run;Advertime;Elevate Inspirate;Inspiration;Epic Blockbuster 2;Emotional Blockbuster 2;Romantic Inspiration;Lovely Piano Song;Martini Sunset;Study and Relax;Compy Jazz;Flutey Jazz;Soundtrack From the Starcourt Mall;Take the Ride;Screen Saver;Horizon Flare;Vintage Party;Bit Bit Loop;New Hero in Town;The Story;Celebration;Hippety Hop;Pickled Pink;Shining Stars;Action Strike;Gotta Keep On Movin;Arpent;Patron Saint of Heists;Spring Chicken;Kalimba Relaxation Music;Deck the Halls;We Wish You a Merry Christmas;Barroom Ballet;The Entertainer;Rush;Hit n Smash;Travelers Notebook;Finally See The Light;Slice of Life;Favorite;Foam Rubber;Uberpunch;3 am West End;Apex;Circuit;Think About It;Meditating Beat;Fake It Til You Fake It;Lukewarm Banjo;Trip Up North;Jungle Mission;Rulers of Our Lands;Heroic Adventure;Video Game Blockbuster'''.split(';')
def f(n):
    try:
        y,sr=librosa.load(f'/tmp/cc0/m/{n}.mp3',sr=22050,duration=100); o=librosa.onset.onset_strength(y=y,sr=sr,hop_length=256); fr0=sr/256; oo=o-o.mean(); L0=len(oo); F=np.fft.rfft(oo,2*L0); ac=np.fft.irfft(F*np.conj(F))[:L0]; lag=np.arange(int(fr0*60/175),int(fr0*60/72)); w=np.exp(-.5*(np.log2(60*fr0/lag/118)/.7)**2); g=ac[lag]+.5*ac[2*lag]+.25*ac[np.minimum(4*lag,L0-1)]; T0=float(lag[int(np.argmax(g*w))])/fr0
        # steady grid: score every tempo near the found one by summing onsets on the grid over windows
        fr=sr/256; best=None; L=len(o)
        for p in np.linspace(T0*.975,T0*1.025,301):
            k=np.arange(0,int((L/fr-1)/p)); ph=np.linspace(0,p,16,endpoint=False); v=[o[np.minimum(((k*p+q)*fr+.5).astype(int),L-1)].mean() for q in ph]; i=int(np.argmax(v)); 
            if best is None or v[i]>best[0]: best=(v[i],p,ph[i])
        s,p,q=best; H=len(o)//4; kk=[]
        for z in range(4):
            u=o[z*H:(z+1)*H]; v=[u[np.arange(j,len(u)-1,p*fr).astype(int)].mean() for j in np.linspace(0,p*fr,32,endpoint=False)]; j=int(np.argmax(v)); t0=(z*H+j*p*fr/32)/fr; kk.append(((t0-q)/p+.5)%1-.5)
        d=np.abs(np.array(kk))*p
        r=librosa.feature.rms(y=y,hop_length=2205)[0]; sec=[float(r[i*10:(i+5)*10].mean()) for i in range(0,len(r)//10-4,5)]; m=max(sec) or 1
        cen=librosa.feature.spectral_centroid(y=y,sr=sr).mean(); z=s/(o.mean()+1e-6)
        return dict(n=n,bpm=round(60/p,2),off=round(float(q),3),dev=round(float(np.median(d))*1000),hit=round(float(z),2),cen=int(cen),lv=''.join(str(int(9*x/m)) for x in sec))
    except Exception as e: return dict(n=n,err=str(e)[:60])
if __name__=='__main__':
    k,n=map(int,sys.argv[1].split('/'))
    for c in C[k::n]: print(json.dumps(f(c)),flush=True)
