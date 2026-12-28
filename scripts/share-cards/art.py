"""Our own drawings (SVG) for the new mail and the link cards. No stock, no other brand's look."""
import base64
def b64(p): return base64.b64encode(open(p,'rb').read()).decode()
import os
R=os.path.abspath(os.path.dirname(os.path.abspath(__file__))+'/../../public')+'/'
ROSEW='data:image/png;base64,'+b64(R+'edit/img/rose-white.png')
ROSEB='data:image/png;base64,'+b64(R+'brand/rose-favicon-192.png')
DEFS='''<defs>
<linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FF4D6D"/><stop offset=".55" stop-color="#E11D48"/><stop offset="1" stop-color="#9F1239"/></linearGradient>
<radialGradient id="gl"><stop offset="0" stop-color="#FFE9D6" stop-opacity=".95"/><stop offset=".5" stop-color="#FFC2B0" stop-opacity=".45"/><stop offset="1" stop-color="#FF8FA3" stop-opacity="0"/></radialGradient>
<linearGradient id="wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFF8EC"/><stop offset="1" stop-color="#FFE3C2"/></linearGradient>
<linearGradient id="gls" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#D8F3FF"/><stop offset="1" stop-color="#8FD3F5"/></linearGradient>
<linearGradient id="red" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FF5470"/><stop offset="1" stop-color="#D3123F"/></linearGradient>
<linearGradient id="whi" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#EBDDD6"/></linearGradient>
<linearGradient id="box" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#E9B677"/><stop offset="1" stop-color="#C98A45"/></linearGradient>
<linearGradient id="boxs" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#B4762F"/><stop offset="1" stop-color="#99611F"/></linearGradient>
<linearGradient id="blk" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3A3D4A"/><stop offset="1" stop-color="#0E0F14"/></linearGradient>
<linearGradient id="grn" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#34D17B"/><stop offset="1" stop-color="#0E9A4E"/></linearGradient>
<linearGradient id="gold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFE27A"/><stop offset="1" stop-color="#F2A516"/></linearGradient>
<linearGradient id="blu" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5BB7FF"/><stop offset="1" stop-color="#1E6FE0"/></linearGradient>
<filter id="sh" x="-30%" y="-30%" width="160%" height="170%"><feDropShadow dx="0" dy="12" stdDeviation="12" flood-color="#4a0518" flood-opacity=".38"/></filter>
<filter id="s2" x="-30%" y="-30%" width="160%" height="170%"><feDropShadow dx="0" dy="6" stdDeviation="6" flood-color="#4a0518" flood-opacity=".28"/></filter>
</defs>'''
def g(x,y,s,b,r=0,f=''): return f'<g transform="translate({x},{y}) rotate({r}) scale({s})" {f}>{b}</g>'
def coin(x,y,s,r=0): return g(x,y,s,'<circle r="34" fill="#C97C06"/><circle cy="-4" r="34" fill="url(#gold)"/><circle cy="-4" r="25" fill="none" stroke="#C97C06" stroke-width="3"/><text y="12" text-anchor="middle" font-family="H" font-weight="700" font-size="40" fill="#9A5B00">৳</text>',r,'filter="url(#s2)"')
def parcel(x,y,s,r=0): return g(x,y,s,'<path d="M-62,-30 L0,-58 L62,-30 L62,38 L0,68 L-62,38 Z" fill="url(#box)"/><path d="M0,0 L62,-30 V38 L0,68 Z" fill="url(#boxs)"/><path d="M-62,-30 L0,0 L62,-30 L0,-58 Z" fill="#F6CE98"/><path d="M-34,-43 L28,-14 V10 L16,4 V-8 L-46,-37 Z" fill="#E11D48" opacity=".92"/><path d="M-50,8 l22,11 v14 l-22,-11 Z" fill="#fff" opacity=".9"/>',r,'filter="url(#s2)"')
def shirt(c,c2): return f'<path d="M-24,-34 L-54,-16 L-44,10 L-30,4 V42 H30 V4 L44,10 L54,-16 L24,-34 Q0,-16 -24,-34 Z" fill="{c}"/><path d="M-24,-34 Q0,-16 24,-34 L16,-36 Q0,-24 -16,-36 Z" fill="{c2}"/>'
def shop(sign='আপনার দোকান'):
    aw=''.join(f'<path d="M{-250+i*50},-190 h50 l{(i-4.5)*3.2+1.6:.1f},96 a{26},26 0 0 1 -{53},0 Z" fill="url(#{"red" if i%2==0 else "whi"})"/>' for i in range(10))
    # awning made simple: straight stripes with round ends
    aw=''.join(f'<path d="M{-240+i*48},-186 h48 L{-260+(i+1)*52},-98 a26,24 0 0 1 -52,0 Z" fill="url(#{"red" if i%2==0 else "whi"})"/>' for i in range(10))
    return ('<rect x="-226" y="-190" width="452" height="372" fill="url(#wall)"/>'
     '<rect x="-226" y="150" width="452" height="34" fill="#E2B384"/>'
     # window with goods
     '<rect x="-200" y="-62" width="236" height="186" rx="8" fill="#7A3B1D"/><rect x="-191" y="-53" width="218" height="168" rx="4" fill="url(#gls)"/>'
     '<rect x="-191" y="34" width="218" height="9" fill="#B9774A"/>'
     +g(-146,-6,.72,shirt('#2F7DE1','#1B57AD'))+g(-82,-6,.72,shirt('#F59E0B','#B66F00'))+g(-18,-6,.72,shirt('#10B981','#0A7C56'))+
     '<path d="M-172,108 q-6,-46 22,-46 q28,0 22,46 Z" fill="#8B5CF6"/><path d="M-162,64 q12,-22 24,0" fill="none" stroke="#5B32B8" stroke-width="5"/>'
     '<rect x="-108" y="62" width="34" height="46" rx="6" fill="#F472B6"/><rect x="-100" y="50" width="18" height="14" fill="#9D174D"/>'
     '<path d="M-54,96 q6,-26 26,-22 l14,12 q18,2 20,18 v4 h-60 Z" fill="#fff"/><path d="M-54,102 h60 v6 h-60 Z" fill="#E11D48"/>'
     '<path d="M-191,-53 h70 L-191,50 Z" fill="#fff" opacity=".28"/>'
     # door
     '<rect x="66" y="-62" width="128" height="246" rx="6" fill="#7A3B1D"/><rect x="76" y="-52" width="108" height="236" fill="#A34E26"/><rect x="88" y="-38" width="84" height="116" rx="4" fill="url(#gls)"/><circle cx="92" cy="104" r="7" fill="#FFD45C"/>'
     '<g transform="translate(130,10) rotate(-5)"><rect x="-37" y="-19" width="74" height="38" rx="7" fill="#0E9A4E"/><text y="10" text-anchor="middle" font-family="H" font-weight="700" font-size="25" fill="#fff">OPEN</text></g>'
     # sign
     '<rect x="-190" y="-286" width="380" height="92" rx="14" fill="#0E0F14"/><rect x="-182" y="-278" width="364" height="76" rx="9" fill="none" stroke="#FFD45C" stroke-width="3"/>'
     f'<image href="{ROSEW}" x="-172" y="-274" width="68" height="68"/><text x="42" y="-226" text-anchor="middle" font-family="H" font-weight="700" font-size="40" fill="#fff">{sign}</text>'
     +aw+'<rect x="-244" y="-198" width="488" height="14" rx="6" fill="#7F0D30"/>')
