import json,subprocess,os,shutil,re,sys,hashlib
from concurrent.futures import ThreadPoolExecutor
B='/usr/local/lib/python3.13/site-packages/lilypond-binaries/bin/'; W='/tmp/mutw'
R=json.load(open('/home/claude/mutopia/cc0.json'))
bad=re.compile(r'voice|satb|soprano|tenor|choir|chorus|vocal|sing',re.I)
R=[r for r in R if r['midi'] and not bad.search(r['inst']) and r['style'] not in('Hymn','Song','Gospel','Technique','strophic with chorus')]
print(len(R))
if not os.path.exists(W): shutil.copytree('/home/claude/mutopia/m/ftp',W+'/ftp'); subprocess.run(['chown','-R','nobody',W])
env=['env','-i','PATH=/usr/bin:/bin','HOME=/tmp/mutw','LC_ALL=C.UTF-8']
N=['setpriv','--reuid=nobody','--regid=nogroup','--clear-groups',*env]
def strip(c):
    s=c.decode('utf8','ignore')
    if '\\midi' not in s: return c
    out='';i=0
    for m in re.finditer(r'\\layout\s*\{',s):
        if m.start()<i: continue
        n=0
        for j in range(m.end()-1,len(s)):
            n+=(s[j]=='{')-(s[j]=='}')
            if n==0: break
        out+=s[i:m.start()]; i=j+1
    return (out+s[i:]).encode()
def go(r):
    d=os.path.join(W,os.path.dirname(r['p'])); f=os.path.basename(r['p']); k=hashlib.md5(r['p'].encode()).hexdigest()[:10]; o=f'{d}/zz{k}'; t=f'zz{k}.ly'
    if any(x.startswith('zz'+k+'.mid') for x in os.listdir(d)) or any(x.startswith('zz'+k+'-') for x in os.listdir(d)): r['mid']=sorted(os.path.join(d,x) for x in os.listdir(d) if x.startswith('zz'+k) and x.endswith(('.midi','.mid'))); return r
    try:
        c=subprocess.run([*N,B+'convert-ly',f],cwd=d,capture_output=True,timeout=60).stdout
        if len(c)<50: c=open(os.path.join(d,f),'rb').read()
        open(os.path.join(d,t),'wb').write(strip(c))
        subprocess.run([*N,B+'lilypond','-dno-print-pages','-dbackend=null','-l','ERROR','-o',o,t],cwd=d,capture_output=True,timeout=60)
    except subprocess.TimeoutExpired: pass
    r['mid']=sorted(os.path.join(d,x) for x in os.listdir(d) if x.startswith('zz'+k) and x.endswith(('.midi','.mid'))); return r
with ThreadPoolExecutor(2) as ex: R=list(ex.map(go,R))
json.dump(R,open('/home/claude/mutopia/mid.json','w'),ensure_ascii=False)
print('ok',sum(bool(r['mid']) for r in R),'midis',sum(len(r['mid']) for r in R))
