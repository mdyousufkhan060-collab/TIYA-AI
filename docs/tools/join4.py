import json,re,os,subprocess,shutil,numpy as np,scipy.fft as sf
from collections import Counter
H='/home/claude/tiya-ai/public/edit/'; Q='/home/claude/mus/out4/'; N=json.load(open('/home/claude/mus/new4.json')); S=json.load(open(H+'music/SOURCES.json',encoding='utf8')); X={};drop={}
def dec(p): r=subprocess.run(['ffmpeg','-v','error','-i',p,'-ac','1','-ar','8000','-f','f32le','-'],capture_output=True); return np.frombuffer(r.stdout,np.float32),r.stderr
new={r['key'] for r in N}
for k in [x['file'][:-4] for x in S['songs']]+[r['key'] for r in N]:
    x,e=dec((Q if k in new else H+'music/')+k+'.mp3'); X[k]=x
    if k in new and (e or len(x)<8000*12 or np.abs(x).max()<.05): print('BROKEN',k,len(x)/8000); drop[k]='broken'
ks=[k for k in X if k not in drop]; n=1<<17; w=8000; MU={r['key'] for r in N if r['mu']}
D={k:np.diff(X[k][:len(X[k])//4*4].reshape(-1,4).mean(1)).astype(np.float32)[:n] for k in ks}
Pn=[r['key'] for r in N if not r['mu'] and r['key'] not in drop and len(D[r['key']])>w]; PR=[]
for q in Pn:
    m=len(D[q])//2; p=D[q][m-w//2:m+w//2]; p=p[:w]; PR.append(np.conj(sf.rfft(p/(np.linalg.norm(p)+1e-9),n)).astype(np.complex64))
hits=[]
for k in ks:
    if k in MU: continue
    F=sf.rfft(D[k],n).astype(np.complex64); c2=np.cumsum(np.concatenate([[0],D[k].astype(float)**2])); E=np.full(n,1e9,np.float32); v=np.sqrt(np.maximum(c2[w:]-c2[:-w],0))+1e-3; E[:len(v)]=v[:n]
    for i in range(0,len(Pn),48):
        B=np.stack(PR[i:i+48]); z=(np.abs(sf.irfft(F[None]*B,n,axis=1,workers=2))/E).max(1)
        for j in np.where(z>.6)[0]:
            if Pn[i+j]!=k: hits.append((Pn[i+j],k,round(float(z[j]),2)))
import mido
P={}  # the same score twice: same first 80 notes
for o in json.load(open('/home/claude/mutopia/job.json')):
    a=[e.note for e in mido.MidiFile(o['p']) if e.type=='note_on' and e.velocity][:80]; t=tuple(sorted(a)); k=o['key'][3:]
    if k in new and t in P: hits.append((k,P[t],1.0))
    P.setdefault(t,k)
for q,k,z in hits:
    if q in drop or k in drop: continue
    print('DUP',q,k,z); drop[q]='dup '+k
json.dump(drop,open('/home/claude/mus/drop4.json','w')); N=[r for r in N if r['key'] not in drop]
for r in N: shutil.copy(Q+r['key']+'.mp3',H+'music/'+r['key']+'.mp3')
ln=lambda r:f"  {r['key'] if not r['key'][0].isdigit() else chr(39)+r['key']+chr(39)}: {{ n: {json.dumps(r['name'])}, c: '{r['kind']}', f: {json.dumps(r['flavour'])}, bpm: {r['bpm']:g}, s: 0 }},"
p=H+'js/tvmusic.js'; s=open(p,encoding='utf8').read(); i=s.index('\n};')
s=s[:i]+"\n  // Dec 26 2026 13:32 (owner's list of new sites). Free Music Archive: more artists whose pages or files say CC0 / public domain\n"+'\n'.join(ln(r) for r in N if not r['mu'])+"\n  // Mutopia Project scores marked CC0, played by our own program (docs/tools/mutopia)\n"+'\n'.join(ln(r) for r in N if r['mu'])+s[i:]; open(p,'w',encoding='utf8').write(s)
p=H+'js/musictier.js'; s=open(p,encoding='utf8').read()
for t in(1,2,3): s=re.sub(rf"  {t}: '([^']*)'",lambda m:f"  {t}: '{m[1]} {' '.join(r['key'] for r in N if r['tier']==t)}'",s)
open(p,'w',encoding='utf8').write(s)
for r in N:
    b=dict(file=r['key']+'.mp3',title=r['name'],artist=r['artist'],category=r['kind'],pick=r['tier'])
    if r['mu']: b.update(source='Mutopia Project (mutopiaproject.org) '+r['id'],original=r['file'],score=r['ly'],license='CC0 1.0 (score); played by our own program, instruments FluidR3 (MIT)')
    else: b.update(source='Free Music Archive (freemusicarchive.org) '+r['artist'],original=r['file'],album=r['alb'],license='CC0 1.0' if 'zero' in r['lic'] or not r['lic'] else 'Public domain ('+r['lic']+')',proof='written inside the file' if r['lic'] else 'artist page says CC0 1.0')
    b.update(credit_needed=False,commercial=True,youtube_monetization=True,seconds=r['sec'],added='2026-12-26'); S['songs'].append(b)
json.dump(S,open(H+'music/SOURCES.json','w',encoding='utf8'),indent=1,ensure_ascii=False)
q=H+'js/musicinfo.js'; m=open(q,encoding='utf8').read(); add=[]
for r in N:
    x=X[r['key']]; b=np.array([np.sqrt((c**2).mean()) for c in np.array_split(x,72)]); add.append(f'''  "{r['key']}": [{len(x)/8000:.1f}, "{''.join(str(int(round(9*v/b.max()))) for v in b)}"]''')
j=m.rindex('}'); open(q,'w',encoding='utf8').write(m[:j].rstrip()+',\n'+',\n'.join(add)+m[j:])
print(len(N),len(S['songs']),Counter(x['pick'] for x in S['songs']),Counter(x['source'][:14] for x in S['songs']),Counter(x['category'] for x in S['songs']))