def phone(l1='নতুন অর্ডার',l2='৳ ১,৪৫০'):
    return ('<rect x="-86" y="-164" width="172" height="328" rx="26" fill="url(#blk)"/><rect x="-76" y="-154" width="152" height="308" rx="18" fill="#FFF7F3"/>'
     '<rect x="-76" y="-154" width="152" height="60" rx="18" fill="#0E0F14"/><rect x="-76" y="-120" width="152" height="26" fill="#0E0F14"/>'
     f'<image href="{ROSEW}" x="-64" y="-144" width="38" height="38"/><text x="-18" y="-116" font-family="H" font-weight="700" font-size="17" fill="#fff">ADMIN</text>'
     f'<rect x="-64" y="-80" width="128" height="78" rx="12" fill="#fff" stroke="#F3D5D0" stroke-width="2"/><circle cx="-42" cy="-52" r="14" fill="url(#grn)"/><path d="M-49,-52 l5,6 l10,-12" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><text x="-22" y="-46" font-family="H" font-weight="700" font-size="17" fill="#1F1420">{l1}</text><text x="0" y="-14" text-anchor="middle" font-family="H" font-weight="700" font-size="26" fill="#D3123F">{l2}</text>'
     '<rect x="-64" y="12" width="128" height="34" rx="9" fill="url(#red)"/><text x="0" y="36" text-anchor="middle" font-family="H" font-weight="700" font-size="18" fill="#fff">কুরিয়ারে দিন</text>'
     +''.join(f'<rect x="{-64+i*26}" y="{142-h}" width="18" height="{h}" rx="4" fill="{c}"/>' for i,(h,c) in enumerate(((28,'#FFC2CC'),(44,'#FF9DB0'),(38,'#FF7F98'),(62,'#F43F5E'),(78,'#BE123C')))))
