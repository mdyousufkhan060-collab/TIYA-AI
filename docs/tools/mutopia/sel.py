import json,re,unicodedata,collections
L=json.load(open('/home/claude/mutopia/look.json'))
church=re.compile(r"Gott|Jesu|Herr|Christ|choral|Mass|Kyrie|Ave |Ave$|Magnificat|Heil|Lamm|Himmel|hymn|Noel|No[eë]l|Pange|verset|Lord|Psalm|Stabat|Lobe|lobe|Nun |Wachet|Allein|Vater|Mein|Seele|Seelen|psalm|Santo|Angel|Agnus|Credo|Gloria|Sanctus|Meine|Freu|O Mensch|Wer nur|Schm.cke|Requiem|Prayer|Pri.re|Church|Mendicant|Wir |Ich |Durch|Liebster|Aus tiefer|Bist Du|Bethlehem|Weihnacht|God|Anthem|Hymne|Marseil|Virgin|Valet|Komm|Herz|Erbarm|Vom |Von |Da |Es ist|In dulci|Puer|Angelus|Sacris|Annue|Urbs|Exsultet|Hostis|Conditor|Benedictus|Hallelu",re.I)
okp=re.compile(r'piano|harpsi|clavi|guitar|lute|koto|shamisen|string (ens|quart)|quartet|orchestra|ensemble|vihuela|mandolin|keyboard|harp',re.I)
C={'BachJS':'Bach','BeethovenLv':'Beethoven','HoretzkyF':'Horetzky','MozartWA':'Mozart','HandelGF':'Handel','SousaJP':'Sousa','VerdiG':'Verdi','BurgmullerJFF':'Burgmuller','KnjzeF':'Knjze','Mendelssohn-BartholdyF':'Mendelssohn','Traditional':'Folk','Anonymous':'Old tune'}
def nm(t):
    t=t.replace('♭',' flat').replace('♯',' sharp').replace('º','').replace('ß','ss').replace('№','No.').replace('ø','o').replace('Ł','L').replace('ł','l')
    t=unicodedata.normalize('NFKD',t); t=''.join(c for c in t if ord(c)<128); t=re.sub(r'\\\w+|[{}"`]','',t)
    return re.sub(r'\s+',' ',t).strip(' .,-:')
S=[];why=collections.Counter()
for o in L:
    i=o['inst']; c=o['comp']
    w=('church' if church.search(o['title']) or c in('RegerM','TitelouzeJ','ScheidemannH','BuxtehudeD','WeckmannM','BanchieriA') else 'one part' if not okp.search(i) or re.search(r'2nd|3rd|1st|cornet|horn|clarinet|flute|oboe|sax|trombone',i,re.I) and c=='SousaJP' or re.search('organ',i,re.I) and not re.search('piano|harpsi',i,re.I) else 'short' if o['dur']<18 else 'thin' if o['nps60']<1.3 else 'dense' if o['nps60']>24 else '')
    if w: why[w]+=1; continue
    o['t']=nm(o['title']); o['c']=C.get(c,re.sub(r'[A-Z]+[a-z]?$','',c.split(' (')[0]) or c); S.append(o)
print(len(S),why); print(collections.Counter(o['c'] for o in S).most_common(70))
json.dump(S,open('/home/claude/mutopia/sel.json','w'),ensure_ascii=False)
