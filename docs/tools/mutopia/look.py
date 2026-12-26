import json,mido,os,re,collections
R=json.load(open('/home/claude/mutopia/mid.json')); out=[]
for r in R:
    for i,p in enumerate(r['mid']):
        try: m=mido.MidiFile(p)
        except Exception: continue
        t=0;n=0;pr=set();on={};last=0;ons=[]
        for e in m:
            t+=e.time
            if e.type=='program_change' and e.channel!=9: pr.add(e.program)
            if e.type=='note_on' and e.velocity: n+=1;last=t;ons.append(t)
        if n: out.append(dict(p=p,src=r['p'],id=r['id'],title=r['title'],comp=r['comp'],inst=r['inst'],opus=r['opus'],style=r['style'],i=i,nm=len(r['mid']),n=n,dur=round(last,1),nps=round(n/max(last,1),2),nps60=round(sum(o<60 for o in ons)/min(60,max(last,1)),2),pr=sorted(pr)))
json.dump(out,open('/home/claude/mutopia/look.json','w'),ensure_ascii=False)
print(len(out),len({o['src'] for o in out}),len({o['id'] for o in out})); print(collections.Counter(x for o in out for x in o['pr']).most_common(30))