def van(): return ('<ellipse cx="0" cy="62" rx="150" ry="12" fill="#4a0518" opacity=".25"/><path d="M-140,-62 H48 V46 H-140 Z" fill="#fff"/><path d="M48,-34 H98 Q112,-34 120,-18 L138,12 V46 H48 Z" fill="url(#red)"/><path d="M62,-20 H94 Q102,-20 107,-10 L118,10 H62 Z" fill="url(#gls)"/><rect x="-140" y="28" width="278" height="18" fill="#0E0F14"/>'
     f'<circle cx="-78" cy="-14" r="30" fill="#0E0F14"/><image href="{ROSEW}" x="-102" y="-38" width="48" height="48"/><path d="M-34,-22 h66 M-34,-4 h48" stroke="#E11D48" stroke-width="9" stroke-linecap="round"/>'
     '<circle cx="-88" cy="50" r="25" fill="#0E0F14"/><circle cx="-88" cy="50" r="11" fill="#D9DCE4"/><circle cx="86" cy="50" r="25" fill="#0E0F14"/><circle cx="86" cy="50" r="11" fill="#D9DCE4"/>')
def rays(cx,cy,o=.09): return ''.join(f'<path transform="translate({cx},{cy}) rotate({a})" d="M0,0 L-70,-1400 H70 Z" fill="#fff" opacity="{o}"/>' for a in range(0,360,24))
def star(x,y,s,c='#FFE27A'): return g(x,y,s,f'<path d="M0,-20 Q3,-3 20,0 Q3,3 0,20 Q-3,3 -20,0 Q-3,-3 0,-20 Z" fill="{c}"/>')
def hero(w=1200,h=700):
    o=f'<rect width="{w}" height="{h}" fill="url(#bg)"/>'+rays(600,400)+'<circle cx="600" cy="360" r="470" fill="url(#gl)"/>'
    o+='<ellipse cx="600" cy="690" rx="760" ry="120" fill="#7F0D30" opacity=".55"/><ellipse cx="600" cy="704" rx="700" ry="100" fill="#FFF1E6"/>'
    o+=g(560,452,1.13,shop(),0,'filter="url(#sh)"')+g(948,440,1.12,phone(),7,'filter="url(#sh)"')+g(180,560,.98,van(),0,'filter="url(#s2)"')
    o+=parcel(800,614,.9)+parcel(884,634,.62)+coin(1108,226,1.15,14)+coin(1070,600,.85,-10)+coin(150,300,1.05,-14)+coin(262,170,.72,10)
    o+=star(108,150,1.4)+star(330,90,1,'#fff')+star(1010,120,1.3)+star(1140,390,1,'#fff')+star(820,84,.9,'#fff')+star(80,420,.9,'#fff')
    return o
IC={
 'add':'<ellipse cx="80" cy="140" rx="56" ry="8" fill="#000" opacity=".16"/>'+g(74,82,1.12,shirt('#F43F5E','#9F1239'))+'<circle cx="120" cy="112" r="24" fill="url(#grn)"/><path d="M120,100 v24 M108,112 h24" stroke="#fff" stroke-width="7" stroke-linecap="round"/>',
 'ord':'<ellipse cx="80" cy="144" rx="52" ry="8" fill="#000" opacity=".16"/><rect x="36" y="26" width="84" height="112" rx="13" fill="url(#gold)"/><rect x="46" y="40" width="64" height="88" rx="6" fill="#fff"/><rect x="60" y="16" width="36" height="22" rx="8" fill="#3A3D4A"/><path d="M56,64 l6,7 l11,-13 M56,90 l6,7 l11,-13" fill="none" stroke="#12A150" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/><path d="M82,66 h20 M82,92 h20 M58,114 h44" stroke="#D5D8E0" stroke-width="6" stroke-linecap="round"/><circle cx="122" cy="40" r="18" fill="url(#red)"/><text x="122" y="48" text-anchor="middle" font-family="H" font-weight="700" font-size="22" fill="#fff">১</text>',
 'van':g(82,84,.52,van()),
 'app':'<ellipse cx="80" cy="146" rx="42" ry="7" fill="#000" opacity=".16"/><rect x="44" y="12" width="72" height="130" rx="15" fill="url(#blk)"/><rect x="50" y="20" width="60" height="114" rx="9" fill="#fff"/><image href="'+ROSEB+'" x="58" y="34" width="44" height="44"/><rect x="58" y="92" width="44" height="17" rx="6" fill="url(#red)"/><path d="M124,58 v34 m-14,-13 l14,15 l14,-15" fill="none" stroke="#12A150" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>',
}
def strip(w=1200,h=300):
    o=f'<path d="M0,110 Q600,10 1200,110 V{h} H0 Z" fill="url(#bg)"/><path d="M0,190 Q600,110 1200,190 V{h} H0 Z" fill="#fff" opacity=".12"/>'
    o+=g(170,190,.8,van(),0,'filter="url(#s2)"')+parcel(420,200,.95,-4)+g(600,170,.42,shop(),0,'filter="url(#s2)"')+coin(800,150,1.1,12)+g(940,190,.95,shirt('#FFE27A','#C98A00'),-10,'filter="url(#s2)"')+coin(1090,200,.9,-12)
    return o
