import json,collections
R=json.load(open('/home/claude/mus/feat.json')); w=collections.Counter(); G=[]
for r in R:
    a=r['p'].split(' - ')[0]
    if 'bad' in r: w[a,'bad']+=1; continue
    l=r['lic']
    if '-nc' in l or '-nd' in l or '/by' in l: w[a,'licence NC/ND']+=1; continue
    if a=='Soft and Furious' and not l: w[a,'licence unproven']+=1; continue
    if 'Live' in r['alb'] or 'live' in r['p'].lower(): w[a,'live']+=1; continue
    if r['v5']>.03 or r['v2']>.12: w[a,'voice']+=1; continue
    if r['dur']<20 or r['sil']>.3 or r['bw']<7000 or r['br']<120 or r['clip']>1.5: w[a,'quality']+=1; continue
    w[a,'OK']+=1; G.append(r)
json.dump(G,open('/home/claude/mus/good.json','w'),ensure_ascii=False)
for k,v in sorted(w.items()): print(*k,v)
